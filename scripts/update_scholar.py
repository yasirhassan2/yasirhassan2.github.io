#!/usr/bin/env python3
"""
Sync Google Scholar metrics & publications into data/scholar.json.

Backends (auto-selected):
  1. SerpAPI   — reliable, requires SERPAPI_KEY env var (free tier: 100 searches/month;
                 one search per run, so a weekly schedule fits comfortably).
  2. scholarly — free, no key needed, but Google may serve CAPTCHAs to cloud IPs.
                 If the weekly job fails repeatedly, either set SERPAPI_KEY or run this
                 script locally (`python scripts/update_scholar.py`) and push the result.

The Scholar user ID is read (in order of priority) from:
  env SCHOLAR_ID  >  config.json key "scholar_id"  >  existing data/scholar.json "scholar_url"

Publications already present in data/scholar.json that Google Scholar does not list
(e.g. unpublished/in-preparation work) are preserved and flagged "on_scholar": false.
"""
import datetime
import json
import os
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
CONFIG_PATH = ROOT / "config.json"
DATA_PATH = ROOT / "data" / "scholar.json"


def load_json(path, default=None):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return default


def scholar_id_from_url(url):
    m = re.search(r"[?&]user=([\w-]+)", url or "")
    return m.group(1) if m else None


def get_scholar_id():
    sid = os.environ.get("SCHOLAR_ID", "").strip()
    if sid and not sid.startswith("PASTE"):
        return sid
    cfg = load_json(CONFIG_PATH, {}) or {}
    sid = (cfg.get("scholar_id") or "").strip()
    if sid and not sid.startswith("PASTE"):
        return sid
    data = load_json(DATA_PATH, {}) or {}
    return scholar_id_from_url(data.get("scholar_url", ""))


def norm_title(t):
    return re.sub(r"[^a-z0-9]+", " ", (t or "").lower()).strip()


def via_serpapi(sid, api_key):
    import requests

    r = requests.get(
        "https://serpapi.com/search.json",
        params={"engine": "google_scholar_author", "author_id": sid, "api_key": api_key},
        timeout=40,
    )
    r.raise_for_status()
    d = r.json()
    if "error" in d:
        raise RuntimeError(f"SerpAPI error: {d['error']}")

    def table(name):
        for row in d.get("cited_by", {}).get("table", []) or []:
            if name in row:
                return row[name] or {}
        return {}

    h = table("h_index")
    i10 = table("i10_index")
    citations = table("citations")

    pubs = []
    for p in d.get("articles", []) or []:
        year = p.get("year")
        pubs.append({
            "title": p.get("title"),
            "venue": p.get("publication"),
            "year": int(year) if str(year).isdigit() else None,
            "citations": (p.get("cited_by") or {}).get("value"),
            "link": p.get("link"),
            "authors": None,
            "type": "article",
            "on_scholar": True,
        })

    return {
        "name": (d.get("author") or {}).get("name"),
        "affiliation": (d.get("author") or {}).get("affiliations"),
        "metrics": {
            "citations": citations.get("all"),
            "hindex": h.get("all"),
            "i10index": i10.get("all"),
        },
        "cites_per_year": {
            str(g["year"]): g["citations"]
            for g in d.get("cited_by", {}).get("graph", []) or []
            if isinstance(g, dict) and "year" in g
        },
        "publications": pubs,
    }


def via_scholarly(sid):
    from scholarly import scholarly

    try:
        scholarly.set_retries(5)
    except Exception:
        pass
    author = scholarly.search_author_id(sid)
    try:
        author = scholarly.fill(author, sections=["basics", "indices", "publications"])
    except TypeError:
        author = scholarly.fill(author)

    idx = author.get("indices") or {}
    pubs = []
    for p in author.get("publications") or []:
        bib = p.get("bib") or {}
        pubs.append({
            "title": bib.get("title"),
            "venue": bib.get("venue") or bib.get("journal") or bib.get("conference"),
            "year": bib.get("pub_year"),
            "citations": p.get("num_citations"),
            "link": p.get("pub_url") or p.get("eprint_url"),
            "authors": None,
            "type": "article",
            "on_scholar": True,
        })

    return {
        "name": author.get("name"),
        "affiliation": author.get("affiliation"),
        "metrics": {
            "citations": author.get("citedby") or idx.get("citedby"),
            "hindex": idx.get("hindex") or author.get("hindex"),
            "i10index": idx.get("i10index") or author.get("i10index"),
        },
        "cites_per_year": author.get("cites_per_year"),
        "publications": pubs,
    }


def merge_with_existing(new, existing):
    """Keep local publications (e.g. in-preparation) that Scholar doesn't list."""
    old = (existing or {}).get("publications") or []
    new_titles = {norm_title(p.get("title")) for p in new["publications"]}
    kept = []
    for p in old:
        if norm_title(p.get("title")) not in new_titles:
            p = dict(p)
            p["on_scholar"] = False
            kept.append(p)
    merged = new["publications"] + kept
    merged.sort(key=lambda x: (x.get("year") or 0), reverse=True)
    new["publications"] = merged
    new["metrics"]["publications"] = len(merged)
    return new


def main():
    sid = get_scholar_id()
    if not sid:
        print("Google Scholar ID not configured — paste it into config.json "
              '("scholar_id") or set the SCHOLAR_ID env var. Nothing to do.')
        sys.exit(0)

    serpapi_key = os.environ.get("SERPAPI_KEY", "").strip()
    backend = "SerpAPI" if serpapi_key else "scholarly"
    print(f"Syncing Scholar profile {sid} via {backend} ...")
    try:
        data = via_serpapi(sid, serpapi_key) if serpapi_key else via_scholarly(sid)
    except Exception as e:
        print(f"ERROR: sync failed, keeping existing data/scholar.json. Details: {e}",
              file=sys.stderr)
        sys.exit(1)

    existing = load_json(DATA_PATH, {}) or {}
    data = merge_with_existing(data, existing)
    data["updated"] = datetime.date.today().isoformat()
    data["source"] = "google-scholar-" + backend.lower()
    data["scholar_url"] = f"https://scholar.google.com/citations?hl=en&user={sid}"

    DATA_PATH.parent.mkdir(parents=True, exist_ok=True)
    DATA_PATH.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"OK: {len(data['publications'])} publications, "
          f"{data['metrics'].get('citations')} citations, "
          f"h-index {data['metrics'].get('hindex')} -> data/scholar.json")


if __name__ == "__main__":
    main()
