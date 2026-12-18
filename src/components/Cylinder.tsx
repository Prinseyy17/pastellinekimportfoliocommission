import { useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { pad, type Category } from "../data/portfolio";
import { Slot } from "./ui";

/* CSS 3D drum: frame i sits at rotateY(step * i) translateZ(radius).
   Drag horizontally or use Prev/Next; click the front frame to open the Lightbox. */
export function Cylinder({ category, onOpen }: { category: Category; onOpen: (i: number) => void }) {
  const items = category.assets;
  const n = items.length;
  const step = 360 / n;
  const stage = useRef<HTMLDivElement>(null);
  const [turn, setTurn] = useState(0); // unbounded integer: keeps rotation continuous
  const [drag, setDrag] = useState(0); // degrees while dragging
  const [frameW, setFrameW] = useState(280);
  const drag0 = useRef<{ x: number; moved: boolean } | null>(null);

  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setFrameW(Math.round(Math.min(460, Math.max(220, e.contentRect.width * 0.52)))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const radius = Math.round((frameW + 28) / 2 / Math.tan(Math.PI / n));
  const rotation = -turn * step + drag;
  const active = ((turn % n) + n) % n;

  const go = (d: number) => setTurn((t) => t + d);
  const goTo = (i: number) => {
    let d = i - active;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    go(d);
  };

  const onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    drag0.current = { x: e.clientX, moved: false };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: PointerEvent) => {
    if (!drag0.current) return;
    const dx = e.clientX - drag0.current.x;
    if (Math.abs(dx) > 6) drag0.current.moved = true;
    setDrag(dx * 0.32);
  };
  const onPointerUp = (e: PointerEvent) => {
    const d = drag0.current;
    drag0.current = null;
    if (!d) return;
    if (d.moved) {
      setTurn((t) => Math.round((t * step - drag) / step));
      setDrag(0);
      return;
    }
    setDrag(0);
    const el = (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.closest<HTMLElement>("[data-index]");
    if (!el) return;
    const i = Number(el.dataset.index);
    if (i === active) onOpen(i); else goTo(i);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(active); }
  };

  return (
    <div className="cyl">
      <div
        ref={stage}
        className={`cyl__stage ${drag ? "is-dragging" : ""}`}
        data-cursor="Drag to turn"
        style={{ "--frame-w": `${frameW}px`, "--r": `${radius}px` } as CSSProperties}
        tabIndex={0}
        role="group"
        aria-roledescription="carousel"
        aria-label={`Photography cylinder. ${items[active].code} in front. Use arrow keys to rotate, Enter to open.`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => { drag0.current = null; setDrag(0); }}
        onKeyDown={onKey}
      >
        <div className="cyl__drum" style={{ transform: `translateZ(calc(var(--r) * -1)) rotateY(${rotation}deg)` }}>
          {items.map((a, i) => {
            let rel = ((i * step + rotation) % 360 + 540) % 360 - 180;
            if (rel === -180) rel = 180;
            const front = Math.abs(rel) < step / 2;
            const dim = Math.min(Math.abs(rel) / 180, 1);
            return (
              <div
                key={a.code}
                data-index={i}
                className={`cyl__frame ${front ? "is-front" : ""}`}
                style={{ transform: `translate(-50%, -50%) rotateY(${i * step}deg) translateZ(var(--r))`, opacity: 1 - dim * 0.72 } as CSSProperties}
                aria-hidden={!front}
              >
                <Slot asset={a} eager />
              </div>
            );
          })}
        </div>
      </div>

      <div className="cyl__controls">
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => go(-1)}><span className="arr" aria-hidden="true">←</span> Prev</button>
        <span className="mono cyl__count" aria-live="polite">{pad(active + 1)} / {pad(n)}</span>
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => go(1)}>Next <span className="arr" aria-hidden="true">→</span></button>
      </div>
      <p className="mono muted cyl__hint">Drag to rotate · click the front frame to open</p>
    </div>
  );
}
