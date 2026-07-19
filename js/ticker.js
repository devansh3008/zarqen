// ticker.js — auto-cycling credibility ticker
//
// Cycles the `is-active` emphasis class across [data-ticker-row] items inside a
// [data-ticker] root. Pauses on pointer/mouse enter and resumes on leave. When
// reduced motion is requested (or there is at most one row) it shows a single
// static active row and never starts an interval.
//
// Requirements: 6.3, 6.4, 16.3

const ACTIVE_CLASS = "is-active";
const ACTIVE_COLOR = "#ECE6D8"; // bone — emphasized/active row
const INACTIVE_COLOR = "#7E8A8C"; // ash — resting rows

const noop = () => { };

/**
 * Emphasize a single row: add the active class + bone color, and reset the rest.
 * @param {HTMLElement[]} rows
 * @param {number} activeIndex
 */
function setActiveRow(rows, activeIndex) {
    rows.forEach((row, i) => {
        const isActive = i === activeIndex;
        row.classList.toggle(ACTIVE_CLASS, isActive);
        // Robust visual fallback in case the CSS `.is-active` rule is absent.
        row.style.color = isActive ? ACTIVE_COLOR : INACTIVE_COLOR;
    });
}

/**
 * Initialize the auto-cycling credibility ticker.
 * @param {HTMLElement} root - the [data-ticker] region
 * @param {{ interval?: number, reduced?: boolean }} [opts]
 * @returns {{ stop: () => void }}
 */
export function initTicker(root, { interval = 3000, reduced = false } = {}) {
    if (!root) return { stop: noop };

    const rows = Array.from(root.querySelectorAll("[data-ticker-row]"));
    if (rows.length === 0) return { stop: noop };

    // Static case: reduced motion or a single row — emphasize the first, no cycling.
    if (reduced || rows.length <= 1) {
        setActiveRow(rows, 0);
        return { stop: noop };
    }

    let activeIndex = 0;
    let timerId = null;

    setActiveRow(rows, activeIndex);

    const advance = () => {
        activeIndex = (activeIndex + 1) % rows.length;
        setActiveRow(rows, activeIndex);
    };

    const start = () => {
        if (timerId === null) {
            timerId = setInterval(advance, interval);
        }
    };

    const pause = () => {
        if (timerId !== null) {
            clearInterval(timerId);
            timerId = null;
        }
    };

    root.addEventListener("pointerenter", pause);
    root.addEventListener("pointerleave", start);
    // Fallback for environments without pointer events.
    root.addEventListener("mouseenter", pause);
    root.addEventListener("mouseleave", start);

    start();

    return {
        stop: () => {
            pause();
            root.removeEventListener("pointerenter", pause);
            root.removeEventListener("pointerleave", start);
            root.removeEventListener("mouseenter", pause);
            root.removeEventListener("mouseleave", start);
        },
    };
}
