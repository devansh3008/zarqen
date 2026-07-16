// canvasWire.js — signature cut-wire mouse-reactive hero canvas
//
// Renders the page's signature moment: a taut horizontal "wire" of monospace
// glyphs spanning the hero, sitting inside a faint ambient glyph field. As the
// pointer approaches, nearby glyphs brighten and displace; at the pointer's
// horizontal position the wire visibly severs — its two ends recoil apart with
// a soft wire-red spark — and heals again as the pointer moves on.
//
// The canvas is purely decorative (aria-hidden in markup): it carries no
// information not already present in the hero text, so it degrades to nothing
// (Req 5.7). Under reduced motion a single dim frame is painted and no
// animation loop ever starts (Req 16.1). If the 2D context is unavailable the
// module is a no-op and the hero text simply sits on the `ink` background
// (Req 5.6).
//
// Design reference: design.md → "Algorithm: Cut-Wire Mouse-Reactive Canvas".

// --- Palette (from the design's color tokens) --------------------------------
const COLOR_BONE = "#F2ECDD"; // ambient + wire glyphs (warm cream)
const COLOR_WIRE = "#E4483C"; // the cut / spark accent

// --- Tuning constants --------------------------------------------------------
const MAX_DPR = 2; // cap device-pixel-ratio so retina/mobile stay cheap
const RADIUS = 150; // px: pointer influence radius (brighten + displace)
const CUT_WIDTH = 72; // px: half-width of the wire sever zone around the pointer
const AMBIENT_BASE = 0.08; // base opacity of ambient (non-wire) glyphs — faint so text stays readable
const WIRE_BASE = 0.5; // base opacity of the wire row — reads as a taut line
const BRIGHTEN = 0.6; // extra opacity added at the pointer center
const DISPLACE = 6; // px: max ambient vertical jitter near the pointer
const RECOIL = 0.85; // multiplier for how far severed wire glyphs recoil
const SHIMMER = 0.003; // per-cell per-frame chance to re-roll a glyph (terminal flicker)
const RESIZE_DEBOUNCE = 150; // ms
// Denser, dot-matrix terminal charset — more glyph variety reads like a
// scrolling console while staying faint enough that the hero text is readable.
const DEFAULT_CHARSET = "01·:+=|/\\<>[]{}#*";

const noop = () => { };

/**
 * Columns of glyphs per row, scaled down for small viewports so mobile stays
 * light. Callers may override with an explicit `density`.
 * @param {number} width viewport (client) width in CSS px
 * @returns {number}
 */
function densityForWidth(width) {
    if (width < 480) return 34;
    if (width < 768) return 52;
    if (width < 1200) return 76;
    return 100;
}

/**
 * Debounce a function on the trailing edge.
 * @param {Function} fn
 * @param {number} wait ms
 */
function debounce(fn, wait) {
    let timer = null;
    const debounced = (...args) => {
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => {
            timer = null;
            fn(...args);
        }, wait);
    };
    debounced.cancel = () => {
        if (timer) clearTimeout(timer);
        timer = null;
    };
    return debounced;
}

/**
 * Initialize the cut-wire hero canvas.
 *
 * @param {Object} opts
 * @param {HTMLCanvasElement} opts.canvas   the decorative hero canvas
 * @param {boolean} opts.reduced            reduced-motion flag (from motion.js)
 * @param {number} [opts.density]           glyphs per row; auto-scaled by viewport when omitted
 * @param {string} [opts.charset]           glyph pool
 * @returns {{ destroy: () => void }}
 */
