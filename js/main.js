import { SITE } from './data/site.js';
import { SKILL_GROUPS } from './data/skills.js';
import { MINDSET_PRINCIPLES } from './data/mindset.js';
import { EXPERIENCE } from './data/experience.js';
import { PROJECTS } from './data/projects.js';
import { ACHIEVEMENTS, CERTIFICATES } from './data/certificates.js';
import { EDUCATION } from './data/education.js';

import { ICONS, escapeHtml } from './modules/icons.js';
import { initNav } from './modules/nav.js';
import { initReveal } from './modules/reveal.js';
import { initBackground } from './modules/background.js';
import { initCursor } from './modules/cursor.js';
import { initTilt } from './modules/tilt.js';
import { initMagnetic } from './modules/magnetic.js';
import { initSpotlight } from './modules/spotlight.js';
import { initLightbox } from './modules/lightbox.js';
import { initResumeModal } from './modules/resume.js';
import { initSkillFilter } from './modules/skillFilter.js';
import { initGithubActivity } from './modules/githubActivity.js';
import { initContactForm } from './modules/contactForm.js';
import { initLogoEgg } from './modules/logoEgg.js';

function renderHero() {
  const root = document.getElementById('hero-root');
  if (!root) return;

  root.innerHTML = `
    <div class="hero-content">
      <div class="hero-status-pill">
        <span class="status-dot-live" aria-hidden="true"></span>
        <span>${escapeHtml(SITE.heroStatus)}</span>
      </div>

      <h1 class="hero-name" id="hero-heading">${escapeHtml(SITE.displayName)}</h1>

      <div class="hero-identity-row">
        <span class="hero-degree-pill" title="${escapeHtml(SITE.universityFull)}">
          ${ICONS.gradCap}
          <span>${escapeHtml(SITE.degreeBadge)}</span>
        </span>
        <span class="hero-university">${escapeHtml(SITE.universityFull)}</span>
      </div>

      <p class="hero-headline">${escapeHtml(SITE.heroHeadline)}</p>
      <p class="hero-intro">${escapeHtml(SITE.heroIntro)}</p>

      <div class="hero-cta-row">
        <a class="btn btn-lime magnetic-btn" href="${SITE.resumeUrl}" download="${SITE.resumeDownloadName}">
          ${ICONS.download}
          <span>Download Resume</span>
        </a>
        <a class="btn btn-outline" href="#projects">
          <span>View Projects</span>
          ${ICONS.arrowRight}
        </a>
        <button type="button" class="btn btn-outline" data-open-resume>
          ${ICONS.fileText}
          <span>View Resume</span>
        </button>
      </div>

      <div class="hero-social-row" aria-label="Direct profile links">
        <a class="icon-btn" href="${SITE.githubUrl}" target="_blank" rel="noopener noreferrer" aria-label="Om Jawale on GitHub">
          ${ICONS.github}
        </a>
        <a class="icon-btn" href="${SITE.linkedinUrl}" target="_blank" rel="noopener noreferrer" aria-label="Om Jawale on LinkedIn">
          ${ICONS.linkedin}
        </a>
        <a class="icon-btn" href="mailto:${SITE.email}" aria-label="Email Om Jawale at ${SITE.email}">
          ${ICONS.mail}
        </a>
      </div>
    </div>

    <div class="hero-photo-wrap">
      <figure class="hero-photo-card">
        <div class="hero-photo-inner">
          <img
            class="hero-photo-img"
            src="${SITE.photoUrl}"
            width="1123"
            height="1399"
            alt="${escapeHtml(SITE.photoAlt)}"
            fetchpriority="high"
            decoding="sync"
          >
          <figcaption class="hero-photo-caption">
            <span>OM JAWALE</span>
            <span class="mono-lime">NAGPUR · IN</span>
          </figcaption>
        </div>
      </figure>
    </div>
  `;
}

