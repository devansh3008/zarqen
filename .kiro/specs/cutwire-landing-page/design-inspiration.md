# Design Inspiration Analysis — Hacktron.ai (reference for CUTWIRE landing page)

> Research notes captured from live analysis of https://www.hacktron.ai/ on 2026-07-13.
> This is a REFERENCE artifact for design inspiration only. CUTWIRE content and copy come from `absoulute_content.md`.
> We take the *interaction language, mood, and structural devices* as inspiration — NOT the copy or exact layout.

## Overall Mood & Theme
- **Dark, near-black canvas** (~#0a0a0a / oklch dark) with warm **cream/off-white** foreground text. The site also supports a light "cream paper" theme (oklch 0.9735 0.0261 90.1 ≈ #F4F1EA) via a theme toggle, but the default/hero impression is dark.
- Feels like a hacker terminal crossed with an editorial print piece. Confident, technical, "PoC || GTFO" attitude.
- Warm cream/tan accent used sparingly for the primary CTA fill.

## Typography
- **Display headline**: large, tight, slightly condensed grotesque/serif hybrid with high contrast. Set very large in the hero ("Your AI Security Engineer.").
- **Body + labels**: monospace. Uppercase monospace eyebrow labels above each section (e.g. REVIEW, YOUR RULES, WHITEBOX, ADVISORIES, CUSTOMERS, PRICING, SEE IT IN ACTION, THE SHRINKING WINDOW).
- Small monospace utility text for meta lines ("14-day free trial · No credit card required").

## Signature Hero Treatment (the thing to emulate)
- **ASCII / dot-matrix background artwork**: a large figure (portrait/skull-like) rendered as a field of monospace glyphs/dots filling the hero. Low-contrast, sits behind the text.
- **Text-scramble / decode animation**: on load the headline and paragraph resolve from random glyphs into readable text (letters flicker through symbols like `%`, `)`, `@`, `&` before settling). Captured mid-animation as "Enginee)e" and "puoybotx%pn&".
- **Mouse-reactive background**: the ASCII/particle field reacts to cursor position (displacement/brightening near the pointer) — the "mouse animation" the user wants.
- **Corner tick / sprocket marks**: small crosshair/registration marks in the page corners and around modules (surveillance/terminal vibe).
- Primary CTA = solid cream button with arrow glyph (↗); secondary = outlined/ghost button. Buttons have corner ticks and hover micro-animations (sprocket spin `hr-sprocket`, taint/flip loops `hr-taint`, `hr-flip` found in the stylesheet).

## Section-by-section structure observed (order)
1. **Announcement bar** (dismissible, top) — thin promo strip.
2. **Sticky header/nav** — logo left; center nav links; right side theme toggle + language + two CTAs (solid + ghost).
3. **Hero** — eyebrow-less; giant headline, sub-paragraph, dual CTA, meta line, ASCII bg, scramble animation.
4. **Trusted-by logo row** — "trusted by" + greyscale logos (marquee-capable).
5. **Editorial narrative + data-viz** ("THE SHRINKING WINDOW") — long-form argument with an animated line chart (time-to-exploit collapsing). Numbers/labels animate.
6. **Feature: PR Review** ("REVIEW") — eyebrow + Learn More link, headline, 3-step numbered list, integration list, video play button.
7. **Feature: Learning** ("YOUR RULES") — headline + three sub-headed paragraphs.
8. **Feature: Whitebox** ("WHITEBOX") — headline, multiple CTAs, video preview.
9. **Advisories ticker** ("ADVISORIES") — a scrolling/auto-cycling vertical list of CVE-style rows (HTAI-001…017) with severity tags (Critical/High); one row is "pressed"/active and expands into a detail card. Auto-advances (different row active on reload).
10. **Customers** — testimonial cards with quote, avatar, company logo, "Read the story →".
11. **Pricing** — tabbed pricing (PR Review / Whitebox), plan cards with checkmark feature lists.
12. **Final CTA** ("SEE IT IN ACTION") — repeat headline + dual CTA + meta line.
13. **Footer** — multi-column (ABOUT/PRODUCT/RESEARCH/CONNECT/SOCIAL), trust badges (SOC2), status pill ("ALL SYSTEMS OPERATIONAL"), language switcher, legal links, big wordmark + tagline "PoC || GTFO".

## Interaction / animation inventory to reuse for CUTWIRE
- Load-time text scramble/decode on hero headline + subhead.
- Mouse-reactive ASCII/particle background in hero (cursor displacement/glow).
- Corner registration/crosshair ticks around hero and cards.
- Scroll-triggered reveals (fade/translate-up) per section, with eyebrow labels.
- Hover micro-interactions on buttons/links: arrow nudge, sprocket spin, subtle glow/underline sweep.
- Greyscale→color (or opacity) logo row, optional slow marquee.
- Auto-cycling / interactive vertical ticker (adapt for CUTWIRE — e.g. sample findings / CVE credentials / service highlights).
- Animated counter / data-viz moment (adapt to a CUTWIRE stat).
- Sticky header with condense-on-scroll; dismissible top announcement bar.
- prefers-reduced-motion: all of the above must degrade gracefully.

## Tech constraints for our build
- **HTML + Tailwind CSS + vanilla JS only** (no framework) so it can drop into the real site later.
- Animations implemented with vanilla JS + Canvas (ASCII/particle bg, scramble) + CSS transitions/keyframes + IntersectionObserver for scroll reveals.
- Must be responsive to mobile and respect reduced-motion / keyboard focus.

## CUTWIRE mapping notes (content from absoulute_content.md)
- Single conversion goal everywhere: **"Book Free Security Review"** (Calendly modal/embed, no forms).
- Hero headline: "Ship Fast. Don't Ship Vulnerabilities." — perfect candidate for the scramble/decode animation.
- "$2,500 starting" mentioned 3x (Hero, Services, Final CTA).
- Sections to build: Nav, Hero, Trusted-by/credibility strip, Who We Help (3 cards), Services (3 pricing-style cards), How It Works (3 steps), Why Choose Us (5 outcomes), FAQ (accordion), Final CTA, Footer.
- Adapt the advisories ticker concept into something honest for CUTWIRE (e.g. "Responsible Disclosure & CVEs" credibility strip) — do NOT fabricate specific CVEs/customers.
