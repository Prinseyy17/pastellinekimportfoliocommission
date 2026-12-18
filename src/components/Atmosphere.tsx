import { useEffect, useRef } from "react";
import { useMediaQuery, useReducedMotion } from "../hooks/motion";
import "./Atmosphere.css";

/** Film grain over the whole page plus a soft oxblood "safelight" that trails the pointer. */
export function Atmosphere() {
  const light = useRef<HTMLDivElement>(null);
  const fine = useMediaQuery("(hover: hover) and (pointer: fine)");
  const reduced = useReducedMotion();
  const follow = fine && !reduced;

  useEffect(() => {
    const el = light.current;
    if (!el || !follow) return;
    let x = innerWidth / 2, y = innerHeight / 3, tx = x, ty = y, raf = 0;
    const tick = () => {
      x += (tx - x) * 0.12;
      y += (ty - y) * 0.12;
      el.style.translate = `${x}px ${y}px`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(tick) : 0;
    };
    const move = (e: PointerEvent) => {
      tx = e.clientX; ty = e.clientY;
      el.classList.add("is-on");
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const leave = () => el.classList.remove("is-on");
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [follow]);

  return (
    <>
      <div className="grain" aria-hidden="true" />
      {follow && <div ref={light} className="safelight" aria-hidden="true" />}
    </>
  );
}