function renderAbout() {
  const root = document.getElementById('about-root');
  if (!root) return;

  const paragraphs = SITE.about.paragraphs
    .map((p) => `<p>${escapeHtml(p)}</p>`)
    .join('');

  const beyondRows = SITE.about.beyondItems
    .map(
      (item) => `
      <div class="beyond-item">
        <dt class="beyond-key">${escapeHtml(item.key)}</dt>
        <dd class="beyond-val" style="margin:0;">${escapeHtml(item.value)}</dd>
      </div>`
    )
    .join('');

  root.innerHTML = `
    <header class="section-header reveal">
      <span class="section-eyebrow"><span class="section-eyebrow-dot"></span>${escapeHtml(SITE.about.eyebrow)}</span>
      <h2 class="section-title" id="about-heading">${escapeHtml(SITE.about.title)}</h2>
    </header>

    <div class="about-grid">
      <article class="card about-story reveal">
        ${paragraphs}
      </article>

      <aside class="card beyond-card reveal" style="--reveal-delay: 80ms;" aria-label="${escapeHtml(SITE.about.beyondTitle)}">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
          <span class="pill pill-orange">${escapeHtml(SITE.about.beyondTitle)}</span>
          <span class="mono-label">NAGPUR, MH</span>
        </div>
        <dl class="beyond-list" style="margin:0;">
          ${beyondRows}
        </dl>
      </aside>
    </div>
  `;
}

function renderSkills() {
  const root = document.getElementById('skills-root');
  if (!root) return;

  const cardsHtml = SKILL_GROUPS.map((group, idx) => {
    const iconSvg = ICONS[group.icon] || ICONS.code;
    const chips = group.items
      .map(
        (item) => `
        <button type="button" class="skill-chip" data-skill="${escapeHtml(item)}" aria-pressed="false">
          ${iconSvg}
          <span>${escapeHtml(item)}</span>
        </button>`
      )
      .join('');

    return `
      <article class="card skill-card reveal" style="--reveal-delay:${(idx % 3) * 60}ms;">
        <div class="skill-card-head">
          <h3 class="skill-card-title">${escapeHtml(group.title)}</h3>
          <span class="mono-label mono-orange">${group.items.length}</span>
        </div>
        <div class="skill-chips">${chips}</div>
      </article>
    `;
  }).join('');

  root.innerHTML = `
    <header class="section-header reveal">
      <span class="section-eyebrow"><span class="section-eyebrow-dot"></span>TECHNICAL SKILLS</span>
      <h2 class="section-title" id="skills-heading">Stack &amp; Capabilities</h2>
      <p class="section-subtitle">Select any skill tag to highlight the projects built with it.</p>
    </header>

    <div class="skills-grid">
      ${cardsHtml}
    </div>
  `;
}

function renderMindset() {
  const root = document.getElementById('mindset-root');
  if (!root) return;

  const cards = MINDSET_PRINCIPLES.map(
    (item, idx) => `
    <article class="card mindset-card reveal" tabindex="0" style="--reveal-delay:${idx * 70}ms;">
      <div class="mindset-top">
        <div class="mindset-icon-tile">${ICONS[item.icon] || ICONS.spark}</div>
        <span class="mindset-num">${escapeHtml(item.num)}</span>
      </div>
      <h3 class="mindset-title">${escapeHtml(item.title)}</h3>
      <blockquote class="mindset-quote">${escapeHtml(item.quote)}</blockquote>
      <p class="mindset-support">${escapeHtml(item.support)}</p>
      <div class="mindset-footer">
        <span class="mindset-footer-dot" aria-hidden="true"></span>
        <span>${escapeHtml(item.footer)}</span>
      </div>
    </article>`
  ).join('');

  root.innerHTML = `
    <header class="section-header section-header-centered reveal">
      <span class="section-eyebrow"><span class="section-eyebrow-dot"></span>MINDSET</span>
      <h2 class="section-title" id="mindset-heading">How I Think &amp; Build</h2>
      <p class="section-tagline-italic">The principles behind the projects</p>
      <div class="section-lime-bar" aria-hidden="true"></div>
    </header>

    <div class="mindset-track">
      ${cards}
    </div>
  `;
}

