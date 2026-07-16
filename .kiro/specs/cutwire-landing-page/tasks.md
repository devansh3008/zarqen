# Implementation Plan: CUTWIRE Landing Page

## Overview

This plan builds the CUTWIRE single-page marketing site as static **HTML + Tailwind CSS + vanilla JavaScript**, exactly as specified in the design. Work proceeds in dependency order: project scaffold and design tokens first, then base styles and the semantic HTML skeleton, then per-section markup, then the JavaScript behavior modules, and finally automated verification of the design's correctness properties.

All copy comes verbatim from `absoulute_content.md`. Every credibility claim stays generic and honest — no fabricated CVE identifiers, customer names, or third-party logos. Every "Book Free Security Review" control carries `data-book` and routes to the single `CALENDLY_URL`; the "$2,500" qualifier appears in exactly the Hero, Services, and Final CTA sections.

## Tasks

- [x] 1. Project foundation and design tokens
  - [x] 1.1 Scaffold project files, folders, and assets
    - Create `index.html`, `styles/tailwind.css`, `tailwind.config.js`, and empty ES-module stubs in `js/`: `main.js`, `motion.js`, `canvasWire.js`, `textScramble.js`, `reveal.js`, `accordion.js`, `modal.js`, `ticker.js`, `announcement.js`, `nav.js`
    - Add `assets/` with a self-made SVG wordmark and a favicon (no fabricated third-party logos)
    - In `index.html` `<head>`, wire the Tailwind Play CDN with an inline `tailwind.config` for zero-build dev, and add a comment documenting the production compile path (`npx tailwindcss -i styles/tailwind.css -o styles/main.css --minify` swapped for a `<link>`)
    - _Requirements: 1.2_

  - [x] 1.2 Define Tailwind theme tokens
    - In `tailwind.config.js` (and the mirrored inline dev config) set `colors` (ink, carbon, bone, ash, wire, hairline), `fontFamily` (display, mono), the `fontSize` scale (hero, h2, h3, lead, base, meta, eyebrow) with clamp sizes, `maxWidth.content`, and `keyframes`/`animation` (marquee, revealUp, spark, reveal)
    - Set `content` globs to `./index.html` and `./js/**/*.js`
    - _Requirements: 5.1, 15.4_

  - [x] 1.3 Author base styles, fonts, and component utilities
    - In `styles/tailwind.css` add `@tailwind base/components/utilities` and an `@layer components` block defining `.eyebrow`, `.card`, `.pricing-card`, `.btn-primary` (wire fill), `.btn-ghost` (hairline outline), `.corner-ticks`, and `.reveal` (initial hidden state)
    - Add a global `focus-visible` outline (2px wire, 2px offset) for every focusable element
    - Add a `@media (prefers-reduced-motion: reduce)` block that disables the marquee animation and makes `.reveal` start visible with no transition
    - Add the Google Fonts `<link>` (Space Grotesk + IBM Plex Mono, `display=swap`) with system fallback stacks in `index.html`
    - _Requirements: 15.4, 16.3, 16.4, 16.5_

  - [x] 1.4 Build the semantic HTML skeleton
    - Add the "Skip to content" link as the first focusable element, jumping to `#main`
    - Lay out `<header>`, `<nav>`, `<main id="main">`, and `<footer>` landmarks plus empty `<section aria-labelledby="…">` shells for all bands, each with a headline `id` placeholder for `aria-labelledby`
    - Ensure top-to-bottom source order matches the funnel reading order
    - _Requirements: 15.1, 15.2, 15.5_

