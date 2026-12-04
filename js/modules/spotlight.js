export function initSpotlight() {
  const finePointer = window.matchMedia('(pointer: fine) and (hover: hover)').matches;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!finePointer || reduced) return;

  const cards = document.querySelectorAll('.card-spotlight');
  for (const card of cards) {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--spot-x', `${x.toFixed(0)}px`);
      card.style.setProperty('--spot-y', `${y.toFixed(0)}px`);
    });
  }
}
