// textScramble.js — hero headline scramble/decode effect
//
// Decodes a headline character-by-character: each slot begins showing the old
// character, flickers through random "noise" glyphs for a spell, then settles
// on its final character. The noise glyphs are wrapped in a dimmed <span>
// (ash) so they read as static rather than real letters.
//
// Under reduced-motion the whole effect is skipped: the final text is written
// immediately and the returned Promise resolves without a single animation
// frame — this is what keeps the module honest against the reduced-motion
// invariant (no requestAnimationFrame loop ever starts).

import { prefersReducedMotion } from "./motion.js";

const DEFAULT_CHARS = "!<>-_\\/[]{}—=+*^?#________";

// Frame windows for the decode. `start` is the frame each slot begins to
// scramble; `span` is added to `start` to get the frame it locks in.
const START_MAX = 40; // random(0, START_MAX)
const SPAN_MIN = 20; // random(SPAN_MIN, SPAN_MAX)
const SPAN_MAX = 80;
// Probability the visible noise glyph is swapped on a given frame — low enough
// that a glyph lingers briefly, giving the "static" texture.
const SWAP_CHANCE = 0.28;

/**
 * Animated text decoder for a single element.
 */
export class TextScramble {
    /**
     * @param {HTMLElement} el - element whose text is decoded.
     * @param {{ chars?: string, duration?: number }} [opts]
     *   chars: pool of noise glyphs to flicker through.
     *   duration: optional target duration in ms; when provided it scales the
     *     frame windows so the decode finishes near that time (assuming ~60fps).
     */
    constructor(el, { chars = DEFAULT_CHARS, duration } = {}) {
        this.el = el;
        this.chars = chars && chars.length ? chars : DEFAULT_CHARS;
        this.duration = typeof duration === "number" && duration > 0 ? duration : null;
        this.queue = [];
        this.frame = 0;
        this.frameRequest = null;
        this.resolve = null;
        // Bind so requestAnimationFrame keeps `this`.
        this.update = this.update.bind(this);
    }

    /**
     * Decode `el` from its current text to `newText`.
     * Resolves when every character has locked in (or immediately under
     * reduced motion).
     * @param {string} newText
     * @returns {Promise<void>}
     */
    setText(newText) {
        const el = this.el;
        if (!el) return Promise.resolve();

        // Reduced-motion short-circuit: no animation, no rAF loop.
        if (prefersReducedMotion()) {
            el.textContent = newText;
            return Promise.resolve();
        }

        const oldText = el.textContent || "";
        const length = Math.max(oldText.length, newText.length);

        // If a duration was requested, scale the frame windows to roughly hit
        // it at 60fps. Otherwise use the design's fixed windows.
        let startMax = START_MAX;
        let spanMin = SPAN_MIN;
        let spanMax = SPAN_MAX;
        if (this.duration) {
            const totalFrames = (this.duration / 1000) * 60;
            const scale = totalFrames / (START_MAX + SPAN_MAX);
            startMax = Math.max(1, Math.round(START_MAX * scale));
            spanMin = Math.max(1, Math.round(SPAN_MIN * scale));
            spanMax = Math.max(spanMin + 1, Math.round(SPAN_MAX * scale));
        }

        const promise = new Promise((resolve) => (this.resolve = resolve));

        this.queue = [];
        for (let i = 0; i < length; i++) {
            const from = oldText[i] || "";
            const to = newText[i] || "";
            const start = Math.floor(Math.random() * startMax);
            const end = start + spanMin + Math.floor(Math.random() * (spanMax - spanMin));
            this.queue.push({ from, to, start, end, char: null });
        }

        // Cancel any in-flight decode before starting a new one.
        if (this.frameRequest !== null) {
            cancelAnimationFrame(this.frameRequest);
            this.frameRequest = null;
        }
        this.frame = 0;
        this.update();
        return promise;
    }

    /**
     * Advance one frame of the decode. Internal.
     */
    update() {
        let output = "";
        let complete = 0;

        for (let i = 0; i < this.queue.length; i++) {
            const q = this.queue[i];
            if (this.frame >= q.end) {
                complete++;
                output += q.to;
            } else if (this.frame >= q.start) {
                if (!q.char || Math.random() < SWAP_CHANCE) {
                    q.char = this.randomChar();
                }
                output += `<span class="text-ash opacity-70">${q.char}</span>`;
            } else {
                output += q.from;
            }
        }

        this.el.innerHTML = output;

        if (complete === this.queue.length) {
            this.frameRequest = null;
            if (this.resolve) {
                const done = this.resolve;
                this.resolve = null;
                done();
            }
        } else {
            this.frame++;
            this.frameRequest = requestAnimationFrame(this.update);
        }
    }

    /**
     * Pick a random noise glyph from the configured pool. Internal.
     * @returns {string}
     */
    randomChar() {
        return this.chars[Math.floor(Math.random() * this.chars.length)];
    }
}
