// main.js — ES module entry point
//
// Wires every behavior module against the real DOM in the documented init
// order (design.md → "main.js init order"). This module owns the single-source
// constants for the page's one conversion action (CALENDLY_URL) and the hero
// headline (HERO_TEXT), and reads the reduced-motion flag once to gate motion
// across every module.
//
// Requirements: 1.3 (single conversion action wired everywhere),
//               6.1 / 6.2 (honest credibility content — no fabricated
//               CVEs/customers/logos), 16.5 (reduced-motion source of truth).

import { prefersReducedMotion } from "./motion.js";
import { initAnnouncement } from "./announcement.js";
import { initNav } from "./nav.js";
import { initModal } from "./modal.js";
import { initReveals, initScrambleOnView, scrambleInPlace } from "./reveal.js";
import { initAccordion } from "./accordion.js";
import { initTicker } from "./ticker.js";
import { initCanvasWire } from "./canvasWire.js";
import { initPixelStars } from "./pixelStars.js";
<<<<<<< HEAD
import { initHud } from "./hud.js?v=5";

// --- Single-source constants -------------------------------------------------

// The one booking action. Every [data-book] control routes here (placeholder —
// swap for the real Calendly link before launch).
export const CALENDLY_URL = "https://calendly.com/zarqen/security-review";
=======
import { initHud } from "./hud.js?v=5";

// --- Single-source constants -------------------------------------------------

// The one booking action. Every [data-book] control routes here.
export const CALENDLY_URL = "https://calendly.com/devansh3008/zarqen-pre-ship-sec-review";
>>>>>>> origin/master

// The hero headline that the scramble/decode effect resolves to.
export const HERO_TEXT = "Ship Fast. Don't Ship Vulnerabilities.";

// --- Honest content reference (single source of truth) -----------------------
//
// Section copy is authored directly in the index.html markup, so this block is
// NOT rendered — it exists only as a lightweight, auditable reference of the
// honest content drawn verbatim from `absoulute_content.md`. Every credibility
// claim here is generic and truthful: no fabricated CVE identifiers, customer
// names, or third-party logos (Req 6.1, 6.2). If the copy ever moves to
// data-driven rendering, promote this into the exported source below.
//
// const CONTENT = {
//   navLinks: [
//     { label: "Services", href: "#services" },
//     { label: "Process",  href: "#process"  },
//     { label: "FAQ",      href: "#faq"       },
//   ],
//   // Generic, honest credibility claims only (Req 6.1, 6.2).
//   trustClaims: [
//     "Experienced Application Security Specialists",
//     "AI Security Expertise",
//     "Manual Testing",
//     "Responsible Disclosure & CVEs",
//     "Fast Turnaround",
//   ],
//   helpCards: [
//     { title: "AI Startups",                 detail: "LLMs, Agents, MCP, RAG, Tool Calling" },
//     { title: "SaaS Startups",               detail: "Launching new products and features rapidly" },
//     { title: "Teams Using AI Coding Tools", detail: "Cursor, Claude Code, Windsurf, Copilot, Lovable, Bolt, etc." },
//   ],
//   serviceCards: [
//     { title: "Pre-Ship Security Review",       price: "Starting at $2,500", ctaLabel: "Book Free Security Review" },
//     { title: "Architecture & Threat Review",   price: "Starting at $5,000", ctaLabel: "Book Free Security Review" },
//     { title: "AI Agent Security Review",       price: "Custom Pricing",     ctaLabel: "Book Free Security Review" },
//   ],
//   processSteps: [
//     { index: 1, title: "Book a Call",               detail: "Schedule a free 15-minute introduction." },
//     { index: 2, title: "We Perform a Security Scan", detail: "We analyze your public application before the meeting." },
//     { index: 3, title: "Review Findings Together",   detail: "We'll explain what we found, how serious it is, and whether a full assessment makes sense." },
//   ],
//   outcomes: [
//     { title: "Built for Fast-Moving Teams", detail: "We work around your release schedule." },
//     { title: "Human-Led Assessments",       detail: "Not just automated scanners." },
//     { title: "AI Security Expertise",        detail: "We understand modern AI applications, agents, MCP, and LLM integrations." },
//     { title: "Actionable Reports",           detail: "Developers get fixes—not just vulnerability lists." },
//     { title: "Startup Friendly",             detail: "Fast turnaround without enterprise consulting overhead." },
//   ],
//   faqItems: [
//     { id: "faq-panel-1", question: "Is the initial review free?" },
//     { id: "faq-panel-2", question: "Will I receive a report?" },
//     { id: "faq-panel-3", question: "Do you only use scanners?" },
//     { id: "faq-panel-4", question: "How long does a security review take?" },
//     { id: "faq-panel-5", question: "Do you help us fix vulnerabilities?" },
//     { id: "faq-panel-6", question: "Do you review AI applications?" },
//   ],
// };

