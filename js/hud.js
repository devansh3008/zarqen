// hud.js — terminal HUD overlay (Hacktron-style)
//
// A fixed, decorative, pointer-events-none overlay:
//   • Global crosshair — thin vertical/horizontal lines that track the cursor
//     across the ENTIRE viewport, a live "x / y" coordinate readout, and a soft
//     glow at the pointer.
//   • Corner dot-matrices — small square-dot clusters in the upper corners that
//     flicker like scanning telemetry.
//   • Client readout (bottom-left) — CLIENT / VIEWPORT / SCREEN / DEPTH.
//   • Clock readout (bottom-right) — live UTC + LOCAL time + STATUS.
//   • Scroll-progress hairline pinned to the top of the viewport.
//
// aria-hidden + pointer-events-none throughout. Under reduced motion the
// crosshair/glow and dot flicker are disabled; the clock still ticks.

const MONO = '"Geist Mono", ui-monospace, "SF Mono", Menlo, monospace';
const noop = () => { };

function injectStyles() {
    if (document.getElementById("hud-styles")) return;
    const css = `
    [data-hud]{--hud-edge:clamp(16px,2.6vw,44px);--hud-bottom:clamp(12px,1.6vw,24px);
        --hud-top:clamp(88px,12vh,132px);position:fixed;inset:0;z-index:30;pointer-events:none;
        font-family:${MONO};text-transform:uppercase;letter-spacing:.08em;}
    [data-hud-dock]{position:relative;height:44px;margin-top:56px;pointer-events:none;}
    .hud-block{position:absolute;width:330px;font-family:${MONO};font-size:10px;line-height:1.28;
        text-transform:uppercase;letter-spacing:.08em;
        color:var(--ash,#8B8178);padding:0;}
    .hud-block>div{display:block;white-space:nowrap;}
    .hud-block .pair{display:inline-flex;gap:5px;}
    .hud-block .pair+.pair{margin-left:12px;}
    .hud-block .k{color:rgba(242,236,221,.35);}
    .hud-block .v{color:var(--bone,#F2ECDD);}
    [data-hud] .hud-client{position:fixed;left:var(--hud-edge);bottom:var(--hud-bottom);}
    [data-hud] .hud-clock{position:fixed;right:var(--hud-edge);bottom:var(--hud-bottom);text-align:right;}
    [data-hud-dock] .hud-client{left:0;top:0;bottom:auto;}
    [data-hud-dock] .hud-clock{right:0;top:0;bottom:auto;text-align:right;}
    .hud-status-dot{display:inline-block;width:6px;height:6px;
        border-radius:9999px;background:var(--signal,#3FB27F);
        box-shadow:0 0 6px var(--signal,#3FB27F);vertical-align:middle;margin-right:4px;
        animation:statusPulse 2.4s ease-in-out infinite;}
    [data-hud] .hud-corner{position:absolute;display:grid;gap:3px;}
    [data-hud] .hud-corner.tl{top:var(--hud-top);left:var(--hud-edge);}
    [data-hud] .hud-corner.tr{top:var(--hud-top);right:var(--hud-edge);}
    [data-hud] .hud-dot{width:3px;height:3px;background:rgba(242,236,221,.12);
        transition:background-color .2s ease;}
    [data-hud] .hud-dot.on{background:rgba(242,236,221,.72);}
    [data-hud] .hud-dot.wire{background:var(--wire,#E4483C);}
    [data-hud] .hud-dot.signal{background:var(--signal,#3FB27F);}
    [data-hud] .hud-progress{position:fixed;top:0;left:0;height:2px;width:0;
        background:var(--wire,#E4483C);opacity:.8;}

    /* Global crosshair (fixed to viewport via the [data-hud] container). */
    [data-hud] .hud-crosshair{position:fixed;inset:0;opacity:0;
        transition:opacity .25s ease;}
    [data-hud] .hud-crosshair.on{opacity:1;}
    [data-hud] .hud-cx-v{position:absolute;top:0;bottom:0;width:1px;
        background:rgba(242,236,221,.10);}
    [data-hud] .hud-cx-h{position:absolute;left:0;right:0;height:1px;
        background:rgba(242,236,221,.10);}
    [data-hud] .hud-cx-label{position:absolute;font-family:${MONO};font-size:10px;
        letter-spacing:.08em;color:var(--wire,#E4483C);
        transform:translate(10px,10px);white-space:nowrap;}
    [data-hud] .hud-glow{position:absolute;width:340px;height:340px;border-radius:9999px;
        transform:translate(-50%,-50%);
        background:radial-gradient(circle,rgba(228,72,60,.10),rgba(228,72,60,0) 65%);}

    @media (max-width:767px){
        [data-hud] .hud-corner,[data-hud] .hud-crosshair{display:none;}
    }`;
    const style = document.createElement("style");
    style.id = "hud-styles";
    style.textContent = css;
    document.head.appendChild(style);
}

