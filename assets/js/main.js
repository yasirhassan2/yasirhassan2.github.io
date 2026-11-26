/* ============================================================
   Yasir Hassan Khachoo — portfolio JS
   Publications & metrics are loaded from data/scholar.json,
   which is kept up to date by a GitHub Action. The SEED_FALLBACK
   copy below (same content) lets the page work when opened
   locally from file:// where fetch() is blocked.
   ============================================================ */

const SCHOLAR_SEED = {"updated": "2026-11-24", "source": "seeded-from-cv", "scholar_url": "https://scholar.google.com/citations?hl=en&user=PASTE_YOUR_GOOGLE_SCHOLAR_USER_ID_HERE", "name": "Yasir Hassan Khachoo", "affiliation": "Politecnico di Bari", "metrics": {"publications": null, "citations": null, "hindex": null, "i10index": null}, "cites_per_year": null, "publications": [{"title": "Google Earth Engine Since 2022: A Structured Bibliometric Review of GeoAI-Driven Trends and Applications", "authors": "Y. H. Khachoo, M. Cutugno, U. Robustelli, G. Pugliano", "venue": "Sustainability (MDPI), 18(12), 6241", "year": 2026, "citations": 6, "type": "journal", "link": "https://doi.org/10.3390/su18126241"}, {"title": "Statistical, Spatiotemporal, and Forecasting Analysis of Climate Variability and Land Use Land Cover (LULC) Change in the Tisza Watershed", "authors": "Y. H. Khachoo", "venue": "Working paper (in preparation, unpublished)", "year": 2026, "citations": null, "type": "preprint", "link": null}, {"title": "Logistics and Sustainability in the Mediterranean: A Critical Review of Challenges and Strategies for Italian Ports", "authors": "A. K. Singh, Y. H. Khachoo, O. R. Belfiore, G. Pugliano, G. D'Urso", "venue": "Digital and Green Transition in Maritime Ports (DGTMP24) — Book of Abstracts, University of Évora, p. 89", "year": 2025, "citations": null, "type": "conference", "link": null}, {"title": "Impact of Land Use and Land Cover (LULC) Changes on Carbon Stocks and Economic Implications in Calabria Using Google Earth Engine (GEE)", "authors": "Y. H. Khachoo, M. Cutugno, U. Robustelli, G. Pugliano", "venue": "Sensors (MDPI), 24(17), 5836", "year": 2024, "citations": 47, "type": "journal", "link": "https://doi.org/10.3390/s24175836"}, {"title": "Mapping Carbon Dynamics: Remote Sensing Insights into Calabria's Landscapes (Southern Italy)", "authors": "Y. H. Khachoo, M. Cutugno, U. Robustelli, G. Pugliano", "venue": "2024 IEEE Int. Workshop on Metrology for Living Environment (MetroLivEnv), pp. 218–223", "year": 2024, "citations": null, "type": "conference", "link": "https://ieeexplore.ieee.org/document/10743133"}, {"title": "Unveiling the Dynamics of Thermal Characteristics Related to LULC Changes via ANN", "authors": "Y. H. Khachoo, M. Cutugno, U. Robustelli, G. Pugliano", "venue": "Sensors (MDPI), 23(15), 7013", "year": 2023, "citations": null, "type": "journal", "link": "https://doi.org/10.3390/s23157013"}, {"title": "Investigating Actual and Future Trends of Thermal Characteristics with Satellite Images and Artificial Neural Networks Approach", "authors": "Y. H. Khachoo, M. Cutugno, U. Robustelli, G. Pugliano", "venue": "2023 IEEE Int. Workshop on Metrology for the Sea (MetroSea), pp. 67–72", "year": 2023, "citations": null, "type": "conference", "link": "https://doi.org/10.1109/MetroSea58055.2023.10317327"}, {"title": "Machine Learning for Quantification of Land Transitions in Italy Between 2000 and 2018 and Prediction for 2050", "authors": "Y. H. Khachoo, M. Cutugno, U. Robustelli, G. Pugliano", "venue": "2022 IEEE Int. Workshop on Metrology for the Sea (MetroSea), pp. 225–230", "year": 2022, "citations": null, "type": "conference", "link": null}]};

/* ---------- Theme toggle ---------- */
const themeToggle = document.getElementById('themeToggle');
const setTheme = (t) => {
  document.documentElement.setAttribute('data-theme', t);
  themeToggle.querySelector('.theme-icon').textContent = t === 'dark' ? '☀️' : '🌙';
  try { localStorage.setItem('yhk-theme', t); } catch (e) {}
};
try {
  const saved = localStorage.getItem('yhk-theme');
  if (saved) setTheme(saved);
  else if (window.matchMedia('(prefers-color-scheme: dark)').matches) setTheme('dark');
} catch (e) {}
themeToggle.addEventListener('click', () => {
  const cur = document.documentElement.getAttribute('data-theme');
  setTheme(cur === 'dark' ? 'light' : 'dark');
});

/* ---------- Mobile nav ---------- */
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');
hamburger.addEventListener('click', () => navLinks.classList.toggle('open'));
navLinks.querySelectorAll('.nav-link').forEach(a =>
  a.addEventListener('click', () => navLinks.classList.remove('open')));

