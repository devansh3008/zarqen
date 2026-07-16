// motion.js — shared reduced-motion source of truth
//
// This module is the single place the rest of the app asks "should motion be
// suppressed?". It reads the live `(prefers-reduced-motion: reduce)` media
// query on every call so a mid-session preference change is always reflected.
//
// The module is side-effect-free until one of its functions is called: it
// registers no listeners and touches no globals at import time.

const QUERY = "(prefers-reduced-motion: reduce)";

/**
 * Resolve the reduced-motion media query, guarding environments where
 * `matchMedia` is unavailable (older browsers, some test runners).
 * @returns {MediaQueryList | null}
 */
function getMediaQueryList() {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
        return null;
    }
    return window.matchMedia(QUERY);
}

/**
 * Live reduced-motion flag. Returns the current value of the
 * `(prefers-reduced-motion: reduce)` media query every time it is called.
 * When `matchMedia` is unavailable, motion is allowed (returns false).
 * @returns {boolean} true when the user has requested reduced motion.
 */
export function prefersReducedMotion() {
    const mql = getMediaQueryList();
    return mql ? mql.matches : false;
}

/**
 * Subscribe to reduced-motion preference changes. The callback is invoked with
 * the new reduced-motion boolean whenever the preference toggles.
 * No-op when `matchMedia` is unavailable.
 * @param {(reduced: boolean) => void} cb
 * @returns {void}
 */
export function onMotionPreferenceChange(cb) {
    if (typeof cb !== "function") return;
    const mql = getMediaQueryList();
    if (!mql) return;

    const handler = (event) => cb(event.matches);

    // Modern browsers expose addEventListener on MediaQueryList; older WebKit
    // only supports the deprecated addListener API.
    if (typeof mql.addEventListener === "function") {
        mql.addEventListener("change", handler);
    } else if (typeof mql.addListener === "function") {
        mql.addListener(handler);
    }
}
