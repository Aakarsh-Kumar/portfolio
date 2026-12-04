(() => {
  'use strict';

  const header = document.getElementById('site-header');
  const backToTop = document.getElementById('back-to-top');
  const navDesktop = document.getElementById('nav-desktop');
  const navIndicator = document.getElementById('nav-indicator');
  const navLinks = Array.from(document.querySelectorAll('.nav-link[data-nav]'));

  // Sticky header + back-to-top visibility
  const onScrollState = () => {
    const y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('is-scrolled', y > 24);
    if (backToTop) backToTop.classList.toggle('is-visible', y > 480);
  };
  window.addEventListener('scroll', onScrollState, { passive: true });
  onScrollState();

  // Sliding nav indicator
  const moveIndicator = (link) => {
    if (!navIndicator || !navDesktop || !link) return;
    const navRect = navDesktop.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    const left = linkRect.left - navRect.left;
    navIndicator.style.width = `${linkRect.width}px`;
    navIndicator.style.transform = `translateX(${left}px)`;
    navIndicator.classList.add('is-visible');
  };

  const sectionIds = navLinks.map((l) => l.getAttribute('data-nav'));
  const sections = sectionIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if (sections.length && 'IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const active = navLinks.find(
              (l) => l.getAttribute('data-nav') === entry.target.id
            );
            if (active) moveIndicator(active);
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );
    sections.forEach((sec) => navObserver.observe(sec));
  }

  window.addEventListener(
    'resize',
    () => {
      const active = navLinks.find((l) => {
        const sec = document.getElementById(l.getAttribute('data-nav'));
        if (!sec) return false;
        const r = sec.getBoundingClientRect();
        return r.top <= window.innerHeight * 0.4 && r.bottom >= window.innerHeight * 0.2;
      });
      if (active) moveIndicator(active);
    },
    { passive: true }
  );

  // Mobile drawer with focus trap
  const navToggle = document.getElementById('nav-toggle');
  const drawer = document.getElementById('mobile-drawer');
  const drawerClose = document.getElementById('drawer-close');

  const closeDrawer = () => {
    if (!drawer || !navToggle) return;
    drawer.classList.remove('is-open');
    document.body.classList.remove('menu-open');
    navToggle.setAttribute('aria-expanded', 'false');
    setTimeout(() => {
      if (!drawer.classList.contains('is-open')) drawer.hidden = true;
    }, 320);
    navToggle.focus();
  };

  const openDrawer = () => {
    if (!drawer || !navToggle) return;
    drawer.hidden = false;
    requestAnimationFrame(() => drawer.classList.add('is-open'));
    document.body.classList.add('menu-open');
    navToggle.setAttribute('aria-expanded', 'true');
    if (drawerClose) drawerClose.focus();
  };

  if (navToggle && drawer) {
    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      if (expanded) closeDrawer();
      else openDrawer();
    });

    if (drawerClose) drawerClose.addEventListener('click', closeDrawer);

    drawer.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', closeDrawer);
    });

    document.addEventListener('keydown', (e) => {
      if (!drawer.classList.contains('is-open')) return;
      if (e.key === 'Escape') {
        closeDrawer();
        return;
      }
      if (e.key === 'Tab') {
        const focusables = drawer.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  // Smooth role swap in hero
  const roleSwap = document.getElementById('hero-role-swap');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (roleSwap && !reducedMotion) {
    try {
      const roles = JSON.parse(roleSwap.dataset.roles || '[]');
      if (roles.length > 1) {
        let idx = 0;
        setInterval(() => {
          idx = (idx + 1) % roles.length;
          roleSwap.classList.add('is-swapping');
          setTimeout(() => {
            roleSwap.textContent = roles[idx];
            roleSwap.classList.remove('is-swapping');
          }, 210);
        }, 2800);
      }
    } catch (_) {
      // Ignore malformed JSON
    }
  }
})();
