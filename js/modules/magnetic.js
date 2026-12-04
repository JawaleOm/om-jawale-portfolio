export function initMagnetic() {
  const finePointer = window.matchMedia('(pointer: fine) and (hover: hover)').matches;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!finePointer || reduced) return;

  const buttons = document.querySelectorAll('.magnetic-btn');
  for (const btn of buttons) {
    btn.addEventListener('pointermove', (e) => {
      const rect = btn.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.2;
      btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    });

    btn.addEventListener('pointerleave', () => {
      btn.style.transform = '';
    });
  }
}