function renderExperience() {
  const root = document.getElementById('experience-root');
  if (!root) return;

  const items = EXPERIENCE.map((exp, idx) => {
    const bullets = exp.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('');
    const certLinks = exp.certificates.length
      ? `<div class="exp-cert-links">${exp.certificates
          .map(
            (c) => `
            <button type="button" class="btn btn-outline btn-sm" data-open-cert="${escapeHtml(c.id)}">
              ${ICONS.fileText}
              <span>${escapeHtml(c.label)}</span>
            </button>`
          )
          .join('')}</div>`
      : '';

    return `
      <article class="timeline-item reveal" style="--reveal-delay:${idx * 70}ms;">
        <span class="timeline-marker" aria-hidden="true"></span>
        <div class="card">
          <div class="exp-card-head">
            <div>
              <h3 class="exp-role">${escapeHtml(exp.role)}</h3>
              <p class="exp-org">${escapeHtml(exp.org)}</p>
              ${exp.subOrg ? `<p class="mono-label" style="margin-top:0.25rem;">${escapeHtml(exp.subOrg)}</p>` : ''}
            </div>
            <span class="pill pill-orange">${escapeHtml(exp.period)}</span>
          </div>
          <ul class="exp-bullets">${bullets}</ul>
          ${certLinks}
        </div>
      </article>
    `;
  }).join('');

  root.innerHTML = `
    <header class="section-header reveal">
      <span class="section-eyebrow"><span class="section-eyebrow-dot"></span>WORK EXPERIENCE</span>
      <h2 class="section-title" id="experience-heading">Internships &amp; Teaching</h2>
    </header>

    <div class="timeline">
      ${items}
    </div>
  `;
}

