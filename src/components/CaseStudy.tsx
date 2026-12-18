import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { CATEGORIES, categoryIndex, countLabel, pad, type Asset, type Category } from "../data/portfolio";
import { copyText, useActionPhase, useMediaQuery, useRubberband } from "../hooks/motion";
import { ActionButton, FlipFrame, Slot } from "./ui";
import { Cylinder } from "./Cylinder";
import { PosterBrief, ShirtSpecs } from "./Work";
import "./CaseStudy.css";

interface Props { category: Category; onOpen: (index: number) => void }
interface BodyProps { c: Category; onOpen: (index: number) => void }

export function CaseStudy({ category: c, onOpen }: Props) {
  const i = categoryIndex(c.slug);
  const prev = CATEGORIES[(i - 1 + CATEGORIES.length) % CATEGORIES.length];
  const next = CATEGORIES[(i + 1) % CATEGORIES.length];
  const related = CATEGORIES.filter((x) => x !== c && (x.group === c.group || c.tags.some((t) => t.to === x.slug))).slice(0, 3);
  const [phase, run] = useActionPhase();
  const article = useRef<HTMLElement>(null);
  useRubberband(article, { axis: "y", page: true, max: 40 });

  const copyLink = async () => {
    await copyText(`${location.href.split("#")[0]}#/work/${c.slug}`);
    run();
  };

  return (
    <article ref={article} className="case" aria-labelledby="case-title">
      <div className="case__glow" aria-hidden="true" />
      <div className="container">
        <nav className="crumbs mono" aria-label="Breadcrumb">
          <a href="#top" className="crumbs__link">Home</a><span aria-hidden="true">/</span>
          <a href="#work" className="crumbs__link">Work</a><span aria-hidden="true">/</span>
          <span aria-current="page">{c.title}</span>
        </nav>

        <div className="grid case__grid">
          <aside className="rail">
            <h1 id="case-title" className="rail__title display">
              <span className="mono rail__kicker">{c.no} / {c.subtitle}</span>
              {c.title}
            </h1>
            <ul className="tags" aria-label="Disciplines">
              {c.tags.map((t) => <li key={t.label}><a className="tag" href={`#/work/${t.to}`}>{t.label}</a></li>)}
            </ul>

            <dl className="brief">
              <div className="brief__row"><dt className="mono">Problem / Goal</dt><dd>{c.brief.goal}</dd></div>
              <div className="brief__row"><dt className="mono">Role</dt><dd>{c.brief.role}</dd></div>
              <div className="brief__row">
                <dt className="mono">Deliverables</dt>
                <dd><ul className="brief__list">{c.brief.deliverables.map((d) => <li key={d}>{d}</li>)}</ul></dd>
              </div>
              <div className="brief__row brief__row--count"><dt className="mono">Assets</dt><dd>{countLabel(c.assets.length)}</dd></div>
            </dl>

            <div className="rail__related">
              <span className="mono muted">Related</span>
              {related.map((r) => (
                <a key={r.slug} className="u-link" href={`#/work/${r.slug}`}>{r.title} <span className="arr" aria-hidden="true">→</span></a>
              ))}
            </div>

            <ActionButton
              phase={phase}
              onClick={copyLink}
              idle={<span className="btn-label">Copy Project Link</span>}
              progress="Copying…"
              done="Copied ✓"
            />
          </aside>

          <div className="case__main" style={{ viewTransitionName: `media-${c.slug}` } as CSSProperties}>
            <CaseBody c={c} onOpen={onOpen} />
          </div>
        </div>

        <nav className="pager" aria-label="Categories">
          <a href={`#/work/${prev.slug}`} className="pager__link">
            <span className="mono"><span className="arr" aria-hidden="true">←</span> Previous Category</span>
            <strong>{prev.title}</strong>
          </a>
          <a href={`#/work/${next.slug}`} className="pager__link pager__link--next">
            <span className="mono">Next Category <span className="arr" aria-hidden="true">→</span></span>
            <strong>{next.title}</strong>
          </a>
        </nav>
      </div>
    </article>
  );
}

function CaseBody({ c, onOpen }: BodyProps) {
  const wide = useMediaQuery("(min-width: 768px)");
  const [mode, setMode] = useState<"cylinder" | "grid">("cylinder");

  if (c.slug === "design-thinking") return <DesignTabs c={c} onOpen={onOpen} />;

  if (c.slug === "creative-photography") {
    if (!wide) return <SnapStrip c={c} onOpen={onOpen} />;
    return (
      <>
        <div className="view-switch" role="group" aria-label="Photo layout">
          {(["cylinder", "grid"] as const).map((m) => (
            <button key={m} type="button" className="chip" aria-pressed={mode === m} onClick={() => setMode(m)}>
              {m === "cylinder" ? "Cylinder" : "Grid"}
            </button>
          ))}
        </div>
        {mode === "cylinder" ? <Cylinder category={c} onOpen={onOpen} /> : <Gallery c={c} onOpen={onOpen} />}
      </>
    );
  }
  return <Gallery c={c} onOpen={onOpen} />;
}