/* ---------- Navbar shadow on scroll ---------- */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 12);
}, { passive: true });

/* ---------- Reveal on scroll ---------- */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); revealObserver.unobserve(e.target); } });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

/* ---------- Active nav link ---------- */
const sections = [...document.querySelectorAll('section[id]')];
const navAnchors = [...document.querySelectorAll('.nav-link')];
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      navAnchors.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
    }
  });
}, { rootMargin: '-40% 0px -55% 0px' });
sections.forEach(s => sectionObserver.observe(s));

/* ---------- Load scholar data ---------- */
async function loadScholar() {
  try {
    const res = await fetch('data/scholar.json?ts=' + Date.now(), { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return await res.json();
  } catch (e) {
    return SCHOLAR_SEED; // local file:// fallback
  }
}

const fmt = (n) => (n === null || n === undefined) ? '–' : n.toLocaleString('en-US');

function countUp(el, target) {
  if (target === null || target === undefined) { el.textContent = '–'; return; }
  const dur = 900, t0 = performance.now();
  const step = (t) => {
    const p = Math.min(1, (t - t0) / dur);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(target * eased).toLocaleString('en-US');
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function renderStats(data) {
  const m = data.metrics || {};
  const pubs = Array.isArray(data.publications) ? data.publications.length : null;
  const map = {
    publications: m.publications ?? pubs,
    citations: m.citations,
    hindex: m.hindex,
    i10index: m.i10index,
  };
  document.querySelectorAll('.stat-num').forEach(el => {
    countUp(el, map[el.dataset.key]);
  });
  const note = document.getElementById('statNote');
  if (data.updated && data.source !== 'seeded-from-cv') {
    note.textContent = 'Synced from Google Scholar · ' + data.updated;
  } else {
    note.textContent = 'Google Scholar auto-sync: set your Scholar ID to activate';
  }
}

const TYPE_LABEL = { journal: 'Journal article', conference: 'Conference paper', preprint: 'Preprint / in prep', article: 'Publication' };
const typeClass = (t) => t === 'journal' ? 'badge-journal' : t === 'conference' ? 'badge-conf' : t === 'preprint' ? 'badge-preprint' : 'badge-journal';

function pubCard(p) {
  const cites = (p.citations === null || p.citations === undefined)
    ? '<span class="badge badge-preprint">citations pending</span>'
    : `<span class="badge badge-cites">▲ ${fmt(p.citations)} citation${p.citations === 1 ? '' : 's'}</span>`;
  const title = p.link
    ? `<a href="${p.link}" target="_blank" rel="noopener">${escapeHtml(p.title)}</a>`
    : escapeHtml(p.title);
  return `
  <article class="pub reveal visible">
    <div class="pub-year">${p.year ?? '—'}</div>
    <div class="pub-body">
      <div class="pub-badges">
        <span class="badge ${typeClass(p.type)}">${TYPE_LABEL[p.type] || 'Publication'}</span>
        ${cites}
      </div>
      <h3 class="pub-title">${title}</h3>
      ${p.venue ? `<p class="pub-venue">${escapeHtml(p.venue)}</p>` : ''}
      ${p.authors ? `<p class="pub-authors">${escapeHtml(p.authors)}</p>` : ''}
    </div>
  </article>`;
}

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function renderPubs(data) {
  const list = document.getElementById('pubsList');
  const pubs = (data.publications || []).slice().sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
  list.innerHTML = pubs.length
    ? pubs.map(pubCard).join('')
    : '<p>No publications found yet. Run the Scholar sync workflow.</p>';
}

function renderChart(data) {
  const cpy = data.cites_per_year;
  if (!cpy || !Object.keys(cpy).length) return;
  const wrap = document.getElementById('citesChart');
  const bars = document.getElementById('chartBars');
  const entries = Object.entries(cpy).map(([y, c]) => [+y, c]).sort((a, b) => a[0] - b[0]);
  const max = Math.max(...entries.map(e => e[1]), 1);
  bars.innerHTML = entries.map(([y, c]) => `
    <div class="chart-col" title="${y}: ${c} citations">
      <span class="chart-val">${c}</span>
      <div class="chart-bar" style="height:${Math.max(3, (c / max) * 100)}%"></div>
      <span class="chart-year">${y}</span>
    </div>`).join('');
  wrap.hidden = false;
}

function renderLastUpdated(data) {
  const el = document.getElementById('lastUpdated');
  if (data.updated) {
    el.textContent = 'Last synced: ' + data.updated + (data.source === 'seeded-from-cv' ? ' · (seed data — connect Google Scholar for live metrics)' : ' · via GitHub Actions');
  }
  // Point all Scholar buttons to the real profile once an ID is set
  if (data.scholar_url && !data.scholar_url.includes('PASTE_YOUR')) {
    document.querySelectorAll('a[href*="scholar.google.com"]').forEach(a => a.href = data.scholar_url);
  }
}

(async function init() {
  const data = await loadScholar();
  if (!data) return;
  renderStats(data);
  renderPubs(data);
  renderChart(data);
  renderLastUpdated(data);
})();
