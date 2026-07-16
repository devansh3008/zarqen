// pixelStars.js — retro 16-bit pixel starfield, fixed page background
//
// Vanilla-JS port of a React canvas component, recolored to CUTWIRE's warm
// terminal palette: a mostly-cream pixel starfield over the `ink` void, with
// only rare `wire`-red and `signal`-green sparks and cream shooting-star
// trails. Runs at a deliberately low 16fps for a pixelated, retro cadence.
//
// Decorative only (aria-hidden in markup). Under reduced motion it paints a
// single static field and never starts the loop or spawns shooting stars.
//
// Requirements: 16.1 (no rAF loop under reduced motion), 5.7 (decorative-only).

// --- Palette (CUTWIRE terminal tokens) ---------------------------------------
// Weighted toward cream so the field reads monochrome; wire/signal are rare
// accent sparks, bright white is rarest.
const STAR_COLORS = [
    "#F2ECDD", // bone (cream)
    "#F2ECDD", // bone — weighted (dominant)
    "#CFC7B4", // dim cream
    "#8B8178", // ash
    "#E4483C", // wire red — rare accent
    "#3FB27F", // signal green — rare accent
    "#FFFFFF", // bright white — rarest
];

const TRAIL_RGB = "242, 236, 221"; // cream shooting-star trail

// --- Tuning constants (from the source component) ----------------------------
const STAR_DENSITY = 0.00004;   // larger, sparser stars
const TWINKLE_PROBABILITY = 0.7;
const MIN_TWINKLE_SPEED = 2;
const MAX_TWINKLE_SPEED = 4;
const PIXEL_SIZE = 4;           // slightly tighter than source (5) for a finer grain
const REGEN_INTERVAL_MS = 5000; // periodic partial regeneration
const PERCENT_TO_REGEN = 0.15;
const SHOOTING_PIXEL = 2;
const TARGET_FPS = 16;          // retro cadence
const FIELD_MAX_OPACITY = 0.85; // ceiling so the field never fights content

const noop = () => { };
const rand = (min, max) => min + Math.random() * (max - min);

/**
 * Initialize the pixel starfield on a fixed background canvas.
 * @param {Object} opts
 * @param {HTMLCanvasElement} opts.canvas
 * @param {boolean} [opts.reduced] reduced-motion flag
 * @returns {{ destroy: () => void }}
 */