function renderProjects() {
  const root = document.getElementById('projects-root');
  if (!root) return;

  const cards = PROJECTS.map((proj, idx) => {
    const filterTokens = Array.from(new Set([...proj.tags, ...(proj.skillAliases || [])])).join('|');
    const tagsHtml = proj.tags.map((t) => `<span class="tech-tag">${escapeHtml(t)}</span>`).join('');
    const liveBtn = proj.liveUrl
      ? `<a class="btn btn-lime btn-sm" href="${escapeHtml(proj.liveUrl)}" target="_blank" rel="noopener noreferrer"><span>Live Demo</span>${ICONS.external}</a>`
      : '';

    const actionsHtml = `
      <div class="project-actions">
        <a
          class="btn btn-outline btn-sm"
          href="${proj.githubUrl}"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="View ${escapeHtml(proj.title)} source code on GitHub"
        >
          ${ICONS.github}
          <span>GitHub</span>
        </a>
        ${liveBtn}
        <button type="button" class="btn btn-ghost btn-sm" data-project-details="${escapeHtml(proj.id)}">
          <span>Details</span>
          ${ICONS.arrowRight}
        </button>
      </div>
    `;

    if (proj.flagship) {
      return `
        <article class="card card-spotlight project-card project-card-flagship reveal" data-project-tags="${escapeHtml(filterTokens)}">
          <div class="flagship-layout">
            <div style="display:flex;flex-direction:column;gap:0.9rem;">
              <div class="project-top-row">
                <button type="button" class="award-badge-btn" data-open-cert="${escapeHtml(proj.awardCertId)}">
                  ${ICONS.trophy}
                  <span>${escapeHtml(proj.awardBadge)}</span>
                </button>
                <span class="mono-label mono-orange">${escapeHtml(proj.year)} · FLAGSHIP</span>
              </div>

              <div>
                <h3 class="project-title">${escapeHtml(proj.title)}</h3>
                <p class="project-subtitle">${escapeHtml(proj.subtitle)}</p>
              </div>

              <p class="project-desc">${escapeHtml(proj.summary)}</p>
              <div class="project-tags">${tagsHtml}</div>
              ${actionsHtml}
            </div>

            <div class="portal-motif" aria-hidden="true">
              <div class="portal-motif-head">
                <span>ROLE-BASED ARCHITECTURE</span>
                <span class="mono-lime">JWT + SOCKET.IO</span>
              </div>
              <div class="portal-nodes">
                <div class="portal-node">
                  <span class="portal-node-dot"></span>
                  <span class="portal-node-label">STUDENT</span>
                  <span class="portal-node-sub">Submit &amp; Track</span>
                </div>
                <div class="portal-node">
                  <span class="portal-node-dot"></span>
                  <span class="portal-node-label">STAFF</span>
                  <span class="portal-node-sub">Resolve Queue</span>
                </div>
                <div class="portal-node">
                  <span class="portal-node-dot"></span>
                  <span class="portal-node-label">ADMIN</span>
                  <span class="portal-node-sub">Analytics</span>
                </div>
              </div>
              <div class="portal-pulse-bar">
                <span>REAL-TIME WEBSOCKET UPDATES</span>
                <span>DEPLOYED ON VERCEL</span>
              </div>
            </div>
          </div>
        </article>
      `;
    }

    const pipelineHtml = proj.pipelineStages
      ? `<div class="pipeline-strip" aria-label="Six-stage AI pipeline">${proj.pipelineStages
          .map((s) => `<span class="pipeline-step">${escapeHtml(s)}</span>`)
          .join('')}</div>`
      : '';

    return `
      <article class="card card-spotlight project-card reveal" style="--reveal-delay:${(idx % 2) * 70}ms;" data-project-tags="${escapeHtml(filterTokens)}">
        <div class="project-top-row">
          <span class="mono-label mono-orange">${escapeHtml(proj.year)}</span>
          <span class="pill">OPEN SOURCE</span>
        </div>
        <div>
          <h3 class="project-title">${escapeHtml(proj.title)}</h3>
          <p class="project-subtitle">${escapeHtml(proj.subtitle)}</p>
        </div>
        <p class="project-desc">${escapeHtml(proj.summary)}</p>
        ${pipelineHtml}
        <div class="project-tags">${tagsHtml}</div>
        ${actionsHtml}
      </article>
    `;
  }).join('');

  root.innerHTML = `
    <header class="section-header reveal">
      <span class="section-eyebrow"><span class="section-eyebrow-dot"></span>PROJECTS</span>
      <h2 class="section-title" id="projects-heading">Selected Engineering Work</h2>
      <p class="section-subtitle">Full-stack platforms, LLM/NLP pipelines, and machine learning models with verified repositories.</p>
    </header>

    <div class="project-filter-bar" id="project-filter-bar" role="status" aria-live="polite">
      <span class="mono-label mono-lime" id="project-filter-label"></span>
      <button type="button" class="btn btn-outline btn-sm" id="project-filter-clear">Clear filter</button>
    </div>

    <div class="projects-grid">
      ${cards}
    </div>
  `;
}

