// accordion.js - FAQ accordion state only.
//
// CSS owns the smooth height animation with the grid-row pattern:
// [data-faq-panel] is 0fr when closed and 1fr when its item has .is-open.

export function initAccordion(root, { single = false } = {}) {
    if (!root) return { open() { }, close() { } };

    const items = Array.from(root.querySelectorAll("[data-faq-item]"));
    const motionQuery = "(prefers-reduced-motion: reduce)";

    const partsOf = (item) => {
        const button = item.querySelector("button[aria-controls]");
        if (!button) return null;

        const panelId = button.getAttribute("aria-controls");
        const panel = panelId ? root.ownerDocument.getElementById(panelId) : null;
        return panel ? { button, panel } : null;
    };

    const clearClose = (panel) => {
        if (panel._closeTimer) {
            clearTimeout(panel._closeTimer);
            panel._closeTimer = null;
        }
        if (panel._closeDone) {
            panel.removeEventListener("transitionend", panel._closeDone);
            panel._closeDone = null;
        }
    };

    const prefersReducedMotion = () =>
        typeof window !== "undefined" &&
        typeof window.matchMedia === "function" &&
        window.matchMedia(motionQuery).matches;

    const setOpen = (item, expanded) => {
        const p = partsOf(item);
        if (!p) return;
        clearClose(p.panel);

        p.button.setAttribute("aria-expanded", String(expanded));
        p.panel.setAttribute("aria-hidden", String(!expanded));

        if (expanded) {
            p.panel.hidden = false;
            requestAnimationFrame(() => item.classList.add("is-open"));
            return;
        }

        item.classList.remove("is-open");

        if (p.panel.hidden || prefersReducedMotion()) {
            p.panel.hidden = true;
            return;
        }

        const done = (event) => {
            if (event && event.propertyName !== "grid-template-rows") return;
            clearClose(p.panel);
            if (p.button.getAttribute("aria-expanded") === "false") {
                p.panel.hidden = true;
            }
        };

        p.panel._closeDone = done;
        p.panel.addEventListener("transitionend", done);
        p.panel._closeTimer = setTimeout(done, 360);
    };

    const close = (item) => setOpen(item, false);

    const open = (item) => {
        if (single) {
            for (const other of items) {
                if (other !== item) close(other);
            }
        }
        setOpen(item, true);
    };

    for (const item of items) {
        const p = partsOf(item);
        if (!p) continue;

        if (p.panel.id) p.button.setAttribute("aria-controls", p.panel.id);
        const startsOpen = p.button.getAttribute("aria-expanded") === "true";
        item.classList.toggle("is-open", startsOpen);
        p.button.setAttribute("aria-expanded", String(startsOpen));
        p.panel.setAttribute("aria-hidden", String(!startsOpen));
        p.panel.hidden = !startsOpen;

        p.button.addEventListener("click", () => {
            const isOpen = p.button.getAttribute("aria-expanded") === "true";
            if (isOpen) close(item);
            else open(item);
        });
    }

    return { open, close };
}
