# Story Notes: Scroll-Driven Portfolio Architecture

## 1. Scene List & Scroll Lengths
All 8 chapters are rendered semantically in reading order from `data/portfolio.json` and enhanced by GSAP + ScrollTrigger (`static/js/story.js` + `static/css/story.css`).

| # | Scene (`data-scene`) | Behavior | Scroll Length (Desktop / Mobile) | Background |
|---|---|---|---|---|
| 01 | `hello` (`#hero`) | Headline mask entrance, role ticker, scroll hint; headline gently shrinks on scroll | `100svh` (unpinned transition) | `#EFFBF8` |
| 02 | `about` (`#about`) | Pinned: bio lines -> education/availability -> 3 principles | `+=150%` / `+=115%` | `#FFFFFF` |
| 03 | `work` (`#work`) | Pinned 5-slide deck: Connextaa -> HALO -> Prism Live RAG -> HydroSense -> Industry & Earlier Builds | `+=475%` / `+=375%` (~95% per slide) | `#E2F7F9` |
| 04 | `experience` (`#experience`) | Pinned chronological horizontal timeline (Niramaya 2025 -> StudAI One -> SHINE -> NIT Raipur -> Apollo Tyres -> Fidelity "What's next") | Dynamic (`trackWidth * 1.15`, min `900px`) | `#EFFBF8` |
| 05 | `toolkit` (`#toolkit`) | Pinned: 4 skill groups -> core-stack strip -> certification badges | `+=160%` / `+=120%` | `#FFFFFF` |
| 06 | `recognition` (`#recognition`) | Pinned: chronological awards (Dec 2024 -> Oct 2026 + Samsung PRISM "Participation") -> community card | `+=150%` / `+=115%` | `#F4EEFF` |
| 07 | `interests` (`#interests`) | Pinned horizontal swipe of 5 interest cards driven by vertical scroll | Dynamic (`trackWidth * 1.15`, min `700px`) | `#E2F7F9` |
| 08 | `contact` (`#contact`) | **Unpinned** full-bleed dark-ink finale with contact form, reCAPTCHA, and `mailto:` fallback | Natural height | `#0B0B0F` |

## 2. Continuity System
- **Persistent Stage (`#story-stage`)**: Fixed behind content (`z-index: 0`, `aria-hidden="true"`). Holds the banner's isometric cube, hollow teal/purple tubes, pixel chip, and orbit rings. Entering each `[data-scene]` animates these same SVG groups via `stageStates` in `static/js/story.js`.
- **Background Interpolation**: Each `[data-scene]` carries `data-bg`; `applySceneAtmosphere()` smoothly transitions `body.style.backgroundColor`.
- **Chapter Rail (`#chapter-rail`)**: Fixed right rail (desktop) / bottom pill (mobile) synced with active `[data-scene]` and clickable for smooth anchor navigation.

## 3. How to Add or Reorder a Scene
1. Add or reorder the partial include in `templates/index.html`.
2. Ensure the `<section>` has `class="section scene"`, `data-scene="<key>"`, `data-chapter="<num>"`, `data-chapter-label="<Label>"`, and `data-bg="<hex>"`.
3. Add a matching entry in `stageStates` in `static/js/story.js` and a link in `#chapter-rail` in `templates/base.html`.

## 4. Fallbacks & Accessibility
- **`prefers-reduced-motion: reduce`**, **no-JS**, **GSAP load failure**, or clicking **"Simple view"** (`#story-mode-toggle`, persisted in `sessionStorage`): `enableSimpleFallback()` removes `body.story-active`, adds `body.is-simple-mode`, kills all ScrollTriggers, and clears inline GSAP props so all sections render as a standard stacked page.
- **Keyboard**: `focusin` listener scrolls any off-screen focused element into view; `#chapter-rail` dots and "Skip to contact" link are keyboard accessible.

## 5. How to Tweak Timing
- **Scrub smoothness**: Adjust `scrub: 0.8` in `static/js/story.js` (higher = smoother/laggier, lower = tighter).
- **Soft snap**: Adjust `softSnap` (`duration: { min: 0.2, max: 0.55 }`, `delay: 0.08`).
- **Scroll budget**: Adjust the `end` multipliers (`+=150%`, `slides.length * 95%`, etc.) inside `mm.add(...)` in `static/js/story.js`.
