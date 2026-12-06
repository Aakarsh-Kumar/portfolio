(() => {
  'use strict';

  const form = document.getElementById('contact-form');
  if (!form) return;

  // Lazy-load Google reCAPTCHA only when user scrolls near #contact or focuses the form
  let recaptchaLoaded = false;
  const loadRecaptcha = () => {
    if (recaptchaLoaded || document.querySelector('script[src*="recaptcha/api.js"]')) return;
    recaptchaLoaded = true;
    const s = document.createElement('script');
    s.src = 'https://www.google.com/recaptcha/api.js';
    s.async = true;
    s.defer = true;
    document.head.appendChild(s);
  };

  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        loadRecaptcha();
        obs.disconnect();
      }
    }, { rootMargin: '300px 0px' });
    obs.observe(form);
  }
  form.addEventListener('focusin', loadRecaptcha, { once: true });

  const submitBtn = document.getElementById('contact-submit');
  const submitLabel = submitBtn ? submitBtn.querySelector('.btn-label') : null;
  const statusBox = document.getElementById('form-status');
  const recaptchaErr = document.getElementById('err-recaptcha');

  const validators = {
    name: (v) => (v.trim().length >= 2 ? '' : 'Please enter your name (at least 2 characters).'),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Please enter a valid email address.'),
    subject: (v) => (v.trim().length >= 2 ? '' : 'Please add a short subject.'),
    message: (v) => (v.trim().length >= 10 ? '' : 'Please write a message (at least 10 characters).')
  };

  const setFieldError = (fieldName, msg) => {
    const wrap = form.querySelector(`[data-field="${fieldName}"]`);
    const errEl = document.getElementById(`err-${fieldName}`);
    if (wrap) wrap.classList.toggle('is-invalid', Boolean(msg));
    if (errEl) errEl.textContent = msg || '';
  };

  const validateField = (input) => {
    const fn = validators[input.name];
    if (!fn) return true;
    const msg = fn(input.value);
    setFieldError(input.name, msg);
    return !msg;
  };

  // Inline validation on blur and input fix
  Object.keys(validators).forEach((name) => {
    const input = form.elements[name];
    if (!input) return;
    input.addEventListener('blur', () => validateField(input));
    input.addEventListener('input', () => {
      const wrap = form.querySelector(`[data-field="${name}"]`);
      if (wrap && wrap.classList.contains('is-invalid')) {
        validateField(input);
      }
    });
  });

  const showStatus = (type, message) => {
    if (!statusBox) return;
    statusBox.className = `form-status is-visible is-${type}`;
    statusBox.textContent = '';

    if (type === 'success') {
      const check = document.createElement('span');
      check.setAttribute('aria-hidden', 'true');
      check.textContent = '✓';
      check.style.fontWeight = '800';
      statusBox.appendChild(check);
    }

    const span = document.createElement('span');
    span.textContent = message;
    statusBox.appendChild(span);
    statusBox.focus();
  };

  const resetRecaptcha = () => {
    if (window.grecaptcha && typeof window.grecaptcha.reset === 'function') {
      try {
        window.grecaptcha.reset();
      } catch (_) {}
    }
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (statusBox) {
      statusBox.className = 'form-status';
      statusBox.textContent = '';
    }
    if (recaptchaErr) recaptchaErr.textContent = '';

    let allValid = true;
    Object.keys(validators).forEach((name) => {
      const input = form.elements[name];
      if (input && !validateField(input)) allValid = false;
    });

    const formData = new FormData(form);
    const recaptchaToken = formData.get('g-recaptcha-response');
    if (!recaptchaToken || String(recaptchaToken).trim() === '') {
      if (recaptchaErr) recaptchaErr.textContent = 'Please complete the reCAPTCHA check before sending.';
      allValid = false;
    }

    if (!allValid) return;

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.classList.add('is-submitting');
      if (submitLabel) submitLabel.textContent = 'Sending...';
    }

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: formData,
        headers: { 'X-Requested-With': 'XMLHttpRequest' }
      });
      const text = (await response.text()).trim();

      if (response.ok && text === 'OK') {
        showStatus('success', 'Message sent. Thanks for reaching out — I will reply soon.');
        form.reset();
      } else {
        showStatus('error', text || `Submission failed (${response.status}). Please try again.`);
      }
    } catch (_) {
      showStatus('error', 'Network error while sending. Please try again or use the email button.');
    } finally {
      resetRecaptcha();
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.classList.remove('is-submitting');
        if (submitLabel) submitLabel.textContent = 'Send Message';
      }
    }
  });
})();
