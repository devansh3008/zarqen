# Design Document: CUTWIRE Landing Page

## Overview

CUTWIRE is a cybersecurity startup that sells fast, human-led security reviews to AI-powered and AI-built startups. This document specifies a single-page marketing site whose only job is to convert a visitor into a booked **"Book Free Security Review"** call (Calendly, opened in a modal — no forms, no email capture). Everything on the page funnels toward that one action.

The build is intentionally framework-free: **static HTML + Tailwind CSS + vanilla JavaScript**, so the finished page can be dropped straight into the production site later. Motion is built from three honest primitives — a `<canvas>` for the mouse-reactive hero artwork, `IntersectionObserver` for scroll reveals, and CSS transitions/`@keyframes` for micro-interactions — and every one of them degrades cleanly under `prefers-reduced-motion`.

The aesthetic direction is **dark-hacker-editorial**: a near-black terminal canvas, warm bone-white editorial typography, monospace utility voice, and a single blooded accent tied directly to the brand name — the exposed copper-red of a **cut wire**. We take the *interaction language* of the hacktron.ai reference (scramble-decode headline, mouse-reactive glyph field, corner registration ticks, auto-cycling ticker, sticky header + dismissible bar) but write our own copy, layout, and signature, and we keep every credibility claim generic and honest — no fabricated CVEs, customers, or logos.

---

## Design Goals

1. **One conversion goal, everywhere.** Every CTA is the same words and the same action: *Book Free Security Review* → open Calendly modal. No competing offers (the retainer stays off the page per the content brief).
2. **Pre-qualify honestly.** Surface "starting from $2,500" three times (Hero, Services, Final CTA) so unqualified leads self-select out before booking.
3. **Earn trust through restraint.** The audience is technical founders and engineers. The design should read as precise and confident, not salesy. Claims stay generic ("Responsible Disclosure & CVEs") — never invented specifics.
4. **Distinctive, not templated.** Spend boldness in exactly one place — the cut-wire hero — and keep everything around it quiet and disciplined.
5. **Production-portable.** No build-time framework lock-in. Plain files, CDN Tailwind for dev with a documented path to a compiled stylesheet for production, ES modules with clear signatures.
6. **Accessibility floor, non-negotiable.** Responsive to 320px, visible keyboard focus, `prefers-reduced-motion` respected, semantic landmarks, accessible accordion and modal.

---

## Visual Design System

Per the frontend-design skill, this is a deliberate token system built from CUTWIRE's own world (severed wires, exposed copper, terminal surveillance), not a generic default. The direction is dark-hacker-editorial — executed with precision rather than reached for by habit.

### Color Tokens (6 named values)

| Token | Hex | Role |
|-------|-----|------|
| `ink` | `#0A0B0D` | Page canvas — near-black with a cool cast, the terminal void |
| `carbon` | `#14161A` | Raised surfaces: cards, header-on-scroll, modal chrome |
| `bone` | `#F2ECDD` | Primary text — warm cream (dark-theme foreground), not clinical white |
| `ash` | `#8B8178` | Muted monospace: eyebrow labels, meta lines, secondary text |
| `wire` | `#E4483C` | **Signature accent** — exposed-copper red. Primary CTA fill, the cut point, active/danger states. Used sparingly. |
| `signal` | `#3FB27F` | Secondary accent — "operational" green for status dots and add/diff flashes. Rare. |
| `hairline` | `rgba(242,236,221,0.14)` | Default borders/dividers/grid rails — a low-opacity cream so the whole page reads as a schematic grid |
| `hairline-strong` | `rgba(242,236,221,0.30)` | Emphasized borders: active card, hover, corner brackets |

The theme mirrors Hacktron's warm dark terminal palette: near-black `ink` with a faint red-orange cast (from `oklch(0.0767 0.0315 29.23)`) and a warm cream `bone` foreground (`oklch(97.35% .0261 90.1)`). It is intentionally near-monochrome — cream on warm-black — so the single `wire` red reads loudly wherever it appears.

Rationale for `wire`: the brand is literally the moment a wire is cut. Red is the exposed conductor and the danger it implies. It appears only on the primary action, the signature cut, and danger/severity accents.

Contrast: `bone` on `ink` ≈ 15:1; `ash` on `ink` ≈ 5:1 (AA for body/labels); `ink` on `wire` verified for button legibility (see Accessibility).

### Typography

Exactly the two typefaces Hacktron uses — **Geist** and **Geist Mono** (both free on Google Fonts, loaded with `display=swap`). Geist Mono is the *default* UI font and carries the terminal character; it is used almost everywhere. Geist (proportional) is reserved for large display headings so they don't feel cramped.

| Role | Typeface | Usage |
|------|----------|-------|
| Display | **Geist** (500/600) | Hero headline and section headlines only — large, tight tracking. |
| UI / body / terminal | **Geist Mono** (400/500) | Everything else: nav, buttons, eyebrow label-chips, body copy, card text, prices, ticker, step indices, footer, meta. This mono-default is what makes the page read as a terminal. |

Monospace defaults everywhere (fallback `ui-monospace, "SF Mono", Menlo, monospace`); display fallback `system-ui, sans-serif`.

Type scale (fluid via `clamp`, mobile → desktop):

