import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { CATEGORIES, pad, TOTAL_ASSETS, type Asset, type Category } from "../data/portfolio";
import { useReducedMotion } from "../hooks/motion";
import { markViewed, useViewed } from "../hooks/viewed";
import { Slot } from "./ui";
import { Lightbox } from "./Lightbox";
import "./Gallery.css";

/* =========================================================
   Walk-through exhibition hall, drawn with CSS 3D transforms only.
   World units are CSS pixels: x across the hall, y down, z into the
   distance (negative = further away). The camera walks a corridor
   down the middle of the hall and turns to face each wall.
   ========================================================= */

const HALL_W = 1500;          // wall to wall
const FLOOR_Y = 430;          // floor sits below eye level (y points down)
const CEIL_Y = -420;
const ART_Y = -30;            // centre line of the hung work
const SLOT_Z = 780;           // spacing between pieces on one wall
const BAY_GAP = 420;          // breathing room between categories
const START_Z = -820;         // first piece, ahead of the entrance
const SEG = 1000;             // wall / floor tile length
const ENTRANCE_Z = 700;

type Side = "left" | "right" | "end";
interface Piece {
  n: number;                  // 0..20, tour order
  cat: Category;
  index: number;              // index within its category
  asset: Asset;
  side: Side;
  z: number;
  y: number;
  w: number;
  h: number;
}
interface Bay { cat: Category; z: number }

/* Rooms in walking order. The strongest piece (Stellaviva) greets the visitor first;
   the photobooth layout closes the hall on the end wall. */
const ROOMS: Category[] = [
  ...CATEGORIES.filter((c) => c.slug === "logo-designs"),
  ...CATEGORIES.filter((c) => c.slug !== "logo-designs"),
];

function buildHall() {
  const pieces: Piece[] = [];
  const bays: Bay[] = [];
  let z = START_Z + SLOT_Z / 2;
  let endZ = 0;
  ROOMS.forEach((cat, ci) => {
    const last = ci === ROOMS.length - 1 && cat.assets.length === 1;
    if (last) {
      endZ = z - SLOT_Z * 0.6;
      bays.push({ cat, z: endZ + 820 });
    } else {
      bays.push({ cat, z });
    }
    cat.assets.forEach((asset, index) => {
      const max = asset.h > asset.w ? { w: 420, h: 520 } : { w: 640, h: 440 };
      const s = Math.min(max.w / asset.w, max.h / asset.h);
      const row = Math.floor(index / 2);
      pieces.push({
        n: pieces.length, cat, index, asset,
        side: last ? "end" : index % 2 === 0 ? "left" : "right",
        z: last ? endZ : z - SLOT_Z * (row + 0.5),
        y: last ? ART_Y - 50 : ART_Y,
        w: Math.round(asset.w * s * (last ? 1.2 : 1)),
        h: Math.round(asset.h * s * (last ? 1.2 : 1)),
      });
    });
    if (!last) z -= Math.ceil(cat.assets.length / 2) * SLOT_Z + BAY_GAP;
  });
  return { pieces, bays, endZ };
}

const HALL = buildHall();
const MIN_Z = HALL.endZ + 520;
const MAX_Z = ENTRANCE_Z - 250;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Placement of a thing hung on one of the walls (or the end wall). */
function wallTransform(side: Side, z: number, y: number, inset = 16) {
  if (side === "left") return `translate3d(${-HALL_W / 2 + inset}px, ${y}px, ${z}px) rotateY(90deg)`;
  if (side === "right") return `translate3d(${HALL_W / 2 - inset}px, ${y}px, ${z}px) rotateY(-90deg)`;
  return `translate3d(0px, ${y}px, ${z + inset}px)`;
}

interface Cam { x: number; z: number; yaw: number }

