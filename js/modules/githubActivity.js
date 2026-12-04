import { ICONS, escapeHtml } from './icons.js';

const CACHE_KEY = 'oj_github_activity_v1';
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour
const LEVEL_COLORS = ['#1A1A1A', '#364A00', '#5D8200', '#8EC700', '#C8FF00'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function readCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.fetchedAt || Date.now() - parsed.fetchedAt > CACHE_TTL_MS) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(payload) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

function formatRelativeTime(ts) {
  const diffMin = Math.max(0, Math.round((Date.now() - ts) / 60000));
  if (diffMin < 1) return 'just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const hrs = Math.round(diffMin / 60);
  return `${hrs}h ago`;
}

function formatReadableDate(isoDate) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return `${MONTHS[dt.getUTCMonth()]} ${dt.getUTCDate()}, ${dt.getUTCFullYear()}`;
}

function hasRecentActivity(contributions) {
  const now = Date.now();
  const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
  return contributions.some((c) => {
    if (!c.count) return false;
    const ts = Date.parse(`${c.date}T00:00:00Z`);
    return !Number.isNaN(ts) && now - ts <= thirtyDaysMs;
  });
}

function renderHeatmapSvg(contributions) {
  // Group contributions into Sunday-Saturday week columns (up to 53 columns)
  const weeks = [];
  let currentWeek = new Array(7).fill(null);

  for (const item of contributions) {
    const [y, m, d] = item.date.split('-').map(Number);
    const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0=Sun..6=Sat
    if (dow === 0 && currentWeek.some(Boolean)) {
      weeks.push(currentWeek);
      currentWeek = new Array(7).fill(null);
    }
    currentWeek[dow] = item;
  }
  if (currentWeek.some(Boolean)) weeks.push(currentWeek);

  const trimmedWeeks = weeks.slice(-53);
  const cell = 11;
  const gap = 3;
  const step = cell + gap;
  const leftPad = 34;
  const topPad = 20;
  const svgW = leftPad + trimmedWeeks.length * step + 4;
  const svgH = topPad + 7 * step + 4;

  // Month labels positioned at first week where month changes
  let lastMonth = -1;
  const monthLabels = [];
  trimmedWeeks.forEach((wk, colIdx) => {
    const first = wk.find(Boolean);
    if (!first) return;
    const month = Number(first.date.split('-')[1]) - 1;
    if (month !== lastMonth) {
      if (colIdx > 0 || trimmedWeeks.length < 52) {
        monthLabels.push(`<text x="${leftPad + colIdx * step}" y="12" fill="#A0A0A0" font-size="10" font-family="JetBrains Mono, monospace">${MONTHS[month]}</text>`);
      }
      lastMonth = month;
    }
  });

  const dayLabels = [
    { row: 1, label: 'Mon' },
    { row: 3, label: 'Wed' },
    { row: 5, label: 'Fri' }
  ]
    .map(
      (d) => `<text x="0" y="${topPad + d.row * step + 9}" fill="#A0A0A0" font-size="10" font-family="JetBrains Mono, monospace">${d.label}</text>`
    )
    .join('');

  const cells = [];
  trimmedWeeks.forEach((wk, col) => {
    wk.forEach((item, row) => {
      if (!item) return;
      const level = Math.min(4, Math.max(0, Number(item.level) || 0));
      const fill = LEVEL_COLORS[level];
      const readable = formatReadableDate(item.date);
      const noun = item.count === 1 ? 'contribution' : 'contributions';
      const label = `${item.count} ${noun} on ${readable}`;
      const x = leftPad + col * step;
      const y = topPad + row * step;
      cells.push(
        `<rect class="gh-cell" x="${x}" y="${y}" width="${cell}" height="${cell}" fill="${fill}" tabindex="0" role="img" aria-label="${escapeHtml(label)}" data-tip="${escapeHtml(label)}"/>`
      );
    });
  });

  return `
    <svg class="github-heatmap-svg" viewBox="0 0 ${svgW} ${svgH}" role="group" aria-label="GitHub contribution calendar for the last year">
      ${monthLabels.join('')}
      ${dayLabels}
      ${cells.join('')}
    </svg>
  `;
}

