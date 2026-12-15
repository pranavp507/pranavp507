/* ==========================================================================
   Pranav Prasad Portfolio — Interactive Controls
   ========================================================================== */

(() => {
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  /**
   * Show a brief accessible status notification at the bottom-right corner.
   */
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2800);
  }

  /**
   * Initialize expandable skill rows in the Capabilities section.
   */
  function initSkillAccordions() {
    const triggers = document.querySelectorAll('.skill-trigger');
    triggers.forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const panelId = trigger.getAttribute('aria-controls');
        const panel = panelId ? document.getElementById(panelId) : null;
        if (!panel) return;

        const isExpanded = trigger.getAttribute('aria-expanded') === 'true';

        // Collapse siblings to keep the editorial list crisp
        triggers.forEach((other) => {
          const otherPanelId = other.getAttribute('aria-controls');
          const otherPanel = otherPanelId ? document.getElementById(otherPanelId) : null;
          other.setAttribute('aria-expanded', 'false');
          if (otherPanel) {
            otherPanel.hidden = true;
            otherPanel.classList.remove('is-open');
          }
        });

        if (!isExpanded) {
          trigger.setAttribute('aria-expanded', 'true');
          panel.hidden = false;
          panel.classList.add('is-open');
        }
      });
    });
  }

  /**
   * Copy text with Clipboard API + textarea fallback for local file:// contexts.
   */
  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }

    const tempInput = document.createElement('textarea');
    tempInput.value = text;
    tempInput.setAttribute('readonly', '');
    tempInput.style.position = 'fixed';
    tempInput.style.opacity = '0';
    document.body.appendChild(tempInput);
    tempInput.select();
    document.execCommand('copy');
    document.body.removeChild(tempInput);
  }

  /**
   * Wire one-click copy buttons for email and phone chips.
   */
  function initCopyChips() {
    const copyButtons = document.querySelectorAll('[data-copy]');
    copyButtons.forEach((button) => {
      button.addEventListener('click', async () => {
        const value = button.getAttribute('data-copy');
        if (!value) return;

        try {
          await copyText(value);
          showToast(`Copied: ${value}`);
        } catch {
          showToast(`Contact: ${value}`);
        }
      });
    });
  }

  /**
   * Handle footer inquiry submission by launching a pre-filled mailto draft.
   */
  function initInquiryForm() {
    const form = document.getElementById('inquiry-form');
    const input = document.getElementById('inquiry-input');
    if (!form || !input) return;

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const message = input.value.trim();
      if (!message) {
        input.focus();
        showToast('Please enter your email or project note.');
        return;
      }

      const subject = encodeURIComponent('Portfolio Inquiry — Electrician / MEP Designer');
      const body = encodeURIComponent(
        `Hello Pranav,\n\n${message}\n\nSent from your portfolio website.`
      );
      window.location.href = `mailto:pa0282401@gmail.com?subject=${subject}&body=${body}`;
      showToast('Opening email draft to pa0282401@gmail.com');
      input.value = '';
    });
  }

  /**
   * Wire Print / Save CV button.
   */
  function initPrintButton() {
    const printBtn = document.getElementById('print-cv-btn');
    if (!printBtn) return;
    printBtn.addEventListener('click', () => {
      window.print();
    });
  }

  /**
   * Progressive scroll-reveal animations using IntersectionObserver.
   */
  function initScrollReveal() {
    const revealItems = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window) || revealItems.length === 0) return;

    document.documentElement.classList.add('js-enhanced');

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealItems.forEach((el) => observer.observe(el));
  }

  initSkillAccordions();
  initCopyChips();
  initInquiryForm();
  initPrintButton();
  initScrollReveal();
})();
