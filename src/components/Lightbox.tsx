import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { pad, TOTAL_ASSETS, type Category } from "../data/portfolio";
import { markViewed, useViewed } from "../hooks/viewed";
import { bump, useMagnetic } from "../hooks/motion";
import { Slot, Swap } from "./ui";
import "./Lightbox.css";

interface Props { category: Category; index: number; onIndex: (i: number) => void; onClose: () => void }

export function Lightbox({ category, index, onIndex, onClose }: Props) {
  const n = category.assets.length;
  const a = category.assets[index];
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  const root = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const prevBtn = useMagnetic<HTMLButtonElement>(0.2);
  const nextBtn = useMagnetic<HTMLButtonElement>(0.2);
  const swipe = useRef<{ x: number; id: number } | null>(null);
  const seen = useViewed();
  useEffect(() => { markViewed(a.code); }, [a.code]);

  const step = (d: -1 | 1) => {
    const i = index + d;
    if (i < 0 || i >= n) { bump(frame.current, d); return; }
    setZoom(false);
    onIndex(i);
  };

  // Focus management, scroll lock, keyboard
  useEffect(() => {
    const returnTo = document.activeElement as HTMLElement | null;
    closeBtn.current?.focus();
    document.body.classList.add("is-locked");
    return () => {
      document.body.classList.remove("is-locked");
      if (returnTo && document.contains(returnTo)) returnTo.focus();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "Tab" && root.current) {
        const f = [...root.current.querySelectorAll<HTMLElement>("button")];
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // Touch swipe with damped drag at the ends
  const onDown = (e: PointerEvent) => { if (e.pointerType !== "mouse" && !zoom) swipe.current = { x: e.clientX, id: e.pointerId }; };
  const onMove = (e: PointerEvent) => {
    if (zoom) {
      const r = e.currentTarget.getBoundingClientRect();
      setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
      return;
    }
    if (!swipe.current || !frame.current) return;
    let dx = e.clientX - swipe.current.x;
    if ((dx > 0 && index === 0) || (dx < 0 && index === n - 1)) dx *= 0.3;
    frame.current.style.translate = `${dx}px 0`;
  };
  const onUp = (e: PointerEvent) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s || !frame.current) return;
    const dx = e.clientX - s.x;
    frame.current.style.translate = "";
    if (Math.abs(dx) > 60) step(dx < 0 ? 1 : -1);
  };

  return (
    <div ref={root} className="lightbox" role="dialog" aria-modal="true" aria-label={`${category.title} — image viewer`}>
      <div className="lightbox__scrim" onClick={onClose} aria-hidden="true" />
      <div className="lightbox__bar">
        <p className="mono lightbox__title">
          <span>{category.title}</span> <span className="muted">— {a.code} · {a.file}</span>
        </p>
        <span className="mono lightbox__count" aria-live="polite">{pad(index + 1)} / {pad(n)}</span>
        <button type="button" className="lb-btn" aria-pressed={zoom} onClick={() => { setZoom((z) => !z); setOrigin("50% 50%"); }}>
          <Swap active={zoom ? 1 : 0} items={["Zoom +", "Zoom −"]} />
        </button>
        <button ref={closeBtn} type="button" className="lb-btn" onClick={onClose}>Close <span aria-hidden="true">✕</span></button>
      </div>

      <div
        className={`lightbox__stage ${zoom ? "is-zoomed" : ""}`}
        data-cursor={zoom ? "Move to pan" : undefined}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={() => { swipe.current = null; if (frame.current) frame.current.style.translate = ""; }}
      >
        <div ref={frame} className="lightbox__frame" key={a.code}>
          <Slot
            asset={a}
            eager
            style={{ "--arn": a.w / a.h, transformOrigin: origin } as CSSProperties}
            className="lightbox__slot"
          />
        </div>
        <button ref={prevBtn} type="button" className="lb-zone lb-zone--prev" aria-label="Previous image" aria-disabled={index === 0} onClick={() => step(-1)}>
          <span className="lb-zone__arrow" aria-hidden="true">←</span>
        </button>
        <button ref={nextBtn} type="button" className="lb-zone lb-zone--next" aria-label="Next image" aria-disabled={index === n - 1} onClick={() => step(1)}>
          <span className="lb-zone__arrow" aria-hidden="true">→</span>
        </button>
      </div>

      {a.caption && <p className="lightbox__caption">{a.caption}</p>}
      <div className="lightbox__foot mono">
        <span>{a.title}</span>
        <span className="lightbox__seen" title="Pieces you have opened so far">{pad(seen.size)} / {TOTAL_ASSETS} seen</span>
        <span className="muted">Esc to close · ← → to browse</span>
      </div>
    </div>
  );
}