- [x] 2. Build section markup (content from `absoulute_content.md`)
  - [x] 2.1 Announcement bar markup
    - Add the dismissible `[data-announcement]` strip with a native `<button>` close control
    - _Requirements: 3.1, 3.2_

  - [x] 2.2 Navigation header and mobile menu markup
    - Add wordmark, anchor links to Services/Process/FAQ, a `data-book` CTA button (always visible), the mobile menu toggle `<button>` and collapsible panel, and a scroll sentinel element for the condense-on-scroll behavior
    - _Requirements: 4.1, 4.2, 4.3, 1.4_

  - [x] 2.3 Hero section markup
    - Add the decorative `<canvas data-wire aria-hidden="true">` (non-focusable, `-z-10`), corner registration ticks, the eyebrow, the `data-scramble` `<h1>` with final text "Ship Fast. Don't Ship Vulnerabilities.", the subhead, three checkmark items, a `data-book` CTA, and the price meta containing "$2,500"
    - _Requirements: 5.1, 5.2, 5.7, 2.1, 1.4_

  - [x] 2.4 Credibility strip markup
    - Add the eyebrow, the CSS marquee row, and the `[data-ticker]` region with `[data-ticker-row]` items using only the honest claims from the content file (no fabricated CVEs, customers, or logos)
    - _Requirements: 6.1, 6.2_

  - [x] 2.5 Who We Help section markup
    - Add the eyebrow, a headline referenced by `aria-labelledby`, and exactly three `.card` audience cards (AI Startups / SaaS Startups / Teams Using AI Coding Tools), each with title and detail
    - _Requirements: 7.1, 7.2_

  - [x] 2.6 Our Services section markup
    - Add exactly three `.pricing-card` articles (Pre-Ship $2,500 / Architecture $5,000 / AI Agent Custom), each with title, price, blurb, feature list, and a per-card `data-book` CTA; the first card's price contains "$2,500"
    - Add the retainer footnote noting the Security Partner program is handled separately (during the call)
    - _Requirements: 8.1, 8.2, 8.3, 2.2, 1.4_

  - [x] 2.7 How It Works section markup
    - Add exactly three numbered steps in sequence order with titles/details and connectors (downward on mobile, horizontal on `lg`)
    - _Requirements: 9.1, 9.2, 9.3_

  - [x] 2.8 Why Choose Us section markup
    - Add exactly five outcome tiles (title + detail) laid out with `sm:grid-cols-2 lg:grid-cols-3` so the fifth spans gracefully with no orphaned/overflowing content
    - _Requirements: 10.1, 10.2_

  - [x] 2.9 FAQ accordion markup
    - Add the six FAQ items; render each question as a native `<button>` carrying `aria-expanded="false"` and `aria-controls` pointing at its uniquely-`id`'d panel, with each panel initially `hidden`
    - _Requirements: 11.1, 11.4_

  - [x] 2.10 Final CTA section markup
    - Add the closing headline, subcopy, a `data-book` CTA, and the price meta containing "$2,500"
    - _Requirements: 12.1, 2.3, 1.4_

  - [x] 2.11 Footer markup
    - Add the wordmark, tagline, link column, legal text, and status pill; any link opening a new tab uses `rel="noopener noreferrer"`
    - _Requirements: 13.1, 13.2_

  - [x] 2.12 Calendly modal markup
    - Add the modal container with overlay, a `role="dialog" aria-modal="true"` panel labelled by its heading `id`, a native close `<button>`, an empty lazy-embed mount point, and a hidden fallback message with a direct `CALENDLY_URL` link (`target="_blank" rel="noopener noreferrer"`)
    - _Requirements: 14.3, 1.5, 1.6_

- [x] 3. Checkpoint - Static page renders correctly
  - Ensure all tests pass, ask the user if questions arise.

- [x] 4. JavaScript foundation and wiring
  - [x] 4.1 Implement `motion.js`
    - Implement `prefersReducedMotion()` (live `matchMedia` result) and `onMotionPreferenceChange(cb)` as the single reduced-motion source of truth
    - _Requirements: 16.1, 16.2, 16.3, 16.4, 16.5_

  - [x] 4.2 Implement `main.js` entry point and content constants
    - Define `CALENDLY_URL`, `HERO_TEXT`, and the honest content data objects (nav links, trust claims, help cards, service cards, process steps, outcomes, FAQ items) sourced from `absoulute_content.md`
    - Implement `init()` reading the reduced-motion flag and calling each module's init in the documented order; bind to `DOMContentLoaded`
    - _Requirements: 1.3, 6.1, 6.2, 16.5_

- [x] 5. Implement behavior modules
  - [x] 5.1 Implement `modal.js` and wire all booking triggers
    - Implement `initModal({ modal, triggers, calendlyUrl })`: open/close, move focus into the dialog on open, trap Tab/Shift+Tab, close on Escape, return focus to the opening trigger, set `inert`/overflow on background, and lazy-load the Calendly embed only on first open with the fallback link on failure
    - Wire every `[data-book]` control (nav, hero, each service card, final CTA) to open the modal and prevent navigation
    - _Requirements: 1.1, 1.3, 1.5, 1.6, 14.1, 14.2, 14.3, 14.4, 14.5_

  - [ ]* 5.2 Write DOM test for booking triggers and modal focus
    - **Property 1: Single conversion action** — every `[data-book]` opens the modal, zero `<form>`/input elements exist
    - **Property 3: Modal focus safety** — focus enters/traps in the dialog, Escape closes, focus returns to trigger
    - **Validates: Requirements 1.1, 1.2, 1.4, 14.1, 14.2, 14.4, 14.5**

  - [x] 5.3 Implement `nav.js`
    - Implement `initNav({ header, sentinel, toggle, panel })`: `IntersectionObserver` sentinel toggling the condensed `carbon` header style, and mobile menu toggle show/hide
    - _Requirements: 4.4, 4.5_

  - [x] 5.4 Implement `announcement.js`
    - Implement `initAnnouncement(bar, storageKey)`: hide on load when the dismissal flag is stored, write the flag on dismiss, and wrap all `localStorage` access in `try/catch` so dismiss still works for the session if storage throws
    - _Requirements: 3.1, 3.2, 3.3, 3.4_

  - [x] 5.5 Implement `reveal.js`
    - Implement `initReveals({ selector, threshold, reduced })`: `IntersectionObserver` adds `is-visible` (staggered) on intersect and unobserves; when reduced, mark all `.reveal` visible immediately
    - _Requirements: 17.1, 17.2, 16.4_

  - [ ]* 5.6 Write DOM test for reveal completeness
    - **Property 5: Reveal completeness** — every `.reveal` element reaches `is-visible` (on view, or immediately under reduced motion)
    - **Validates: Requirements 17.1, 17.2, 16.4**

  - [x] 5.7 Implement `accordion.js`
    - Implement `initAccordion(root, { single })`: toggle `aria-expanded`, reveal/hide the `aria-controls` panel via `max-height`, and set `hidden` after the collapse transition completes
    - _Requirements: 11.2, 11.3, 11.4_

  - [ ]* 5.8 Write DOM test for accordion consistency
    - **Property 6: Accordion consistency** — `aria-expanded === "true"` iff the panel is not `hidden`; a closed panel becomes `hidden` after transition
    - **Validates: Requirements 11.1, 11.2, 11.3, 11.4**

  - [x] 5.9 Implement `ticker.js`
    - Implement `initTicker(root, { interval, reduced })`: cycle the active claim row on an interval, pause on pointer enter and resume on leave, and show a single static row (no cycling) when reduced or ≤1 row
    - _Requirements: 6.3, 6.4, 16.3_

  - [x] 5.10 Implement `textScramble.js`
    - Implement the `TextScramble` class with `setText()` decoding scrambled characters to the final headline on load, short-circuiting to the final text immediately under reduced motion
    - _Requirements: 5.5, 16.2_

  - [x] 5.11 Implement `canvasWire.js`
    - Implement `initCanvasWire({ canvas, reduced, density, charset })`: the mouse-reactive glyph field that brightens/displaces near the pointer and severs the wire at the pointer's horizontal position, with dpr-capped resize; paint a single static frame and never start the loop when reduced; guard `getContext("2d")` returning null by leaving hero text on the `ink` background
    - _Requirements: 5.3, 5.4, 5.6, 16.1_