function initProjectDetailsModal() {
  const dialog = document.getElementById('project-dialog');
  const titleEl = document.getElementById('project-dialog-title');
  const metaEl = document.getElementById('project-dialog-meta');
  const bodyEl = document.getElementById('project-dialog-body');
  const closeBtn = document.getElementById('project-dialog-close');
  if (!dialog || !titleEl || !bodyEl || !closeBtn) return;

  let lastTrigger = null;

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-project-details]');
    if (!btn) return;
    const proj = PROJECTS.find((p) => p.id === btn.dataset.projectDetails);
    if (!proj) return;

    lastTrigger = btn;
    metaEl.textContent = proj.subtitle;
    titleEl.textContent = proj.title;

    const highlights = proj.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('');
    const tags = proj.tags.map((t) => `<span class="tech-tag">${escapeHtml(t)}</span>`).join('');
    const certBtn = proj.awardCertId
      ? `<button type="button" class="btn btn-lime btn-sm" data-open-cert="${escapeHtml(proj.awardCertId)}" id="proj-modal-cert-btn">${ICONS.trophy}<span>View 2nd Place Certificate</span></button>`
      : '';
    const liveBtn = proj.liveUrl
      ? `<a class="btn btn-lime btn-sm" href="${escapeHtml(proj.liveUrl)}" target="_blank" rel="noopener noreferrer">${ICONS.external}<span>Live Demo</span></a>`
      : '';

    bodyEl.innerHTML = `
      <p style="color:var(--text-soft);margin-bottom:1rem;">${escapeHtml(proj.summary)}</p>
      <h4 class="mono-label mono-orange" style="margin-bottom:0.6rem;">KEY HIGHLIGHTS</h4>
      <ul class="exp-bullets" style="margin-top:0;margin-bottom:1.2rem;">${highlights}</ul>
      <h4 class="mono-label mono-orange" style="margin-bottom:0.6rem;">TECH STACK</h4>
      <div class="project-tags" style="margin-bottom:1.35rem;">${tags}</div>
      <div style="display:flex;flex-wrap:wrap;gap:0.65rem;">
        <a class="btn btn-outline btn-sm" href="${proj.githubUrl}" target="_blank" rel="noopener noreferrer" aria-label="Open ${escapeHtml(proj.title)} repository on GitHub">
          ${ICONS.github}
          <span>View on GitHub</span>
        </a>
        ${liveBtn}
        ${certBtn}
      </div>
    `;

    dialog.showModal();
    closeBtn.focus();
  });

  // Close project dialog before opening certificate lightbox if triggered from inside
  bodyEl.addEventListener('click', (e) => {
    if (e.target.closest('[data-open-cert]') && dialog.open) {
      dialog.close();
    }
  });

  closeBtn.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  });
}

function renderCertificates() {
  const root = document.getElementById('certificates-root');
  if (!root) return;

  const achievementsHtml = ACHIEVEMENTS.map((a, idx) => {
    const action = a.certId
      ? `<div style="margin-top:0.5rem;"><button type="button" class="btn btn-outline btn-sm" data-open-cert="${escapeHtml(a.certId)}">${ICONS.trophy}<span>Inspect Certificate</span></button></div>`
      : '';

    return `
      <article class="card achievement-card reveal" style="--reveal-delay:${idx * 70}ms;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;flex-wrap:wrap;">
          <span class="pill ${a.certId ? 'pill-lime-soft' : 'pill-orange'}">${escapeHtml(a.badge)}</span>
          <span class="mono-label">${escapeHtml(a.date)}</span>
        </div>
        <h3 style="font-size:1.1rem;">${escapeHtml(a.title)}</h3>
        <p style="color:var(--text-soft);font-size:0.94rem;">${escapeHtml(a.org)}</p>
        <p style="color:var(--muted);font-size:0.9rem;">${escapeHtml(a.detail)}</p>
        ${action}
      </article>
    `;
  }).join('');

  const certsHtml = CERTIFICATES.map(
    (c, idx) => `
    <article class="card card-spotlight cert-card reveal" style="--reveal-delay:${(idx % 3) * 60}ms;">
      <button type="button" class="cert-trigger" data-open-cert="${escapeHtml(c.id)}" aria-label="Inspect certificate: ${escapeHtml(c.title)}">
        <div class="cert-frame">
          <img
            src="${c.thumb}"
            width="${c.thumbWidth}"
            height="${c.thumbHeight}"
            alt="${escapeHtml(c.title)} — ${escapeHtml(c.issuer)}"
            loading="lazy"
            decoding="async"
          >
        </div>

        <div class="cert-meta-row">
          <span class="pill pill-orange">${escapeHtml(c.issuerShort)}</span>
          <span class="pill">${escapeHtml(c.type)}</span>
        </div>

        <div class="cert-date">
          ${ICONS.calendar}
          <span>${escapeHtml(c.date)}</span>
        </div>

        <h3 class="cert-title">${escapeHtml(c.title)}</h3>

        <div class="cert-issuer">
          ${ICONS.building}
          <span>${escapeHtml(c.issuer)}</span>
        </div>

        <div class="cert-footer">
          <span>CLICK TO INSPECT</span>
          <span class="cert-footer-arrow" aria-hidden="true">→</span>
        </div>
      </button>
    </article>`
  ).join('');

  root.innerHTML = `
    <header class="section-header reveal">
      <span class="section-eyebrow"><span class="section-eyebrow-dot"></span>CREDENTIALS &amp; RECOGNITION</span>
      <h2 class="section-title" id="certificates-heading">Achievements &amp; Certificates</h2>
      <p class="section-subtitle">Click any card to inspect the full certificate with zoom, pan, and original file download.</p>
    </header>

    <div class="achievements-strip">
      ${achievementsHtml}
    </div>

    <div class="certs-grid">
      ${certsHtml}
    </div>
  `;
}

