export function initLogoEgg({ onPulse }) {
  const logoLink = document.getElementById('brand-logo-link');
  const svg = logoLink ? logoLink.querySelector('.brand-svg') : null;

  // Remove initial stroke-draw class after animation completes
  if (svg) {
    setTimeout(() => {
      svg.classList.remove('is-drawing');
    }, 1050);
  }

  function firePulse() {
    if (svg) {
      svg.classList.remove('is-pulsing');
      void svg.offsetWidth;
      svg.classList.add('is-pulsing');
    }
    if (typeof onPulse === 'function') onPulse();
  }

  let clickCount = 0;
  let clickResetTimer = null;

  if (logoLink) {
    logoLink.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      if (svg) {
        svg.classList.remove('is-pulsing');
        void svg.offsetWidth;
        svg.classList.add('is-pulsing');
      }

      clickCount += 1;
      clearTimeout(clickResetTimer);
      clickResetTimer = setTimeout(() => {
        clickCount = 0;
      }, 1800);

      if (clickCount >= 5) {
        clickCount = 0;
        firePulse();
      }
    });
  }

  // Typing "oj" outside form inputs triggers background lime pulse
  let seq = '';
  document.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) return;
    if (e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1) return;

    seq = (seq + e.key.toLowerCase()).slice(-2);
    if (seq === 'oj') {
      seq = '';
      firePulse();
    }
  });
}
