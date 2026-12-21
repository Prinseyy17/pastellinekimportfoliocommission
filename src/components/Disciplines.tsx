import { useState } from "react";
import { CATEGORIES, pad, type Category } from "../data/portfolio";
import { useReveal } from "../hooks/motion";
import { Slot } from "./ui";
import "./Disciplines.css";

/** 01 / Index of works — every discipline as a catalogue row, with a preview of the row in focus. */
export function Catalogue() {
  const [hovered, setHovered] = useState<Category | null>(null);
  const shown = hovered ?? CATEGORIES[1];
  const rule = useReveal<HTMLHRElement>();

  return (
    <section id="catalogue" className={`section catalogue ${hovered ? "is-staged" : ""}`} aria-labelledby="cat-title">
      <div className="sheet">
        <header className="chapter-head">
          <p className="eyebrow"><span className="chapter-no">01</span> / Index of works</p>
          <div className="chapter-head__row">
            <h2 id="cat-title" className="h2">The Catalogue</h2>
            <p className="mono muted chapter-head__aside">01–{pad(CATEGORIES.length)} / Disciplines</p>
          </div>
        </header>
        <hr ref={rule} className="rule" />

        <div className="catalogue__grid">
          <div className="cat-table" role="table" aria-label="Disciplines" onPointerLeave={() => setHovered(null)}>
            <div className="cat-table__head mono" role="row">
              <span role="columnheader">No.</span>
              <span role="columnheader">Discipline</span>
              <span role="columnheader">Qty</span>
              <span role="columnheader">Lead file</span>
              <span role="columnheader" aria-label="Open">↗</span>
            </div>
            {CATEGORIES.map((c) => (
              <a
                key={c.slug}
                role="row"
                href={`#/work/${c.slug}`}
                data-cursor="Open"
                className={`cat-row ${hovered === c ? "is-active" : ""}`}
                onPointerEnter={() => setHovered(c)}
                onFocus={() => setHovered(c)}
                onBlur={() => setHovered(null)}
              >
                <span role="cell" className="mono cat-row__no">{c.no}</span>
                <span role="cell" className="cat-row__title">{c.title}<span className="cat-row__line">{c.line}</span></span>
                <span role="cell" className="mono cat-row__qty">{pad(c.assets.length)}</span>
                <span role="cell" className="mono cat-row__file">{c.assets[0].code}.{extOf(c.assets[0].file)}</span>
                <span role="cell" className="arr arr--ext cat-row__arr" aria-hidden="true">↗</span>
              </a>
            ))}
          </div>

          <aside className="cat-preview plate-frame" aria-hidden="true">
            <p className="plate-frame__head mono"><span>Hovered preview</span><span className="hero__ex">{shown.no}</span></p>
            <div className="cat-preview__stack">
              {CATEGORIES.map((c) => (
                <div key={c.slug} className="cat-preview__item" data-active={c === shown}>
                  <Slot asset={c.assets[0]} lead={c.assets[0].code === "STELLAVIVA"} mat={c.assets[0].fit === "contain" ? "dark" : undefined} />
                </div>
              ))}
            </div>
            <p className="plate-frame__foot"><span>{shown.title}<br /><span className="muted">{shown.subtitle}</span></span></p>
          </aside>
        </div>
      </div>
    </section>
  );
}

const extOf = (file: string) => (file.split(".").pop() ?? "").toLowerCase();