function renderEducation() {
  const root = document.getElementById('education-root');
  if (!root) return;

  const items = EDUCATION.map(
    (edu, idx) => `
    <article class="timeline-item reveal" style="--reveal-delay:${idx * 65}ms;">
      <span class="timeline-marker" aria-hidden="true"></span>
      <div class="card">
        <div class="edu-card-head">
          <div>
            <h3 class="edu-degree">${escapeHtml(edu.degree)}</h3>
            <p class="edu-school">${escapeHtml(edu.institution)}</p>
          </div>
          <div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;">
            <span class="pill ${edu.status === 'IN PROGRESS' ? 'pill-lime-soft' : ''}">${escapeHtml(edu.status)}</span>
            <span class="pill pill-orange">${escapeHtml(edu.period)}</span>
          </div>
        </div>
      </div>
    </article>`
  ).join('');

  root.innerHTML = `
    <header class="section-header reveal">
      <span class="section-eyebrow"><span class="section-eyebrow-dot"></span>EDUCATION</span>
      <h2 class="section-title" id="education-heading">Academic Background</h2>
    </header>

    <div class="timeline">
      ${items}
    </div>
  `;
}

function renderResume() {
  const root = document.getElementById('resume-root');
  if (!root) return;

  root.innerHTML = `
    <div class="resume-panel">
      <div class="resume-copy reveal">
        <span class="section-eyebrow"><span class="section-eyebrow-dot"></span>CURRICULUM VITAE</span>
        <h2 class="section-title" id="resume-heading">Resume</h2>
        <p class="section-subtitle">
          Single-page resume covering education, internships at Codec Technologies and Itrnity Infotech, AI/ML &amp; full-stack projects, and certifications.
        </p>
        <div class="resume-actions">
          <button type="button" class="btn btn-lime magnetic-btn" data-open-resume>
            ${ICONS.fileText}
            <span>View Resume</span>
          </button>
          <a class="btn btn-outline" href="${SITE.resumeUrl}" target="_blank" rel="noopener noreferrer">
            ${ICONS.external}
            <span>Open in new tab</span>
          </a>
          <a class="btn btn-outline" href="${SITE.resumeUrl}" download="${SITE.resumeDownloadName}">
            ${ICONS.download}
            <span>Download PDF</span>
          </a>
        </div>
      </div>

      <div class="resume-viewer-box reveal" style="--reveal-delay:80ms;">
        <object
          class="resume-pdf-object"
          data="${SITE.resumeUrl}#view=FitH"
          type="application/pdf"
          aria-label="Embedded resume PDF for Om Jawale"
        >
          <div class="resume-mobile-fallback" style="display:flex;">
            <img src="${SITE.resumePreviewImg}" width="990" height="1400" alt="Om Jawale resume preview" loading="lazy">
            <a class="btn btn-lime btn-sm" href="${SITE.resumeUrl}" download="${SITE.resumeDownloadName}">Download Resume PDF</a>
          </div>
        </object>

        <div class="resume-mobile-fallback">
          <img src="${SITE.resumePreviewImg}" width="990" height="1400" alt="Om Jawale resume preview" loading="lazy">
          <p class="mono-label">PAGE 1 PREVIEW · MOBILE FALLBACK</p>
        </div>
      </div>
    </div>
  `;
}

