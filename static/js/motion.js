(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Branded Intro Overlay (once per session)
  const intro = document.getElementById('intro-overlay');
  const finishIntro = () => {
    if (intro) intro.classList.add('is-done');
    document.body.classList.add('hero-ready');
    try {
      sessionStorage.setItem('ak_intro_seen', '1');
    } catch (_) {}
  };

  if (reducedMotion || !intro) {
    if (intro) intro.remove();
    document.body.classList.add('hero-ready');
  } else {
    let seen = false;
    try {
      seen = sessionStorage.getItem('ak_intro_seen') === '1';
    } catch (_) {}

    if (seen) {
      intro.remove();
      document.body.classList.add('hero-ready');
    } else {
      const timer = setTimeout(finishIntro, 260);
      intro.addEventListener('click', () => {
        clearTimeout(timer);
        finishIntro();
      });
    }
  }

  // Scroll Progress Bar + Timeline Rail Draw (rAF throttled)
  const progressBar = document.getElementById('scroll-progress');
  const timeline = document.getElementById('experience-timeline');
  const timelineFill = document.getElementById('timeline-rail-fill');
  let ticking = false;

  const updateScrollVisuals = () => {
    ticking = false;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar && docHeight > 0) {
      const ratio = Math.min(1, Math.max(0, window.scrollY / docHeight));
      progressBar.style.transform = `scaleX(${ratio})`;
    }

    if (timeline && timelineFill) {
      const rect = timeline.getBoundingClientRect();
      const viewMid = window.innerHeight * 0.68;
      const progress = Math.min(1, Math.max(0, (viewMid - rect.top) / rect.height));
      timelineFill.style.transform = `scaleY(${progress})`;
    }
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateScrollVisuals);
      }
    },
    { passive: true }
  );
  updateScrollVisuals();

  // Scroll Reveal Observer
  const revealEls = document.querySelectorAll('[data-reveal]');
  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-revealed'));
  } else {
    const revealObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            if (entry.target.hasAttribute('data-timeline-item')) {
              entry.target.classList.add('is-active');
            }
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => revealObs.observe(el));
  }

  // Pause off-screen animations
  const animStages = document.querySelectorAll('.hero-stage, .project-visual');
  if (!reducedMotion && 'IntersectionObserver' in window) {
    const stageObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle('is-offscreen', !entry.isIntersecting);
      });
    });
    animStages.forEach((el) => stageObs.observe(el));
  }

  // Metric Count-Up (respects decimals & suffixes like 350+, 80.9%, 122k)
  const counters = document.querySelectorAll('[data-count]');
  const animateCount = (el) => {
    const raw = el.getAttribute('data-count') || '';
    const match = raw.match(/^(\d+(?:\.\d+)?)(.*)$/);
    if (!match) return;
    const target = parseFloat(match[1]);
    const suffix = match[2] || '';
    const decimals = (match[1].split('.')[1] || '').length;
    const duration = 900;
    const start = performance.now();

    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = (target * eased).toFixed(decimals);
      el.textContent = `${val}${suffix}`;
      if (t < 1) requestAnimationFrame(step);
      else el.textContent = raw;
    };
    requestAnimationFrame(step);
  };

  if (!reducedMotion && 'IntersectionObserver' in window) {
    const countObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    counters.forEach((c) => countObs.observe(c));
  }

  // Desktop-only pointer parallax, magnetic buttons & gentle 3D tilt
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  if (!reducedMotion && finePointer) {
    const heroStage = document.querySelector('.hero-stage');
    const parallaxLayers = document.querySelectorAll('[data-parallax]');
    if (heroStage && parallaxLayers.length) {
      heroStage.addEventListener('mousemove', (e) => {
        const rect = heroStage.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        parallaxLayers.forEach((layer) => {
          const depth = parseFloat(layer.getAttribute('data-parallax')) || 8;
          layer.style.transform = `translate3d(${nx * depth}px, ${ny * depth}px, 0)`;
        });
      });
      heroStage.addEventListener('mouseleave', () => {
        parallaxLayers.forEach((layer) => {
          layer.style.transform = 'translate3d(0, 0, 0)';
        });
      });
    }

    document.querySelectorAll('[data-magnetic]').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        const dx = ((e.clientX - r.left) / r.width - 0.5) * 6;
        const dy = ((e.clientY - r.top) / r.height - 0.5) * 6;
        btn.style.transform = `translate(${dx}px, ${dy}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }
})();