export function initPixelStars({ canvas, reduced = false } = {}) {
    if (!canvas || typeof canvas.getContext !== "function") return { destroy: noop };
    const ctx = canvas.getContext("2d");
    if (!ctx) return { destroy: noop };

    const frameInterval = 1000 / TARGET_FPS;
    let bgStars = [];
    let shooting = [];
    let rafId = 0;
    let lastRender = 0;
    let regenTimer = null;
    let shootTimer = null;
    let running = false;

    const randomColor = () => STAR_COLORS[(Math.random() * STAR_COLORS.length) | 0];

    // -- Field construction ---------------------------------------------------
    function makeStar() {
        const cols = Math.max(1, Math.floor(canvas.width / PIXEL_SIZE));
        const rows = Math.max(1, Math.floor(canvas.height / PIXEL_SIZE));
        const base = rand(0.35, 0.85);
        return {
            x: ((Math.random() * cols) | 0) * PIXEL_SIZE,
            y: ((Math.random() * rows) | 0) * PIXEL_SIZE,
            color: randomColor(),
            baseOpacity: base,
            currentOpacity: base,
            twinkle: Math.random() < TWINKLE_PROBABILITY,
            twinkleSpeed: rand(MIN_TWINKLE_SPEED, MAX_TWINKLE_SPEED),
            twinkleDirection: -1,
            twinkleTimer: 0,
        };
    }

    function initField() {
        bgStars = [];
        const count = Math.floor(canvas.width * canvas.height * STAR_DENSITY);
        for (let i = 0; i < count; i++) bgStars.push(makeStar());
    }

    function regenField() {
        if (bgStars.length === 0) return;
        const n = Math.max(1, Math.floor(bgStars.length * PERCENT_TO_REGEN));
        for (let i = 0; i < n; i++) {
            bgStars[(Math.random() * bgStars.length) | 0] = makeStar();
        }
    }

    // -- Shooting stars -------------------------------------------------------
    function makeShootingStar() {
        return {
            x: Math.random() * canvas.width,
            y: 0,
            angle: 45 + Math.random() * 90, // down-left → down-right
            speed: rand(8, 13),
            distance: 0,
            trail: [],
        };
    }

    function drawStar(s) {
        ctx.fillStyle = s.color;
        ctx.globalAlpha = Math.min(FIELD_MAX_OPACITY, s.currentOpacity);
        ctx.fillRect(s.x, s.y, PIXEL_SIZE, PIXEL_SIZE);

        if (!s.twinkle) return;
        s.twinkleTimer += 1 / TARGET_FPS;
        if (s.twinkleTimer >= s.twinkleSpeed) {
            s.twinkleTimer = 0;
            s.twinkleDirection *= -1;
        }
        const progress = s.twinkleTimer / s.twinkleSpeed;
        if (progress < 0.5) {
            s.currentOpacity = s.twinkleDirection < 0 ? s.baseOpacity : s.baseOpacity * 0.3;
        } else {
            s.currentOpacity = s.twinkleDirection < 0 ? s.baseOpacity * 0.3 : s.baseOpacity;
        }
    }

    function updateAndDrawShooting() {
        if (shooting.length === 0) return;

        shooting = shooting
            .map((s) => {
                const rad = (s.angle * Math.PI) / 180;
                const nx = s.x + s.speed * Math.cos(rad);
                const ny = s.y + s.speed * Math.sin(rad);
                const nd = s.distance + s.speed;
                const trail = s.trail.slice();
                if (nd % 8 < s.speed) trail.push({ x: s.x, y: s.y, opacity: 1 });
                const updatedTrail = trail
                    .map((p) => ({ ...p, opacity: p.opacity - 0.1 }))
                    .filter((p) => p.opacity > 0);
                return { ...s, x: nx, y: ny, distance: nd, trail: updatedTrail };
            })
            .filter(
                (s) =>
                    s.x >= -30 && s.x <= canvas.width + 30 &&
                    s.y >= -30 && s.y <= canvas.height + 30
            );

        for (const s of shooting) {
            for (const p of s.trail) {
                ctx.globalAlpha = 1;
                ctx.fillStyle = `rgba(${TRAIL_RGB}, ${p.opacity})`;
                ctx.fillRect(p.x, p.y, SHOOTING_PIXEL, SHOOTING_PIXEL);
            }
            // pixelated star head (4x2 with two notched pixels)
            ctx.fillStyle = "#FFFFFF";
            ctx.globalAlpha = 1;
            for (let y = 0; y < 2; y++) {
                for (let x = 0; x < 4; x++) {
                    if ((x === 0 && y === 1) || (x === 3 && y === 0)) continue;
                    ctx.fillRect(
                        s.x + x * SHOOTING_PIXEL,
                        s.y + y * SHOOTING_PIXEL,
                        SHOOTING_PIXEL,
                        SHOOTING_PIXEL
                    );
                }
            }
        }
    }

    // -- Loop -----------------------------------------------------------------
    function frame(ts) {
        if (ts - lastRender < frameInterval) {
            rafId = requestAnimationFrame(frame);
            return;
        }
        lastRender = ts;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (const s of bgStars) drawStar(s);
        updateAndDrawShooting();
        ctx.globalAlpha = 1;
        rafId = requestAnimationFrame(frame);
    }

    function paintStatic() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (const s of bgStars) {
            ctx.fillStyle = s.color;
            ctx.globalAlpha = Math.min(FIELD_MAX_OPACITY, s.baseOpacity);
            ctx.fillRect(s.x, s.y, PIXEL_SIZE, PIXEL_SIZE);
        }
        ctx.globalAlpha = 1;
    }

    // -- Sizing ---------------------------------------------------------------
    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        initField();
    }

    resize();
    window.addEventListener("resize", resize);

    // Reduced motion: one static field, no loop, no shooting stars.
    if (reduced === true) {
        paintStatic();
        const onResizeStatic = () => { resize(); paintStatic(); };
        window.removeEventListener("resize", resize);
        window.addEventListener("resize", onResizeStatic);
        return {
            destroy() { window.removeEventListener("resize", onResizeStatic); },
        };
    }

    running = true;
    rafId = requestAnimationFrame(frame);
    regenTimer = setInterval(regenField, REGEN_INTERVAL_MS);

    const spawn = () => {
        shooting.push(makeShootingStar());
        shootTimer = setTimeout(spawn, rand(2000, 6000));
    };
    spawn();

    return {
        destroy() {
            if (!running) return;
            running = false;
            cancelAnimationFrame(rafId);
            clearInterval(regenTimer);
            clearTimeout(shootTimer);
            window.removeEventListener("resize", resize);
        },
    };
}
