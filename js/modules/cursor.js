export function initCursor() {
  const finePointer = window.matchMedia('(pointer: fine) and (hover: hover)').matches;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!finePointer || reduced) return;

  const dot = document.createElement('div');
  dot.className = 'custom-cursor-dot';
  dot.setAttribute('aria-hidden', 'true');

  const ring = document.createElement('div');
  ring.className = 'custom-cursor-ring';
  ring.setAttribute('aria-hidden', 'true');

  document.body.append(dot, ring);

  let mouseX = -100;
  let mouseY = -100;
  let ringX = -100;
  let ringY = -100;
  let rafId = null;

  const interactiveSelector = 'a, button, [role="button"], input, textarea, select, label';
  const textInputSelector = 'input[type="text"], input[type="email"], textarea, a, button';

  function updateVisibility(target) {
    const onNativeControl = target && target.closest && target.closest(textInputSelector);
    document.body.classList.toggle('custom-cursor-hidden', Boolean(onNativeControl));
    const onInteractive = target && target.closest && target.closest(interactiveSelector);
    document.body.classList.toggle('custom-cursor-active', Boolean(onInteractive));
  }

  function tick() {
    ringX += (mouseX - ringX) * 0.22;
    ringY += (mouseY - ringY) * 0.22;
    dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
    ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
    if (Math.abs(mouseX - ringX) > 0.2 || Math.abs(mouseY - ringY) > 0.2) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  }

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    mouseX = e.clientX;
    mouseY = e.clientY;
    document.body.classList.add('custom-cursor-visible');
    updateVisibility(e.target);
    if (!rafId) rafId = requestAnimationFrame(tick);
  }, { passive: true });

  document.addEventListener('mouseleave', () => {
    document.body.classList.remove('custom-cursor-visible');
  });
}