| Step | Token | Size (clamp) | Applied to |
|------|-------|--------------|-----------|
| Display XL | `text-hero` | `clamp(2.75rem, 7vw, 6rem)` | Hero headline |
| Display L | `text-h2` | `clamp(2rem, 4vw, 3.25rem)` | Section headlines |
| Display M | `text-h3` | `clamp(1.25rem, 2vw, 1.6rem)` | Card titles |
| Body L | `text-lead` | `clamp(1.05rem, 1.4vw, 1.3rem)` | Hero subhead, leads |
| Body | `text-base` | `1rem / 1.6` | Paragraphs |
| Meta | `text-meta` | `0.8125rem` | Mono labels, prices, footnotes |
| Eyebrow | `text-eyebrow` | `0.75rem`, `0.2em` tracking, uppercase | Section eyebrows |

### Spacing & Layout Rhythm

- Base unit **4px**. The page is built as a **schematic grid**: a centered content column (`max-w-6xl`, ~72rem) framed by two persistent vertical `hairline` rails, so the whole page reads like a blueprint/terminal viewport.
- Consistent gutter: `px-5` mobile → `px-8`/`px-12` desktop. Section vertical rhythm `py-16` mobile → `py-24` desktop, with a full-width `hairline` rule closing every section.
- **Zero radius.** Squared corners everywhere. Density over whitespace: cards, chips, and rules pack tightly, closer to a datasheet than a marketing page.
- Every content module sits inside a **bordered terminal panel** (see below) rather than floating in open space.

### Terminal Component System (the density layer)

This is the layer the first iteration was missing. Reusable devices used across every section:

