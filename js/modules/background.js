export function initBackground() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return { triggerPulse: () => {} };
  const ctx = canvas.getContext('2d');
  if (!ctx) return { triggerPulse: () => {} };

  const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let width = 0;
  let height = 0;
  let dpr = 1;
  let nodes = [];
  let shapes = [];
  let rafId = null;
  let running = false;
  let resizeTimer = null;
  let pulsePower = 0;
  let lastTime = 0;

  const pointer = { x: -9999, y: -9999, active: false };
  const GLYPHS = ['{ }', '</>', '+', 'ring', 'ring'];

  function getNodeCount() {
    return window.innerWidth < 768 ? 18 : 50;
  }

  function createEntities() {
    const count = getNodeCount();
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.34,
      vy: (Math.random() - 0.5) * 0.34,
      r: 1.4 + Math.random() * 1.4
    }));

    shapes = Array.from({ length: 5 }, (_, i) => ({
      kind: GLYPHS[i % GLYPHS.length],
      x: (0.12 + 0.19 * i) * width + (Math.random() - 0.5) * 80,
      baseY: (0.16 + ((i * 0.23) % 0.72)) * height,
      depth: 0.04 + (i % 3) * 0.035,
      size: 16 + (i % 3) * 8,
      driftPhase: Math.random() * Math.PI * 2
    }));
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const target = getNodeCount();
    if (!nodes.length || Math.abs(nodes.length - target) > 6) {
      createEntities();
    } else {
      for (const n of nodes) {
        n.x = Math.min(n.x, width);
        n.y = Math.min(n.y, height);
      }
    }
  }

  function drawFrame(now, animate) {
    ctx.clearRect(0, 0, width, height);

    const scrollY = window.scrollY || 0;
    const t = now * 0.001;

    // 1. Floating faint geometric glyphs with slow scroll parallax
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '600 16px "JetBrains Mono", monospace';
    for (const s of shapes) {
      const y = ((s.baseY - scrollY * s.depth) % (height + 120) + (height + 120)) % (height + 120) - 60;
      const x = s.x + (animate ? Math.sin(t * 0.35 + s.driftPhase) * 10 : 0);
      const alpha = 0.045 + pulsePower * 0.06;
      ctx.strokeStyle = `rgba(200, 255, 0, ${alpha.toFixed(3)})`;
      ctx.fillStyle = `rgba(200, 255, 0, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 1.1;

      if (s.kind === 'ring') {
        ctx.beginPath();
        ctx.arc(x, y, s.size * 0.62, 0, Math.PI * 2);
        ctx.stroke();
      } else if (s.kind === '+') {
        const arm = s.size * 0.42;
        ctx.beginPath();
        ctx.moveTo(x - arm, y);
        ctx.lineTo(x + arm, y);
        ctx.moveTo(x, y - arm);
        ctx.lineTo(x, y + arm);
        ctx.stroke();
      } else {
        ctx.fillText(s.kind, x, y);
      }
    }
    ctx.restore();

    // 2. Update & draw sparse nodes + lines
    const maxDist = width < 768 ? 115 : 145;
    const maxDistSq = maxDist * maxDist;

    if (animate) {
      const dtScale = lastTime ? Math.min((now - lastTime) / 16.67, 2.5) : 1;
      for (const n of nodes) {
        if (pointer.active) {
          const dx = pointer.x - n.x;
          const dy = pointer.y - n.y;
          const distSq = dx * dx + dy * dy;
          if (distSq > 25 && distSq < 180 * 180) {
            const dist = Math.sqrt(distSq);
            const force = (1 - dist / 180) * 0.015 * dtScale;
            n.vx += (dx / dist) * force;
            n.vy += (dy / dist) * force;
          }
        }

        n.vx *= 0.992;
        n.vy *= 0.992;
        // Keep gentle baseline drift
        const speed = Math.hypot(n.vx, n.vy);
        if (speed < 0.12) {
          n.vx += (Math.random() - 0.5) * 0.04;
          n.vy += (Math.random() - 0.5) * 0.04;
        } else if (speed > 0.75) {
          n.vx = (n.vx / speed) * 0.75;
          n.vy = (n.vy / speed) * 0.75;
        }

        n.x += n.vx * dtScale;
        n.y += n.vy * dtScale;

        if (n.x < 0) { n.x = 0; n.vx *= -1; }
        if (n.x > width) { n.x = width; n.vx *= -1; }
        if (n.y < 0) { n.y = 0; n.vy *= -1; }
        if (n.y > height) { n.y = height; n.vy *= -1; }
      }
      if (pulsePower > 0.005) {
        pulsePower *= 0.94;
      } else {
        pulsePower = 0;
      }
    }
    lastTime = now;

    // Connections between nodes
    const lineBaseAlpha = 0.095 + pulsePower * 0.24;
    ctx.lineWidth = 0.85;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dSq = dx * dx + dy * dy;
        if (dSq < maxDistSq) {
          const alpha = (1 - Math.sqrt(dSq) / maxDist) * lineBaseAlpha;
          ctx.strokeStyle = `rgba(200, 255, 0, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      // Connect nearby nodes to pointer
      if (pointer.active) {
        const px = a.x - pointer.x;
        const py = a.y - pointer.y;
        const pDistSq = px * px + py * py;
        if (pDistSq < 155 * 155) {
          const alpha = (1 - Math.sqrt(pDistSq) / 155) * (0.16 + pulsePower * 0.2);
          ctx.strokeStyle = `rgba(200, 255, 0, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.stroke();
        }
      }
    }

    // Draw node dots
    const dotAlpha = 0.22 + pulsePower * 0.48;
    ctx.fillStyle = `rgba(200, 255, 0, ${dotAlpha.toFixed(3)})`;
    for (const n of nodes) {
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r + pulsePower * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function loop(now) {
    if (!running) return;
    drawFrame(now, true);
    rafId = requestAnimationFrame(loop);
  }

  function start() {
    if (running) return;
    resize();
    if (reducedQuery.matches) {
      drawFrame(performance.now(), false);
      return;
    }
    running = true;
    lastTime = performance.now();
    rafId = requestAnimationFrame(loop);
  }

  function stop() {
    running = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function handleVisibility() {
    if (document.hidden) {
      stop();
    } else if (!reducedQuery.matches) {
      start();
    }
  }

  function handleResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      resize();
      if (reducedQuery.matches) drawFrame(performance.now(), false);
    }, 150);
  }

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
  }, { passive: true });

  window.addEventListener('pointerleave', () => {
    pointer.active = false;
  });

  window.addEventListener('resize', handleResize, { passive: true });
  document.addEventListener('visibilitychange', handleVisibility);
  reducedQuery.addEventListener('change', () => {
    stop();
    start();
  });

  // Start after first paint so LCP is unaffected
  requestAnimationFrame(() => {
    requestAnimationFrame(start);
  });

  return {
    triggerPulse() {
      pulsePower = 1;
      if (reducedQuery.matches) {
        drawFrame(performance.now(), false);
      }
    },
    destroy() {
      stop();
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
    }
  };
}