/* ---------- Gallery of every slot ---------- */
function span(c: Category, i: number): "full" | "half" | "third" {
  switch (c.slug) {
    case "logo-designs": return i === 0 ? "full" : "third";
    case "social-media-management": return i === 2 ? "full" : "half";
    case "poster-designs": return "half";
    case "creative-photography": return i === 0 || i === 5 ? "full" : "half";
    default: return "full";
  }
}

function Gallery({ c, onOpen }: BodyProps) {
  return (
    <div className="gallery">
      {c.assets.map((a, i) => (
        <figure key={a.code} className={`g-item g-item--${span(c, i)} has-stretch`}>
          <Frame c={c} a={a} onOpen={() => onOpen(i)} />
          <figcaption>
            <button type="button" className="g-item__open stretch" data-cursor="View" onClick={() => onOpen(i)}>
              <span className="mono">{pad(i + 1)} — {a.code}</span>
              <span className="g-item__title">{a.title}</span>
              <span className="mono g-item__view">View <span className="arr arr--ext" aria-hidden="true">↗</span></span>
            </button>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

function Frame({ c, a, onOpen }: { c: Category; a: Asset; onOpen: () => void }) {
  if (c.slug === "logo-designs") {
    return <FlipFrame label={`${a.code} mat`} front={<Slot asset={a} lead={a.code === "STELLAVIVA"} mat="dark" />} back={<Slot asset={a} lead={a.code === "STELLAVIVA"} mat="light" />} />;
  }
  if (c.slug === "poster-designs") {
    return <FlipFrame label={`${a.code} brief`} front={<Slot asset={a} />} back={<PosterBrief asset={a} onOpen={onOpen} />} />;
  }
  if (c.slug === "shirt-designing") {
    return <FlipFrame label={`${a.code} specs`} front={<Slot asset={a} />} back={<ShirtSpecs asset={a} onOpen={onOpen} />} />;
  }
  return <Slot asset={a} />;
}

/* ---------- Design Thinking: Process / UI / Brand tabs ---------- */
const DT_TABS = [
  { id: "process", label: "Process", asset: 1, notes: ["Team of three: James, KLEO and Kate", "Each member framed as a character card — Legatus, Imperatrix, Creatrix"] },
  { id: "ui", label: "UI", asset: 0, notes: ["Home dashboard with a daily mood check-in", "Browse Jobs with personalised search and schedule-fit tags"] },
  { id: "brand", label: "Brand", asset: 2, notes: ["Stellaviva — “The Art of Becoming”", "Navy and gold palette with a guiding-star mark"] },
];

function DesignTabs({ c, onOpen }: BodyProps) {
  const [tab, setTab] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    const n = (tab + d + DT_TABS.length) % DT_TABS.length;
    setTab(n);
    refs.current[n]?.focus();
  };
  const t = DT_TABS[tab];
  const a = c.assets[t.asset];

  return (
    <div className="tabs">
      <div className="tabs__list" role="tablist" aria-label="Case study sections" onKeyDown={onKey}>
        {DT_TABS.map((x, i) => (
          <button
            key={x.id}
            ref={(el) => { refs.current[i] = el; }}
            role="tab"
            id={`tab-${x.id}`}
            aria-controls={`panel-${x.id}`}
            aria-selected={tab === i}
            tabIndex={tab === i ? 0 : -1}
            className="tabs__tab"
            onClick={() => setTab(i)}
          >
            <span className="mono">{pad(i + 1)}</span> {x.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${t.id}`} aria-labelledby={`tab-${t.id}`} className="tabs__panel" key={t.id}>
        <figure className="g-item g-item--full has-stretch">
          <Slot asset={a} />
          <figcaption>
            <button type="button" className="g-item__open stretch" data-cursor="View" onClick={() => onOpen(t.asset)}>
              <span className="mono">{a.code}</span>
              <span className="g-item__title">{a.title}</span>
              <span className="mono g-item__view">View <span className="arr arr--ext" aria-hidden="true">↗</span></span>
            </button>
          </figcaption>
        </figure>
        <ul className="tabs__notes">{t.notes.map((n) => <li key={n}>{n}</li>)}</ul>
      </div>
    </div>
  );
}

/* ---------- Mobile photo strip (cylinder fallback) ---------- */
function SnapStrip({ c, onOpen }: BodyProps) {
  const strip = useRef<HTMLDivElement>(null);
  useRubberband(strip, { axis: "x" });
  return (
    <div className="snap" ref={strip}>
      {c.assets.map((a, i) => (
        <button key={a.code} type="button" className="snap__item" onClick={() => onOpen(i)} aria-label={`Open ${a.code}`}>
          <Slot asset={a} />
          <span className="mono">{pad(i + 1)} / {pad(c.assets.length)}</span>
        </button>
      ))}
    </div>
  );
}

