import { useEffect, useRef, useState, type CSSProperties } from "react";
import { getCategory, TOTAL_ASSETS, CATEGORIES, pad } from "../data/portfolio";
import { Slot } from "./ui";
import "./Intro.css";

const KEY = "kleo-intro-seen";
const PICKS: [string, number][] = [
  ["poster-designs", 0], ["shirt-designing", 0], ["creative-photography", 0], ["design-thinking", 0], ["logo-designs", 0],
];
const CARDS = PICKS.map(([slug, i]) => getCategory(slug)!.assets[i]);

/** Should the intro play? Once per browser session, only on the home page, never with reduced motion. */
export function shouldPlayIntro(): boolean {
  try {
    if (sessionStorage.getItem(KEY)) return false;
  } catch { /* storage blocked: just play it */ }
  if (location.hash.startsWith("#/")) return false;
  return !matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function Intro({ onDone }: { onDone: () => void }) {
  const [phase, setPhase] = useState<"in" | "ready" | "out">("in");
  const [count, setCount] = useState(0);
  const enter = useRef<HTMLButtonElement>(null);

  const finish = () => {
    if (phase === "out") return;
    try { sessionStorage.setItem(KEY, "1"); } catch { /* ignore */ }
    setPhase("out");
    window.setTimeout(onDone, 620);
  };

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const raf = requestAnimationFrame(() => setPhase("ready"));
    const start = performance.now();
    let id = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / 1800);
      setCount(Math.round(p * 100));
      if (p < 1) id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    enter.current?.focus({ preventScroll: true });
    return () => { cancelAnimationFrame(raf); cancelAnimationFrame(id); document.body.style.overflow = ""; };
  }, []);

  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") finish(); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  return (
    <div className={`intro is-${phase}`} role="dialog" aria-modal="true" aria-label="Introduction">
      <p className="intro__meta mono">Portfolio 2026 · {pad(CATEGORIES.length)} disciplines · {TOTAL_ASSETS} pieces</p>
      <button className="intro__skip mono" type="button" onClick={finish}>Skip intro</button>

      <button className="intro__stack" type="button" onClick={finish} aria-label="Enter the portfolio" tabIndex={-1}>
        {CARDS.map((a, i) => (
          <span key={a.code} className="intro__card" style={{ "--n": i } as CSSProperties}>
            <Slot asset={a} fill eager className="intro__slot" />
            <span className="intro__label mono"><span>{a.code}</span><span>{a.title}</span></span>
          </span>
        ))}
      </button>

      <div className="intro__foot">
        <span className="intro__count mono" aria-hidden="true">{pad(count)} / 100</span>
        <span className="intro__track" aria-hidden="true"><span style={{ scale: `${count / 100} 1` }} /></span>
        <button ref={enter} className="btn btn--primary" type="button" onClick={finish}>
          Enter the portfolio <span className="arr" aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  );
}
