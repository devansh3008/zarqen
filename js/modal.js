// modal.js — Calendly booking modal (open/close/focus-trap/lazy-embed)
//
// Implements the single conversion action for CUTWIRE: every [data-book] control
// opens one accessible dialog that lazily embeds Calendly on first open, with a
// graceful fallback link if the embed cannot load.
//
// Requirements: 1.1, 1.3, 1.5, 1.6, 14.1–14.5

const CALENDLY_SCRIPT_SRC = "https://assets.calendly.com/assets/external/widget.js";

// Elements that can receive keyboard focus, used by the Tab focus trap.
const FOCUSABLE_SELECTOR = [
    'a[href]',
    'button:not([disabled])',
    'textarea:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    'iframe',
    '[tabindex]:not([tabindex="-1"])',
].join(",");

/**
 * Wire the Calendly booking modal and every booking trigger.
 *
 * @param {Object} opts
 * @param {HTMLElement} opts.modal - the [data-modal] container
 * @param {NodeListOf<HTMLElement>|HTMLElement[]} opts.triggers - every [data-book] control
 * @param {string} opts.calendlyUrl - the single CALENDLY_URL
 * @returns {{ open: () => void, close: () => void }}
 */
export function initModal({ modal, triggers, calendlyUrl }) {
    // Guard: without a modal container there is nothing to wire.
    if (!modal) {
        return { open() { }, close() { } };
    }

    const overlay = modal.querySelector("[data-modal-overlay]");
    const closeButton = modal.querySelector("[data-modal-close]");
    const dialog = modal.querySelector('[role="dialog"]') || modal;
    const mount = modal.querySelector("[data-calendly-mount]");
    const fallback = modal.querySelector("[data-calendly-fallback]");
    const mainEl = document.getElementById("main") || document.querySelector("main");

    let lastFocused = null; // trigger to return focus to on close
    let loaded = false; // lazy-embed guard: Calendly injected on first open only
    let closeTransitionTimer = null;
    let fallbackTimer = null;

    function open() {
        // Record the control that opened the modal so we can restore focus on close.
        lastFocused = document.activeElement;

        // Cancel any in-flight close so re-opening mid-transition behaves.
        if (closeTransitionTimer) {
            clearTimeout(closeTransitionTimer);
            closeTransitionTimer = null;
        }

        modal.hidden = false;
        // Force a reflow so the CSS transition runs when is-open is added.
        void modal.offsetWidth;
        modal.classList.add("is-open");

        document.body.style.overflow = "hidden";

        // Make the background non-interactive for pointer, keyboard, and AT users.
        if (mainEl) {
            mainEl.setAttribute("inert", "");
            mainEl.setAttribute("aria-hidden", "true");
        }

        // Lazily embed Calendly on the first open only.
        if (!loaded) {
            loaded = true;
            lazyLoadCalendly();
        }

        // Move keyboard focus into the dialog (Req 14.1).
        if (closeButton) {
            closeButton.focus();
        } else {
            const firstFocusable = getFocusable()[0];
            if (firstFocusable) firstFocusable.focus();
        }
    }

    function close() {
        modal.classList.remove("is-open");

        document.body.style.overflow = "";

        if (mainEl) {
            mainEl.removeAttribute("inert");
            mainEl.removeAttribute("aria-hidden");
        }

        // Hide after the CSS transition finishes; fall back to a timer in case
        // no transition runs (e.g. reduced motion).
        const onEnd = (e) => {
            if (e.target !== modal) return;
            finishClose();
        };
        modal.addEventListener("transitionend", onEnd, { once: true });
        closeTransitionTimer = setTimeout(finishClose, 300);

        function finishClose() {
            if (closeTransitionTimer) {
                clearTimeout(closeTransitionTimer);
                closeTransitionTimer = null;
            }
            modal.removeEventListener("transitionend", onEnd);
            modal.hidden = true;
        }

        // Return focus to the opening trigger (Req 14.5).
        if (lastFocused && typeof lastFocused.focus === "function") {
            lastFocused.focus();
        }
    }

    function getFocusable() {
        return Array.from(dialog.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
            (el) => el.offsetParent !== null || el === document.activeElement
        );
    }

    function trapFocus(e) {
        if (e.key === "Escape") {
            e.preventDefault();
            close();
            return;
        }

        if (e.key !== "Tab") return;

        const focusables = getFocusable();
        if (focusables.length === 0) {
            e.preventDefault();
            return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;

        if (e.shiftKey) {
            // Shift+Tab from the first element cycles to the last.
            if (active === first || !dialog.contains(active)) {
                e.preventDefault();
                last.focus();
            }
        } else {
            // Tab from the last element cycles back to the first.
            if (active === last || !dialog.contains(active)) {
                e.preventDefault();
                first.focus();
            }
        }
    }

    function showFallback() {
        if (fallback) fallback.hidden = false;
    }

    function lazyLoadCalendly() {
        // Without a mount point or URL, degrade straight to the fallback link.
        if (!mount || !calendlyUrl) {
            showFallback();
            return;
        }

        // Calendly creates its own widget inside this plain mount element.
        // Marking the parent as a widget as well causes the auto-loader to
        // hydrate it a second time.
        mount.replaceChildren();
        mount.style.minWidth = "320px";
        mount.style.width = "100%";
        mount.style.height = "640px";

        // A direct iframe is intentionally used instead of Calendly's auto-loader:
        // it guarantees exactly one scheduler instance in this dialog.
        const iframe = document.createElement("iframe");
        const separator = calendlyUrl.includes("?") ? "&" : "?";
        iframe.src = `${calendlyUrl}${separator}embed_domain=${encodeURIComponent(window.location.hostname)}&embed_type=Inline`;
        iframe.title = "Schedule a security review";
        iframe.loading = "lazy";
        iframe.style.width = "100%";
        iframe.style.height = "100%";
        iframe.style.border = "0";
        iframe.addEventListener("error", showFallback, { once: true });
        mount.appendChild(iframe);

        // Safety net: if no Calendly iframe appears, surface the fallback so the
        // visitor can still reach the single conversion goal (Req 1.6).
        fallbackTimer = setTimeout(() => {
            if (!mount.querySelector("iframe")) {
                showFallback();
            }
        }, 8000);
    }

    // Wire every booking trigger to the single action (Req 1.1, 1.3).
    const triggerList = triggers ? Array.from(triggers) : [];
    triggerList.forEach((trigger) => {
        trigger.addEventListener("click", (e) => {
            e.preventDefault();
            open();
        });
    });

    // Close controls: dedicated close button and overlay/backdrop click.
    if (closeButton) {
        closeButton.addEventListener("click", close);
    }
    if (overlay) {
        overlay.addEventListener("click", close);
    }

    // Escape + Tab handling while the modal is open (Req 14.2, 14.4).
    modal.addEventListener("keydown", trapFocus);

    return { open, close };
}
