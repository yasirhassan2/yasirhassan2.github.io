# 🛰️ Yasir Hassan Khachoo — Academic Portfolio

Personal academic website (GitHub Pages) for **Dr. Yasir Hassan Khachoo** — Geomatics & Geospatial
Systems Specialist, Postdoctoral Researcher at Politecnico di Bari.

## ✨ Features

- **Auto-synced Google Scholar metrics** — publications, citation counts, h-index, i10-index and
citations-per-year chart update **automatically every week** via GitHub Actions.
- **Graceful merging** — papers that are *not* on Google Scholar (e.g. your in-preparation Tisza
paper) are kept in `data/scholar.json` and flagged `on_scholar: false`.
- Works fully offline / locally (embedded fallback data when `fetch()` is unavailable).
- Dark / light theme toggle, responsive design, scroll animations, SEO meta tags.
- Structured like the reference portfolio: Home · About · Experience · Research ·
Publications · Skills · Talks & Honors · Contact.

## 🚀 Deploy in 5 minutes

1. **Create the repository.** On GitHub, create a public repository named
`<your-github-username>.github.io` and upload all the files in this folder
(keep the folder structure, including the hidden `.github/workflows/` directory).
2. **Enable Pages.** In the repo: `Settings → Pages → Source: Deploy from a branch → main / (root)`.
3. **Add your Google Scholar ID** (so the auto-sync knows your profile). Either:

- paste it into `config.json` → `"scholar_id": "AbCdEfGhIjKl"`, **or**
- in the repo: `Settings → Secrets and variables → Actions → Variables → New repository variable`
named `SCHOLAR_ID` with your user id.

> Your Scholar ID is the long string in your Google Scholar profile URL:
> `https://scholar.google.com/citations?user=XXXXXXXXXX&hl=en`

4. **Run the first sync.** Go to the `Actions` tab → `Sync Google Scholar stats` → `Run workflow`.
The workflow re-runs automatically every Sunday at 06:00 UTC and commits updated
`data/scholar.json` — the website picks it up immediately.
5. Visit `https://<your-github-username>.github.io/` 🎉

## 🔧 Updating your info

- **Bio, experience, projects, talks, awards, skills** → edit the plain HTML in `index.html`.
- **Publications / citations / h-index** → update themselves; no manual work.
If Google Scholar ever misses something, just add the entry to `data/scholar.json` —
the sync script preserves it.
- **Contact details / links** → edit the Contact section in `index.html`.
- **CV download button** → replace `assets/cv.pdf` with a newer file (keep the name).

## 🛡️ If the weekly sync fails

Google sometimes serves CAPTCHAs to cloud IPs. Three options:

1. **Add a free SerpAPI key** (recommended, most reliable): sign up at
[serpapi.com](https://serpapi.com) (100 free searches/month ≈ far more than the ~4 needed),
then add it as a repository **secret** named `SERPAPI_KEY`
(`Settings → Secrets and variables → Actions → Secrets`). The script automatically
switches to SerpAPI when the key is present.
2. **Run locally**: `pip install -r scripts/requirements.txt` then
`python scripts/update_scholar.py` and push the updated `data/scholar.json`.
3. Do nothing — the site simply keeps showing the last successfully synced data.

## 📁 Structure

```javascript
├── index.html                  # the whole site (single page)
├── config.json                 # name, Scholar ID, links
├── assets/
│   ├── css/style.css
│   ├── js/main.js              # renders metrics + publications from JSON
│   └── cv.pdf                  # your downloadable CV
├── data/scholar.json           # auto-updated publication/metrics data
├── scripts/
│   ├── update_scholar.py       # Scholar sync (scholarly / SerpAPI backends)
│   └── requirements.txt
└── .github/workflows/
    └── update-scholar.yml      # weekly + manual GitHub Action
```

---

© 2026 Yasir Hassan Khachoo · ORCID: [0000-0001-7209-610X](https://orcid.org/0000-0001-7209-610X)