'use strict';

/**
 * Kavin P. — Application Entry Point
 * Initializes icons, GSAP + ScrollTrigger, Lenis smooth scrolling, and UI controllers once.
 */
(function () {
  let initialized = false;
  const cleanupCallbacks = [];

  function registerCleanup(fn) {
    if (typeof fn === 'function') {
      cleanupCallbacks.push(fn);
    }
  }

  function teardown() {
    while (cleanupCallbacks.length) {
      const fn = cleanupCallbacks.pop();
      try {
        fn();
      } catch {
        // Ignore teardown issues on unload
      }
    }
    initialized = false;
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (initialized) return;
    initialized = true;

    if (typeof window.lucide !== 'undefined' && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
    const hasLenis = typeof window.Lenis !== 'undefined';

    if (hasGSAP && !prefersReduced) {
      document.documentElement.classList.add('has-gsap');
      window.gsap.registerPlugin(window.ScrollTrigger);
    }

    const anim = window.PortfolioAnimations;
    const ui = window.PortfolioInteractions;

    const lenis = anim
      ? anim.initSmoothScroll({ hasLenis, hasGSAP, prefersReduced, registerCleanup })
      : null;

    if (ui) {
      ui.initNavbarProgressAndTop(lenis, registerCleanup);
      ui.initAnchorRouting(lenis, registerCleanup);
      ui.initScrollSpy(registerCleanup);
      ui.initMobileMenu(registerCleanup);
      ui.initSkillMatrix(registerCleanup);
      ui.initExperienceFilter(registerCleanup);
      ui.initProjectModal(lenis, registerCleanup);
      ui.initCustomCursor({ prefersReduced, registerCleanup });
      ui.initContactAndFooter(registerCleanup);
    }

    if (anim) {
      anim.initHeroAndScroll({ hasGSAP, prefersReduced, registerCleanup });
    }

    if (hasGSAP && !prefersReduced) {
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
          window.ScrollTrigger.refresh();
        });
      }
      const onLoad = () => window.ScrollTrigger.refresh();
      window.addEventListener('load', onLoad, { once: true });
      registerCleanup(() => window.removeEventListener('load', onLoad));
    }

    window.addEventListener('pagehide', teardown, { once: true });
  });
})();