function renderContact() {
  const root = document.getElementById('contact-root');
  if (!root) return;

  root.innerHTML = `
    <header class="section-header reveal">
      <span class="section-eyebrow"><span class="section-eyebrow-dot"></span>CONTACT</span>
      <h2 class="section-title" id="contact-heading">Get In Touch</h2>
      <p class="section-subtitle">Open to AI/ML, Data Analytics, and Full-Stack roles or project collaborations.</p>
    </header>

    <div class="contact-grid">
      <div class="contact-info-list reveal">
        <a class="contact-link-card" href="mailto:${SITE.email}">
          <span class="icon-btn" aria-hidden="true">${ICONS.mail}</span>
          <div>
            <span class="mono-label mono-orange">EMAIL</span>
            <p style="font-weight:600;">${escapeHtml(SITE.email)}</p>
          </div>
        </a>

        <a class="contact-link-card" href="${SITE.phoneHref}">
          <span class="icon-btn" aria-hidden="true">${ICONS.phone}</span>
          <div>
            <span class="mono-label mono-orange">PHONE</span>
            <p style="font-weight:600;">${escapeHtml(SITE.phone)}</p>
          </div>
        </a>

        <a class="contact-link-card" href="${SITE.linkedinUrl}" target="_blank" rel="noopener noreferrer">
          <span class="icon-btn" aria-hidden="true">${ICONS.linkedin}</span>
          <div>
            <span class="mono-label mono-orange">LINKEDIN</span>
            <p style="font-weight:600;">linkedin.com/in/om-jawale-4b7a9431a</p>
          </div>
        </a>

        <a class="contact-link-card" href="${SITE.githubUrl}" target="_blank" rel="noopener noreferrer">
          <span class="icon-btn" aria-hidden="true">${ICONS.github}</span>
          <div>
            <span class="mono-label mono-orange">GITHUB</span>
            <p style="font-weight:600;">github.com/JawaleOm</p>
          </div>
        </a>

        <div class="contact-link-card">
          <span class="icon-btn" aria-hidden="true">${ICONS.mapPin}</span>
          <div>
            <span class="mono-label mono-orange">LOCATION</span>
            <p style="font-weight:600;">${escapeHtml(SITE.location)}</p>
          </div>
        </div>
      </div>

      <article class="card reveal" style="--reveal-delay:80ms;">
        <form class="contact-form" id="contact-form" novalidate>
          <input class="hp-field" type="text" name="botcheck" tabindex="-1" autocomplete="off" aria-hidden="true">

          <div class="form-row-2">
            <div class="form-field">
              <label class="form-label" for="contact-name">Name</label>
              <input class="form-input" id="contact-name" name="name" type="text" autocomplete="name" required aria-describedby="err-name">
              <span class="form-error" id="err-name" role="alert"></span>
            </div>
            <div class="form-field">
              <label class="form-label" for="contact-email">Email</label>
              <input class="form-input" id="contact-email" name="email" type="email" autocomplete="email" required aria-describedby="err-email">
              <span class="form-error" id="err-email" role="alert"></span>
            </div>
          </div>

          <div class="form-field">
            <label class="form-label" for="contact-subject">Subject</label>
            <input class="form-input" id="contact-subject" name="subject" type="text" required aria-describedby="err-subject">
            <span class="form-error" id="err-subject" role="alert"></span>
          </div>

          <div class="form-field">
            <label class="form-label" for="contact-message">Message</label>
            <textarea class="form-textarea" id="contact-message" name="message" rows="5" required aria-describedby="err-message"></textarea>
            <span class="form-error" id="err-message" role="alert"></span>
          </div>

          <div class="form-status" id="contact-form-status" role="status" aria-live="polite"></div>

          <div>
            <button type="submit" class="btn btn-lime magnetic-btn" id="contact-submit-btn">
              ${ICONS.mail}
              <span>Send Message</span>
            </button>
          </div>
        </form>
      </article>
    </div>
  `;
}

