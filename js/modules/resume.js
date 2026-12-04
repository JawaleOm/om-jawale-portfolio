export function initResumeModal(site) {
  const dialog = document.getElementById('resume-dialog');
  const body = document.getElementById('resume-dialog-body');
  const closeBtn = document.getElementById('resume-dialog-close');
  if (!dialog || !body || !closeBtn) return;

  let lastTrigger = null;

  function renderViewer() {
    const isDesktop = window.innerWidth >= 768;
    if (isDesktop) {
      body.innerHTML = `
        <object class="resume-modal-object" data="${site.resumeUrl}#view=FitH" type="application/pdf" aria-label="Om Jawale Resume PDF">
          <div class="resume-mobile-fallback" style="display:flex;">
            <img src="${site.resumePreviewImg}" width="990" height="1400" alt="Om Jawale resume preview">
            <a class="btn btn-lime" href="${site.resumeUrl}" download="${site.resumeDownloadName}">Download PDF</a>
          </div>
        </object>
      `;
    } else {
      body.innerHTML = `
        <div class="resume-mobile-fallback" style="display:flex;">
          <img src="${site.resumePreviewImg}" width="990" height="1400" alt="Om Jawale resume preview">
          <div style="display:flex;flex-wrap:wrap;gap:0.65rem;justify-content:center;">
            <a class="btn btn-outline" href="${site.resumeUrl}" target="_blank" rel="noopener noreferrer">Open PDF</a>
            <a class="btn btn-lime" href="${site.resumeUrl}" download="${site.resumeDownloadName}">Download PDF</a>
          </div>
        </div>
      `;
    }
  }

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-open-resume]');
    if (!trigger) return;
    lastTrigger = trigger;
    renderViewer();
    dialog.showModal();
    closeBtn.focus();
  });

  closeBtn.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    body.innerHTML = '';
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  });
}