// --- Entry point -------------------------------------------------------------

/**
 * Read the DOM and wire every module in the documented order. Each call is
 * guarded so a missing element degrades gracefully instead of throwing, keeping
 * the rest of the page interactive.
 * @returns {void}
 */
export function init() {
    // Single reduced-motion read shared by every motion-aware module (Req 16.5).
    const reduced = prefersReducedMotion();

    // 0. Dismissible announcement bar.
    const announcement = document.querySelector("[data-announcement]");
    if (announcement) {
        initAnnouncement(announcement);
    }

    // 1. Sticky/condense header + mobile menu.
    const header = document.querySelector("[data-nav-header]");
    const sentinel = document.querySelector("[data-nav-sentinel]");
    const toggle = document.querySelector("[data-mobile-toggle]");
    const panel = document.querySelector("[data-mobile-panel]");
    if (header && sentinel && toggle && panel) {
        initNav({ header, sentinel, toggle, panel });
    }

    // 2. Calendly modal — the single conversion action for every [data-book]
    //    control (Req 1.3).
    const modal = document.querySelector("[data-modal]");
    const triggers = document.querySelectorAll("[data-book]");
    if (modal) {
        initModal({ modal, triggers, calendlyUrl: CALENDLY_URL });
    }

    // 3. Scroll reveals — quick fade-up + fast eyebrow decode (both instant
    //    under reduced motion). Eyebrows are monospace, so no layout shift.
    initReveals({ reduced });
    initScrambleOnView({ reduced });

    // 4. FAQ accordion (independent items — multiple may stay open).
    const faq = document.querySelector("[data-faq]");
    if (faq) {
        initAccordion(faq, { single: false });
    }

    // 5. Auto-cycling credibility ticker (honest claims only; static when reduced).
    const ticker = document.querySelector("[data-ticker]");
    if (ticker) {
        initTicker(ticker, { reduced });
    }

    // 6. Hero headline decode — box-locked so the wider random glyphs never
    //    reflow or grow the headline (no layout push). Runs after fonts load so
    //    the reserved box is measured with the real Geist metrics.
    const scramble = document.querySelector("[data-scramble]");
    if (scramble && !reduced) {
        const runHero = () =>
            scrambleInPlace(scramble, {
                nowrap: false,
                duration: 950, // ── TUNABLE: hero headline decode speed (ms). Bigger = slower.
                chars: "!<>-_\\/[]{}=+*?#0123456789",
            });
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(runHero);
        else runHero();
    }

    // 7. Signature cut-wire hero canvas (single static frame when reduced).
    const wire = document.querySelector("[data-wire]");
    if (wire) {
        initCanvasWire({ canvas: wire, reduced });
    }

    // 8. Retro pixel starfield — fixed page background (static field when reduced).
    const stars = document.querySelector("[data-stars]");
    if (stars) {
        initPixelStars({ canvas: stars, reduced });
    }

    // 9. Terminal HUD overlay — GLOBAL crosshair + live coordinates, flickering
    //    corner dot-matrices, client/viewport readout, clock, scroll progress.
    initHud({ reduced });
}

// Run once the DOM is ready — or immediately if it already is (this module is
// loaded with `type="module"`, which defers execution until after parsing).
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
} else {
    init();
}
