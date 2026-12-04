export function initContactForm(site) {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const statusEl = document.getElementById('contact-form-status');
  const submitBtn = document.getElementById('contact-submit-btn');

  const fields = {
    name: { input: form.elements.name, err: document.getElementById('err-name') },
    email: { input: form.elements.email, err: document.getElementById('err-email') },
    subject: { input: form.elements.subject, err: document.getElementById('err-subject') },
    message: { input: form.elements.message, err: document.getElementById('err-message') }
  };

  function setError(key, msg) {
    const f = fields[key];
    if (!f) return;
    f.err.textContent = msg;
    f.input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }

  function validate() {
    let ok = true;
    const name = fields.name.input.value.trim();
    const email = fields.email.input.value.trim();
    const subject = fields.subject.input.value.trim();
    const message = fields.message.input.value.trim();

    if (name.length < 2) {
      setError('name', 'Please enter your name (at least 2 characters).');
      ok = false;
    } else setError('name', '');

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('email', 'Please enter a valid email address.');
      ok = false;
    } else setError('email', '');

    if (subject.length < 3) {
      setError('subject', 'Please enter a short subject.');
      ok = false;
    } else setError('subject', '');

    if (message.length < 10) {
      setError('message', 'Please write a message of at least 10 characters.');
      ok = false;
    } else setError('message', '');

    return ok;
  }

  for (const key of Object.keys(fields)) {
    fields[key].input.addEventListener('input', () => {
      if (fields[key].input.getAttribute('aria-invalid') === 'true') {
        validate();
      }
    });
  }

  function showStatus(variant, html) {
    statusEl.className = `form-status is-visible is-${variant}`;
    statusEl.innerHTML = html;
  }

  function isConfigured() {
    const cfg = site.contactForm || {};
    if (cfg.provider === 'formspree') {
      return Boolean(cfg.formspreeEndpoint && !cfg.formspreeEndpoint.includes('YOUR_'));
    }
    return Boolean(cfg.accessKey && !cfg.accessKey.includes('YOUR_'));
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Honeypot spam trap
    if (form.elements.botcheck && form.elements.botcheck.value) {
      return;
    }

    if (!validate()) return;

    const mailtoHref = `mailto:${site.email}?subject=${encodeURIComponent(fields.subject.input.value.trim())}&body=${encodeURIComponent(
      `From: ${fields.name.input.value.trim()} (${fields.email.input.value.trim()})\n\n${fields.message.input.value.trim()}`
    )}`;

    if (!isConfigured()) {
      showStatus(
        'warning',
        `<strong>Form not configured yet.</strong> Add a Web3Forms access key (or Formspree endpoint) in <code>js/data/site.js</code> to enable direct submissions.
        <div><a class="btn btn-lime btn-sm" href="${mailtoHref}">Send via Email App (${site.email})</a></div>`
      );
      return;
    }

    submitBtn.disabled = true;
    const originalBtnHtml = submitBtn.innerHTML;
    submitBtn.textContent = 'Sending...';
    statusEl.className = 'form-status';

    try {
      const cfg = site.contactForm;
      let res;

      if (cfg.provider === 'formspree') {
        res = await fetch(cfg.formspreeEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            name: fields.name.input.value.trim(),
            email: fields.email.input.value.trim(),
            subject: fields.subject.input.value.trim(),
            message: fields.message.input.value.trim()
          })
        });
      } else {
        res = await fetch(cfg.endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            access_key: cfg.accessKey,
            name: fields.name.input.value.trim(),
            email: fields.email.input.value.trim(),
            subject: fields.subject.input.value.trim(),
            message: fields.message.input.value.trim()
          })
        });
      }

      if (!res.ok) throw new Error('Submission failed');
      const data = await res.json();
      if (cfg.provider === 'web3forms' && data.success === false) {
        throw new Error(data.message || 'Submission rejected');
      }

      form.reset();
      showStatus('success', '<strong>Message sent.</strong> Thank you for reaching out — Om will respond soon.');
    } catch {
      showStatus(
        'error',
        `<strong>Unable to send right now.</strong> Please try again or email directly.
        <div><a class="btn btn-outline btn-sm" href="${mailtoHref}">Email ${site.email}</a></div>`
      );
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnHtml;
    }
  });
}