function renderFooter() {
  const root = document.getElementById('footer-root');
  if (!root) return;

  const navHtml = SITE.navLinks
    .map((l) => `<a href="#${l.id}">${escapeHtml(l.label)}</a>`)
    .join('');

  root.innerHTML = `
    <div class="container footer-grid">
      <div class="footer-top">
        <div style="display:flex;align-items:center;gap:0.85rem;">
          <svg class="brand-svg" viewBox="0 0 64 64" fill="none" aria-hidden="true">
            <rect x="2" y="2" width="60" height="60" rx="13" fill="#121212" stroke="#262626" stroke-width="2"/>
            <circle cx="22.5" cy="30.5" r="10.5" stroke="#C8FF00" stroke-width="4.5"/>
            <circle cx="30" cy="21" r="3.2" fill="#C8FF00"/>
            <path d="M44 20V38C44 43.5 39.8 47.5 34.4 47.5C31.2 47.5 28.6 46 27 43.8" stroke="#C8FF00" stroke-width="4.5" stroke-linecap="round"/>
            <circle cx="26.5" cy="43.5" r="3.2" fill="#C8FF00"/>
          </svg>
          <div>
            <p style="font-family:var(--font-display);letter-spacing:0.04em;">OM JAWALE</p>
            <p class="mono-label mono-lime">${escapeHtml(SITE.degreeBadge)}</p>
          </div>
        </div>

        <nav class="footer-links" aria-label="Footer navigation">
          ${navHtml}
          <a href="${SITE.resumeUrl}" target="_blank" rel="noopener noreferrer">Resume PDF</a>
        </nav>

        <div style="display:flex;align-items:center;gap:0.55rem;">
          <a class="icon-btn" href="${SITE.githubUrl}" target="_blank" rel="noopener noreferrer" aria-label="GitHub">${ICONS.github}</a>
          <a class="icon-btn" href="${SITE.linkedinUrl}" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">${ICONS.linkedin}</a>
          <a class="icon-btn" href="mailto:${SITE.email}" aria-label="Email">${ICONS.mail}</a>
          <a class="icon-btn" href="#top" aria-label="Back to top">${ICONS.arrowUp}</a>
        </div>
      </div>

      <div class="footer-bottom">
        <span>© 2026 Om Jawale. Built with plain HTML, CSS &amp; vanilla ES modules.</span>
        <span class="mono-label">NAGPUR, MAHARASHTRA, INDIA</span>
      </div>
    </div>
  `;
}

// Render all DOM sections
renderHero();
renderAbout();
renderSkills();
renderMindset();
renderExperience();
renderProjects();
renderCertificates();
renderEducation();
renderResume();
renderContact();
renderFooter();

// Initialize interactive modules
initNav(SITE.navLinks);
initReveal();
const bg = initBackground();
initLogoEgg({ onPulse: () => bg.triggerPulse() });
initCursor();
initTilt();
initMagnetic();
initSpotlight();
initLightbox(CERTIFICATES);
initResumeModal(SITE);
initProjectDetailsModal();
initSkillFilter();
initGithubActivity(SITE, PROJECTS);
initContactForm(SITE);
