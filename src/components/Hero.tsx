import { useRef, type CSSProperties } from "react";
import { CATEGORIES, getCategory, type FilterId } from "../data/portfolio";
import { useMagnetic, useMediaQuery, useRubberband } from "../hooks/motion";
import { Slot } from "./ui";
import "./Hero.css";

const LINES = ["Brands, images &", "interfaces made", "with intent."];

const dt = getCategory("design-thinking")!;
const lg = getCategory("logo-designs")!;
const ph = getCategory("creative-photography")!;
const PREVIEWS = [
  { href: "#/work/design-thinking", asset: dt.assets[0], no: "01", label: "Design Thinking", cls: "preview--wide" },
  { href: "#/work/logo-designs/stellaviva", asset: lg.assets[0], no: "02", label: "Logo — Stellaviva", cls: "preview--a" },
  { href: "#/work/creative-photography", asset: ph.assets[0], no: "03", label: "Creative Photography", cls: "preview--b" },
];

export function Hero({ onFilter }: { onFilter: (f: FilterId) => void }) {
  const cta = useMagnetic<HTMLAnchorElement>(0.25);
  const strip = useRef<HTMLDivElement>(null);
  const mobile = useMediaQuery("(max-width: 767px)");
  useRubberband(strip, { axis: "x", enabled: mobile });

  const ticker = CATEGORIES.map((c) => (
    <a key={c.slug} href="#work" className="ticker__item" onClick={() => onFilter(c.group)}>
      <span className="mono">{c.no}</span>{c.title}
    </a>
  ));

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__glow" aria-hidden="true" />
      <div className="container grid hero__grid">
        <div className="hero__copy">
          <p className="eyebrow hero__eyebrow">Multidisciplinary Designer &amp; Photographer — Portfolio 2026</p>
          <h1 id="hero-title" className="display hero__title" aria-label={LINES.join(" ")}>
            {LINES.map((line, i) => (
              <span className="hero__line" key={line} aria-hidden="true">
                <span className="hero__line-inner" style={{ "--i": i } as CSSProperties}>
                  {i === 2 ? <>with <em>intent</em>.</> : line}
                </span>
              </span>
            ))}
          </h1>
          <p className="hero__intro">
            KLEO designs identities, interfaces and campaigns, and photographs the world around them.
            Every piece starts from one clear idea and is carried through to the final frame.
          </p>
          <div className="hero__actions">
            <a ref={cta} className="btn btn--primary" href="#work">View Selected Work <span className="arr" aria-hidden="true">→</span></a>
            <a className="u-link" href="#/gallery">Walk the gallery <span className="arr" aria-hidden="true">→</span></a>
            <a className="u-link" href="#contact">Contact KLEO <span className="arr arr--ext" aria-hidden="true">↗</span></a>
          </div>
        </div>

        <div className="hero__previews" ref={strip} aria-label="Featured work">
          {PREVIEWS.map((p) => (
            <a key={p.href} className={`preview ${p.cls}`} href={p.href} data-cursor="Open">
              <Slot asset={p.asset} lead={p.asset.code === "STELLAVIVA"} eager className="preview__slot" />
              <span className="preview__cap">
                <span className="mono">{p.no}</span>{p.label}<span className="arr" aria-hidden="true">→</span>
              </span>
            </a>
          ))}
        </div>
      </div>

      <nav className="ticker" aria-label="Disciplines">
        <div className="ticker__track">
          <div className="ticker__group">{ticker}</div>
          <div className="ticker__group" aria-hidden="true" inert>{ticker}</div>
        </div>
      </nav>
    </section>
  );
}
