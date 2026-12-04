export function initNav(links) {
  const desktopNav = document.getElementById('desktop-nav');
  const mobileNav = document.getElementById('mobile-nav');
  const drawer = document.getElementById('mobile-drawer');
  const openBtn = document.getElementById('mobile-menu-open');
  const closeBtn = document.getElementById('mobile-menu-close');

  if (desktopNav) {
    desktopNav.innerHTML = links
      .map((l) => `<a class="nav-link" href="#${l.id}" data-nav-section="${l.id}">${l.label}</a>`)
      .join('');
  }

  if (mobileNav) {
    mobileNav.innerHTML = links
      .map((l) => `<a class="mobile-nav-link" href="#${l.id}" data-nav-section="${l.id}"><span>${l.label}</span><span class="mono-label mono-lime">→</span></a>`)
      .join('');
  }

  // Active section highlight via IntersectionObserver
  const navAnchors = Array.from(document.querySelectorAll('[data-nav-section]'));
  const observedSections = links
    .map((l) => document.getElementById(l.id))
    .filter(Boolean);

  function setActive(id) {
    for (const a of navAnchors) {
      a.classList.toggle('is-active', a.dataset.navSection === id);
    }
  }

  if (observedSections.length) {
    setActive(observedSections[0].id);
    const visibleMap = new Map();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          visibleMap.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        }
        let bestId = null;
        let bestRatio = 0;
        for (const [id, ratio] of visibleMap.entries()) {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        }
        if (bestId) setActive(bestId);
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0, 0.15, 0.35, 0.6] }
    );

    for (const section of observedSections) {
      observer.observe(section);
    }
  }

  // Accessible Mobile Drawer with Focus Trap & Esc
  if (!drawer || !openBtn || !closeBtn) return;

  let lastFocused = null;

  function getFocusable() {
    return Array.from(
      drawer.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
    );
  }

  function openDrawer() {
    lastFocused = document.activeElement;
    drawer.hidden = false;
    requestAnimationFrame(() => drawer.classList.add('is-open'));
    openBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }

  function closeDrawer() {
    drawer.classList.remove('is-open');
    openBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    setTimeout(() => {
      if (!drawer.classList.contains('is-open')) drawer.hidden = true;
    }, 220);
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  openBtn.addEventListener('click', openDrawer);
  closeBtn.addEventListener('click', closeDrawer);

  drawer.addEventListener('click', (e) => {
    if (e.target.closest('a[href], [data-open-resume]')) {
      closeDrawer();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (!drawer.classList.contains('is-open')) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeDrawer();
      return;
    }
    if (e.key === 'Tab') {
      const focusable = getFocusable();
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
}