- [x] 6. Checkpoint - All interactions functional
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 7. Automated verification of correctness properties
  - [ ]* 7.1 Write accessibility and keyboard verification checks
    - Assert landmarks/`aria-labelledby` wiring, the skip link as first focusable, native focusable controls, visible focus indicator, and logical focus order
    - **Property 7: Keyboard reachability**
    - **Validates: Requirements 15.1, 15.2, 15.3, 15.4, 15.5**

  - [ ]* 7.2 Write reduced-motion verification checks
    - With `prefers-reduced-motion: reduce`, assert no rAF loop starts (canvas/scramble), ticker/marquee stay static, and all `.reveal` targets are visible on load
    - **Property 4: Reduced-motion invariant**
    - **Validates: Requirements 16.1, 16.2, 16.3, 16.4, 16.5**

  - [ ]* 7.3 Write responsive integrity check at 320px
    - Assert no horizontal overflow at ≥320px and that the hero `data-book` CTA is visible without scrolling within the hero
    - **Property 9: Responsive integrity**
    - **Validates: Requirements 18.1, 18.2**

  - [ ]* 7.4 Write content, price-triple, and honest-credibility checks
    - Assert "$2,500" appears in exactly the Hero, Services (first card), and Final CTA sections; assert credibility content matches only the honest claims from the content file; assert the hero canvas is `aria-hidden`, non-focusable, and carries no unique information
    - **Property 2: Price triple; Property 8: Honest credibility; Property 10: Canvas decorative-only**
    - **Validates: Requirements 2.1, 2.2, 2.3, 2.4, 6.1, 6.2, 5.2, 5.7**

- [x] 8. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional test/verification tasks and can be skipped for a faster MVP.
- Each task references specific granular requirements for traceability; optional test tasks additionally reference the design's correctness properties.
- All copy is taken verbatim from `absoulute_content.md`; credibility claims stay generic and honest (no fabricated CVEs, customers, or logos).
- The single conversion action is the Calendly modal wired to every `data-book` control via `CALENDLY_URL`; "$2,500" appears in exactly three places.
- Checkpoints ensure incremental validation at natural breaks (static page, full interactivity, final verification).

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2", "1.3"] },
    { "id": 2, "tasks": ["1.4"] },
    { "id": 3, "tasks": ["2.1"] },
    { "id": 4, "tasks": ["2.2"] },
    { "id": 5, "tasks": ["2.3"] },
    { "id": 6, "tasks": ["2.4"] },
    { "id": 7, "tasks": ["2.5"] },
    { "id": 8, "tasks": ["2.6"] },
    { "id": 9, "tasks": ["2.7"] },
    { "id": 10, "tasks": ["2.8"] },
    { "id": 11, "tasks": ["2.9"] },
    { "id": 12, "tasks": ["2.10"] },
    { "id": 13, "tasks": ["2.11"] },
    { "id": 14, "tasks": ["2.12"] },
    { "id": 15, "tasks": ["4.1", "5.1", "5.3", "5.4", "5.5", "5.7", "5.9", "5.10", "5.11"] },
    { "id": 16, "tasks": ["4.2"] },
    { "id": 17, "tasks": ["5.2", "5.6", "5.8", "7.1", "7.2", "7.3", "7.4"] }
  ]
}
```