export function initCanvasWire({ canvas, reduced, density, charset = DEFAULT_CHARSET } = {}) {
    // Guard: no canvas element, or a browser/context that can't give us 2D.
    // Leaving early keeps the hero text on the `ink` background (Req 5.6).
    if (!canvas || typeof canvas.getContext !== "function") {
        return { destroy: noop };
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) {
        return { destroy: noop };
    }

    // The canvas is `pointer-events-none` (behind the hero content), so pointer
    // events are observed on its host element and mapped into canvas-local
    // coordinates via the bounding rect.
    const host = canvas.parentElement || canvas;

    const pool = charset && charset.length ? charset : DEFAULT_CHARSET;
    const randomGlyph = () => pool[(Math.random() * pool.length) | 0];

    const pointer = { x: -9999, y: -9999, active: false };

    /** @type {{x:number,y:number,char:string,base:number,wire:boolean}[]} */
    let field = [];
    let cell = 16; // px size of a glyph cell (derived from density)
    let fontPx = 14;
    let wireRowY = 0; // canvas-local y of the wire row center
    let rafId = 0;
    let running = false;

    // -- Sizing ---------------------------------------------------------------
    function measure() {
        const width = canvas.clientWidth || host.clientWidth || 0;
        const height = canvas.clientHeight || host.clientHeight || 0;
        if (width <= 0 || height <= 0) return { width: 0, height: 0 };

        const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
        // Setting width/height resets the entire 2D context state.
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        // Draw in CSS pixels; the transform handles the dpr scale-up.
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        return { width, height };
    }

    function buildField(width, height) {
        const cols = Math.max(1, Math.round(density || densityForWidth(width)));
        cell = width / cols;
        fontPx = Math.max(8, cell * 0.86);
        ctx.font = `${fontPx}px "Geist Mono", ui-monospace, Menlo, monospace`;

        const rows = Math.max(1, Math.floor(height / cell));
        const centerRow = Math.floor(rows / 2);
        wireRowY = centerRow * cell + cell / 2;

        const next = [];
        for (let r = 0; r < rows; r++) {
            const isWire = r === centerRow;
            const y = r * cell + cell / 2;
            for (let c = 0; c < cols; c++) {
                next.push({
                    x: c * cell + cell / 2,
                    y,
                    char: randomGlyph(),
                    base: isWire ? WIRE_BASE : AMBIENT_BASE,
                    wire: isWire,
                });
            }
        }
        field = next;
    }

    function resize() {
        const { width, height } = measure();
        if (width <= 0 || height <= 0) return;
        buildField(width, height);
    }

    // -- Rendering ------------------------------------------------------------
    function clear() {
        // Transparent clear each frame so the section's `ink` background shows
        // through — we never paint an opaque background.
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.restore();
    }

    function drawSpark(x, y, strength) {
        // A soft radial bloom at the cut point — a gentle fade, never a strobe.
        const r = CUT_WIDTH * 0.9;
        const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
        grad.addColorStop(0, COLOR_WIRE);
        grad.addColorStop(1, "rgba(228,72,60,0)");
        ctx.globalAlpha = Math.min(0.55, 0.55 * strength);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();

        // A short bright core streak so the sever reads as an exposed conductor.
        ctx.globalAlpha = Math.min(0.9, 0.9 * strength);
        ctx.fillStyle = COLOR_WIRE;
        ctx.fillRect(x - 1, y - cell * 0.5, 2, cell);
    }

    /**
     * Draw one animation frame. Single clearRect + single fillText pass per
     * cell (design's performance contract).
     */
    function frame(t) {
        clear();

        const active = pointer.active;
        const cutX = active ? pointer.x : null;
        // How "on the wire" the pointer is vertically. Keeps a floor so the
        // wire still severs at the pointer's x when the cursor is elsewhere in
        // the hero (Req 5.3), but blooms fully when the cursor is on the line.
        const sever = active
            ? Math.max(0.2, 1 - Math.abs(pointer.y - wireRowY) / (RADIUS * 1.5))
            : 0;

        // Draw the spark once (not per severed cell) at the cut point.
        if (cutX !== null) {
            drawSpark(cutX, wireRowY, sever);
        }

        let lastColor = null;
        for (let i = 0; i < field.length; i++) {
            const c = field[i];

            let influence = 0;
            if (active) {
                const dx = c.x - pointer.x;
                const dy = c.y - pointer.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                influence = dist < RADIUS ? 1 - dist / RADIUS : 0;
            }

            const alpha = Math.min(1, c.base + influence * BRIGHTEN);

            let drawX = c.x;
            let drawY = c.y;
            let color = COLOR_BONE;

            if (c.wire && cutX !== null && Math.abs(c.x - cutX) < CUT_WIDTH) {
                // Severed segment: recoil away from the cut, tinted wire-red.
                const gap = CUT_WIDTH - Math.abs(c.x - cutX);
                const dir = c.x < cutX ? -1 : 1;
                drawX = c.x + dir * gap * RECOIL * sever;
                color = COLOR_WIRE;
            } else {
                // Ambient / intact wire: subtle vertical jitter near the pointer.
                drawY = c.y - influence * DISPLACE * Math.sin(t / 200 + c.x * 0.12);
            }

            if (color !== lastColor) {
                ctx.fillStyle = color;
                lastColor = color;
            }
            ctx.globalAlpha = alpha;
            ctx.fillText(c.char, drawX, drawY);

            // Occasional glyph re-roll for terminal shimmer.
            if (Math.random() < SHIMMER) c.char = randomGlyph();
        }

        ctx.globalAlpha = 1;
        rafId = window.requestAnimationFrame(frame);
    }

    /**
     * Paint a single, dim, static frame with no wire break and no motion —
     * the reduced-motion presentation (Req 16.1).
     */
    function paintStaticFrame() {
        clear();
        let lastColor = null;
        for (let i = 0; i < field.length; i++) {
            const c = field[i];
            if (COLOR_BONE !== lastColor) {
                ctx.fillStyle = COLOR_BONE;
                lastColor = COLOR_BONE;
            }
            // Wire row a touch stronger than ambient, but everything stays dim.
            ctx.globalAlpha = c.wire ? WIRE_BASE * 0.7 : c.base;
            ctx.fillText(c.char, c.x, c.y);
        }
        ctx.globalAlpha = 1;
    }

    // -- Pointer tracking -----------------------------------------------------
    function onPointerMove(e) {
        const rect = canvas.getBoundingClientRect();
        pointer.x = e.clientX - rect.left;
        pointer.y = e.clientY - rect.top;
        pointer.active = true;
    }
    function onPointerLeave() {
        pointer.active = false;
        pointer.x = -9999;
        pointer.y = -9999;
    }

    // -- Wiring ---------------------------------------------------------------
    resize();

    if (reduced === true) {
        // Reduced motion: one dim static frame, no listeners driving motion,
        // no animation loop. Keep the frame crisp across resizes only.
        paintStaticFrame();
        const onResizeStatic = debounce(() => {
            resize();
            paintStaticFrame();
        }, RESIZE_DEBOUNCE);
        window.addEventListener("resize", onResizeStatic);
        return {
            destroy() {
                onResizeStatic.cancel();
                window.removeEventListener("resize", onResizeStatic);
            },
        };
    }

    const onResize = debounce(resize, RESIZE_DEBOUNCE);
    window.addEventListener("resize", onResize);
    host.addEventListener("pointermove", onPointerMove);
    host.addEventListener("pointerleave", onPointerLeave);

    running = true;
    rafId = window.requestAnimationFrame(frame);

    return {
        destroy() {
            if (!running) return;
            running = false;
            window.cancelAnimationFrame(rafId);
            onResize.cancel();
            window.removeEventListener("resize", onResize);
            host.removeEventListener("pointermove", onPointerMove);
            host.removeEventListener("pointerleave", onPointerLeave);
        },
    };
}
