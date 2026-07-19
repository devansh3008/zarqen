// nav.js — sticky/condense header + mobile menu toggle
//
// Signature (design.md — JS Module Signatures):
//   initNav({ header, sentinel, toggle, panel }): void
//
// Behavior (design.md — Animation & Interaction Inventory, Header row):
//   - Condense + `carbon` background on scroll via an IntersectionObserver
//     sentinel that toggles the `is-condensed` class on the header. When the
//     sentinel leaves the top of the viewport, the header is condensed; when
//     it is visible again, the condensed style is removed.
//   - Mobile menu: the toggle button shows/hides the collapsible panel, keeping
//     `aria-expanded` in sync with the panel's `hidden` state. Activating a link
//     inside the panel closes it.
//
// Requirements: 4.4 (mobile menu toggle), 4.5 (condense-on-scroll).

const CONDENSED_CLASS = "is-condensed";

/**
 * Wire up the sticky navigation header.
 *
 * @param {Object} opts
 * @param {HTMLElement} opts.header   The <header> to condense on scroll.
 * @param {HTMLElement} opts.sentinel Scroll sentinel observed to detect condense.
 * @param {HTMLElement} opts.toggle   Mobile menu toggle <button>.
 * @param {HTMLElement} opts.panel    Collapsible mobile navigation panel.
 * @returns {void}
 */
export function initNav({ header, sentinel, toggle, panel } = {}) {
    initCondenseOnScroll(header, sentinel);
    initMobileMenu(toggle, panel);
}

/**
 * Toggle the condensed header style based on the sentinel's visibility.
 * The sentinel sits at the top of the page flow; once it scrolls out of the
 * top of the viewport the header gains a more opaque `carbon` background.
 */
function initCondenseOnScroll(header, sentinel) {
    if (!header || !sentinel) return;

    const applyCondensed = (condensed) => {
        header.classList.toggle(CONDENSED_CLASS, condensed);
    };

    // Prefer IntersectionObserver; fall back to a scroll check where unsupported.
    if (typeof IntersectionObserver === "function") {
        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    // Sentinel visible at the top → not condensed; gone → condensed.
                    applyCondensed(!entry.isIntersecting);
                }
            },
            { root: null, threshold: 0 }
        );
        observer.observe(sentinel);
        return;
    }

    // Fallback: toggle from the sentinel's position relative to the viewport top.
    const onScroll = () => {
        applyCondensed(sentinel.getBoundingClientRect().bottom <= 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
}

/**
 * Wire the mobile menu toggle and keep aria-expanded in sync with the panel.
 * Closes the panel when a link inside it is activated.
 */
function initMobileMenu(toggle, panel) {
    if (!toggle || !panel) return;

    const setOpen = (open) => {
        panel.hidden = !open;
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
    };

    // Normalize initial state from the panel's current `hidden` attribute.
    setOpen(!panel.hidden);

    toggle.addEventListener("click", () => {
        setOpen(panel.hidden); // panel currently hidden → open it, and vice versa.
    });

    // Close the panel after a navigation link inside it is clicked.
    panel.addEventListener("click", (event) => {
        const link = event.target instanceof Element ? event.target.closest("a") : null;
        if (link && panel.contains(link)) {
            setOpen(false);
        }
    });
}
