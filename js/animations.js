'use strict';

/**
 * Kavin P. — Animation Engine (GSAP + ScrollTrigger + Lenis)
 * Provides single-loop Lenis/GSAP synchronization, hero split-text reveal,
 * organic atmospheric lighting, and scroll-triggered section choreography.
 */
window.PortfolioAnimations = (function () {
  function splitHeadingText(headingEl) {
    if (!headingEl || headingEl.dataset.splitDone === 'true') return [];
    const text = headingEl.textContent.trim();
    headingEl.setAttribute('aria-label', text);
    headingEl.textContent = '';

    const chars = [];
    for (const ch of text) {
      const span = document.createElement('span');
      span.setAttribute('aria-hidden', 'true');
      if (ch === ' ') {
        span.className = 'split-space';
        span.textContent = ' ';
      } else {
        span.className = 'split-char';
        span.textContent = ch;
        chars.push(span);
      }
      headingEl.appendChild(span);
    }

    headingEl.dataset.splitDone = 'true';
    return chars;
  }

  function initSmoothScroll({ hasLenis, hasGSAP, prefersReduced, registerCleanup }) {
    if (!hasLenis || prefersReduced) return null;

    const lenis = new window.Lenis({
      duration: 1.08,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.4
    });

    if (hasGSAP) {
      const onScroll = () => window.ScrollTrigger.update();
      const onTick = (time) => lenis.raf(time * 1000);

      lenis.on('scroll', onScroll);
      window.gsap.ticker.add(onTick);
      window.gsap.ticker.lagSmoothing(0);

      registerCleanup(() => {
        lenis.off('scroll', onScroll);
        window.gsap.ticker.remove(onTick);
        lenis.destroy();
      });
    } else {
      let rafId = 0;
      const tick = (time) => {
        lenis.raf(time);
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);

      registerCleanup(() => {
        cancelAnimationFrame(rafId);
        lenis.destroy();
      });
    }

    return lenis;
  }

  function initHeroAndScroll({ hasGSAP, prefersReduced, registerCleanup }) {
    if (!hasGSAP || prefersReduced) return;

    const gsap = window.gsap;
    const headingEl = document.getElementById('hero-heading');
    const splitChars = splitHeadingText(headingEl);

    const ctx = gsap.context(() => {
      // 1. Hero Entrance Timeline
      const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      heroTl
        .from('[data-hero-anim="kicker"]', { y: 14, opacity: 0, duration: 0.45 })
        .from(
          splitChars,
          { y: 40, opacity: 0, duration: 0.64, stagger: 0.042 },
          '-=0.22'
        )
        .from(
          '[data-hero-anim="role"]',
          { y: 14, opacity: 0, duration: 0.42, stagger: 0.08 },
          '-=0.32'
        )
        .from(
          '[data-hero-anim="description"]',
          { y: 14, opacity: 0, duration: 0.52 },
          '-=0.24'
        )
        .from(
          '[data-hero-anim="cta"] .btn',
          { y: 16, opacity: 0, duration: 0.45, stagger: 0.12 },
          '-=0.28'
        )
        .from(
          '[data-hero-anim="pillars"]',
          { y: 12, opacity: 0, duration: 0.48 },
          '-=0.25'
        );

      // 2. Organic Atmospheric Glow Movement
      gsap.to('.atmosphere-layer--base', {
        scale: 1.05,
        opacity: 0.96,
        duration: 7.5,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut'
      });

      gsap.to('.atmosphere-layer--green', {
        x: 30,
        y: -14,
        scale: 1.04,
        duration: 10.5,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut'
      });

      gsap.to('.atmosphere-layer--cyan', {
        x: -28,
        y: -12,
        scale: 1.05,
        duration: 12.5,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut'
      });

      gsap.to('.atmosphere-layer--horizon', {
        scaleX: 1.06,
        opacity: 0.86,
        duration: 8.5,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut'
      });

      // 3. Section Rules
      gsap.utils.toArray('.section-rule-line').forEach((line) => {
        gsap.from(line, {
          scaleX: 0,
          duration: 0.85,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: line,
            start: 'top 90%',
            once: true
          }
        });
      });

      // 4. Section Headers
      gsap.utils.toArray('[data-reveal="header"]').forEach((header) => {
        gsap.from(header.children, {
          y: 22,
          opacity: 0,
          duration: 0.62,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: header,
            start: 'top 86%',
            once: true
          }
        });
      });

      // 5. Generic Upward Editorial Blocks
      gsap.utils.toArray('[data-reveal="up"]').forEach((block) => {
        gsap.from(block, {
          y: 24,
          opacity: 0,
          duration: 0.68,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: block,
            start: 'top 85%',
            once: true
          }
        });
      });

      // 6. Staggered Specialization Rows
      const specGroup = document.querySelector('[data-reveal="stagger-group"]');
      if (specGroup) {
        gsap.from('[data-reveal="stagger-item"]', {
          x: -16,
          opacity: 0,
          duration: 0.55,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: specGroup,
            start: 'top 84%',
            once: true
          }
        });
      }

      // 7. Education Spine Draw + Timeline Reveals
      const eduTimeline = document.getElementById('edu-timeline');
      const eduSpineFill = document.getElementById('edu-spine-fill');
      if (eduTimeline && eduSpineFill) {
        gsap.fromTo(
          eduSpineFill,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: eduTimeline,
              start: 'top 78%',
              end: 'bottom 68%',
              scrub: 0.5
            }
          }
        );
      }

      gsap.utils.toArray('[data-reveal="timeline"]').forEach((entry) => {
        gsap.from(entry, {
          y: 20,
          opacity: 0,
          duration: 0.58,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: entry,
            start: 'top 86%',
            once: true
          }
        });
      });

      // 8. Featured Project Split Entrances + Subtle Media Parallax
      gsap.utils.toArray('[data-reveal="project"]').forEach((project) => {
        const media = project.querySelector('.project-media');
        const body = project.querySelector('.project-body');

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: project,
            start: 'top 84%',
            once: true
          }
        });

        if (media) {
          tl.from(media, { y: 26, opacity: 0, duration: 0.65, ease: 'power3.out' });
        }
        if (body) {
          tl.from(
            body.children,
            { y: 18, opacity: 0, duration: 0.5, stagger: 0.06, ease: 'power3.out' },
            '-=0.4'
          );
        }

        if (media && window.innerWidth > 960) {
          gsap.fromTo(
            media.querySelector('img'),
            { yPercent: -3 },
            {
              yPercent: 3,
              ease: 'none',
              scrollTrigger: {
                trigger: project,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.6
              }
            }
          );
        }
      });
    });

    registerCleanup(() => ctx.revert());
  }

  return {
    initSmoothScroll,
    initHeroAndScroll
  };
})();
