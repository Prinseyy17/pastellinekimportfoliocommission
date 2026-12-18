import { useEffect, useRef, useState, type RefObject } from "react";

/* ---------- Media queries ---------- */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatches(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return matches;
}
export const useReducedMotion = () => useMediaQuery("(prefers-reduced-motion: reduce)");
const canHover = () =>
  window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches;

/* ---------- Reveal on scroll (IntersectionObserver, trigger once) ---------- */
export function useReveal<T extends HTMLElement>(): RefObject<T | null> {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.classList.add("reveal");
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("is-in");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

/* ---------- Magnetic pull (pointer devices only) ---------- */
export function useMagnetic<T extends HTMLElement>(strength = 0.28): RefObject<T | null> {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !canHover()) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width / 2)) * strength;
      const y = (e.clientY - (r.top + r.height / 2)) * strength;
      el.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
    };
    const leave = () => { el.style.translate = ""; };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [strength]);
  return ref;
}

/* ---------- Rubberband past the edge ----------
   Translates `target` with a damped offset when the user keeps pushing past
   a scroll edge (wheel or touch), then springs back. */
const SPRING = "translate 460ms cubic-bezier(0.34, 1.56, 0.64, 1)";
const damp = (d: number, max: number) => max * (1 - Math.exp(-Math.abs(d) / (max * 2.2))) * Math.sign(d);

export function useRubberband(
  scrollerRef: RefObject<HTMLElement | null>,
  opts: { axis: "x" | "y"; page?: boolean; max?: number; enabled?: boolean },
) {
  const { axis, page = false, max = 56, enabled = true } = opts;
  useEffect(() => {
    const target = scrollerRef.current;
    if (!target || !enabled || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const scroller: HTMLElement | Window = page ? window : target;

    const edges = () => {
      if (page) {
        const doc = document.documentElement;
        return { start: window.scrollY <= 0, end: window.innerHeight + window.scrollY >= doc.scrollHeight - 1 };
      }
      const s = target;
      return axis === "x"
        ? { start: s.scrollLeft <= 0, end: s.scrollLeft + s.clientWidth >= s.scrollWidth - 1 }
        : { start: s.scrollTop <= 0, end: s.scrollTop + s.clientHeight >= s.scrollHeight - 1 };
    };
    const set = (v: number) => {
      target.style.transition = "none";
      target.style.translate = axis === "x" ? `${v}px 0` : `0 ${v}px`;
    };
    const release = () => {
      acc = 0;
      target.style.transition = SPRING;
      target.style.translate = "0 0";
    };

    let acc = 0;
    let timer = 0;
    const onWheel = (e: Event) => {
      const w = e as WheelEvent;
      const d = axis === "x" ? (w.deltaX || (w.shiftKey ? w.deltaY : 0)) : w.deltaY;
      if (!d) return;
      const { start, end } = edges();
      if ((d < 0 && start) || (d > 0 && end)) {
        acc = Math.max(-max * 3, Math.min(max * 3, acc - d * 0.5));
        set(damp(acc, max));
        window.clearTimeout(timer);
        timer = window.setTimeout(release, 140);
      }
    };

    let startPos = 0;
    let pulling = false;
    const pos = (e: TouchEvent) => (axis === "x" ? e.touches[0].clientX : e.touches[0].clientY);
    const onTouchStart = (e: Event) => { startPos = pos(e as TouchEvent); pulling = false; };
    const onTouchMove = (e: Event) => {
      const delta = pos(e as TouchEvent) - startPos;
      const { start, end } = edges();
      if ((delta > 0 && start) || (delta < 0 && end)) { pulling = true; set(damp(delta * 0.6, max)); }
      else if (pulling) { pulling = false; release(); }
    };
    const onTouchEnd = () => { if (pulling) { pulling = false; release(); } };

    scroller.addEventListener("wheel", onWheel, { passive: true });
    target.addEventListener("touchstart", onTouchStart, { passive: true });
    target.addEventListener("touchmove", onTouchMove, { passive: true });
    target.addEventListener("touchend", onTouchEnd);
    return () => {
      window.clearTimeout(timer);
      scroller.removeEventListener("wheel", onWheel);
      target.removeEventListener("touchstart", onTouchStart);
      target.removeEventListener("touchmove", onTouchMove);
      target.removeEventListener("touchend", onTouchEnd);
    };
  }, [scrollerRef, axis, page, max, enabled]);
}

/** One-shot spring bump, used at the first/last Lightbox frame. */
export function bump(el: HTMLElement | null, dir: -1 | 1) {
  if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  el.animate(
    [{ translate: "0 0" }, { translate: `${dir * -28}px 0` }, { translate: "0 0" }],
    { duration: 420, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" },
  );
}

/* ---------- Button to progress → confirm ---------- */
export type Phase = "idle" | "progress" | "done";
export function useActionPhase(progressMs = 640, holdMs = 1500): [Phase, () => void] {
  const [phase, setPhase] = useState<Phase>("idle");
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const run = () => {
    if (phase !== "idle") return;
    setPhase("progress");
    timers.current.push(
      window.setTimeout(() => setPhase("done"), progressMs),
      window.setTimeout(() => setPhase("idle"), progressMs + holdMs),
    );
  };
  return [phase, run];
}

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = Object.assign(document.createElement("textarea"), { value: text });
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
}
