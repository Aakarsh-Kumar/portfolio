(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.getElementById('site-header');
  const railDots = Array.from(document.querySelectorAll('[data-rail]'));

  const enableReducedFallback = () => {
    document.body.classList.remove('story-active');
    document.body.classList.add('is-simple-mode');
    document.body.style.backgroundColor = '';
    if (typeof ScrollTrigger !== 'undefined') {
      ScrollTrigger.getAll().forEach((t) => t.kill());
    }
    if (typeof gsap !== 'undefined') {
      gsap.set(
        '.hero-title, [data-about-line], [data-about-edu], [data-about-principle], [data-work-slide], [data-work-chip], [data-journey-card], [data-toolkit-group], [data-toolkit-strip], [data-toolkit-cert], [data-award-row], [data-community-card], [data-interest-card]',
        { clearProps: 'all' }
      );
    }
  };

  // Fallback if reduced motion or GSAP failed to load
  if (
    reducedMotion ||
    typeof gsap === 'undefined' ||
    typeof ScrollTrigger === 'undefined'
  ) {
    enableReducedFallback();
    return;
  }

  document.body.classList.add('story-active');
  document.body.classList.remove('is-simple-mode');

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  // Header auto-hide on scroll down / show on scroll up
  let lastY = window.scrollY || 0;
  window.addEventListener(
    'scroll',
    () => {
      const y = window.scrollY || 0;
      if (header && !document.body.classList.contains('menu-open')) {
        if (y > 140 && y > lastY + 6) {
          header.classList.add('is-header-hidden');
        } else if (y < lastY - 6 || y < 80) {
          header.classList.remove('is-header-hidden');
        }
      }
      lastY = y;
    },
    { passive: true }
  );

  // Persistent Stage Shape States per Chapter
  const stageStates = {
    hello: {
      iso: { x: 0, y: 0, scale: 1, rotation: 0 },
      chip: { x: 0, y: 0, scale: 1, rotation: 0 },
      teal: { x: 0, y: 0, scale: 1, rotation: -18 },
      purple: { x: 0, y: 0, scale: 1, rotation: -22 },
      ring: { scale: 1, rotation: 0 }
    },
    about: {
      iso: { x: -720, y: -140, scale: 0.72, rotation: 18 },
      chip: { x: 260, y: -220, scale: 0.85, rotation: -12 },
      teal: { x: -640, y: 420, scale: 0.85, rotation: 12 },
      purple: { x: 140, y: -420, scale: 0.8, rotation: 16 },
      ring: { scale: 1.15, rotation: 35 }
    },
    work: {
      iso: { x: 210, y: -180, scale: 0.65, rotation: -25 },
      chip: { x: -740, y: 180, scale: 0.9, rotation: 14 },
      teal: { x: 220, y: 440, scale: 0.75, rotation: -8 },
      purple: { x: -820, y: -440, scale: 0.85, rotation: 24 },
      ring: { scale: 0.9, rotation: 75 }
    },
    experience: {
      iso: { x: -320, y: 260, scale: 0.7, rotation: 32 },
      chip: { x: 320, y: -260, scale: 0.8, rotation: -18 },
      teal: { x: -500, y: -40, scale: 0.9, rotation: 20 },
      purple: { x: 120, y: 120, scale: 0.85, rotation: -10 },
      ring: { scale: 1.25, rotation: 110 }
    },
    toolkit: {
      iso: { x: 240, y: 210, scale: 0.78, rotation: -14 },
      chip: { x: -690, y: -280, scale: 1.05, rotation: 8 },
      teal: { x: 160, y: -60, scale: 0.75, rotation: -28 },
      purple: { x: -760, y: 120, scale: 0.8, rotation: 14 },
      ring: { scale: 1.05, rotation: 145 }
    },
    recognition: {
      iso: { x: -700, y: 210, scale: 0.68, rotation: 22 },
      chip: { x: 260, y: 200, scale: 0.82, rotation: -20 },
      teal: { x: -240, y: 480, scale: 0.8, rotation: 8 },
      purple: { x: 80, y: -480, scale: 0.9, rotation: 28 },
      ring: { scale: 1.18, rotation: 185 }
    },
    interests: {
      iso: { x: 190, y: -220, scale: 0.85, rotation: -30 },
      chip: { x: -640, y: 220, scale: 0.9, rotation: 15 },
      teal: { x: -600, y: -60, scale: 0.85, rotation: -12 },
      purple: { x: 100, y: 80, scale: 0.82, rotation: -35 },
      ring: { scale: 1.0, rotation: 220 }
    },
    contact: {
      iso: { x: 260, y: 260, scale: 0.6, rotation: 15 },
      chip: { x: -720, y: -300, scale: 0.75, rotation: -15 },
      teal: { x: 220, y: -80, scale: 0.7, rotation: 12 },
      purple: { x: -820, y: 100, scale: 0.75, rotation: -18 },
      ring: { scale: 1.35, rotation: 260 }
    }
  };

  const applySceneAtmosphere = (sceneEl) => {
    if (!sceneEl) return;
    const key = sceneEl.getAttribute('data-scene');
    const bg = sceneEl.getAttribute('data-bg');
    if (bg) document.body.style.backgroundColor = bg;

    railDots.forEach((dot) => {
      dot.classList.toggle('is-active', dot.getAttribute('data-rail') === key);
    });

    const st = stageStates[key];
    if (!st) return;
    gsap.to('#stage-iso-box', { ...st.iso, duration: 0.9, ease: 'power3.out', overwrite: 'auto' });
    gsap.to('#stage-chip', { ...st.chip, duration: 0.9, ease: 'power3.out', overwrite: 'auto' });
    gsap.to('#stage-tube-teal', { ...st.teal, duration: 1.0, ease: 'power3.out', overwrite: 'auto' });
    gsap.to('#stage-tube-purple', { ...st.purple, duration: 1.0, ease: 'power3.out', overwrite: 'auto' });
    gsap.to('#stage-ring-outer, #stage-ring-inner', { ...st.ring, duration: 1.1, ease: 'power2.out', overwrite: 'auto' });
  };

  // Gentle soft-snap helper (inertia: false prevents mobile flings from skipping multiple slides)
  const softSnap = {
    snapTo: 'labelsDirectional',
    duration: { min: 0.22, max: 0.5 },
    delay: 0.12,
    inertia: false,
    ease: 'power2.out'
  };

  const mm = gsap.matchMedia();

  mm.add(
    {
      isDesktop: '(min-width: 960px)',
      isMobile: '(max-width: 959px)'
    },
    (context) => {
      const { isDesktop } = context.conditions;

      // 1. HELLO (Hero) scroll shrink + atmosphere
      const heroEl = document.getElementById('hero');
      ScrollTrigger.create({
        trigger: '#hero',
        start: 'top 60%',
        end: 'bottom 40%',
        onEnter: () => applySceneAtmosphere(heroEl),
        onEnterBack: () => applySceneAtmosphere(heroEl)
      });

      gsap.to('#hero .hero-title', {
        scale: 0.93,
        opacity: 0.7,
        scrollTrigger: {
          trigger: '#hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.8
        }
      });
      gsap.to('#scroll-hint', {
        opacity: 0,
        y: -12,
        scrollTrigger: {
          trigger: '#hero',
          start: 'top 60px',
          end: '+=160',
          scrub: true
        }
      });

      // 2. WHO I AM (About) — pinned on desktop, smooth scroll reveal on mobile so tall content never clips
      const aboutEl = document.getElementById('about');
      if (isDesktop) {
        const aboutTl = gsap.timeline({
          scrollTrigger: {
            trigger: '#about',
            start: 'top top',
            end: '+=55%',
            pin: true,
            scrub: 0.45,
            snap: softSnap,
            onEnter: () => applySceneAtmosphere(aboutEl),
            onEnterBack: () => applySceneAtmosphere(aboutEl)
          }
        });
        aboutTl
          .addLabel('bio')
          .from('[data-about-line]', { opacity: 0, y: 20, stagger: 0.2, duration: 0.45 })
          .addLabel('edu')
          .from('[data-about-edu]', { opacity: 0, y: 20, stagger: 0.18, duration: 0.4 })
          .addLabel('principles')
          .from('[data-about-principle]', { opacity: 0, y: 24, scale: 0.97, stagger: 0.18, duration: 0.4 })
          .addLabel('aboutEnd');
      } else {
        ScrollTrigger.create({
          trigger: '#about',
          start: 'top 65%',
          end: 'bottom 35%',
          onEnter: () => applySceneAtmosphere(aboutEl),
          onEnterBack: () => applySceneAtmosphere(aboutEl)
        });
        gsap.from('[data-about-line], [data-about-edu], [data-about-principle]', {
          opacity: 0,
          y: 20,
          stagger: 0.08,
          duration: 0.45,
          scrollTrigger: { trigger: '#about', start: 'top 75%', once: true }
        });
      }

      // 3. WHAT I BUILD (Selected Work) pinned slide-by-slide deck
      const workEl = document.getElementById('work');
      const slides = gsap.utils.toArray('[data-work-slide]');
      if (slides.length > 1) {
        gsap.set(slides.slice(1), {
          opacity: 0,
          clipPath: 'inset(0 0 0 100%)',
          pointerEvents: 'none'
        });

        const workTl = gsap.timeline({
          scrollTrigger: {
            trigger: '#work',
            start: 'top top',
            end: isDesktop ? `+=${slides.length * 40}%` : `+=${slides.length * 75}%`,
            pin: true,
            scrub: 0.5,
            snap: softSnap,
            onEnter: () => applySceneAtmosphere(workEl),
            onEnterBack: () => applySceneAtmosphere(workEl)
          }
        });

        slides.forEach((slide, idx) => {
          workTl.addLabel(`project-${idx}`);
          const chips = slide.querySelectorAll('[data-work-chip]');
          if (idx > 0) {
            const prev = slides[idx - 1];
            workTl
              .to(prev, { opacity: 0, scale: 0.96, pointerEvents: 'none', duration: 0.35 })
              .to(
                slide,
                {
                  opacity: 1,
                  clipPath: 'inset(0 0 0 0%)',
                  pointerEvents: 'auto',
                  duration: 0.5
                },
                '<0.1'
              );
          }
          if (chips.length) {
            workTl.from(chips, { opacity: 0, y: 10, stagger: 0.05, duration: 0.3 }, '<0.2');
          }
          workTl.to({}, { duration: 0.25 });
        });
        workTl.addLabel('workEnd');
      }

      // 4. THE JOURNEY (Experience) — 3D Isometric Career Staircase climb
      const expEl = document.getElementById('experience');
      const stairs = Array.from(document.querySelectorAll('[data-stair]'));
      const stairDetails = Array.from(document.querySelectorAll('[data-stair-detail]'));

      const setActiveStair = (idx) => {
        stairs.forEach((s, i) => {
          s.classList.toggle('is-active', i === idx);
          s.classList.toggle('is-climbed', i <= idx);
        });
        stairDetails.forEach((d, i) => {
          d.classList.toggle('is-active', i === idx);
        });
      };

      stairs.forEach((s, i) => {
        s.addEventListener('click', () => setActiveStair(i));
      });

      if (expEl && stairs.length) {
        if (isDesktop) {
          ScrollTrigger.create({
            trigger: '#experience',
            start: 'top top',
            end: '+=130%',
            pin: true,
            scrub: 0.35,
            onEnter: () => applySceneAtmosphere(expEl),
            onEnterBack: () => applySceneAtmosphere(expEl),
            onUpdate: (self) => {
              const idx = Math.min(stairs.length - 1, Math.floor(self.progress * stairs.length));
              setActiveStair(idx);
            }
          });
        } else {
          ScrollTrigger.create({
            trigger: '#experience',
            start: 'top 65%',
            end: 'bottom 35%',
            onEnter: () => applySceneAtmosphere(expEl),
            onEnterBack: () => applySceneAtmosphere(expEl)
          });
          stairDetails.forEach((detail, idx) => {
            ScrollTrigger.create({
              trigger: detail,
              start: 'top 65%',
              onEnter: () => setActiveStair(idx),
              onEnterBack: () => setActiveStair(idx)
            });
          });
        }
      }

      // 5. THE TOOLKIT — Step-by-step story animation: each layer drops in, wires into SHIPPED
      const toolkitEl = document.getElementById('toolkit');
      if (isDesktop) {
        const toolkitTl = gsap.timeline({
          scrollTrigger: {
            trigger: '#toolkit',
            start: 'top top',
            end: '+=110%',
            pin: true,
            scrub: 0.5,
            snap: softSnap,
            onEnter: () => applySceneAtmosphere(toolkitEl),
            onEnterBack: () => applySceneAtmosphere(toolkitEl)
          }
        });

        const steps = ['app', 'data', 'ai', 'cloud'];
        steps.forEach((key, idx) => {
          toolkitTl.addLabel(`step-${key}`);
          toolkitTl
            .from(`[data-iso-cube="${key}"]`, { opacity: 0, y: -22, scale: 0.86, duration: 0.35 })
            .from(`[data-iso-layer="${key}"]`, { opacity: 0, x: 28, duration: 0.35 }, '<')
            .to(`[data-iso-pipe="${key}"]`, { strokeDashoffset: 0, duration: 0.35 }, '<0.15');
        });

        toolkitTl
          .addLabel('shipped')
          .from('[data-puzzle-core]', { opacity: 0, scale: 0.72, y: 16, duration: 0.45, ease: 'back.out(1.6)' })
          .addLabel('strip')
          .from('[data-toolkit-strip]', { opacity: 0, y: 14, duration: 0.3 })
          .addLabel('certs')
          .from('[data-cert-tier]', { opacity: 0, y: 20, stagger: 0.14, duration: 0.35 })
          .from('[data-toolkit-cert]', { opacity: 0, y: 14, stagger: 0.08, duration: 0.3 }, '<0.1')
          .addLabel('toolkitEnd');
      } else {
        ScrollTrigger.create({
          trigger: '#toolkit',
          start: 'top 65%',
          end: 'bottom 35%',
          onEnter: () => applySceneAtmosphere(toolkitEl),
          onEnterBack: () => applySceneAtmosphere(toolkitEl)
        });
        gsap.to('[data-iso-pipe]', {
          strokeDashoffset: 0,
          stagger: 0.15,
          duration: 0.5,
          scrollTrigger: { trigger: '#toolkit', start: 'top 75%', once: true }
        });
        gsap.from('[data-iso-layer], [data-toolkit-strip], [data-toolkit-cert]', {
          opacity: 0,
          y: 20,
          stagger: 0.08,
          duration: 0.45,
          scrollTrigger: { trigger: '#toolkit', start: 'top 75%', once: true }
        });
      }

      // 6. PROOF OF WORK (Recognition & Community) — pinned on desktop, progressive reveal on mobile
      const recEl = document.getElementById('recognition');
      if (isDesktop) {
        const recTl = gsap.timeline({
          scrollTrigger: {
            trigger: '#recognition',
            start: 'top top',
            end: '+=50%',
            pin: true,
            scrub: 0.45,
            snap: softSnap,
            onEnter: () => applySceneAtmosphere(recEl),
            onEnterBack: () => applySceneAtmosphere(recEl)
          }
        });
        recTl
          .addLabel('awards')
          .from('[data-podium-pillar]', { opacity: 0, y: 24, stagger: 0.1, duration: 0.35 }, 0)
          .from('[data-award-row]', { opacity: 0, y: 16, stagger: 0.1, duration: 0.35 }, 0.08)
          .addLabel('community')
          .from('[data-community-card]', { opacity: 0, y: 24, scale: 0.97, duration: 0.4 })
          .addLabel('recEnd');
      } else {
        ScrollTrigger.create({
          trigger: '#recognition',
          start: 'top 65%',
          end: 'bottom 35%',
          onEnter: () => applySceneAtmosphere(recEl),
          onEnterBack: () => applySceneAtmosphere(recEl)
        });
        gsap.from('[data-podium-pillar], [data-award-row], [data-community-card]', {
          opacity: 0,
          y: 20,
          stagger: 0.08,
          duration: 0.45,
          scrollTrigger: { trigger: '#recognition', start: 'top 75%', once: true }
        });
      }

      // 7. BEYOND CODE (Interests) horizontal swipe
      const intEl = document.getElementById('interests');
      const intViewport = document.querySelector('.interests-viewport');
      const intTrack = document.getElementById('interests-track');
      if (intViewport && intTrack) {
        const getIntDist = () => {
          const pad = parseFloat(getComputedStyle(intViewport).paddingLeft) || 0;
          return Math.max(0, intTrack.scrollWidth - (intViewport.clientWidth - pad * 2));
        };
        const intTl = gsap.timeline({
          scrollTrigger: {
            trigger: '#interests',
            start: 'top top',
            end: () => `+=${Math.max(450, getIntDist() * 0.8)}`,
            pin: true,
            scrub: 0.45,
            invalidateOnRefresh: true,
            onEnter: () => applySceneAtmosphere(intEl),
            onEnterBack: () => applySceneAtmosphere(intEl)
          }
        });
        intTl.to(intTrack, { x: () => -getIntDist(), ease: 'none', duration: 1 });
      }

      // 8. LET'S TALK (Contact finale - unpinned, created last)
      const contactEl = document.getElementById('contact');
      if (contactEl) {
        ScrollTrigger.create({
          trigger: '#contact',
          start: 'top 55%',
          end: 'bottom bottom',
          refreshPriority: -1,
          onEnter: () => applySceneAtmosphere(contactEl),
          onEnterBack: () => applySceneAtmosphere(contactEl)
        });
      }

      ScrollTrigger.sort();
    }
  );

  // Smooth anchor scroll for chapter rail and nav links (avoids CSS scroll-behavior conflict with ScrollTrigger)
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const id = anchor.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const st = ScrollTrigger.getAll().find((t) => t.trigger === target && t.pin);
      const y = st ? st.start : target.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: y, behavior: 'smooth' });
    });
  });

  // Keyboard Tab-to-scene-scroll accessibility
  document.addEventListener('focusin', (e) => {
    const target = e.target;
    if (!target || typeof target.getBoundingClientRect !== 'function') return;
    const rect = target.getBoundingClientRect();
    if (rect.top < 0 || rect.bottom > window.innerHeight) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });

  // Refresh ScrollTrigger after fonts and images load
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }
  window.addEventListener('load', () => ScrollTrigger.refresh());
  window.addEventListener('orientationchange', () => {
    setTimeout(() => ScrollTrigger.refresh(), 250);
  });
})();
