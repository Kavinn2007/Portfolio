'use strict';

/**
 * Kavin P. — Interactive Systems Controller
 * Handles navigation, scroll spy, mobile menu, scroll progress, back-to-top,
 * interactive skill matrix, project modals, experience filters, custom cursor,
 * clipboard copy, and contact form validation.
 */
window.PortfolioInteractions = (function () {
  const PROJECT_DATA = {
    medimind: {
      kicker: '01 // HEALTH TECH',
      title: 'MEDIMIND — Health Wallet',
      summary: 'Digital health record management and emergency assistance platform.',
      image: 'assets/images/medimind.svg',
      imageAlt: 'MEDIMIND Health Wallet system schematic',
      problem:
        'Fragmented patient medical histories delay critical clinical triage and emergency interventions.',
      innovation:
        'Structured digital health wallet pairing longitudinal clinical records with rapid emergency-ready patient summaries.',
      architecture:
        'Designed with a React client interface backed by FastAPI REST endpoints and relational persistence in PostgreSQL / Supabase.',
      tech: ['React', 'FastAPI', 'PostgreSQL', 'Supabase'],
      status: 'Project Prototype — Repository & live deployment URLs not published yet'
    },
    'agro-ai': {
      kicker: '02 // AGRICULTURAL VISION',
      title: 'AGRO AI — Plant Disease Detection',
      summary: 'Deep learning plant pathology classification powered by MobileNetV3.',
      image: 'assets/images/agro-ai.svg',
      imageAlt: 'AGRO AI plant disease detection schematic',
      problem:
        'Delayed visual diagnosis of leaf infections leads to preventable crop damage in field conditions.',
      innovation:
        'Compact MobileNetV3 convolutional classification pipeline tuned for efficient inference on low-compute devices.',
      architecture:
        'Trained in PyTorch using curated agricultural leaf imagery with streamlined preprocessing for mobile and edge deployment.',
      tech: ['Python', 'PyTorch', 'Computer Vision', 'Deep Learning'],
      status: 'ML Engineering Project — Repository URL not published yet'
    },
    'trace-ai': {
      kicker: '03 // FINTECH / AML',
      title: 'TRACE-AI — Financial Fraud Detection',
      summary: 'Financial fraud detection and anti-money laundering (AML) intelligence platform.',
      image: 'assets/images/trace-ai.svg',
      imageAlt: 'TRACE-AI financial fraud detection schematic',
      problem:
        'Static threshold rules produce excessive false positives while missing multi-hop anomalous transaction flows.',
      innovation:
        'ML-based anomaly scoring combined with structured investigative triage and auditable transaction trails.',
      architecture:
        'Python machine learning scoring engine orchestrated via FastAPI services and backed by PostgreSQL audit tables.',
      tech: ['Python', 'Machine Learning', 'FastAPI', 'PostgreSQL'],
      status: 'FinTech & AML Prototype — Repository URL not published yet'
    },
    'resq-link': {
      kicker: '04 // EDGE AUDIO & EMBEDDED',
      title: 'RESQ-LINK — Offline Voice Activation for Edge Devices',
      summary: 'Low-latency offline voice command triggering engineered for constrained edge hardware.',
      image: 'assets/images/resq-link.svg',
      imageAlt: 'RESQ-LINK offline edge voice activation schematic',
      problem:
        'Cloud-dependent voice interfaces fail in offline zones, emergencies, and bandwidth-constrained hardware environments.',
      innovation:
        'On-device acoustic wake-word activation running locally on microcontroller hardware without network dependency.',
      architecture:
        'Deterministic C firmware and lightweight signal-processing pipeline tailored for ESP32-class embedded nodes.',
      tech: ['ESP32', 'C', 'Embedded Systems', 'Edge AI'],
      status: 'Embedded Edge Prototype — Repository URL not published yet'
    }
  };

  let toastTimer = null;

  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 3200);
  }

  function initNavbarProgressAndTop(lenis, registerCleanup) {
    const navbar = document.querySelector('.navbar');
    const progressBar = document.getElementById('scroll-progress-bar');
    const backToTop = document.getElementById('back-to-top');

    const updateScrollUI = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, scrollTop / maxScroll));

      if (navbar) navbar.classList.toggle('is-scrolled', scrollTop > 24);
      if (progressBar) progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
      if (backToTop) backToTop.hidden = scrollTop < 520;
    };

    const onBackToTop = () => {
      if (lenis) {
        lenis.scrollTo(0);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };

    updateScrollUI();
    window.addEventListener('scroll', updateScrollUI, { passive: true });
    if (backToTop) backToTop.addEventListener('click', onBackToTop);

    registerCleanup(() => {
      window.removeEventListener('scroll', updateScrollUI);
      if (backToTop) backToTop.removeEventListener('click', onBackToTop);
    });
  }

  function initAnchorRouting(lenis, registerCleanup) {
    const anchors = Array.from(document.querySelectorAll('a[href^="#"]'));
    const onAnchorClick = (event) => {
      const hash = event.currentTarget.getAttribute('href');
      if (!hash || hash === '#') return;
      const target = document.querySelector(hash);
      if (!target) return;
      event.preventDefault();
      if (lenis) {
        lenis.scrollTo(target, { offset: -86 });
      } else {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    anchors.forEach((a) => a.addEventListener('click', onAnchorClick));
    registerCleanup(() => anchors.forEach((a) => a.removeEventListener('click', onAnchorClick)));
  }

  function initScrollSpy(registerCleanup) {
    const navList = document.getElementById('primary-nav-links');
    const indicator = document.getElementById('nav-indicator');
    const desktopLinks = Array.from(document.querySelectorAll('.nav-link'));
    const allLinks = Array.from(document.querySelectorAll('.nav-link, .mobile-nav-link'));
    const sectionIds = ['home', 'about', 'education', 'skills', 'projects', 'experience', 'contact'];
    const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);

    if (!sections.length) return;

    const moveIndicator = (target) => {
      if (!indicator || !navList || !target) return;
      if (window.innerWidth <= 960) {
        indicator.classList.remove('is-ready');
        return;
      }
      const listRect = navList.getBoundingClientRect();
      const linkRect = target.getBoundingClientRect();
      indicator.style.width = `${Math.round(linkRect.width)}px`;
      indicator.style.transform = `translateX(${Math.round(linkRect.left - listRect.left)}px)`;
      indicator.classList.add('is-ready');
    };

    let currentActive = sections[0].id;

    const setActive = (id) => {
      currentActive = id;
      allLinks.forEach((link) => {
        link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
      });
      moveIndicator(desktopLinks.find((link) => link.classList.contains('active')));
    };

    const onScroll = () => {
      const marker = window.scrollY + 210;
      let matched = sections[0].id;
      for (const sec of sections) {
        if (sec.offsetTop <= marker) matched = sec.id;
      }
      if (matched !== currentActive || !indicator?.classList.contains('is-ready')) {
        setActive(matched);
      }
    };

    const onResize = () => {
      moveIndicator(desktopLinks.find((link) => link.classList.contains('active')));
    };

    setActive(sections[0].id);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    registerCleanup(() => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    });
  }

  function initMobileMenu(registerCleanup) {
    const toggleBtn = document.getElementById('menu-toggle');
    const drawer = document.getElementById('mobile-menu');
    if (!toggleBtn || !drawer) return;

    let closeTimer = null;

    const openDrawer = () => {
      if (closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = null;
      }
      drawer.hidden = false;
      toggleBtn.setAttribute('aria-expanded', 'true');
      toggleBtn.setAttribute('aria-label', 'Close navigation menu');
      requestAnimationFrame(() => drawer.classList.add('is-open'));
    };

    const closeDrawer = () => {
      if (drawer.hidden) return;
      drawer.classList.remove('is-open');
      toggleBtn.setAttribute('aria-expanded', 'false');
      toggleBtn.setAttribute('aria-label', 'Open navigation menu');
      closeTimer = setTimeout(() => {
        if (!drawer.classList.contains('is-open')) drawer.hidden = true;
      }, 230);
    };

    const onToggle = () => {
      if (toggleBtn.getAttribute('aria-expanded') === 'true') closeDrawer();
      else openDrawer();
    };

    const onKeyDown = (event) => {
      if (event.key === 'Escape' && toggleBtn.getAttribute('aria-expanded') === 'true') {
        closeDrawer();
        toggleBtn.focus();
      }
    };

    const onDocClick = (event) => {
      const header = document.querySelector('.site-header');
      if (toggleBtn.getAttribute('aria-expanded') === 'true' && header && !header.contains(event.target)) {
        closeDrawer();
      }
    };

    const onResize = () => {
      if (window.innerWidth > 960 && toggleBtn.getAttribute('aria-expanded') === 'true') closeDrawer();
    };

    const drawerLinks = Array.from(drawer.querySelectorAll('a'));
    toggleBtn.addEventListener('click', onToggle);
    drawerLinks.forEach((link) => link.addEventListener('click', closeDrawer));
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('click', onDocClick);
    window.addEventListener('resize', onResize, { passive: true });

    registerCleanup(() => {
      if (closeTimer) clearTimeout(closeTimer);
      toggleBtn.removeEventListener('click', onToggle);
      drawerLinks.forEach((link) => link.removeEventListener('click', closeDrawer));
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('click', onDocClick);
      window.removeEventListener('resize', onResize);
    });
  }

  function initSkillMatrix(registerCleanup) {
    const filterBtns = Array.from(document.querySelectorAll('[data-skill-filter]'));
    const rows = Array.from(document.querySelectorAll('[data-skill-cat]'));
    const nodes = Array.from(document.querySelectorAll('.skill-node'));
    const kickerEl = document.getElementById('inspector-kicker');
    const textEl = document.getElementById('inspector-text');

    if (!filterBtns.length || !rows.length) return;

    const DEFAULT_KICKER = 'ALL DOMAINS ACTIVE';
    const DEFAULT_TEXT =
      'Full-spectrum stack spanning low-level C and ESP32 hardware, PyTorch vision models, FastAPI/Node.js services, React interfaces, and cloud data stores.';

    const setInspector = (kicker, text) => {
      if (kickerEl) kickerEl.textContent = kicker;
      if (textEl) textEl.textContent = text;
    };

    const onFilterClick = (event) => {
      const btn = event.currentTarget;
      const cat = btn.getAttribute('data-skill-filter');

      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });

      rows.forEach((row) => {
        const match = cat === 'all' || row.getAttribute('data-skill-cat') === cat;
        row.hidden = !match;
      });

      if (cat === 'all') {
        setInspector(DEFAULT_KICKER, DEFAULT_TEXT);
      } else {
        const targetRow = rows.find((r) => r.getAttribute('data-skill-cat') === cat);
        const title = targetRow?.querySelector('.skill-cat-title')?.textContent || cat.toUpperCase();
        const desc = targetRow?.getAttribute('data-cat-desc') || DEFAULT_TEXT;
        setInspector(`DOMAIN // ${title.toUpperCase()}`, desc);
      }

      if (typeof window.ScrollTrigger !== 'undefined') {
        window.ScrollTrigger.refresh();
      }
    };

    const onNodeInspect = (event) => {
      const node = event.currentTarget;
      nodes.forEach((n) => n.classList.remove('is-selected'));
      node.classList.add('is-selected');
      const skillName = node.getAttribute('data-skill') || node.textContent;
      const note = node.getAttribute('data-note') || '';
      setInspector(`CAPABILITY // ${skillName.toUpperCase()}`, note);
    };

    filterBtns.forEach((btn) => btn.addEventListener('click', onFilterClick));
    nodes.forEach((node) => {
      node.addEventListener('click', onNodeInspect);
      node.addEventListener('mouseenter', onNodeInspect);
      node.addEventListener('focus', onNodeInspect);
    });

    registerCleanup(() => {
      filterBtns.forEach((btn) => btn.removeEventListener('click', onFilterClick));
      nodes.forEach((node) => {
        node.removeEventListener('click', onNodeInspect);
        node.removeEventListener('mouseenter', onNodeInspect);
        node.removeEventListener('focus', onNodeInspect);
      });
    });
  }

  function initExperienceFilter(registerCleanup) {
    const btns = Array.from(document.querySelectorAll('[data-exp-filter]'));
    const items = Array.from(document.querySelectorAll('[data-exp-status]'));
    if (!btns.length || !items.length) return;

    const onFilter = (event) => {
      const btn = event.currentTarget;
      const mode = btn.getAttribute('data-exp-filter');

      btns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });

      items.forEach((item) => {
        const match = mode === 'all' || item.getAttribute('data-exp-status') === mode;
        item.hidden = !match;
      });

      if (typeof window.ScrollTrigger !== 'undefined') {
        window.ScrollTrigger.refresh();
      }
    };

    btns.forEach((btn) => btn.addEventListener('click', onFilter));
    registerCleanup(() => btns.forEach((btn) => btn.removeEventListener('click', onFilter)));
  }

  function initProjectModal(lenis, registerCleanup) {
    const modal = document.getElementById('project-modal');
    const panel = document.getElementById('modal-panel');
    const closeBtn = document.getElementById('modal-close');
    const kickerEl = document.getElementById('modal-kicker');
    const imageEl = document.getElementById('modal-image');
    const titleEl = document.getElementById('modal-title');
    const summaryEl = document.getElementById('modal-summary');
    const problemEl = document.getElementById('modal-problem');
    const innovationEl = document.getElementById('modal-innovation');
    const archEl = document.getElementById('modal-architecture');
    const techEl = document.getElementById('modal-tech');
    const statusEl = document.getElementById('modal-status');

    if (!modal || !closeBtn) return;

    let lastTrigger = null;

    const openModal = (id, triggerEl) => {
      const proj = PROJECT_DATA[id];
      if (!proj) return;

      lastTrigger = triggerEl || null;
      kickerEl.textContent = proj.kicker;
      imageEl.src = proj.image;
      imageEl.alt = proj.imageAlt;
      titleEl.textContent = proj.title;
      summaryEl.textContent = proj.summary;
      problemEl.textContent = proj.problem;
      innovationEl.textContent = proj.innovation;
      archEl.textContent = proj.architecture;
      statusEl.textContent = proj.status;

      techEl.innerHTML = '';
      proj.tech.forEach((item) => {
        const li = document.createElement('li');
        li.textContent = item;
        techEl.appendChild(li);
      });

      modal.hidden = false;
      document.body.style.overflow = 'hidden';
      if (lenis) lenis.stop();

      if (
        typeof window.gsap !== 'undefined' &&
        panel &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        window.gsap.fromTo(
          panel,
          { y: 18, scale: 0.97, opacity: 0 },
          { y: 0, scale: 1, opacity: 1, duration: 0.28, ease: 'power3.out' }
        );
      }

      closeBtn.focus();
    };

    const closeModal = () => {
      if (modal.hidden) return;
      modal.hidden = true;
      document.body.style.overflow = '';
      if (lenis) lenis.start();
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
    };

    const triggers = Array.from(document.querySelectorAll('[data-project-open]'));
    const onTriggerClick = (event) => {
      const btn = event.currentTarget;
      openModal(btn.getAttribute('data-project-open'), btn);
    };

    const onBackdropClick = (event) => {
      if (event.target === modal) closeModal();
    };

    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !modal.hidden) closeModal();
    };

    triggers.forEach((btn) => btn.addEventListener('click', onTriggerClick));
    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', onBackdropClick);
    document.addEventListener('keydown', onKeyDown);

    registerCleanup(() => {
      triggers.forEach((btn) => btn.removeEventListener('click', onTriggerClick));
      closeBtn.removeEventListener('click', closeModal);
      modal.removeEventListener('click', onBackdropClick);
      document.removeEventListener('keydown', onKeyDown);
    });
  }

  function initCustomCursor({ prefersReduced, registerCleanup }) {
    const aura = document.getElementById('cursor-aura');
    if (!aura || prefersReduced) return;

    const isDesktopFine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!isDesktopFine) return;

    let rafId = 0;
    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let running = false;

    const render = () => {
      currentX += (targetX - currentX) * 0.22;
      currentY += (targetY - currentY) * 0.22;
      aura.style.transform = `translate3d(${(currentX - aura.offsetWidth / 2).toFixed(1)}px, ${(currentY - aura.offsetHeight / 2).toFixed(1)}px, 0)`;

      if (Math.abs(targetX - currentX) > 0.2 || Math.abs(targetY - currentY) > 0.2) {
        rafId = requestAnimationFrame(render);
      } else {
        running = false;
      }
    };

    const onMove = (event) => {
      targetX = event.clientX;
      targetY = event.clientY;
      aura.classList.add('is-active');

      const interactive = event.target.closest('a, button, input, textarea, [role="tab"]');
      aura.classList.toggle('is-interactive', Boolean(interactive));

      if (!running) {
        running = true;
        rafId = requestAnimationFrame(render);
      }
    };

    const onLeave = () => {
      aura.classList.remove('is-active');
    };

    document.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    registerCleanup(() => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    });
  }

  function initContactAndFooter(registerCleanup) {
    const yearEl = document.getElementById('copyright-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }

    const copyBtn = document.getElementById('copy-email-btn');
    if (copyBtn) {
      const onCopy = async () => {
        const email = copyBtn.getAttribute('data-copy');
        if (!email) return;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(email);
          } else {
            const tmp = document.createElement('input');
            tmp.value = email;
            document.body.appendChild(tmp);
            tmp.select();
            document.execCommand('copy');
            document.body.removeChild(tmp);
          }
          copyBtn.textContent = 'Copied';
          showToast(`Copied ${email} to clipboard.`);
          setTimeout(() => {
            copyBtn.textContent = 'Copy';
          }, 1800);
        } catch {
          showToast(`Email placeholder: ${email}`);
        }
      };

      copyBtn.addEventListener('click', onCopy);
      registerCleanup(() => copyBtn.removeEventListener('click', onCopy));
    }

    const form = document.getElementById('contact-form');
    const feedback = document.getElementById('form-feedback');
    if (form && feedback) {
      const onSubmit = (event) => {
        event.preventDefault();
        const name = form.elements.name.value.trim();
        const email = form.elements.email.value.trim();
        const message = form.elements.message.value.trim();

        feedback.className = 'form-feedback mono';

        if (!name || !email || !message) {
          feedback.textContent = 'Please complete Name, Email, and Message before submitting.';
          feedback.classList.add('is-error');
          return;
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(email)) {
          feedback.textContent = 'Please enter a valid email address.';
          feedback.classList.add('is-error');
          return;
        }

        feedback.textContent =
          'Validated locally. No email backend is configured on this static build—please connect via GitHub, LinkedIn, or direct email.';
        feedback.classList.add('is-success');
        showToast('Form validated locally (no external mail server configured).');
      };

      form.addEventListener('submit', onSubmit);
      registerCleanup(() => form.removeEventListener('submit', onSubmit));
    }
  }

  return {
    initNavbarProgressAndTop,
    initAnchorRouting,
    initScrollSpy,
    initMobileMenu,
    initSkillMatrix,
    initExperienceFilter,
    initProjectModal,
    initCustomCursor,
    initContactAndFooter
  };
})();
