// announcement.js — dismissible top bar + localStorage flag
//
// initAnnouncement(bar, storageKey):
//   - On init: if the dismissal flag is stored, hide the bar.
//   - On close-button click: hide the bar and persist the dismissal flag.
//   - All localStorage access is wrapped in try/catch so that, if storage
//     throws (e.g. private mode / disabled cookies), the dismiss still works
//     for the current session and init never errors.
//
// Requirements: 3.1, 3.2, 3.3, 3.4

const DISMISSED_VALUE = "1";

/**
 * Safely read the dismissal flag from localStorage.
 * Returns false if storage is unavailable or throws.
 * @param {string} key
 * @returns {boolean}
 */
function readDismissed(key) {
    try {
        return window.localStorage.getItem(key) === DISMISSED_VALUE;
    } catch {
        // Storage unavailable (private mode, disabled, security error) — treat as
        // "not dismissed" so the bar still shows this session.
        return false;
    }
}

/**
 * Safely persist the dismissal flag to localStorage.
 * Silently ignores errors so dismiss still works for the session.
 * @param {string} key
 */
function writeDismissed(key) {
    try {
        window.localStorage.setItem(key, DISMISSED_VALUE);
    } catch {
        // Storage unavailable — session-only dismissal is acceptable.
    }
}

/**
 * Hide the announcement bar.
 * @param {HTMLElement} bar
 */
function hideBar(bar) {
    bar.hidden = true;
}

/**
 * Initialize the dismissible announcement bar.
 * @param {HTMLElement | null} bar - The [data-announcement] element.
 * @param {string} [storageKey] - localStorage key for the dismissal flag.
 */
export function initAnnouncement(bar, storageKey = "zarqen.announcement.dismissed") {
    if (!bar) return;

    // If previously dismissed, keep it hidden on load and do nothing else.
    if (readDismissed(storageKey)) {
        hideBar(bar);
        return;
    }

    const closeButton = bar.querySelector('button[aria-label="Dismiss announcement"]')
        || bar.querySelector("button");

    if (!closeButton) return;

    closeButton.addEventListener("click", () => {
        hideBar(bar);
        writeDismissed(storageKey);
    });
}
