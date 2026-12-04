export function initLightbox(certificates) {
  const dialog = document.getElementById('cert-lightbox');
  if (!dialog) return { openById: () => {} };

  const img = document.getElementById('lb-img');
  const stage = document.getElementById('lb-stage');
  const counterEl = document.getElementById('lightbox-counter');
  const zoomLabel = document.getElementById('lb-zoom-label');
  const typeEl = document.getElementById('lb-type');
  const titleEl = document.getElementById('lightbox-title');
  const metaEl = document.getElementById('lb-meta');
  const openOrigEl = document.getElementById('lb-open-original');
  const downloadEl = document.getElementById('lb-download');

  const btnClose = document.getElementById('lb-close');
  const btnPrev = document.getElementById('lb-prev');
  const btnNext = document.getElementById('lb-next');
  const btnZoomIn = document.getElementById('lb-zoom-in');
  const btnZoomOut = document.getElementById('lb-zoom-out');
  const btnZoomReset = document.getElementById('lb-zoom-reset');

  let currentIndex = 0;
  let scale = 1;
  let tx = 0;
  let ty = 0;
  let lastTrigger = null;

  // Drag / pinch state
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let originTx = 0;
  let originTy = 0;

  let touchSwipeStartX = null;
  let pinchStartDist = null;
  let pinchStartScale = 1;

  const MIN_SCALE = 1;
  const MAX_SCALE = 4;

  function applyTransform() {
    img.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`;
    zoomLabel.textContent = `${Math.round(scale * 100)}%`;
  }

  function resetZoom() {
    scale = 1;
    tx = 0;
    ty = 0;
    applyTransform();
  }

  function setZoom(nextScale) {
    scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, nextScale));
    if (scale === 1) {
      tx = 0;
      ty = 0;
    }
    applyTransform();
  }

  function renderCertificate(index) {
    currentIndex = (index + certificates.length) % certificates.length;
    const cert = certificates[currentIndex];
    resetZoom();

    img.src = cert.preview;
    img.width = cert.previewWidth;
    img.height = cert.previewHeight;
    img.alt = `${cert.title} — ${cert.issuer}`;

    counterEl.textContent = `${currentIndex + 1} / ${certificates.length}`;
    typeEl.textContent = cert.type;
    titleEl.textContent = cert.title;
    metaEl.textContent = `${cert.issuer} · ${cert.date}`;

    openOrigEl.href = cert.original;
    downloadEl.href = cert.original;
    const ext = cert.original.split('.').pop();
    downloadEl.setAttribute('download', `${cert.id}.${ext}`);
  }

  function openByIndex(index, triggerEl = null) {
    lastTrigger = triggerEl || document.activeElement;
    renderCertificate(index);
    if (!dialog.open) {
      dialog.showModal();
    }
    btnClose.focus();
  }

  function openById(id, triggerEl = null) {
    const idx = certificates.findIndex((c) => c.id === id);
    openByIndex(idx >= 0 ? idx : 0, triggerEl);
  }

  function closeLightbox() {
    if (dialog.open) {
      dialog.close();
    }
  }

  dialog.addEventListener('close', () => {
    resetZoom();
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  });

  // Trigger delegation from certificate cards, experience links, and achievement badges
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-open-cert]');
    if (!trigger) return;
    openById(trigger.dataset.openCert, trigger);
  });

  btnClose.addEventListener('click', closeLightbox);
  btnPrev.addEventListener('click', () => renderCertificate(currentIndex - 1));
  btnNext.addEventListener('click', () => renderCertificate(currentIndex + 1));
  btnZoomIn.addEventListener('click', () => setZoom(scale + 0.5));
  btnZoomOut.addEventListener('click', () => setZoom(scale - 0.5));
  btnZoomReset.addEventListener('click', resetZoom);

  // Backdrop click closes dialog
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) closeLightbox();
  });

  // Keyboard navigation + focus trap inside lightbox
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      renderCertificate(currentIndex - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      renderCertificate(currentIndex + 1);
    } else if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      setZoom(scale + 0.5);
    } else if (e.key === '-') {
      e.preventDefault();
      setZoom(scale - 0.5);
    } else if (e.key === '0') {
      e.preventDefault();
      resetZoom();
    } else if (e.key === 'Tab') {
      const focusables = Array.from(
        dialog.querySelectorAll('button:not([disabled]), a[href]')
      );
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // Mouse wheel zoom
  stage.addEventListener('wheel', (e) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.25 : -0.25;
    setZoom(scale + delta);
  }, { passive: false });

  // Double-click toggle zoom
  stage.addEventListener('dblclick', (e) => {
    if (e.target.closest('.lightbox-nav-btn')) return;
    if (scale > 1) {
      resetZoom();
    } else {
      setZoom(2.2);
    }
  });

  // Mouse drag to pan when zoomed
  stage.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.target.closest('.lightbox-nav-btn') || scale <= 1) return;
    isDragging = true;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    originTx = tx;
    originTy = ty;
    stage.classList.add('is-dragging');
    stage.setPointerCapture(e.pointerId);
  });

  stage.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    tx = originTx + (e.clientX - dragStartX);
    ty = originTy + (e.clientY - dragStartY);
    applyTransform();
  });

  stage.addEventListener('pointerup', () => {
    isDragging = false;
    stage.classList.remove('is-dragging');
  });

  // Touch pinch-to-zoom and horizontal swipe (when zoom === 1)
  stage.addEventListener('touchstart', (e) => {
    if (e.touches.length === 2) {
      const [a, b] = e.touches;
      pinchStartDist = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      pinchStartScale = scale;
      touchSwipeStartX = null;
    } else if (e.touches.length === 1) {
      if (scale > 1) {
        isDragging = true;
        dragStartX = e.touches[0].clientX;
        dragStartY = e.touches[0].clientY;
        originTx = tx;
        originTy = ty;
      } else {
        touchSwipeStartX = e.touches[0].clientX;
      }
    }
  }, { passive: true });

  stage.addEventListener('touchmove', (e) => {
    if (e.touches.length === 2 && pinchStartDist) {
      const [a, b] = e.touches;
      const dist = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      setZoom(pinchStartScale * (dist / pinchStartDist));
    } else if (e.touches.length === 1 && isDragging && scale > 1) {
      tx = originTx + (e.touches[0].clientX - dragStartX);
      ty = originTy + (e.touches[0].clientY - dragStartY);
      applyTransform();
    }
  }, { passive: true });

  stage.addEventListener('touchend', (e) => {
    if (e.touches.length < 2) pinchStartDist = null;
    if (isDragging) {
      isDragging = false;
      return;
    }
    if (touchSwipeStartX !== null && e.changedTouches.length === 1 && scale === 1) {
      const dx = e.changedTouches[0].clientX - touchSwipeStartX;
      if (Math.abs(dx) > 48) {
        renderCertificate(dx > 0 ? currentIndex - 1 : currentIndex + 1);
      }
      touchSwipeStartX = null;
    }
  });

  return { openById };
}
