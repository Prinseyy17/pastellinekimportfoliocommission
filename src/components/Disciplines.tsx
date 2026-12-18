import { useEffect, useRef, useState } from "react";
import { CATEGORIES, countLabel, type Category } from "../data/portfolio";
import { useMediaQuery, useReveal } from "../hooks/motion";
import { Slot } from "./ui";
import "./Disciplines.css";

export function Disciplines() {
  const [hovered, setHovered] = useState<Category | null>(null);
  const thumb = useRef<HTMLDivElement>(null);
  const pointer = useMediaQuery("(hover: hover) and (pointer: fine)");
  const rule = useReveal<HTMLHRElement>();

  // Floating preview follows the pointer (rAF-throttled)
  useEffect(() => {
    if (!pointer) return;
    let raf = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (thumb.current) thumb.current.style.translate = `${e.clientX + 24}px ${e.clientY - 90}px`;
      });
    };
    window.addEventListener("pointermove", move);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("pointermove", move); };
  }, [pointer]);

  return (
    <section id="disciplines" className={`section disciplines ${hovered ? "is-staged" : ""}`} aria-labelledby="disc-title">
      <div className="container">
        <header className="section-head">
          <p className="eyebrow">Index / 07 Disciplines</p>
          <h2 id="disc-title" className="h2">Disciplines</h2>
        </header>
        <hr ref={rule} className="rule" />
        <ol className="disc-list" onPointerLeave={() => setHovered(null)}>
          {CATEGORIES.map((c) => (
            <li key={c.slug} className="disc-row">
              <a
                href={`#/work/${c.slug}`}
                data-cursor="Open"
                className={hovered === c ? "is-active" : ""}
                onPointerEnter={() => setHovered(c)}
                onFocus={() => setHovered(c)}
                onBlur={() => setHovered(null)}
              >
                <span className="mono disc-row__no">{c.no} /</span>
                <span className="disc-row__title">{c.title}</span>
                <span className="disc-row__line">{c.line}</span>
                <span className="mono disc-row__count">{countLabel(c.assets.length)}</span>
                <span className="arr disc-row__arr" aria-hidden="true">→</span>
              </a>
            </li>
          ))}
        </ol>
      </div>

      {pointer && (
        <div ref={thumb} className={`disc-thumb ${hovered ? "is-on" : ""}`} aria-hidden="true">
          {CATEGORIES.map((c) => (
            <div key={c.slug} className="disc-thumb__item" data-active={hovered === c}>
              <Slot asset={c.assets[0]} lead={c.assets[0].code === "STELLAVIVA"} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
