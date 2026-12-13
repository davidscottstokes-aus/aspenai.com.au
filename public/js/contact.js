(() => {
  const form = document.getElementById('aspen-contact-form');
  if (!form) return;

  const ctaBtn = document.getElementById('contact-cta-btn');
  const section = document.getElementById('contact-aspen-ai');
  const nameInput = document.getElementById('contact-name');
  const emailInput = document.getElementById('contact-email');
  const orgInput = document.getElementById('contact-org');
  const typeInput = document.getElementById('contact-client-type');
  const goalInput = document.getElementById('contact-goal');
  const hpInput = document.getElementById('contact-website');
  const submitBtn = document.getElementById('contact-submit-btn');
  const statusEl = document.getElementById('contact-status');

  const setStatus = (type, message) => {
    if (!statusEl) return;
    if (!message) {
      statusEl.hidden = true;
      statusEl.textContent = '';
      statusEl.className = 'academy-alert';
      return;
    }
    statusEl.hidden = false;
    statusEl.textContent = message;
    statusEl.className = `academy-alert ${type === 'success' ? 'academy-alert--success' : 'academy-alert--error'}`;
  };

  const params = new URLSearchParams(window.location.search);
  const prefillTrack = params.get('track');
  const prefillTopic = params.get('topic');
  if (typeInput && prefillTrack) {
    const matchOption = Array.from(typeInput.options).find(
      (opt) => opt.value === prefillTrack || opt.text.includes(prefillTrack)
    );
    if (matchOption) typeInput.value = matchOption.value;
  }
  if (goalInput && prefillTopic && !goalInput.value.trim()) {
    goalInput.value = `Enquiry regarding: ${prefillTopic}. `;
  }

  if (ctaBtn && section) {
    ctaBtn.addEventListener('click', (event) => {
      event.preventDefault();
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.setTimeout(() => {
        if (nameInput) nameInput.focus({ preventScroll: true });
      }, 250);
    });
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    setStatus('', '');

    const payload = {
      name: nameInput ? nameInput.value.trim() : '',
      email: emailInput ? emailInput.value.trim() : '',
      organization: orgInput ? orgInput.value.trim() : '',
      clientType: typeInput ? typeInput.value.trim() : '',
      goal: goalInput ? goalInput.value.trim() : '',
      website: hpInput ? hpInput.value.trim() : '',
    };

    if (payload.name.length < 2) {
      setStatus('error', 'Please enter your name so we know who to reply to.');
      if (nameInput) nameInput.focus();
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
      setStatus('error', 'Please enter a valid email address.');
      if (emailInput) emailInput.focus();
      return;
    }
    if (payload.goal.length < 5) {
      setStatus('error', 'Please share a brief summary of your goal or what you need help with.');
      if (goalInput) goalInput.focus();
      return;
    }

    const originalLabel = submitBtn ? submitBtn.textContent : 'Send Message';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';
    }

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || 'Unable to send your message right now.');
      }
      form.reset();
      setStatus('success', data.message || 'Thank you — your message has been sent to David at Aspen AI.');
    } catch (error) {
      setStatus('error', error.message || 'Unable to send your message right now.');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalLabel;
      }
    }
  });
})();