export async function initGithubActivity(site, projects) {
  const root = document.getElementById('github-root');
  if (!root) return;

  const repoLinksHtml = projects
    .map(
      (p) => `
      <a class="repo-pill-link" href="${p.githubUrl}" target="_blank" rel="noopener noreferrer" aria-label="Open ${escapeHtml(p.title)} repository on GitHub">
        ${ICONS.github}
        <span>${escapeHtml(p.githubUrl.split('/').pop())}</span>
      </a>`
    )
    .join('');

  // Render header + loading skeleton first
  root.innerHTML = `
    <header class="section-header section-header-centered reveal">
      <span class="section-eyebrow"><span class="section-eyebrow-dot"></span>CODE ACTIVITY</span>
      <h2 class="section-title" id="github-heading">GitHub Activity &amp; Code Journey</h2>
      <p class="section-tagline-italic">Live commit cadence across AI pipelines, analytics, and full-stack repositories</p>
      <div class="section-lime-bar" aria-hidden="true"></div>
    </header>

    <article class="card github-card reveal" id="github-card">
      <div class="github-head">
        <div class="github-identity">
          <div class="github-icon-tile">${ICONS.github}</div>
          <div>
            <div style="display:flex;align-items:center;gap:0.6rem;flex-wrap:wrap;">
              <h3 style="font-size:1.2rem;">${escapeHtml(site.name)}</h3>
              <span id="gh-active-badge"></span>
            </div>
            <p class="mono-label">@${escapeHtml(site.githubUsername)}</p>
          </div>
        </div>
        <a class="btn btn-outline btn-sm" href="${site.githubReposUrl}" target="_blank" rel="noopener noreferrer">
          <span>View Repositories</span>
          ${ICONS.external}
        </a>
      </div>

      <div id="gh-dynamic-body">
        <div class="github-stats-grid" aria-busy="true" aria-label="Loading GitHub activity">
          <div class="skeleton-block" style="height:78px;"></div>
          <div class="skeleton-block" style="height:78px;"></div>
          <div class="skeleton-block" style="height:78px;"></div>
        </div>
        <div class="skeleton-block" style="height:150px;margin-top:1rem;"></div>
      </div>

      <div class="github-repos-row" aria-label="Featured project repositories">
        ${repoLinksHtml}
      </div>
    </article>
  `;

  const dynamicBody = document.getElementById('gh-dynamic-body');
  const activeBadgeSlot = document.getElementById('gh-active-badge');
  const tooltip = document.getElementById('gh-tooltip');

  function bindTooltipHandlers() {
    if (!tooltip) return;
    const cells = root.querySelectorAll('.gh-cell[data-tip]');

    function showTip(el, clientX, clientY) {
      tooltip.textContent = el.dataset.tip;
      tooltip.classList.add('is-visible');
      tooltip.setAttribute('aria-hidden', 'false');
      const rect = el.getBoundingClientRect();
      const x = clientX ?? rect.left + rect.width / 2;
      const y = clientY ?? rect.top;
      tooltip.style.left = `${Math.min(window.innerWidth - 220, Math.max(8, x - 90))}px`;
      tooltip.style.top = `${Math.max(8, y - 36)}px`;
    }

    function hideTip() {
      tooltip.classList.remove('is-visible');
      tooltip.setAttribute('aria-hidden', 'true');
    }

    for (const cell of cells) {
      cell.addEventListener('mouseenter', (e) => showTip(cell, e.clientX, e.clientY));
      cell.addEventListener('mousemove', (e) => showTip(cell, e.clientX, e.clientY));
      cell.addEventListener('mouseleave', hideTip);
      cell.addEventListener('focus', () => showTip(cell));
      cell.addEventListener('blur', hideTip);
    }
  }

  function renderData(data) {
    const { user, calendar, fetchedAt } = data;
    const contributions = Array.isArray(calendar.contributions) ? calendar.contributions : [];
    const totalLastYear = calendar.total?.lastYear ?? contributions.reduce((acc, c) => acc + (c.count || 0), 0);
    const active = hasRecentActivity(contributions);

    if (activeBadgeSlot) {
      activeBadgeSlot.innerHTML = active
        ? '<span class="pill pill-lime-soft">Active</span>'
        : '';
    }

    const legendSwatches = LEVEL_COLORS.map(
      (c) => `<span class="legend-swatch" style="background:${c};" aria-hidden="true"></span>`
    ).join('');

    dynamicBody.innerHTML = `
      <div class="github-stats-grid">
        <div class="github-stat-tile">
          <span class="mono-label">Public Repositories</span>
          <span class="github-stat-value">${escapeHtml(String(user.public_repos ?? 0))}</span>
        </div>
        <div class="github-stat-tile">
          <span class="mono-label">Followers</span>
          <span class="github-stat-value">${escapeHtml(String(user.followers ?? 0))}</span>
        </div>
        <div class="github-stat-tile">
          <span class="mono-label">Contributions (Last Year)</span>
          <span class="github-stat-value">${escapeHtml(String(totalLastYear))}</span>
        </div>
      </div>

      <p class="sr-only">
        Om Jawale made ${totalLastYear} GitHub contributions in the last year across ${user.public_repos ?? 0} public repositories.
      </p>

      <div class="github-heatmap-wrap" style="margin-top:1rem;">
        <div class="github-heatmap-scroll" id="gh-heatmap-scroll">
          ${renderHeatmapSvg(contributions)}
        </div>
        <div class="github-heatmap-foot">
          <span class="mono-label">Synced from GitHub · updated ${formatRelativeTime(fetchedAt)}</span>
          <div class="github-legend" aria-hidden="true">
            <span>Less</span>
            ${legendSwatches}
            <span>More</span>
          </div>
        </div>
      </div>
    `;

    // On mobile, scroll horizontally to the latest weeks
    const scroller = document.getElementById('gh-heatmap-scroll');
    if (scroller && scroller.scrollWidth > scroller.clientWidth) {
      scroller.scrollLeft = scroller.scrollWidth;
    }

    bindTooltipHandlers();
  }

  function renderFallback() {
    dynamicBody.innerHTML = `
      <div style="padding:1.5rem;border-radius:var(--radius-sm);background:var(--surface-2);border:1px solid var(--border);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1rem;">
        <div>
          <p style="font-weight:600;color:var(--text);">Activity data unavailable right now</p>
          <p style="font-size:0.9rem;color:var(--muted);margin-top:0.2rem;">Live GitHub metrics could not be loaded. Visit the profile directly to inspect repositories and commit history.</p>
        </div>
        <a class="btn btn-lime btn-sm" href="${site.githubUrl}" target="_blank" rel="noopener noreferrer">Open GitHub Profile</a>
      </div>
    `;
  }

  const cached = readCache();
  if (cached) {
    renderData(cached);
    return;
  }

  try {
    const [userRes, calRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(site.githubUsername)}`),
      fetch(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(site.githubUsername)}?y=last`)
    ]);
    if (!userRes.ok || !calRes.ok) throw new Error('GitHub request failed');

    const [user, calendar] = await Promise.all([userRes.json(), calRes.json()]);
    if (!calendar || !Array.isArray(calendar.contributions)) throw new Error('Malformed contributions response');

    const payload = { user, calendar, fetchedAt: Date.now() };
    writeCache(payload);
    renderData(payload);
  } catch {
    renderFallback();
  }
}
