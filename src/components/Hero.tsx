import { type CSSProperties } from "react";
import { CATEGORIES, TOTAL_ASSETS, getCategory, pad, type FilterId } from "../data/portfolio";
import { useMagnetic } from "../hooks/motion";
import { FlipFrame, Slot } from "./ui";
import "./Hero.css";

const LINES = ["KLEO"];
/* The clown portrait of Faith; flipping the plate shows the motion-blurred frame */
const [lead, leadBack] = getCategory("creative-photography")!.assets;

export function Hero({ onFilter }: { onFilter: (f: FilterId) => void }) {
  const cta = useMagnetic<HTMLAnchorElement>(0.25);

  const ticker = CATEGORIES.map((c) => (
    <a key={c.slug} href="#plates" className="ticker__item" onClick={() => onFilter(c.group)}>
      <span className="mono">{c.no}</span>{c.title}
    </a>
  ));

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__glow" aria-hidden="true" />
      <div className="hero__grid">
        <div className="hero__copy">
          <p className="eyebrow hero__eyebrow"><span className="hero__ex">Exhibition 001</span> / Selected work</p>
          <h1 id="hero-title" className="display hero__title hero__title--solo" aria-label="KLEO">
            {LINES.map((line, i) => (
              <span className="hero__line" key={line} aria-hidden="true">
                <span className="hero__line-inner" style={{ "--i": i } as CSSProperties}>{line}</span>
              </span>
            ))}
          </h1>
          <p className="mono hero__handle">@kleoxd</p>
          <p className="hero__intro">
            A multidisciplinary practice in design, image and print, presented as a catalogue of selected works.
          </p>
          <div className="hero__actions">
            <a ref={cta} className="btn btn--primary" href="#catalogue">
              Enter Catalogue <span className="arr" aria-hidden="true">↓</span>
            </a>
            <a className="btn btn--ghost" href="#/gallery" data-cursor="Walk in">
              <span className="hall-glyph" aria-hidden="true">◇</span> 3D Hall
            </a>
          </div>
        </div>

        <figure className="plate-frame hero__plate has-stretch">
          <figcaption className="plate-frame__head mono">
            <span>Exhibition plate 01</span><span>Fig. 01</span>
          </figcaption>
          <div className="plate-frame__media">
            <FlipFrame
              label="photo"
              front={<Slot asset={lead} lead eager />}
              back={<Slot asset={leadBack} lead eager />}
            />
          </div>
          <div className="plate-frame__foot">
            <a className="stretch" href={`#/work/creative-photography/${lead.slug}`} data-cursor="Open">
              <span className="plate-frame__file">{lead.title}</span><br /><span className="muted">Creative Photography</span>
            </a>
          </div>
        </figure>
      </div>

      <div className="hero__strip mono">
        <span>Vol. 01 / Portfolio monograph</span>
        <span>{pad(CATEGORIES.length)} Disciplines · {TOTAL_ASSETS} Plates</span>
      </div>

      {/* Below 1100px the sidebar is gone, so the disciplines ride a ticker instead */}
      <nav className="ticker" aria-label="Disciplines">
        <div className="ticker__track">
          <div className="ticker__group">{ticker}</div>
          <div className="ticker__group" aria-hidden="true" inert>{ticker}</div>
        </div>
      </nav>
    </section>
  );
}
