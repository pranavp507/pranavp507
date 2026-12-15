/* ==========================================================================
   PRANAV PP — Video Editor Portfolio Interactive Script
   ========================================================================== */

(() => {
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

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
   * Update top scroll progress indicator.
   */
  function initScrollProgress() {
    const bar = document.getElementById('scroll-progress');
    if (!bar) return;

    const update = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? Math.min(100, (window.scrollY / maxScroll) * 100) : 0;
      bar.style.width = `${pct.toFixed(1)}%`;
    };

    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  /**
   * Subtle 24fps timecode ticker in the hero HUD.
   */
  function initTimecode() {
    const el = document.getElementById('live-timecode');
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let frames = 24 * 24 + 12;
    window.setInterval(() => {
      frames = (frames + 6) % (24 * 60 * 60);
      const ff = String(frames % 24).padStart(2, '0');
      const totalSec = Math.floor(frames / 24);
      const ss = String(totalSec % 60).padStart(2, '0');
      const mm = String(Math.floor(totalSec / 60) % 60).padStart(2, '0');
      el.textContent = `00:${mm}:${ss}:${ff} • 4K DCI`;
    }, 250);
  }

  /**
   * Mobile navigation toggle.
   */
  function initMobileNav() {
    const toggle = document.getElementById('nav-toggle');
    const menu = document.getElementById('nav-menu');
    if (!toggle || !menu) return;

    const closeMenu = () => {
      menu.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    };

    toggle.addEventListener('click', () => {
      const open = menu.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });

    menu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });
  }

  /**
   * Category filtering for My Projects gallery.
   */
  function initProjectFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const cards = document.querySelectorAll('.project-card');
    if (filterButtons.length === 0 || cards.length === 0) return;

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const selected = btn.getAttribute('data-filter') || 'all';

        filterButtons.forEach((other) => {
          other.classList.remove('is-active');
          other.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-selected', 'true');

        cards.forEach((card) => {
          const category = card.getAttribute('data-category');
          const matches = selected === 'all' || category === selected;
          card.classList.toggle('is-hidden', !matches);
        });
      });
    });
  }

  /**
   * Interactive Watch Project Lightbox modal.
   */
  function initProjectModal() {
    const modal = document.getElementById('project-modal');
    if (!modal) return;

    const thumbImg = document.getElementById('modal-thumb');
    const catEl = document.getElementById('modal-category');
    const durEl = document.getElementById('modal-duration');
    const titleEl = document.getElementById('modal-title');
    const descEl = document.getElementById('modal-desc');
    const softEl = document.getElementById('modal-software');
    const techEl = document.getElementById('modal-techniques');
    const closeIcon = document.getElementById('modal-close');
    const closeBtn = document.getElementById('modal-close-btn');
    const inquireBtn = document.getElementById('modal-inquire');

    const closeModal = () => {
      modal.hidden = true;
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    };

    const openFromCard = (card) => {
      if (!card) return;
      const thumb = card.getAttribute('data-thumb') || '';
      const title = card.getAttribute('data-title') || '';
      const category = card.getAttribute('data-category') || '';
      const duration = card.getAttribute('data-duration') || '';
      const desc = card.getAttribute('data-description') || '';
      const software = card.getAttribute('data-software') || '';
      const techniques = card.getAttribute('data-techniques') || '';

      if (thumbImg) {
        thumbImg.src = thumb;
        thumbImg.alt = `${title} preview frame`;
      }
      if (catEl) catEl.textContent = category;
      if (durEl) durEl.textContent = duration;
      if (titleEl) titleEl.textContent = title;
      if (descEl) descEl.textContent = desc;
      if (softEl) softEl.textContent = software;
      if (techEl) techEl.textContent = techniques;

      modal.hidden = false;
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      closeIcon?.focus();
    };

    document.querySelectorAll('.project-card').forEach((card) => {
      card.querySelector('.btn-watch')?.addEventListener('click', () => openFromCard(card));
      card.querySelector('.project-thumb')?.addEventListener('click', () => openFromCard(card));
    });

    closeIcon?.addEventListener('click', closeModal);
    closeBtn?.addEventListener('click', closeModal);
    inquireBtn?.addEventListener('click', closeModal);

    modal.addEventListener('click', (event) => {
      if (event.target === modal) closeModal();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !modal.hidden) {
        closeModal();
      }
    });
  }

  /**
   * Copy text with Clipboard API + textarea fallback.
   */
  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }

    const temp = document.createElement('textarea');
    temp.value = text;
    temp.setAttribute('readonly', '');
    temp.style.position = 'fixed';
    temp.style.opacity = '0';
    document.body.appendChild(temp);
    temp.select();
    document.execCommand('copy');
    document.body.removeChild(temp);
  }

  function initCopyCards() {
    document.querySelectorAll('[data-copy]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const value = btn.getAttribute('data-copy');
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
   * Contact form handler launching a pre-filled mailto draft.
   */
  function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const name = document.getElementById('client-name')?.value.trim() || '';
      const email = document.getElementById('client-email')?.value.trim() || '';
      const projectType = document.getElementById('project-type')?.value || 'Video Editing';
      const brief = document.getElementById('project-brief')?.value.trim() || '';

      if (!name || !email || !brief) {
        showToast('Please complete all required fields.');
        return;
      }

      const subject = encodeURIComponent(`Video Editing Inquiry — ${projectType} (${name})`);
      const body = encodeURIComponent(
        `Hi Pranav,\n\nName: ${name}\nEmail: ${email}\nProject Type: ${projectType}\n\nProject Details:\n${brief}\n`
      );
      window.location.href = `mailto:pa0282401@gmail.com?subject=${subject}&body=${body}`;
      showToast('Opening email draft to pa0282401@gmail.com');
      form.reset();
    });
  }

  /**
   * Scroll-reveal sections progressively.
   */
  function initScrollReveal() {
    const items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window) || items.length === 0) return;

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
      { threshold: 0.1, rootMargin: '0px 0px -36px 0px' }
    );

    items.forEach((el) => observer.observe(el));
  }

  initScrollProgress();
  initTimecode();
  initMobileNav();
  initProjectFilters();
  initProjectModal();
  initCopyCards();
  initContactForm();
  initScrollReveal();
})();