- **`.panel`** — a hairline-bordered box (squared corners) that holds a module. Header strip optional. Filled a hair above `ink` (`#150E0A`) or transparent.
- **Corner brackets** (`.brackets`) — small L-shaped marks (┌ ┐ └ ┘) drawn at a panel's four corners in `bone` via pseudo-elements; a targeting-reticle / schematic motif. On key panels they use `hairline-strong`.
- **Label-chip eyebrow** (`.eyebrow`) — bordered monospace tag, uppercase, tracked, e.g. `[ SERVICES ]`, `// PROCESS`, `01 — WHO WE HELP`. Sits in a panel header strip or on a rule.
- **Index numbers** — `01 / 02 / 03` mono markers where content is a real sequence (process steps, service cards).
- **Row rules & key/value meta** — datasheet-style rows: `ID ─ CUTWIRE-01`, `SEV ─ HIGH`, hairline between rows, label in `ash`, value in `bone`.
- **Status pill** — `● OPERATIONAL` with a pulsing `signal` dot (`wb-dot`-style).
- **Ticker / marquee rail** — a bordered horizontal strip of monospace claims separated by `/`, slowly scrolling.
- **Decorative hover micro-animations** (mirroring Hacktron's `hr-*`/`pz-*`): a scrolling **sprocket** dashed bar, **diff** rows that flash `wire`-red (del) / `signal`-green (add), a **stroke-draw** underline/line (SVG `stroke-dashoffset`), and **flip** blocks that translate. Each is subtle, triggered on `.group:hover`, and disabled under reduced motion.

### Signature Element — "The Cut Wire"

The one thing the page is remembered by. In the hero, the mouse-reactive canvas renders a taut horizontal line of monospace glyphs spanning the viewport — a *wire*. As the cursor approaches, the glyph field displaces and brightens; at the cursor's horizontal position the wire visibly **severs**, its two ends recoiling with a brief `wire`-red spark, then healing as the cursor moves on. The hero headline ("Ship Fast. Don't Ship Vulnerabilities.") text-scrambles/decodes on load in concert. Corner crosshair ticks frame the hero like a targeting reticle. This single moment carries all the boldness; every other section stays quiet.

---

## Architecture

The page is a sequence of full-width `<section>` bands over the `ink` canvas, each introduced by a mono eyebrow label. Ordering follows the content file and a classic conversion funnel: hook → credibility → qualify → offer → process → proof-of-value → objection-handling → close.

```mermaid
graph TD
    A["Announcement Bar (dismissible)"] --> B["Sticky Header / Nav"]
    B --> C["Hero — cut-wire canvas + scramble headline + CTA + $2,500"]
    C --> D["Trusted-By / Credibility Strip (marquee)"]
    D --> E["Who We Help — 3 cards"]
    E --> F["Our Services — 3 pricing cards + $2,500"]
    F --> G["How It Works — 3 steps"]
    G --> H["Why Choose Us — 5 outcomes"]
    H --> I["FAQ — accordion"]
    I --> J["Final CTA — headline + CTA + $2,500"]
    J --> K["Footer"]
    C -. opens .-> M["Calendly Modal"]
    F -. opens .-> M
    J -. opens .-> M
    B -. opens .-> M
    style M fill:#14161A,stroke:#E4483C,color:#ECE6D8
```

## Components and Interfaces

### Component Breakdown

| # | Section | Key components | Primary CTA target |
|---|---------|----------------|--------------------|
| 0 | Announcement bar | Dismissible strip, close button, `localStorage` flag | — |
| 1 | Header / Nav | Logo wordmark, anchor links (Services, Process, FAQ), sticky CTA button, mobile menu toggle | Calendly modal |
| 2 | Hero | Cut-wire canvas, scramble headline, subhead, 3 checkmarks, CTA, $2,500 meta, corner ticks | Calendly modal |
| 3 | Credibility strip | Eyebrow, greyscale trust marquee (5 honest claims) | — |
| 4 | Who We Help | Section head, 3 `.card` (AI / SaaS / AI-coding-tools) | — |
| 5 | Our Services | Section head, 3 `.pricing-card` (Pre-Ship $2,500 / Architecture $5,000 / AI Agent Custom), feature lists, per-card CTA, retainer footnote | Calendly modal |
| 6 | How It Works | 3 numbered steps with connectors | — |
| 7 | Why Choose Us | 5 outcome tiles | — |
| 8 | FAQ | 6-item accessible accordion | — |
| 9 | Final CTA | Headline, subcopy, CTA, $2,500 meta | Calendly modal |
| 10 | Footer | Wordmark + tagline, link column, legal, status pill | — |
| — | Calendly modal | Overlay, dialog, close, focus trap, lazy Calendly embed | — |
| — | Global chrome | Corner ticks, reveal-on-scroll, reduced-motion guard | — |

### Responsive Strategy

Mobile-first with Tailwind breakpoints (`sm 640` / `md 768` / `lg 1024` / `xl 1280`).

- **Nav**: full inline nav ≥`lg`; below that, links collapse into a toggle-driven panel; the CTA button stays visible at all sizes (it is the whole point).
- **Card grids**: 1 column mobile → `md:grid-cols-2` where natural → `lg:grid-cols-3` for the Who-We-Help and Services rows. Why-Choose-Us (5 items) uses `sm:grid-cols-2 lg:grid-cols-3` with the 5th spanning gracefully.
- **How It Works**: vertical stack with downward `↓` connectors on mobile → horizontal 3-up with connectors between on `lg`.
- **Hero canvas**: sized to `devicePixelRatio`, re-measured on `resize` (debounced); glyph density scales with viewport so mobile stays performant.
- **Type**: all display sizes use `clamp()` so no per-breakpoint overrides are needed.
- Verified usable at **320px** with no horizontal scroll.

---

## Accessibility & Reduced-Motion Strategy

- **Landmarks & semantics**: `<header>`, `<nav>`, `<main>`, `<section aria-labelledby>`, `<footer>`. Each section headline carries the `id` referenced by `aria-labelledby`.
- **Keyboard**: all interactive elements are native `<button>`/`<a>`. Visible focus ring on every focusable element — `focus-visible:outline` `2px` `wire` with `2px` offset. Logical tab order top-to-bottom.
- **Skip link**: "Skip to content" as the first focusable element, jumping to `#main`.
- **Accordion**: each question is a `<button aria-expanded>` controlling a panel via `aria-controls`; panel toggles `hidden`. Arrow/Home/End key support is optional-nice; Enter/Space required.
- **Modal**: `role="dialog" aria-modal="true"`, labelled by its heading. On open: focus moves into the dialog and is **trapped**; `Escape` closes; on close focus returns to the trigger. Background gets `aria-hidden`/`inert`.
- **Canvas**: purely decorative — `aria-hidden="true"`, not focusable, conveys no information not present in text.
- **`prefers-reduced-motion: reduce`** (checked once via `matchMedia`, and CSS media query):
  - Canvas animation loop **never starts**; a static, low-contrast final frame (or a plain gradient) is painted instead.
  - Text scramble is skipped — the final headline renders immediately.
  - Scroll reveals become instant (elements start visible; no translate/opacity transition).
  - Marquee and auto-cycling ticker **pause** (static list shown); CSS animations disabled.
  - Hover micro-interactions reduce to color/opacity only (no transform).
- **Motion safety**: no flashing above 3Hz; the wire "spark" is a soft fade, not a strobe.
- **Contrast**: body/label combinations meet WCAG AA; CTA text meets AA against `wire`.
- **Color independence**: severity/emphasis never rely on color alone (icons + text accompany the `wire` accent).

> Full WCAG conformance requires manual testing with assistive technologies and expert review; this design targets the AA-level structural floor above.

---

## Animation & Interaction Inventory (mapped to sections)

| Section | Interaction | Mechanism | Reduced-motion fallback |
|---------|-------------|-----------|-------------------------|
| Announcement bar | Slide/collapse on dismiss | CSS transition + `localStorage` | Instant hide |
| Header | Condense + `carbon` background on scroll | `IntersectionObserver` sentinel toggling a class | Static condensed style |
| Hero | **Cut-wire mouse-reactive glyph field** | `<canvas>` + `requestAnimationFrame` + pointer tracking | Static final frame |
| Hero | **Headline scramble/decode** on load | `TextScramble` module | Final text shown immediately |
| Hero | Corner crosshair ticks (ambient) | Static SVG/CSS pseudo-elements | Unchanged (no motion) |
| Hero / all CTAs | Arrow nudge + glow on hover | CSS transition | Color-only change |
| Credibility strip | Greyscale logo/claim **marquee** | CSS keyframe translate | Paused static row |
| Who We Help / Services / Why | Scroll reveal (fade + translate-up, staggered) | `IntersectionObserver` + CSS | Appear instantly |
| Services | Card hover lift + `wire` top-border | CSS transition | Border color only |
| How It Works | Step connectors draw-in on reveal | CSS transition on reveal class | Static connectors |
| Why Choose Us | Optional single animated counter/stat | JS ease on reveal | Final number shown |
| FAQ | Accordion expand/collapse | `max-height`/`hidden` transition | Instant open/close |
| Global | Auto-cycling credibility ticker (adapted honestly) | `setInterval` + active-row class | Static list, no cycle |
| Modal | Fade overlay + scale-in dialog | CSS transition | Instant show |

---

## Low-Level Design

### File Structure

```
landing_page/
├── index.html                 # Single page, all sections, semantic markup
├── styles/
│   ├── tailwind.css           # Tailwind entry: @tailwind base/components/utilities + @layer customizations
│   └── main.css               # Compiled output (production) — generated from tailwind.css
├── js/
│   ├── main.js                # Entry module: imports + init() wiring, reduced-motion gate
│   ├── canvasWire.js          # Cut-wire mouse-reactive canvas background
│   ├── textScramble.js        # Hero headline scramble/decode effect
│   ├── reveal.js              # IntersectionObserver scroll reveals
│   ├── accordion.js           # FAQ accordion behavior
│   ├── modal.js               # Calendly modal (open/close/focus-trap/lazy-embed)
│   ├── ticker.js              # Auto-cycling credibility ticker + marquee control
│   ├── announcement.js        # Dismissible announcement bar + localStorage
│   ├── nav.js                 # Sticky/condense header + mobile menu toggle
│   └── motion.js              # Shared: prefers-reduced-motion flag + helpers
├── tailwind.config.js         # Theme tokens (colors, fonts, type scale, keyframes)
└── assets/                    # Static SVG wordmark, favicon (no fabricated logos)
```

**Tailwind setup.** For development, the page loads the Tailwind Play CDN in `<head>` with an inline `tailwind.config` so it runs with zero build. For production drop-in, the same tokens live in `tailwind.config.js`; running the Tailwind CLI (`npx tailwindcss -i styles/tailwind.css -o styles/main.css --minify`) produces a static stylesheet, and the CDN `<script>` is swapped for `<link rel="stylesheet" href="styles/main.css">`. Both paths consume identical tokens, so appearance is stable.

### Tailwind Config / Theme Tokens

```js
// tailwind.config.js
module.exports = {
  content: ["./index.html", "./js/**/*.js"],
  theme: {
    extend: {
      colors: {
        ink:      "#0A0B0D",
        carbon:   "#14161A",
        bone:     "#ECE6D8",
        ash:      "#7E8A8C",
        wire:     "#E4483C",
        hairline: "#26292E",
      },
      fontFamily: {
        display: ['"Space Grotesk"', "system-ui", "sans-serif"],
        mono:    ['"IBM Plex Mono"', "ui-monospace", "Menlo", "monospace"],
      },
      fontSize: {
        hero:    ["clamp(2.75rem,7vw,6rem)",    { lineHeight: "0.98", letterSpacing: "-0.02em" }],
        h2:      ["clamp(2rem,4vw,3.25rem)",     { lineHeight: "1.05", letterSpacing: "-0.01em" }],
        h3:      ["clamp(1.25rem,2vw,1.6rem)",   { lineHeight: "1.15" }],
        lead:    ["clamp(1.05rem,1.4vw,1.3rem)", { lineHeight: "1.5" }],
        meta:    ["0.8125rem",                    { lineHeight: "1.4", letterSpacing: "0.02em" }],
        eyebrow: ["0.75rem",                      { lineHeight: "1", letterSpacing: "0.2em" }],
      },
      maxWidth: { content: "72rem" },
      keyframes: {
        marquee:   { "0%": { transform: "translateX(0)" }, "100%": { transform: "translateX(-50%)" } },
        revealUp:  { "0%": { opacity: "0", transform: "translateY(16px)" }, "100%": { opacity: "1", transform: "translateY(0)" } },
        spark:     { "0%": { opacity: "1" }, "100%": { opacity: "0" } },
      },
      animation: {
        marquee: "marquee 40s linear infinite",
        reveal:  "revealUp 0.6s cubic-bezier(0.22,1,0.36,1) both",
      },
    },
  },
};
```

Custom utilities live in `@layer components` inside `tailwind.css`: `.eyebrow` (mono/uppercase/tracked/`ash`), `.card`, `.pricing-card`, `.btn-primary` (`wire` fill), `.btn-ghost` (hairline outline), `.corner-ticks` (crosshair pseudo-elements), `.reveal` (initial hidden state toggled by `reveal.js`).

## Data Models

The page is content-driven from small config objects in `main.js` (or a `content.js` constant), so copy stays in one place and the credibility claims remain honest and easy to audit. These are plain data shapes, not persisted state.

```js
// Single source for the booking action
const CALENDLY_URL = "https://calendly.com/cutwire/security-review"; // placeholder — set to real link
const HERO_TEXT = "Ship Fast. Don't Ship Vulnerabilities.";

// NavLink
// { label: string, href: string }   e.g. { label: "Services", href: "#services" }

// TrustClaim (credibility strip / ticker) — generic & honest, no fabricated specifics
// { text: string }
// e.g. "Experienced Application Security Specialists", "AI Security Expertise",
//      "Manual Testing", "Responsible Disclosure & CVEs", "Fast Turnaround"

// HelpCard (Who We Help)
// { title: string, detail: string }

// ServiceCard (Our Services)
// { title: string, price: string, blurb: string, features: string[], ctaLabel: string }
//   price ∈ { "Starting at $2,500", "Starting at $5,000", "Custom Pricing" }

// ProcessStep (How It Works)
// { index: number, title: string, detail: string }   // index carries real sequence order

// Outcome (Why Choose Us)
// { title: string, detail: string }

// FaqItem
// { id: string, question: string, answer: string }   // id links button ↔ panel via aria-controls
```

Validation rules:
- `ServiceCard.price` for the first card must contain "$2,500" (satisfies Correctness Property 2).
- Every `FaqItem.id` is unique and used for both the panel `id` and the button's `aria-controls`.
- `TrustClaim.text` values are drawn only from the content file — no invented CVE identifiers, customer names, or logos.
- All CTA controls rendered from data carry the `data-book` attribute so `modal.js` wires them to the single Calendly action.

### JS Module Signatures

Each module exports an `init` (or small API) and is wired from `main.js`. All modules are side-effect-free until `init` is called.

```js
// motion.js — shared reduced-motion source of truth
export const prefersReducedMotion: () => boolean;      // live matchMedia query result
export function onMotionPreferenceChange(cb: (reduced: boolean) => void): void;

// main.js — entry point
export function init(): void;                          // reads DOM, calls each module's init in order

// canvasWire.js — signature hero background
export function initCanvasWire(opts: {
  canvas: HTMLCanvasElement,
  reduced: boolean,
  density?: number,                                     // glyphs per row, scaled by viewport
  charset?: string                                      // glyph pool, default "01│─┤┼#*.·"
}): { destroy: () => void };
// internal: resize(), buildField(), pointerMove(e), frame(t), paintStaticFrame()

// textScramble.js — hero headline decode
export class TextScramble {
  constructor(el: HTMLElement, opts?: { chars?: string, duration?: number });
  setText(newText: string): Promise<void>;              // resolves when decode completes
  // internal: update(), randomChar()
}

// reveal.js — scroll-triggered reveals
export function initReveals(opts?: {
  selector?: string,                                    // default ".reveal"
  threshold?: number,                                   // default 0.15
  reduced?: boolean                                     // if true, reveal all immediately
}): void;

// accordion.js — FAQ
export function initAccordion(root: HTMLElement, opts?: { single?: boolean }): void;
// toggle(button), close(item), open(item); manages aria-expanded / aria-controls / hidden

// modal.js — Calendly booking
export function initModal(opts: {
  modal: HTMLElement,
  triggers: NodeListOf<HTMLElement>,                    // every "Book Free Security Review" control
  calendlyUrl: string
}): { open: () => void; close: () => void };
// internal: trapFocus(e), lazyLoadCalendly(), returnFocus()

// ticker.js — auto-cycling credibility strip
export function initTicker(root: HTMLElement, opts?: {
  interval?: number,                                    // ms between rows, default 3000
  reduced?: boolean                                     // if true, show static, no cycling
}): { stop: () => void };

// announcement.js — dismissible top bar
export function initAnnouncement(bar: HTMLElement, storageKey?: string): void;

// nav.js — sticky header + mobile menu
export function initNav(opts: { header: HTMLElement, sentinel: HTMLElement, toggle: HTMLElement, panel: HTMLElement }): void;
```

`main.js` init order:

```js
import { prefersReducedMotion } from "./motion.js";
// ...imports
export function init() {
  const reduced = prefersReducedMotion();
  initAnnouncement(document.querySelector("[data-announcement]"));
  initNav({ /* header, sentinel, toggle, panel */ });
  initModal({ triggers: document.querySelectorAll("[data-book]"), calendlyUrl: CALENDLY_URL, modal: document.querySelector("[data-modal]") });
  initReveals({ reduced });
  initAccordion(document.querySelector("[data-faq]"), { single: false });
  initTicker(document.querySelector("[data-ticker]"), { reduced });
  new TextScramble(document.querySelector("[data-scramble]")).setText(HERO_TEXT); // skipped-instant if reduced
  initCanvasWire({ canvas: document.querySelector("[data-wire]"), reduced });
}
document.addEventListener("DOMContentLoaded", init);
```

### Algorithm: Cut-Wire Mouse-Reactive Canvas

```pascal
ALGORITHM initCanvasWire(canvas, reduced, density, charset)
BEGIN
  ctx ← canvas.getContext("2d")
  IF reduced THEN
    paintStaticFrame()          // one dim glyph row, no wire break, no loop
    RETURN { destroy: noop }
  END IF

  pointer ← { x: -9999, y: -9999, active: false }
  field   ← []                  // grid of glyph cells

  PROCEDURE resize()
    dpr ← window.devicePixelRatio (capped at 2)
    canvas.width  ← clientWidth  * dpr
    canvas.height ← clientHeight * dpr
    ctx.scale(dpr, dpr)
    cols ← floor(clientWidth / CELL)      // CELL derived from density
    rows ← floor(clientHeight / CELL)
    buildField(cols, rows)
  END PROCEDURE

  PROCEDURE buildField(cols, rows)
    // A taut horizontal "wire" runs along the vertical center row(s);
    // other cells are faint ambient glyphs.
    FOR r ← 0 TO rows-1 DO
      FOR c ← 0 TO cols-1 DO
        isWire ← (r = centerRow)
        field.push({ x: c*CELL, y: r*CELL,
                     char: randomFrom(charset),
                     base: isWire ? 0.55 : 0.10,   // base opacity
                     wire: isWire })
      END FOR
    END FOR
  END PROCEDURE

  ON pointermove(e): pointer ← { x: e.offsetX, y: e.offsetY, active: true }
  ON pointerleave  : pointer.active ← false

  PROCEDURE frame(t)
    ctx.clearRect(full)
    cutX ← pointer.active ? pointer.x : NULL
    FOR each cell IN field DO
      dx ← cell.x - pointer.x
      dy ← cell.y - pointer.y
      dist ← sqrt(dx*dx + dy*dy)
      influence ← pointer.active ? clamp(1 - dist/RADIUS, 0, 1) : 0

      // brighten + jitter glyph near cursor
      alpha ← cell.base + influence * 0.6
      offset ← influence * 6 * sin(t/200 + cell.x)   // subtle displacement

      // SEVER: on the wire row, cells within CUT_WIDTH of cutX recoil apart
      IF cell.wire AND cutX ≠ NULL AND abs(cell.x - cutX) < CUT_WIDTH THEN
        recoil ← (cell.x < cutX ? -1 : +1) * (CUT_WIDTH - abs(cell.x - cutX)) * 0.8
        drawSpark(cutX, cell.y)          // wire-red fade at the cut point
        drawGlyph(cell.x + recoil, cell.y, cell.char, alpha, color=wire)
      ELSE
        drawGlyph(cell.x, cell.y - offset, cell.char, alpha, color=bone)
      END IF

      // occasionally re-roll a glyph for terminal shimmer
      IF random() < 0.002 THEN cell.char ← randomFrom(charset)
    END FOR
    requestAnimationFrame(frame)
  END PROCEDURE

  resize(); addEventListener("resize", debounce(resize, 150))
  requestAnimationFrame(frame)
  RETURN { destroy: () => cancelAnimationFrame + removeListeners }
END
```

Performance notes: `dpr` capped at 2; glyph count bounded by `density`; a single `clearRect`/`fillText` pass per frame; listeners debounced; loop stops via `destroy()` (and never starts when reduced).

### Algorithm: Text Scramble / Decode

```pascal
ALGORITHM TextScramble.setText(newText)
INPUT: newText (the resolved headline)
OUTPUT: Promise resolving when decode completes
BEGIN
  IF prefersReducedMotion() THEN
    el.textContent ← newText            // no animation
    RETURN resolved Promise
  END IF

  oldText ← el.textContent
  length  ← max(len(oldText), len(newText))
  queue   ← []
  FOR i ← 0 TO length-1 DO
    from  ← oldText[i] or ""
    to    ← newText[i] or ""
    start ← random(0, 40)               // frame to begin revealing char i
    end   ← start + random(20, 80)      // frame to finish
    queue.push({ from, to, start, end, char: NULL })
  END FOR

  frame ← 0
  PROCEDURE update()
    output ← ""; complete ← 0
    FOR each q IN queue DO
      IF frame ≥ q.end THEN
        complete ← complete + 1
        output ← output + q.to
      ELSE IF frame ≥ q.start THEN
        IF q.char = NULL OR random() < 0.28 THEN q.char ← randomChar()  // %, @, &, #, /, \, 0, 1...
        output ← output + wrapDim(q.char)     // rendered in ash for the "noise"
      ELSE
        output ← output + q.from
      END IF
    END FOR
    el.innerHTML ← output
    IF complete = len(queue) THEN resolve()
    ELSE frame ← frame + 1; requestAnimationFrame(update)
  END PROCEDURE
  update()
END
```

### Algorithm: IntersectionObserver Reveals

```pascal
ALGORITHM initReveals(selector=".reveal", threshold=0.15, reduced)
BEGIN
  targets ← queryAll(selector)
  IF reduced THEN
    FOR each t IN targets DO t.classList.add("is-visible") END FOR   // instant, no transition
    RETURN
  END IF

  observer ← new IntersectionObserver(entries →
    FOR each entry IN entries DO
      IF entry.isIntersecting THEN
        // stagger children by index for grid rows
        delay ← indexWithinGroup(entry.target) * 80ms
        setTimeout(() → entry.target.classList.add("is-visible"), delay)
        observer.unobserve(entry.target)     // reveal once
      END IF
    END FOR, { threshold, rootMargin: "0px 0px -10% 0px" })

  FOR each t IN targets DO observer.observe(t) END FOR
END
```

CSS: `.reveal { opacity:0; transform:translateY(16px); transition:opacity .6s, transform .6s; } .reveal.is-visible { opacity:1; transform:none; }` — and under `@media (prefers-reduced-motion: reduce)` the transition is removed and `.reveal` starts visible.

### Algorithm: FAQ Accordion

```pascal
ALGORITHM initAccordion(root, single=false)
BEGIN
  items ← root.queryAll("[data-faq-item]")   // each has a <button> + panel
  FOR each item IN items DO
    button ← item.button; panel ← item.panel
    button.setAttribute("aria-expanded", "false")
    button.setAttribute("aria-controls", panel.id)
    panel.hidden ← true

    ON button.click:
      isOpen ← button.getAttribute("aria-expanded") = "true"
      IF single THEN closeAllExcept(item) END IF
      IF isOpen THEN close(item) ELSE open(item)
  END FOR

  PROCEDURE open(item)
    item.button.setAttribute("aria-expanded", "true")
    item.panel.hidden ← false
    item.panel.style.maxHeight ← panel.scrollHeight + "px"   // CSS transitions height; skipped if reduced
  PROCEDURE close(item)
    item.button.setAttribute("aria-expanded", "false")
    item.panel.style.maxHeight ← "0"
    onTransitionEnd → item.panel.hidden ← true
END
```

### Algorithm: Calendly Modal

```pascal
ALGORITHM initModal(modal, triggers, calendlyUrl)
BEGIN
  lastFocused ← NULL; loaded ← false

  PROCEDURE open()
    lastFocused ← document.activeElement
    modal.hidden ← false
    modal.classList.add("is-open")           // CSS fade/scale (instant if reduced)
    document.body.style.overflow ← "hidden"
    mainEl.setAttribute("inert", "")          // background non-interactive + aria-hidden
    IF NOT loaded THEN
      inject <div> with Calendly inline embed for calendlyUrl   // lazy: script + widget added on first open
      loaded ← true
    END IF
    focus(modal.closeButton)

  PROCEDURE close()
    modal.classList.remove("is-open")
    onTransitionEnd → modal.hidden ← true
    document.body.style.overflow ← ""
    mainEl.removeAttribute("inert")
    IF lastFocused THEN lastFocused.focus()   // return focus to trigger

  PROCEDURE trapFocus(e)                       // on keydown within modal
    IF e.key = "Escape" THEN close()
    IF e.key = "Tab" THEN
      focusables ← modal.queryAll(FOCUSABLE_SELECTOR)
      cycle first<->last with shift handling

  FOR each t IN triggers DO t.onclick ← (e) → { e.preventDefault(); open() } END FOR
  modal.overlay.onclick ← close               // click backdrop to dismiss
  modal.addEventListener("keydown", trapFocus)
  RETURN { open, close }
END
```

Every "Book Free Security Review" control carries `data-book` so the module wires all of them to the same single action.

### Algorithm: Auto-Cycling Credibility Ticker

```pascal
ALGORITHM initTicker(root, interval=3000, reduced)
BEGIN
  rows ← root.queryAll("[data-ticker-row]")   // honest claims, NOT fabricated CVEs
  IF reduced OR rows.length ≤ 1 THEN
    rows[0]?.classList.add("is-active")        // static; no cycling
    RETURN { stop: noop }
  END IF

  i ← 0
  setActive(0)
  timer ← setInterval(() → {
    rows[i].classList.remove("is-active")
    i ← (i + 1) mod rows.length
    rows[i].classList.add("is-active")         // active row brightens / expands
  }, interval)

  ON mouseenter root: clearInterval(timer)      // pause on hover
  ON mouseleave root: restart timer
  RETURN { stop: () → clearInterval(timer) }
END
```

The greyscale marquee (trust claims) is pure CSS (`animation: marquee`); `ticker.js` only manages the active-row cycling and pause-on-hover. Under reduced motion the marquee `animation` is disabled via the media query and the row simply sits static.

### Key HTML — Hero

```html
<main id="main">
  <section aria-labelledby="hero-title" class="relative isolate overflow-hidden">
    <!-- Signature: cut-wire canvas (decorative) -->
    <canvas data-wire aria-hidden="true"
            class="pointer-events-none absolute inset-0 -z-10 h-full w-full"></canvas>
    <!-- Corner registration ticks -->
    <span class="corner-ticks" aria-hidden="true"></span>

    <div class="mx-auto max-w-content px-6 py-28 lg:py-40">
      <p class="eyebrow text-ash">CUTWIRE · APPLICATION SECURITY REVIEWS</p>

      <h1 id="hero-title" data-scramble
          class="mt-5 font-display text-hero text-bone">
        Ship Fast. Don't Ship Vulnerabilities.
      </h1>

      <p class="mt-6 max-w-2xl font-display text-lead text-bone/90">
        Security reviews for AI-powered and AI-built startups before they go live.
        We identify the highest-risk security issues in your application before attackers do.
      </p>

      <ul class="mt-6 space-y-1 font-mono text-meta text-ash">
        <li>✓ Complimentary security scan before the call</li>
        <li>✓ No report sent</li>
        <li>✓ No obligation</li>
      </ul>

      <div class="mt-9 flex flex-wrap items-center gap-4">
        <button type="button" data-book
                class="btn-primary group inline-flex items-center gap-2">
          Book Free Security Review
          <span class="transition-transform group-hover:translate-x-1" aria-hidden="true">↗</span>
        </button>
        <p class="font-mono text-meta text-ash">
          Security assessments starting from <span class="text-bone">$2,500</span>
        </p>
      </div>
    </div>
  </section>
  <!-- ...remaining sections... -->
</main>
```

### Key HTML — Representative Service Pricing Card

```html
<article class="pricing-card reveal group relative flex flex-col rounded-md
                border border-hairline bg-carbon p-8
                transition-transform duration-300 hover:-translate-y-1">
  <span class="corner-ticks" aria-hidden="true"></span>

  <h3 class="font-display text-h3 text-bone">Pre-Ship Security Review</h3>
  <p class="mt-2 font-mono text-meta text-wire">Starting at $2,500</p>
  <p class="mt-3 text-base text-bone/80">
    Best before launching your application or major feature.
  </p>

  <ul class="mt-6 space-y-2 text-base text-bone/80">
    <li class="flex gap-2"><span aria-hidden="true" class="text-wire">›</span> Manual Application Security Assessment</li>
    <li class="flex gap-2"><span aria-hidden="true" class="text-wire">›</span> API Security Testing</li>
    <li class="flex gap-2"><span aria-hidden="true" class="text-wire">›</span> Authentication &amp; Authorization Review</li>
    <li class="flex gap-2"><span aria-hidden="true" class="text-wire">›</span> Business Logic Testing</li>
    <li class="flex gap-2"><span aria-hidden="true" class="text-wire">›</span> AI-generated Code Review</li>
    <li class="flex gap-2"><span aria-hidden="true" class="text-wire">›</span> Dependency Review</li>
    <li class="flex gap-2"><span aria-hidden="true" class="text-wire">›</span> Executive Report</li>
    <li class="flex gap-2"><span aria-hidden="true" class="text-wire">›</span> Developer Remediation Session</li>
    <li class="flex gap-2"><span aria-hidden="true" class="text-wire">›</span> One Retest</li>
  </ul>

  <button type="button" data-book
          class="btn-primary mt-8 w-full">Book Free Security Review</button>
</article>
```

---

## Error Handling

This is a static page with one third-party runtime dependency (Calendly), so error handling centers on graceful degradation rather than server errors.

### Calendly fails to load
**Condition**: The Calendly script/embed is blocked or the network request fails on modal open.
**Response**: The modal still opens and shows a fallback message with a direct link (`<a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer">Open booking page ↗</a>`) so the visitor can still reach the single conversion goal.
**Recovery**: Retry on next open (the lazy-load flag resets if the embed container is empty).

### Canvas unsupported or context unavailable
**Condition**: `getContext("2d")` returns null, or the device is low-powered.
**Response**: Skip the animation loop entirely and leave the hero on the `ink` background (optionally a static CSS gradient). Text remains fully legible since the canvas is `-z-10` and decorative.
**Recovery**: None needed — content is independent of the canvas.

### Fonts fail to load
**Condition**: Google Fonts blocked.
**Response**: System fallback stacks (`system-ui`, `ui-monospace`/`Menlo`) render immediately via `display=swap`; layout uses `clamp()` sizing that tolerates metric differences.

### localStorage unavailable (announcement bar)
**Condition**: Storage disabled/private mode throws.
**Response**: Wrap access in `try/catch`; if it throws, the bar simply shows every visit and dismiss still works for the session.

### Reduced-motion / no-JS
**Condition**: JS disabled or reduced motion.
**Response**: All content is in the HTML and readable without JS; CTAs are anchor/button elements — with JS off, `data-book` controls can fall back to an `href` pointing at `CALENDLY_URL`. Reduced motion short-circuits every animation per the strategy above.

## Correctness Properties

These are the invariants the implementation must hold. Each is verifiable by inspection or a small DOM test.

### Property 1: Single conversion action
Every element with `data-book` (nav, hero, each service card, final CTA, and any header CTA) opens the same Calendly modal and no other action; there are zero `<form>` elements and zero email/input capture fields anywhere on the page.
∀ trigger ∈ `[data-book]` : click(trigger) ⟹ modal.is-open ∧ no navigation away.

**Validates: Requirements 1.1, 1.2, 1.3, 1.4**

### Property 2: Price triple
The string "$2,500" (as "starting from/at $2,500") appears in exactly the Hero, Services, and Final CTA sections — three qualifying placements.

**Validates: Requirements 2.1, 2.2, 2.3, 2.4**

### Property 3: Modal focus safety
When the modal is open, focus is inside the dialog and cannot leave via Tab/Shift+Tab; `Escape` closes it; on close, focus returns to the triggering element.

**Validates: Requirements 14.1, 14.2, 14.4, 14.5**

### Property 4: Reduced-motion invariant
When `prefers-reduced-motion: reduce` is set, no `requestAnimationFrame` loop runs (canvas, scramble), the marquee/ticker do not cycle, and all `.reveal` targets are visible on load — i.e. all content is reachable and readable with zero motion.

**Validates: Requirements 16.1, 16.2, 16.3, 16.4, 16.5**

### Property 5: Reveal completeness
Every `.reveal` element eventually reaches `is-visible` (on scroll into view, or immediately under reduced motion); no content is permanently hidden by animation state.

**Validates: Requirements 17.1, 17.2**

### Property 6: Accordion consistency
For each FAQ item, `aria-expanded === "true"` ⟺ its panel is not `hidden`; a closed panel is `hidden` after its transition.

**Validates: Requirements 11.1, 11.2, 11.3, 11.4**

### Property 7: Keyboard reachability
Every interactive control (nav links, all CTAs, accordion buttons, modal controls, announcement dismiss) is a native focusable element with a visible focus indicator, reachable in logical order after the skip link.

**Validates: Requirements 15.2, 15.3, 15.4, 15.5**

### Property 8: Honest credibility
The credibility strip and ticker contain only the generic claims from the content file (no fabricated CVE IDs, customer names, or logos).

**Validates: Requirements 6.1, 6.2**

### Property 9: Responsive integrity
At viewport widths ≥320px there is no horizontal overflow and the primary CTA is visible without scrolling in the hero.

**Validates: Requirements 18.1, 18.2**

### Property 10: Canvas is decorative-only
The hero canvas is `aria-hidden`, non-focusable, and its removal changes no information available to the user.

**Validates: Requirements 5.2, 5.7**

## Testing Strategy

**Manual / visual.** Verify each section against `absoulute_content.md` copy; check the three $2,500 placements; confirm the cut-wire interaction, scramble on load, reveals, ticker cycling, accordion, and modal by interaction. Screenshot at 320 / 768 / 1280px.

**Accessibility.** Keyboard-only pass (skip link → nav → CTAs → accordion → modal trap → return focus). Toggle OS "reduce motion" and confirm property #4. Run an automated checker (axe) for contrast/landmark/name issues; note that full conformance needs assistive-tech testing.

**Behavioral (lightweight DOM tests, optional).** Since the stack is framework-free, small test scripts (or manual assertions) cover: all `[data-book]` open the modal (property #1), accordion aria/hidden pairing (#6), reduced-motion short-circuits (#4). No property-based testing library is required for a static marketing page; correctness properties above serve as the acceptance checklist.

**Performance.** Confirm the canvas holds ~60fps on a mid laptop and does not pin CPU on mobile (dpr cap + density scaling); confirm Calendly loads lazily only on first modal open.

## Dependencies

- **Tailwind CSS** — via Play CDN for dev; Tailwind CLI for the production compiled stylesheet.
- **Google Fonts** — Space Grotesk + IBM Plex Mono (`display=swap`, system fallbacks).
- **Calendly** — inline embed widget, loaded lazily on first modal open (external booking; the only third-party runtime dependency).
- No JS framework, no bundler required (native ES modules). No analytics/tracking assumed unless added later.

## Security & Privacy Considerations

- No forms, inputs, or email capture — the page collects no PII directly; booking/PII handling is delegated to Calendly.
- The Calendly script is the only third-party code; load it lazily and, for production, consider Subresource Integrity and a Content-Security-Policy allowing only Calendly + font origins.
- All external links (`footer`, Calendly) that open new tabs use `rel="noopener noreferrer"`.
- No secrets or keys live in the static page.