function detectBrowser() {
    const ua = navigator.userAgent;
    if (/Edg\//.test(ua)) return "Edge";
    if (/OPR\/|Opera/.test(ua)) return "Opera";
    if (/Firefox\//.test(ua)) return "Firefox";
    if (/Chrome\//.test(ua)) return "Chrome";
    if (/Safari\//.test(ua)) return "Safari";
    return "Browser";
}

function fmtTime(d, utc) {
    const h = String(utc ? d.getUTCHours() : d.getHours()).padStart(2, "0");
    const m = String(utc ? d.getUTCMinutes() : d.getMinutes()).padStart(2, "0");
    const s = String(utc ? d.getUTCSeconds() : d.getSeconds()).padStart(2, "0");
    return `${h}:${m}:${s}`;
}

/**
 * Initialize the HUD overlay.
 * @param {Object} [opts]
 * @param {boolean} [opts.reduced] reduced-motion flag
 * @returns {{ destroy: () => void }}
 */
export function initHud({ reduced = false } = {}) {
    try {
        injectStyles();

        const hud = document.createElement("div");
        hud.setAttribute("data-hud", "");
        hud.setAttribute("aria-hidden", "true");

        // Scroll progress hairline.
        const progress = document.createElement("div");
        progress.className = "hud-progress";
        hud.appendChild(progress);

        // Client readout (bottom-left).
        const client = document.createElement("div");
        client.className = "hud-block hud-client";
        const setClient = () => {
            client.innerHTML =
                `<div><span class="pair"><span class="k">CLIENT:</span><span class="v">${detectBrowser()}</span></span></div>` +
                `<div><span class="pair"><span class="k">VIEWPORT:</span><span class="v">${window.innerWidth}x${window.innerHeight}</span></span>` +
                `<span class="pair"><span class="k">SCREEN:</span><span class="v">${screen.width}x${screen.height}</span></span></div>` +
                `<div><span class="pair"><span class="k">DEPTH:</span><span class="v">${screen.colorDepth}BIT</span></span></div>`;
        };
        setClient();
        hud.appendChild(client);

        // Clock readout (bottom-right).
        const clock = document.createElement("div");
        clock.className = "hud-block hud-clock";
        const tick = () => {
            const d = new Date();
            const offsetMinutes = -d.getTimezoneOffset();
            const sign = offsetMinutes >= 0 ? "+" : "-";
            const absOffset = Math.abs(offsetMinutes);
            const zone = `GMT${sign}${Math.floor(absOffset / 60)}:${String(absOffset % 60).padStart(2, "0")}`;
            clock.innerHTML =
                `<div><span class="pair"><span class="k">UTC:</span><span class="v">${fmtTime(d, true)}</span></span>` +
                `<span class="pair"><span class="k">LOCAL:</span><span class="v">${fmtTime(d, false)}</span></span></div>` +
                `<div><span class="pair"><span class="k">UNIX:</span><span class="v">${Math.floor(d.getTime() / 1000)}</span></span></div>` +
                `<div><span class="pair"><span class="k">ZONE:</span><span class="v">${zone}</span></span>` +
                `<span class="pair"><span class="k">STATUS:</span><span><span class="hud-status-dot"></span><span class="v">ON</span></span></span></div>`;
        };
        tick();
        hud.appendChild(clock);

        // Top-corner square-dot matrices.
        const makeCluster = (cls, rows, cols) => {
            const el = document.createElement("div");
            el.className = `hud-corner ${cls}`;
            el.style.gridTemplateColumns = `repeat(${cols}, 3px)`;
            const cells = [];
            for (let i = 0; i < rows * cols; i++) {
                const d = document.createElement("span");
                d.className = "hud-dot";
                el.appendChild(d);
                cells.push(d);
            }
            const roll = () => {
                for (const d of cells) {
                    const r = Math.random();
                    d.className =
                        r < 0.26 ? "hud-dot on" :
                            r < 0.285 ? "hud-dot wire" :
                                r < 0.30 ? "hud-dot signal" : "hud-dot";
                }
            };
            roll();
            return { el, roll };
        };
        const tl = makeCluster("tl", 5, 5);
        const tr = makeCluster("tr", 5, 5);
        hud.appendChild(tl.el);
        hud.appendChild(tr.el);

        // Global crosshair — pointer-driven, whole viewport.
        const finePointer = !window.matchMedia || window.matchMedia("(pointer:fine)").matches;
        let cross = null;
        if (!reduced && finePointer) {
            cross = document.createElement("div");
            cross.className = "hud-crosshair";
            cross.innerHTML =
                '<div class="hud-glow"></div>' +
                '<div class="hud-cx-v"></div>' +
                '<div class="hud-cx-h"></div>' +
                '<div class="hud-cx-label"></div>';
            hud.appendChild(cross);
        }

        document.body.appendChild(hud);

        // --- Live updates ----------------------------------------------------
        window.addEventListener("resize", setClient);
        setInterval(tick, 1000);

        if (!reduced) {
            setInterval(() => { tl.roll(); tr.roll(); }, 220);
        }

        const updateHudDock = () => {
            const dock = document.querySelector("[data-hud-dock]");
            if (!dock) return;

            const blockHeight = Math.max(client.offsetHeight, clock.offsetHeight);
            const bottom = parseFloat(getComputedStyle(hud).getPropertyValue("--hud-bottom")) || 0;
            const dockTop = dock.getBoundingClientRect().top + window.scrollY;
            const floatingTop = window.scrollY + window.innerHeight - bottom - blockHeight;
            const shouldDock = floatingTop >= dockTop;
            const parent = shouldDock ? dock : hud;

            if (client.parentElement !== parent) parent.appendChild(client);
            if (clock.parentElement !== parent) parent.appendChild(clock);
        };

        const onScroll = () => {
            const doc = document.documentElement;
            const max = doc.scrollHeight - doc.clientHeight;
            progress.style.width = `${max > 0 ? (doc.scrollTop / max) * 100 : 0}%`;
            updateHudDock();
        };
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", updateHudDock);

        // Crosshair tracking (viewport coordinates).
        if (cross) {
            const glow = cross.querySelector(".hud-glow");
            const vLine = cross.querySelector(".hud-cx-v");
            const hLine = cross.querySelector(".hud-cx-h");
            const label = cross.querySelector(".hud-cx-label");
            let raf = 0;
            let px = 0, py = 0;
            const paint = () => {
                raf = 0;
                vLine.style.left = `${px}px`;
                hLine.style.top = `${py}px`;
                glow.style.left = `${px}px`;
                glow.style.top = `${py}px`;
                // Flip the label to the other side near the right/bottom edges.
                const flipX = px > window.innerWidth - 90;
                const flipY = py > window.innerHeight - 30;
                label.style.left = `${px}px`;
                label.style.top = `${py}px`;
                label.style.transform =
                    `translate(${flipX ? "calc(-100% - 10px)" : "10px"}, ${flipY ? "calc(-100% - 10px)" : "10px"})`;
                label.textContent = `x: ${px}  y: ${py}`;
            };
            window.addEventListener("pointermove", (e) => {
                px = Math.round(e.clientX);
                py = Math.round(e.clientY);
                cross.classList.add("on");
                if (!raf) raf = requestAnimationFrame(paint);
            }, { passive: true });
            // Hide when the pointer leaves the window.
            document.addEventListener("mouseleave", () => cross.classList.remove("on"));
            window.addEventListener("blur", () => cross.classList.remove("on"));
        }
    } catch (e) {
        return { destroy: noop };
    }
    return { destroy: noop };
}
