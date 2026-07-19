/**
 * tailwind.config.js — CUTWIRE theme tokens
 *
 * Theme tokens (colors, fonts, type scale, keyframes/animation) defined in
 * task 1.2. This same config is mirrored by the inline dev config in
 * index.html (Tailwind Play CDN); keep the two in sync.
 */
module.exports = {
    content: ["./index.html", "./js/**/*.js"],
    theme: {
        extend: {
            colors: {
                ink: "#100A08",       // warm near-black terminal void
                panel: "#150E0A",     // cards/panels, a hair above ink
                carbon: "#150E0A",    // alias of panel (legacy)
                bone: "#F2ECDD",      // warm cream foreground
                ash: "#8B8178",       // muted mono
                wire: "#E4483C",      // signature exposed-copper red
                signal: "#3FB27F",    // operational green
                hairline: "rgba(242,236,221,0.14)",
                "hairline-strong": "rgba(242,236,221,0.30)",
            },
            fontFamily: {
                display: ['"Geist"', "system-ui", "sans-serif"],
                sans: ['"Geist Mono"', "ui-monospace", '"SF Mono"', "Menlo", "monospace"],
                mono: ['"Geist Mono"', "ui-monospace", '"SF Mono"', "Menlo", "monospace"],
            },
            fontSize: {
                hero: ["clamp(2.75rem,7vw,6rem)", { lineHeight: "0.98", letterSpacing: "-0.02em" }],
                h2: ["clamp(2rem,4vw,3.25rem)", { lineHeight: "1.05", letterSpacing: "-0.01em" }],
                h3: ["clamp(1.25rem,2vw,1.6rem)", { lineHeight: "1.15" }],
                lead: ["clamp(1.05rem,1.4vw,1.3rem)", { lineHeight: "1.5" }],
                base: ["1rem", { lineHeight: "1.6" }],
                meta: ["0.8125rem", { lineHeight: "1.4", letterSpacing: "0.02em" }],
                eyebrow: ["0.75rem", { lineHeight: "1", letterSpacing: "0.2em" }],
            },
            maxWidth: { content: "72rem" },
            keyframes: {
                marquee: { "0%": { transform: "translateX(0)" }, "100%": { transform: "translateX(-50%)" } },
                revealUp: { "0%": { opacity: "0", transform: "translateY(16px)" }, "100%": { opacity: "1", transform: "translateY(0)" } },
                spark: { "0%": { opacity: "1" }, "100%": { opacity: "0" } },
            },
            animation: {
                marquee: "marquee 40s linear infinite",
                reveal: "revealUp 0.6s cubic-bezier(0.22,1,0.36,1) both",
            },
        },
    },
    plugins: [],
};
