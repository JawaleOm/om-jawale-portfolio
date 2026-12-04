export function initTilt() {
  const card = document.querySelector('.hero-photo-card');
  if (!card) return;

  const finePointer = window.matchMedia('(pointer: fine) and (hover: hover)').matches;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!finePointer || reduced) return;

  const maxDeg = 6;

  card.addEventListener('pointermove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;

    const rotateY = (x - 0.5) * 2 * maxDeg;
    const rotateX = (0.5 - y) * 2 * maxDeg;

    card.classList.add('is-tilting');
    card.style.setProperty('--edge-x', `${(x * 100).toFixed(1)}%`);
    card.style.setProperty('--edge-y', `${(y * 100).toFixed(1)}%`);
    card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
  });

  card.addEventListener('pointerleave', () => {
    card.classList.remove('is-tilting');
    card.style.transform = '';
  });
}