export function Gallery() {
  const reduced = useReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const mapCam = useRef<SVGGElement>(null);
  const cam = useRef<Cam>({ x: 0, z: MAX_Z, yaw: 0 });
  const target = useRef<Cam>({ x: 0, z: MAX_Z, yaw: 0 });
  const raf = useRef(0);
  const persp = useRef(900);
  const [focus, setFocus] = useState(0);
  const focusRef = useRef(0);
  const flight = useRef<number | null>(null); // piece being flown to; free movement clears it
  const [settled, setSettled] = useState(true);
  const seen = useViewed();
  // Only pictures within a few rooms of the visitor are mounted, to keep phone memory low.
  const [nearZ, setNearZ] = useState(MAX_Z);
  const nearRef = useRef(MAX_Z);
  const [moved, setMoved] = useState(false);
  const [box, setBox] = useState<{ slug: string; index: number } | null>(null);
  const boxOpen = useRef(false);
  boxOpen.current = box !== null;

  /* ---- render the camera ---- */
  const apply = useCallback(() => {
    const c = cam.current;
    if (world.current) {
      world.current.style.transform =
        `translateZ(${persp.current}px) rotateY(${c.yaw}deg) translate3d(${-c.x}px, 0px, ${-c.z}px)`;
    }
    const bucket = Math.round(c.z / 800) * 800;
    if (bucket !== nearRef.current) { nearRef.current = bucket; setNearZ(bucket); }
    if (mapCam.current) mapCam.current.setAttribute("transform", `translate(${c.x} ${c.z}) rotate(${c.yaw})`);

    // Which piece is the visitor looking at? Closest to the centre of view, weighted by distance.
    if (flight.current !== null) return;
    let best = focusRef.current, bestScore = Infinity;
    const rad = (c.yaw * Math.PI) / 180;
    for (const p of HALL.pieces) {
      const px = p.side === "left" ? -HALL_W / 2 : p.side === "right" ? HALL_W / 2 : 0;
      const dx = px - c.x, dz = p.z - c.z;
      const dist = Math.hypot(dx, dz);
      const ang = Math.atan2(dx, -dz) - rad;
      const off = Math.abs(Math.atan2(Math.sin(ang), Math.cos(ang)));
      const score = off * 3 + dist / 900;
      if (off < 1.2 && score < bestScore) { bestScore = score; best = p.n; }
    }
    if (best !== focusRef.current) { focusRef.current = best; setFocus(best); }
  }, []);

  const lastT = useRef(0);
  const loop = useCallback((now: number) => {
    const c = cam.current, t = target.current;
    // Time-based easing: the same glide at 30, 60 or 120 frames per second.
    const dt = lastT.current ? Math.min(0.25, (now - lastT.current) / 1000) : 1 / 60;
    lastT.current = now;
    const k = 1 - Math.exp(-dt * 7);
    c.x += (t.x - c.x) * k;
    c.z += (t.z - c.z) * k;
    c.yaw += (t.yaw - c.yaw) * k;
    const done = Math.abs(t.x - c.x) < 0.5 && Math.abs(t.z - c.z) < 0.5 && Math.abs(t.yaw - c.yaw) < 0.05;
    if (done) Object.assign(c, t);
    // Close enough to count as seen, even if the visitor moves on before the camera fully stops.
    if (flight.current !== null && Math.abs(t.z - c.z) < 60 && Math.abs(t.yaw - c.yaw) < 4) markViewed(HALL.pieces[flight.current].asset.code);
    apply();
    if (done) {
      raf.current = 0;
      lastT.current = 0;
      setSettled(true);
    }
    else raf.current = requestAnimationFrame(loop);
  }, [apply]);

  const go = useCallback((next: Partial<Cam>, fly: number | null = null) => {
    flight.current = fly;
    const t = target.current;
    Object.assign(t, next);
    t.z = clamp(t.z, MIN_Z, MAX_Z);
    t.x = clamp(t.x, -HALL_W / 2 + 260, HALL_W / 2 - 260);
    t.yaw = clamp(t.yaw, -120, 120);
    if (reduced) {
      Object.assign(cam.current, t); apply(); setSettled(true);
      if (fly !== null) markViewed(HALL.pieces[fly].asset.code);
      return;
    }
    setSettled(false);
    if (!raf.current) raf.current = requestAnimationFrame(loop);
  }, [reduced, apply, loop]);

  /** Walk up to a piece and face it, close enough that it fills about half the view. */
  const flyTo = useCallback((n: number) => {
    const p = HALL.pieces[(n + HALL.pieces.length) % HALL.pieces.length];
    if (p.n === focusRef.current && flight.current === p.n) return;
    const vw = stage.current?.clientWidth ?? 1200;
    const vh = stage.current?.clientHeight ?? 800;
    // The end wall also frames the finale button below the piece.
    const fitH = p.side === "end" ? p.h + 200 : p.h;
    const d = clamp(Math.max((p.w * persp.current) / (vw * 0.56), (fitH * persp.current) / (vh * 0.62)), 360, p.side === "end" ? 2600 : HALL_W - 320);
    focusRef.current = p.n;
    setFocus(p.n);
    setMoved(true);
    if (p.side === "left") go({ x: -HALL_W / 2 + d, z: p.z, yaw: -90 }, p.n);
    else if (p.side === "right") go({ x: HALL_W / 2 - d, z: p.z, yaw: 90 }, p.n);
    else go({ x: 0, z: p.z + d, yaw: 0 }, p.n);
  }, [go]);

  /* ---- sizing: a ~80° horizontal field of view at every width ---- */
  useEffect(() => {
    const el = stage.current!;
    const ro = new ResizeObserver(() => {
      persp.current = Math.round(clamp(el.clientWidth * 0.6, 260, 1100));
      el.style.perspective = `${persp.current}px`;
      apply();
    });
    ro.observe(el);
    return () => { ro.disconnect(); cancelAnimationFrame(raf.current); raf.current = 0; };
  }, [apply]);

  /* ---- keyboard: W/S or ↑/↓ walk, A/D or ←/→ turn, [ / ] or , / . step through the tour ---- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (boxOpen.current || e.altKey || e.ctrlKey || e.metaKey) return;
      const tag = (e.target as HTMLElement).tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      const t = target.current;
      const step: Record<string, () => void> = {
        ArrowUp: () => go({ z: t.z - 260, x: t.x * 0.6 }), w: () => go({ z: t.z - 260, x: t.x * 0.6 }),
        ArrowDown: () => go({ z: t.z + 260, x: t.x * 0.6 }), s: () => go({ z: t.z + 260, x: t.x * 0.6 }),
        ArrowLeft: () => go({ yaw: t.yaw - 22 }), a: () => go({ yaw: t.yaw - 22 }),
        ArrowRight: () => go({ yaw: t.yaw + 22 }), d: () => go({ yaw: t.yaw + 22 }),
        "]": () => flyTo(focusRef.current + 1), ".": () => flyTo(focusRef.current + 1),
        "[": () => flyTo(focusRef.current - 1), ",": () => flyTo(focusRef.current - 1),
      };
      const fn = step[e.key.length === 1 ? e.key.toLowerCase() : e.key];
      if (!fn) return;
      // Arrow keys on a focused button still walk; only stop the page from scrolling.
      e.preventDefault();
      setMoved(true);
      fn();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, flyTo]);

  /* ---- wheel walks, drag looks (horizontal) and walks (vertical) ---- */
  const drag = useRef<{ x: number; y: number; yaw: number; z: number; moved: boolean; id: number } | null>(null);
  const swallowClick = useRef(false);
  useEffect(() => {
    const el = stage.current!;
    const onWheel = (e: WheelEvent) => {
      if (boxOpen.current) return;
      e.preventDefault();
      setMoved(true);
      const t = target.current;
      const dy = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY;
      go({ z: t.z + dy * 1.4, x: t.x * 0.85 });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [go]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const t = target.current;
    drag.current = { x: e.clientX, y: e.clientY, yaw: t.yaw, z: t.z, moved: false, id: e.pointerId };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 6) return;
    if (!d.moved) { d.moved = true; stage.current!.setPointerCapture(e.pointerId); setMoved(true); }
    go({ yaw: d.yaw - dx * 0.22, z: d.z + dy * 2.2 });
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    swallowClick.current = d.moved;
    drag.current = null;
  };

  const onPiece = (p: Piece) => {
    if (swallowClick.current) { swallowClick.current = false; return; }
    if (focusRef.current === p.n && settled && cam.current.yaw === target.current.yaw && Math.abs(cam.current.z - p.z) < 900) {
      setBox({ slug: p.cat.slug, index: p.index });
    } else {
      flyTo(p.n);
    }
  };

  const current = HALL.pieces[focus];
  const finale = focus === HALL.pieces.length - 1 && settled;
  const boxCat = box ? CATEGORIES.find((c) => c.slug === box.slug)! : null;
  const zoneOf = (slug: string) => HALL.pieces.find((p) => p.cat.slug === slug)!.n;

  const floor = useMemo(() => {
    const tiles: number[] = [];
    for (let z = ENTRANCE_Z; z > HALL.endZ - SEG; z -= SEG) tiles.push(z - SEG / 2);
    return tiles;
  }, []);

  return (
    <section className="hall" aria-labelledby="gallery-title">
      <h1 id="gallery-title" className="sr-only">Walk-through gallery of KLEO's work</h1>

      <div
        ref={stage}
        className={`hall__stage${settled ? "" : " is-moving"}`}
        data-cursor="Drag to look"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div ref={world} className="hall__world">
          {floor.map((z) => (
            <div key={`f${z}`} className="g-group">
              <div className="g-floor" style={{ transform: `translate3d(0px, ${FLOOR_Y}px, ${z}px) rotateX(90deg)` }} />
              <div className="g-ceil" style={{ transform: `translate3d(0px, ${CEIL_Y}px, ${z}px) rotateX(-90deg)` }} />
              <div className="g-wall" style={{ transform: wallTransform("left", z, (FLOOR_Y + CEIL_Y) / 2, 0) }} />
              <div className="g-wall" style={{ transform: wallTransform("right", z, (FLOOR_Y + CEIL_Y) / 2, 0) }} />
            </div>
          ))}
          <div className="g-wall g-wall--end" style={{ transform: wallTransform("end", HALL.endZ, (FLOOR_Y + CEIL_Y) / 2, -4) }} />

          {HALL.bays.map(({ cat, z }) => (
              <div key={cat.slug} className="g-group">
                <div className="g-label" style={{ transform: wallTransform("left", z + 40, CEIL_Y + 110, 12) }}>
                  <span className="mono">{cat.no} / 07</span>{cat.title}
                </div>
                <div className="g-label g-label--sub" style={{ transform: wallTransform("right", z + 40, CEIL_Y + 110, 12) }}>
                  <span className="mono">{cat.subtitle}</span>{pad(cat.assets.length)} {cat.assets.length === 1 ? "piece" : "pieces"}
                </div>
              </div>
          ))}

          {/* Finale on the end wall: the last thing seen is the invitation to work together */}
          <a
            href="#contact"
            className="g-cta"
            data-cursor="Start a project"
            style={{ transform: wallTransform("end", HALL.endZ, 272, 16) }}
          >
            <span className="mono">End of the collection</span>
            Start a project with KLEO <span className="arr" aria-hidden="true">→</span>
          </a>

          {HALL.pieces.map((p) => (
            <div
              key={p.asset.code}
              className={`g-piece${p.side === "end" ? " g-piece--end" : ""}${focus === p.n ? " is-focus" : ""}${seen.has(p.asset.code) ? " is-seen" : ""}`}
              style={{ transform: wallTransform(p.side, p.z, p.y), width: p.w, height: p.h, marginLeft: -p.w / 2, marginTop: -p.h / 2 } as CSSProperties}
            >
              <button
                type="button"
                className="g-piece__frame"
                data-cursor={focus === p.n ? "View larger" : "Walk here"}
                aria-label={`${p.asset.code}, ${p.asset.title} — ${p.cat.title}. ${focus === p.n ? "Open larger" : "Walk to this piece"}`}
                onClick={() => onPiece(p)}
                onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) flyTo(p.n); }}
              >
                {Math.abs(p.z - nearZ) < 4200 || Math.abs(p.z - (HALL.pieces[focus]?.z ?? 0)) < 1 ? (
                  <Slot asset={p.asset} fill eager label={p.asset.title} />
                ) : (
                  <span className="g-piece__veil" />
                )}
              </button>
              <p className="g-piece__card" aria-hidden="true">
                <span className="mono">{seen.has(p.asset.code) && "✓ "}{p.asset.code}</span>{p.asset.title}
              </p>
            </div>
          ))}
        </div>

        <div className="hall__vignette" aria-hidden="true" />
      </div>

      {/* ---------- HUD ---------- */}
      <div className="g-hud g-hud--top">
        <a className="u-link g-exit" href="#work"><span className="arr" aria-hidden="true">←</span> Leave gallery</a>
        <nav className="g-zones" aria-label="Gallery rooms">
          {ROOMS.map((c) => (
            <button
              key={c.slug}
              type="button"
              className={`chip${current.cat.slug === c.slug ? " is-on" : ""}`}
              aria-pressed={current.cat.slug === c.slug}
              onClick={() => flyTo(zoneOf(c.slug))}
            >
              <span className="g-zones__no">{c.no}</span> {c.title}
            </button>
          ))}
        </nav>
      </div>

      <div className={`g-hint mono${moved ? " is-gone" : ""}`} aria-hidden={moved}>
        Drag to look · Scroll or W/S to walk · Click a piece to walk up to it
      </div>

      <div className="g-hud g-hud--bottom">
        {finale ? (
          <div className="g-plaque g-plaque--finale" aria-live="polite">
            <p className="mono g-plaque__meta">End of the collection · {pad(seen.size)} / {TOTAL_ASSETS} seen</p>
            <p className="g-plaque__title">Thanks for walking through. Have something in mind?</p>
            <div className="g-plaque__actions">
              <a className="btn btn--primary btn--sm" href="#contact">Start a project <span className="arr" aria-hidden="true">→</span></a>
              <button type="button" className="u-link" onClick={() => setBox({ slug: current.cat.slug, index: current.index })}>View this piece larger</button>
            </div>
          </div>
        ) : (
          <div className="g-plaque" aria-live="polite">
            <p className="mono g-plaque__meta">{current.cat.no} · {current.cat.title} · {current.asset.code}</p>
            <p className="g-plaque__title">{current.asset.title}</p>
            {current.asset.caption && <p className="g-plaque__caption">{current.asset.caption}</p>}
            <div className="g-plaque__actions">
              <button type="button" className="btn btn--primary btn--sm" onClick={() => setBox({ slug: current.cat.slug, index: current.index })}>
                View larger
              </button>
              <a className="u-link" href={`#/work/${current.cat.slug}`}>Case study <span className="arr" aria-hidden="true">→</span></a>
              <span className="mono g-plaque__seen">{pad(seen.size)} / {TOTAL_ASSETS} seen</span>
            </div>
          </div>
        )}

        <div className="g-tour">
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => flyTo(focus - 1)} aria-label="Previous piece">←</button>
          <span className="g-tour__bar" aria-hidden="true"><span style={{ scale: `${(focus + 1) / TOTAL_ASSETS} 1` }} /></span>
          <span className="mono g-tour__count" aria-label={`Piece ${focus + 1} of ${TOTAL_ASSETS}`}>{pad(focus + 1)} / {pad(TOTAL_ASSETS)}</span>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => flyTo(focus + 1)} aria-label="Next piece">→</button>
        </div>

        <Minimap camRef={mapCam} focus={focus} seen={seen} onPick={flyTo} />
      </div>

      {box && boxCat && (
        <Lightbox
          category={boxCat}
          index={box.index}
          onIndex={(index) => setBox((b) => (b ? { ...b, index } : b))}
          onClose={() => setBox(null)}
        />
      )}
    </section>
  );
}

