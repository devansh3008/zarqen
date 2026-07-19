// reveal.js — scroll reveals + "rise from below" + contained eyebrow decode
//
//   • initReveals    — reveals `.reveal` (cards/panels) and `.rise` (section
//                      text) elements as they scroll into view by adding
//                      `is-visible`. `.rise` elements translate up from below
//                      and fade — the smooth Hacktron-style text reveal. Section
//                      headings and their intro paragraphs are auto-tagged
//                      `.rise` so no markup changes are needed.
//   • initScrambleOnView — decodes monospace eyebrow labels the first time they
//                      enter view. The element's box is LOCKED to its final
//                      size during the decode (fixed width + nowrap) so it can
//                      never deform or push surrounding layout.
//
// Under reduced motion / no observer, everything is shown instantly.
//
// Requirements: 17.1, 17.2, 16.4

import { TextScramble } from "./textScramble.js";

// ── TUNABLE: delay between each sibling box/card revealing (ms). Bigger =
//    slower cascade. (The rise distance/duration itself lives in index.html
//    :root → --reveal-distance / --reveal-duration.)
const STAGGER_MS = 90;
const MAX_STAGGER_STEPS = 5;
const REVEAL_CLASS = "is-visible";
const ANIM_SELECTOR = ".reveal, .rise";

// ── TUNABLE: how long the eyebrow-label decode takes (ms). Bigger = slower.
const EYEBROW_SCRAMBLE_MS = 560;

/**
 * Auto-tag section headings and their intro paragraphs with `.rise` so text
 * smoothly rises into view. Skips the hero (handled on load).
 */
function tagRiseTargets() {
    const heads = Array.from(document.querySelectorAll("main section:not(#hero) h2"));
    for (const h of heads) {
        h.classList.add("rise");
        // The paragraph(s) right after the heading = section intro/lead.
        let n = h.nextElementSibling;
        let count = 0;
        while (n && n.tagName === "P" && count < 2) {
            n.classList.add("rise");
            n = n.nextElementSibling;
            count += 1;
        }
    }
}

/**
 * Initialize scroll-triggered reveals for `.reveal` and `.rise` elements.
 * @param {Object} [opts]
 * @param {string} [opts.selector]
 * @param {number} [opts.threshold=0.12]
 * @param {boolean} [opts.reduced=false]
 */
export function initReveals({
    selector = ANIM_SELECTOR,
    threshold = 0.12,
    reduced = false,
} = {}) {
    tagRiseTargets();

    const targets = Array.from(document.querySelectorAll(selector));
    if (targets.length === 0) return;

    for (const t of targets) t.removeAttribute("data-reveal"); // clear stale variants

    if (reduced || typeof IntersectionObserver === "undefined") {
        for (const t of targets) t.classList.add(REVEAL_CLASS);
        return;
    }

    const observer = new IntersectionObserver(
        (entries) => {
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                const target = entry.target;
                const step = Math.min(indexWithinParent(target), MAX_STAGGER_STEPS);
                target.style.setProperty("--reveal-delay", `${step * STAGGER_MS}ms`);
                target.classList.add(REVEAL_CLASS);
                observer.unobserve(target);
            }
        },
        { threshold, rootMargin: "0px 0px -8% 0px" }
    );

    for (const t of targets) observer.observe(t);
}

/**
 * Decode monospace eyebrow labels on first view, locked to their final box so
 * the animation can't deform or take extra space.
 *
 * @param {Object} [opts]
 * @param {string} [opts.selector=".eyebrow"]
 * @param {boolean} [opts.reduced=false]
 */
export function initScrambleOnView({ selector = ".eyebrow", reduced = false } = {}) {
    if (reduced || typeof IntersectionObserver === "undefined") return;

    const targets = Array.from(document.querySelectorAll(selector));
    if (targets.length === 0) return;

    const observer = new IntersectionObserver(
        (entries) => {
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                const el = entry.target;
                observer.unobserve(el);
                scrambleInPlace(el); // eyebrows: single-line, nowrap-locked
            }
        },
        { threshold: 0.6 }
    );

    for (const t of targets) observer.observe(t);
}

/**
 * Run the decode on `el` while pinning its rendered size so nothing reflows or
 * grows — the decode always stays inside the exact box the text was meant to
 * occupy. Returns the decode promise.
 *
 * @param {HTMLElement} el
 * @param {Object} [opts]
 * @param {boolean} [opts.nowrap=true] lock to a single line (eyebrows). Set
 *   false for multi-line headings (locks height + width, clips any overflow).
 * @param {number} [opts.duration=420]
 * @param {string} [opts.chars]
 * @returns {Promise<void>}
 */
export function scrambleInPlace(el, { nowrap = true, duration = EYEBROW_SCRAMBLE_MS, chars = "0123456789/#<>-_=+*·" } = {}) {
    const originalHTML = el.innerHTML;
    const finalText = el.textContent;
    const rect = el.getBoundingClientRect();
    const prevStyle = el.getAttribute("style");

    // Pin the measured box so wider random glyphs can't reflow/grow it.
    el.style.width = `${Math.ceil(rect.width)}px`;
    el.style.height = `${Math.ceil(rect.height)}px`;
    el.style.overflow = "hidden";
    if (nowrap) {
        el.style.display = "inline-block";
        el.style.whiteSpace = "nowrap";
        el.style.verticalAlign = "top";
    }

    const fx = new TextScramble(el, { chars, duration });
    return fx.setText(finalText).then(() => {
        el.innerHTML = originalHTML;               // restore markup (styled index span, etc.)
        if (prevStyle === null) el.removeAttribute("style");
        else el.setAttribute("style", prevStyle);  // restore exact prior styles
    });
}

/**
 * Index of `el` among the animated siblings sharing its parent (for stagger).
 * @param {Element} el
 * @returns {number}
 */
function indexWithinParent(el) {
    const parent = el.parentElement;
    if (!parent) return 0;
    let index = 0;
    for (const sibling of parent.children) {
        if (sibling === el) return index;
        if (sibling.classList &&
            (sibling.classList.contains("reveal") || sibling.classList.contains("rise"))) {
            index += 1;
        }
    }
    return 0;
}
