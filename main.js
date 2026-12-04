(() => {
  const root = document.documentElement;
  const savedTheme = localStorage.getItem('portfolio-theme');
  if (savedTheme === 'dark' || savedTheme === 'light') {
    root.setAttribute('data-theme', savedTheme);
  }

  const themeToggle = document.getElementById('themeToggle');
  const syncThemeIcon = () => {
    if (!themeToggle) return;
    const isDark = root.getAttribute('data-theme') === 'dark';
    const icon = themeToggle.querySelector('i');
    if (icon) {
      icon.className = isDark ? 'fa-regular fa-sun' : 'fa-regular fa-moon';
    }
    themeToggle.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
  };
  syncThemeIcon();

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      localStorage.setItem('portfolio-theme', next);
      syncThemeIcon();
    });
  }

  // Mobile Menu
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Toast helper
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  const showToast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
  };

  // Interactive Research Pillar highlighting
  const pillarCards = document.querySelectorAll('.pillar-card');
  const researchCards = document.querySelectorAll('.research-card');
  const pubItems = document.querySelectorAll('.pub-item');
  const filterBanner = document.getElementById('filterBanner');
  const filterBannerLabel = document.getElementById('filterBannerLabel');
  const filterReset = document.getElementById('filterReset');

  let activeTopic = null;

  const applyTopicFilter = (topic, label) => {
    activeTopic = topic;

    pillarCards.forEach((card) => {
      const isActive = card.dataset.topic === topic;
      card.classList.toggle('active', isActive);
      card.setAttribute('aria-pressed', String(isActive));
    });

    const matchTopic = (el) => {
      if (!topic) return true;
      const topics = (el.dataset.topics || '').split(/\s+/).filter(Boolean);
      return topics.includes(topic);
    };

    researchCards.forEach((card) => {
      card.classList.toggle('dimmed', !matchTopic(card));
    });

    pubItems.forEach((item) => {
      item.classList.toggle('dimmed', !matchTopic(item));
    });

    if (filterBanner && filterBannerLabel) {
      if (topic) {
        filterBannerLabel.textContent = `Highlighting research & publications in: ${label}`;
        filterBanner.classList.add('visible');
      } else {
        filterBanner.classList.remove('visible');
      }
    }
  };

  pillarCards.forEach((card) => {
    card.addEventListener('click', () => {
      const topic = card.dataset.topic;
      const label = card.dataset.label || topic;
      if (activeTopic === topic) {
        applyTopicFilter(null, '');
      } else {
        applyTopicFilter(topic, label);
      }
    });
  });

  if (filterReset) {
    filterReset.addEventListener('click', () => applyTopicFilter(null, ''));
  }

  // Publication status tabs (All / Published / Accepted & In Press / Under Review)
  const pubTabs = document.querySelectorAll('.pub-tab');
  const pubGroups = document.querySelectorAll('.pub-group');
  pubTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const status = tab.dataset.status;
      pubTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });

      pubGroups.forEach((group) => {
        const show = status === 'all' || group.dataset.status === status;
        group.classList.toggle('hidden', !show);
      });
    });
  });

  // Abstract / Summary toggles
  document.querySelectorAll('.abstract-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('aria-controls');
      const box = targetId ? document.getElementById(targetId) : null;
      if (!box) return;
      const isOpen = box.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(isOpen));
      btn.innerHTML = isOpen
        ? '<i class="fa-solid fa-chevron-up"></i> Hide Summary'
        : '<i class="fa-solid fa-align-left"></i> Summary';
    });
  });

  // BibTeX copy
  document.querySelectorAll('.bibtex-copy').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const bib = btn.dataset.bibtex;
      if (!bib) return;
      try {
        await navigator.clipboard.writeText(bib);
        showToast('BibTeX citation copied to clipboard');
      } catch {
        const textarea = document.createElement('textarea');
        textarea.value = bib;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        textarea.remove();
        showToast('BibTeX citation copied to clipboard');
      }
    });
  });

  // Contact form async submission (Web3Forms)
  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');
  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;
      formStatus.textContent = 'Sending message...';

      try {
        const formData = new FormData(contactForm);
        const res = await fetch(contactForm.action, {
          method: 'POST',
          body: formData,
          headers: { Accept: 'application/json' },
        });
        if (res.ok) {
          contactForm.reset();
          formStatus.textContent = 'Thank you — your message has been sent.';
          showToast('Message delivered');
        } else {
          formStatus.textContent = 'Could not send via form. Please email shyamtripathi373@outlook.com directly.';
        }
      } catch {
        formStatus.textContent = 'Network issue. Please email shyamtripathi373@outlook.com directly.';
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  // Active nav highlight on scroll
  const sections = document.querySelectorAll('main section[id]');
  const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');
  if (sections.length && navAnchors.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navAnchors.forEach((a) => {
              a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
            });
          }
        });
      },
      { rootMargin: '-32% 0px -58% 0px' }
    );
    sections.forEach((sec) => observer.observe(sec));
  }
})();
