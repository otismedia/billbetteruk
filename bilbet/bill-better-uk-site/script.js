document.addEventListener('DOMContentLoaded', () => {

  document.getElementById('year').textContent = new Date().getFullYear();

  /* ---------- Heading word-accent (alternating black / green) ---------- */
  // Applies to page headings only (h1/h2 inside <main>) — leaves modal
  // dialog titles and small UI text untouched. Preserves any <br> line
  // breaks inside the heading.
  function accentHeadings() {
    document.querySelectorAll('main h1, main h2').forEach((heading) => {
      let wordIndex = 0;
      const walk = (node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          const parts = node.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach((part) => {
            if (part.trim() === '') {
              frag.appendChild(document.createTextNode(part));
            } else {
              const span = document.createElement('span');
              span.textContent = part;
              if (wordIndex % 2 === 1) span.classList.add('text-accent');
              wordIndex++;
              frag.appendChild(span);
            }
          });
          node.replaceWith(frag);
        } else if (node.nodeType === Node.ELEMENT_NODE) {
          Array.from(node.childNodes).forEach(walk);
        }
      };
      Array.from(heading.childNodes).forEach(walk);
    });
  }
  accentHeadings();

  /* ---------- Analytics stub ---------- */
  // Fires only after consent is granted for the 'analytics' / 'marketing' category.
  // Wire this to GA4 / GTM / Meta Pixel dataLayer pushes once consent is recorded.
  let consentGranted = { analytics: false, marketing: false };
  function trackEvent(name, detail) {
    if (!name) return;
    if (!consentGranted.analytics) return; // essential-only until consent
    if (window.dataLayer) window.dataLayer.push({ event: name, ...detail });
  }
  document.body.addEventListener('click', (e) => {
    const el = e.target.closest('[data-event]');
    if (el) trackEvent(el.dataset.event);
  });

  /* ---------- Netlify Forms submission helper ---------- */
  // Submits the form's own FormData (including any file) to Netlify's form
  // handler. Works once the site is deployed on Netlify with these forms
  // present in the built HTML (data-netlify="true" + matching form-name).
  function submitToNetlify(form) {
    const formData = new FormData(form);
    return fetch('/', {
      method: 'POST',
      body: formData
    });
  }

  /* ---------- Mobile drawer ---------- */
  const menuToggle = document.getElementById('menuToggle');
  const menuClose = document.getElementById('menuClose');
  const drawer = document.getElementById('mobileDrawer');

  function openDrawer() {
    drawer.hidden = false;
    menuToggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }
  function closeDrawer() {
    drawer.hidden = true;
    menuToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
  menuToggle.addEventListener('click', openDrawer);
  menuClose.addEventListener('click', closeDrawer);
  drawer.querySelectorAll('a, button').forEach(el => el.addEventListener('click', closeDrawer));

  /* ---------- Modals ---------- */
  const modals = document.querySelectorAll('.modal');
  let lastFocused = null;

  function openModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    lastFocused = document.activeElement;
    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    const focusable = modal.querySelector('input, select, textarea, button');
    if (focusable) focusable.focus();
  }
  function closeModal(modal) {
    modal.hidden = true;
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocused) lastFocused.focus();
  }
  document.querySelectorAll('[data-open-modal]').forEach(btn => {
    btn.addEventListener('click', () => openModal(btn.dataset.openModal));
  });
  document.querySelectorAll('[data-close-modal]').forEach(el => {
    el.addEventListener('click', () => closeModal(el.closest('.modal')));
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      modals.forEach(m => { if (!m.hidden) closeModal(m); });
      if (!drawer.hidden) closeDrawer();
    }
  });

  /* ---------- Attribution capture ---------- */
  function getParam(name) {
    return new URLSearchParams(window.location.search).get(name) || '';
  }
  document.querySelectorAll('[data-utm]').forEach(field => {
    field.value = getParam(field.dataset.utm);
  });
  const referrerField = document.getElementById('referrerField');
  const landingPageField = document.getElementById('landingPageField');
  const timestampField = document.getElementById('timestampField');
  if (referrerField) referrerField.value = document.referrer || '';
  if (landingPageField) landingPageField.value = window.location.href;
  if (timestampField) timestampField.value = new Date().toISOString();

  const billReferrerField = document.getElementById('billReferrerField');
  const billLandingPageField = document.getElementById('billLandingPageField');
  const billTimestampField = document.getElementById('billTimestampField');
  if (billReferrerField) billReferrerField.value = document.referrer || '';
  if (billLandingPageField) billLandingPageField.value = window.location.href;
  if (billTimestampField) billTimestampField.value = new Date().toISOString();

  const agentReferrerField = document.getElementById('agentReferrerField');
  const agentLandingPageField = document.getElementById('agentLandingPageField');
  const agentTimestampField = document.getElementById('agentTimestampField');
  if (agentReferrerField) agentReferrerField.value = document.referrer || '';
  if (agentLandingPageField) agentLandingPageField.value = window.location.href;
  if (agentTimestampField) agentTimestampField.value = new Date().toISOString();

  /* ---------- Multi-step household review form ---------- */
  const reviewForm = document.getElementById('reviewForm');
  if (reviewForm) {
    const steps = Array.from(reviewForm.querySelectorAll('.form-step'));
    const indicators = Array.from(reviewForm.querySelectorAll('[data-step-indicator]'));
    const backBtn = document.getElementById('formBack');
    const nextBtn = document.getElementById('formNext');
    const submitBtn = document.getElementById('formSubmit');
    let current = 0;

    function showStep(index) {
      steps.forEach((s, i) => s.classList.toggle('is-active', i === index));
      indicators.forEach((s, i) => {
        s.classList.toggle('is-active', i === index);
        s.classList.toggle('is-done', i < index);
      });
      backBtn.hidden = index === 0;
      nextBtn.hidden = index === steps.length - 1;
      submitBtn.hidden = index !== steps.length - 1;
      steps[index].querySelector('input, select, textarea')?.focus();
    }

    function clearErrors(step) {
      step.querySelectorAll('.field-error').forEach(el => el.textContent = '');
      step.querySelectorAll('[aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
    }

    function validateStep(step) {
      clearErrors(step);
      let valid = true;

      step.querySelectorAll('[required]').forEach(field => {
        if (field.type === 'radio') {
          const name = field.name;
          if (!step.querySelector(`input[name="${name}"]:checked`)) {
            const err = step.querySelector(`[data-error-for="${name}"]`);
            if (err) err.textContent = 'Please select an option.';
            valid = false;
          }
        } else if (field.type === 'checkbox') {
          if (!field.checked) {
            const err = step.querySelector(`[data-error-for="${field.name}"]`);
            if (err) err.textContent = 'This is required to continue.';
            field.setAttribute('aria-invalid', 'true');
            valid = false;
          }
        } else if (!field.value.trim()) {
          const err = step.querySelector(`[data-error-for="${field.name}"]`);
          if (err) err.textContent = 'This field is required.';
          field.setAttribute('aria-invalid', 'true');
          valid = false;
        } else if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value)) {
          const err = step.querySelector(`[data-error-for="${field.name}"]`);
          if (err) err.textContent = 'Enter a valid email address.';
          field.setAttribute('aria-invalid', 'true');
          valid = false;
        }
      });

      return valid;
    }

    nextBtn.addEventListener('click', () => {
      if (!validateStep(steps[current])) return;
      current = Math.min(current + 1, steps.length - 1);
      showStep(current);
    });
    backBtn.addEventListener('click', () => {
      current = Math.max(current - 1, 0);
      showStep(current);
    });

    reviewForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validateStep(steps[current])) return;

      const consentField = reviewForm.querySelector('input[name="consent"]');
      const consentTimestampField = document.getElementById('consentTimestampField');
      if (consentField && consentField.checked && consentTimestampField) {
        consentTimestampField.value = new Date().toISOString();
      }

      const statusEl = reviewForm.querySelector('.form-status');
      statusEl.textContent = 'Submitting your review request…';

      submitToNetlify(reviewForm)
        .then((res) => {
          if (!res.ok) throw new Error('Submission failed');
          reviewForm.hidden = true;
          document.querySelector('#review-modal .form-success').hidden = false;
        })
        .catch(() => {
          statusEl.textContent = "Something went wrong sending that — please try again, or message us on WhatsApp instead.";
        });
    });

    showStep(0);
  }

  /* ---------- Solar enquiry form ---------- */
  const solarForm = document.getElementById('solarForm');
  if (solarForm) {
    solarForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;
      solarForm.querySelectorAll('.field-error').forEach(el => el.textContent = '');

      solarForm.querySelectorAll('[required]').forEach(field => {
        if (field.type === 'radio') {
          if (!solarForm.querySelector(`input[name="${field.name}"]:checked`)) {
            const err = solarForm.querySelector(`[data-error-for="${field.name}"]`);
            if (err) err.textContent = 'Please select an option.';
            valid = false;
          }
        } else if (field.type === 'checkbox') {
          if (!field.checked) {
            const err = solarForm.querySelector(`[data-error-for="${field.name}"]`);
            if (err) err.textContent = 'This is required to continue.';
            valid = false;
          }
        } else if (!field.value.trim()) {
          const err = solarForm.querySelector(`[data-error-for="${field.name}"]`);
          if (err) err.textContent = 'This field is required.';
          valid = false;
        }
      });

      if (!valid) return;

      const statusEl = solarForm.querySelector('.form-status');
      statusEl.textContent = 'Submitting your solar enquiry…';

      submitToNetlify(solarForm)
        .then((res) => {
          if (!res.ok) throw new Error('Submission failed');
          solarForm.hidden = true;
          document.querySelector('#solar-modal .form-success').hidden = false;
        })
        .catch(() => {
          statusEl.textContent = "Something went wrong sending that — please try again, or message us on WhatsApp instead.";
        });
    });
  }

  /* ---------- Bill upload form ---------- */
  const billUploadForm = document.getElementById('billUploadForm');
  if (billUploadForm) {
    billUploadForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;
      billUploadForm.querySelectorAll('.field-error').forEach(el => el.textContent = '');

      const fileField = document.getElementById('billFile');
      if (!fileField.files || fileField.files.length === 0) {
        const err = billUploadForm.querySelector('[data-error-for="billFile"]');
        if (err) err.textContent = 'Please attach a photo or PDF of your bill.';
        valid = false;
      }

      billUploadForm.querySelectorAll('[required]').forEach(field => {
        if (field.type === 'file') return; // handled above
        if (field.type === 'checkbox') {
          if (!field.checked) {
            const err = billUploadForm.querySelector(`[data-error-for="${field.name}"]`);
            if (err) err.textContent = 'This is required to continue.';
            valid = false;
          }
        } else if (!field.value.trim()) {
          const err = billUploadForm.querySelector(`[data-error-for="${field.name}"]`);
          if (err) err.textContent = 'This field is required.';
          valid = false;
        } else if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value)) {
          const err = billUploadForm.querySelector(`[data-error-for="${field.name}"]`);
          if (err) err.textContent = 'Enter a valid email address.';
          valid = false;
        }
      });

      if (!valid) return;

      const consentField = billUploadForm.querySelector('input[name="consent"]');
      const consentTimestampField = document.getElementById('billConsentTimestampField');
      if (consentField && consentField.checked && consentTimestampField) {
        consentTimestampField.value = new Date().toISOString();
      }

      const statusEl = billUploadForm.querySelector('.form-status');
      statusEl.textContent = 'Uploading your bill…';

      submitToNetlify(billUploadForm)
        .then((res) => {
          if (!res.ok) throw new Error('Submission failed');
          billUploadForm.hidden = true;
          document.querySelector('#bill-upload-modal .form-success').hidden = false;
        })
        .catch(() => {
          statusEl.textContent = "Something went wrong sending that — please try again, or use the WhatsApp option above instead.";
        });
    });
  }

  /* ---------- Agent enquiry form ---------- */
  const agentForm = document.getElementById('agentForm');
  if (agentForm) {
    agentForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;
      agentForm.querySelectorAll('.field-error').forEach(el => el.textContent = '');

      agentForm.querySelectorAll('[required]').forEach(field => {
        if (field.type === 'checkbox') {
          if (!field.checked) {
            const err = agentForm.querySelector(`[data-error-for="${field.name}"]`);
            if (err) err.textContent = 'This is required to continue.';
            valid = false;
          }
        } else if (!field.value.trim()) {
          const err = agentForm.querySelector(`[data-error-for="${field.name}"]`);
          if (err) err.textContent = 'This field is required.';
          valid = false;
        } else if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value)) {
          const err = agentForm.querySelector(`[data-error-for="${field.name}"]`);
          if (err) err.textContent = 'Enter a valid email address.';
          valid = false;
        }
      });

      if (!valid) return;

      const consentField = agentForm.querySelector('input[name="consent"]');
      const consentTimestampField = document.getElementById('agentConsentTimestampField');
      if (consentField && consentField.checked && consentTimestampField) {
        consentTimestampField.value = new Date().toISOString();
      }

      const statusEl = agentForm.querySelector('.form-status');
      statusEl.textContent = 'Sending your details…';

      submitToNetlify(agentForm)
        .then((res) => {
          if (!res.ok) throw new Error('Submission failed');
          agentForm.hidden = true;
          document.querySelector('#agent-modal .form-success').hidden = false;
        })
        .catch(() => {
          statusEl.textContent = "Something went wrong sending that — please try again, or message us on WhatsApp instead.";
        });
    });
  }

  /* ---------- FAQ accordion ---------- */  document.querySelectorAll('.accordion-trigger').forEach(trigger => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.accordion-item');
      const expanded = trigger.getAttribute('aria-expanded') === 'true';
      trigger.setAttribute('aria-expanded', String(!expanded));
      item.classList.toggle('is-open', !expanded);
    });
  });

  /* ---------- Cookie consent ---------- */
  const cookieBanner = document.getElementById('cookieBanner');
  const CONSENT_KEY = 'bbuk_cookie_consent';
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(CONSENT_KEY)); } catch (err) { saved = null; }

  function applyConsent(consent) {
    consentGranted = consent;
    // Load GTM / GA4 / Meta Pixel here once analytics/marketing consent is true.
  }

  if (saved) {
    applyConsent(saved);
  } else {
    cookieBanner.hidden = false;
  }

  document.getElementById('cookieAccept').addEventListener('click', () => {
    const consent = { analytics: true, marketing: true };
    localStorage.setItem(CONSENT_KEY, JSON.stringify(consent));
    applyConsent(consent);
    cookieBanner.hidden = true;
  });
  document.getElementById('cookieReject').addEventListener('click', () => {
    const consent = { analytics: false, marketing: false };
    localStorage.setItem(CONSENT_KEY, JSON.stringify(consent));
    applyConsent(consent);
    cookieBanner.hidden = true;
  });
  document.getElementById('cookieManage').addEventListener('click', () => {
    // Placeholder: wire to a full preferences modal with per-category toggles.
    const consent = { analytics: false, marketing: false };
    localStorage.setItem(CONSENT_KEY, JSON.stringify(consent));
    applyConsent(consent);
    cookieBanner.hidden = true;
  });

  /* ---------- Header scroll state ---------- */
  const header = document.getElementById('siteHeader');
  window.addEventListener('scroll', () => {
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  }, { passive: true });

});