/* Top-down plan of the hall; the camera marker is moved directly by the render loop. */
function Minimap({ camRef, focus, seen, onPick }: { camRef: React.RefObject<SVGGElement | null>; focus: number; seen: ReadonlySet<string>; onPick: (n: number) => void }) {
  const top = HALL.endZ - 80, bottom = ENTRANCE_Z;
  return (
    <svg className="g-map" viewBox={`${-HALL_W / 2 - 80} ${top} ${HALL_W + 160} ${bottom - top}`} aria-label="Map of the gallery" role="group">
      <rect x={-HALL_W / 2} y={HALL.endZ} width={HALL_W} height={bottom - HALL.endZ} className="g-map__hall" />
      {HALL.pieces.map((p) => {
        const x = p.side === "left" ? -HALL_W / 2 : p.side === "right" ? HALL_W / 2 : 0;
        const long = Math.max(p.w, 260);
        return (
          <rect
            key={p.asset.code}
            className={`g-map__piece${focus === p.n ? " is-focus" : ""}${seen.has(p.asset.code) ? " is-seen" : ""}`}
            x={p.side === "end" ? -long / 2 : x - 40}
            y={p.side === "end" ? p.z - 40 : p.z - long / 2}
            width={p.side === "end" ? long : 80}
            height={p.side === "end" ? 80 : long}
            onClick={() => onPick(p.n)}
          >
            <title>{`${p.asset.code} — ${p.asset.title}`}</title>
          </rect>
        );
      })}
      <g ref={camRef}>
        <path d="M0 0 L-170 -360 A400 400 0 0 1 170 -360 Z" className="g-map__view" />
        <circle r="70" className="g-map__cam" />
      </g>
    </svg>
  );
}
