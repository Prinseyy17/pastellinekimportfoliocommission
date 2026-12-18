import { useEffect, useRef } from "react";
import { useMediaQuery, useReducedMotion } from "../hooks/motion";
import "./CursorHint.css";

/** Feedforward: a small label beside the pointer says what a click or drag will do,
 *  read from the nearest [data-cursor]. Mouse/trackpad only; never covers native controls. */
export function CursorHint() {
  const el = useRef<HTMLDivElement>(null);
  const fine = useMediaQuery("(hover: hover) and (pointer: fine)");
  const reduced = useReducedMotion();

  useEffect(() => {
    const pill = el.current;
    if (!pill || !fine) return;
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0, shown = false;
    const tick = () => {
      x += (tx - x) * (reduced ? 1 : 0.28);
      y += (ty - y) * (reduced ? 1 : 0.28);
      pill.style.translate = `${x}px ${y}px`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.4 ? requestAnimationFrame(tick) : 0;
    };
    const hide = () => { if (shown) { shown = false; pill.classList.remove("is-on"); } };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return hide();
      const t = e.target as Element | null;
      // The nearest interactive thing decides: a Flip button inside a card is not "Open".
      const host = t?.closest?.("a, button, input, textarea, select, label, [data-cursor]");
      const text = host?.getAttribute("data-cursor");
      if (!text || document.body.classList.contains("is-locked") && !host?.closest(".lightbox")) return hide();
      if (pill.textContent !== text) pill.textContent = text;
      tx = e.clientX + 18; ty = e.clientY + 20;
      if (!shown) { shown = true; x = tx; y = ty; pill.classList.add("is-on"); }
      if (!raf) raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", hide, { passive: true });
    document.documentElement.addEventListener("pointerleave", hide);
    window.addEventListener("scroll", hide, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", hide);
      document.documentElement.removeEventListener("pointerleave", hide);
      window.removeEventListener("scroll", hide);
    };
  }, [fine, reduced]);

  return fine ? <div ref={el} className="cursor-hint mono" aria-hidden="true" /> : null;
}
