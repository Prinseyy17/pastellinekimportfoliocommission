import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { useViewed } from "../hooks/viewed";
import {
  CATEGORIES, FILTERS, TOTAL_ASSETS, pad,
  type Asset, type Category, type FilterId,
} from "../data/portfolio";
import { useReveal } from "../hooks/motion";
import { FlipFrame, Slot, Swap } from "./ui";
import "./Work.css";

type Layout = "grid" | "list";

interface Plate { c: Category; a: Asset; index: number }
const PLATES: Plate[] = CATEGORIES.flatMap((c) => c.assets.map((a, index) => ({ c, a, index })));

function matches({ c, a }: Plate, q: string) {
  if (!q) return true;
  return [a.code, a.title, a.caption ?? "", a.file, c.title, c.subtitle, ...c.keywords].some((s) => s.toLowerCase().includes(q));
}

interface WallProps {
  filter: FilterId;
  onFilter: (f: FilterId) => void;
  onOpen: (slug: string, index: number) => void;
}

/** 02 / Contact sheet — every plate on one wall. Clicking a plate opens it in the Lightbox. */
export function PlateWall({ filter, onFilter, onOpen }: WallProps) {
  const [layout, setLayout] = useState<Layout>("grid");
  const [query, setQuery] = useState("");
  const seen = useViewed();
  const q = query.trim().toLowerCase();
  const shown = PLATES.filter((p) => (filter === "all" || p.c.group === filter) && matches(p, q));

  return (
    <section id="plates" className="section" aria-labelledby="plates-title">
      <div className="sheet">
        <header className="chapter-head">
          <p className="eyebrow"><span className="chapter-no">02</span> / Contact sheet</p>
          <div className="chapter-head__row">
            <h2 id="plates-title" className="h2">The Plate Wall</h2>
            <a className="btn btn--ghost btn--sm" href="#/work/creative-photography" data-cursor="Turn the drum">
              Cylinder View <span className="arr" aria-hidden="true">↻</span>
            </a>
          </div>
        </header>

        <div className="work-bar">
          <FilterChips value={filter} onChange={onFilter} />
          <div className="work-bar__tools">
            <SearchBox value={query} onChange={setQuery} />
            <LayoutToggle value={layout} onChange={setLayout} />
          </div>
        </div>
        <p className="mono muted plates__count" role="status">
          {pad(shown.length)} / {TOTAL_ASSETS} plates on view
          {seen.size > 0 && <span className="work__seen"> · {seen.size === TOTAL_ASSETS ? "all seen ✓" : `${seen.size} seen`}</span>}
        </p>

        {shown.length === 0 ? (
          <div className="work-empty">
            <p className="h2">No plate matches “{query}”.</p>
            <button type="button" className="btn btn--ghost" onClick={() => { setQuery(""); onFilter("all"); }}>
              Clear search &amp; filters
            </button>
          </div>
        ) : layout === "grid" ? (
          <div className="plates">
            {shown.map((p) => (
              <PlateCard key={p.a.code} plate={p} seen={seen.has(p.a.code)} onOpen={() => onOpen(p.c.slug, p.index)} />
            ))}
          </div>
        ) : (
          <div className="plate-index" role="table" aria-label="Plates">
            <div className="plate-index__head mono" role="row">
              <span role="columnheader">Plate</span><span role="columnheader">Title</span>
              <span role="columnheader">Discipline</span><span role="columnheader">File</span>
              <span role="columnheader" aria-label="Open">↗</span>
            </div>
            {shown.map((p) => (
              <button key={p.a.code} type="button" role="row" className="plate-index__row" data-cursor="View" onClick={() => onOpen(p.c.slug, p.index)}>
                <span role="cell" className="mono plate-index__code">{seen.has(p.a.code) && "✓ "}{p.a.code}</span>
                <span role="cell">{p.a.title}</span>
                <span role="cell" className="muted">{p.c.title}</span>
                <span role="cell" className="mono muted plate-index__file">{p.a.file}</span>
                <span role="cell" className="arr arr--ext" aria-hidden="true">↗</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/* ---------- One plate on the wall ---------- */
function PlateCard({ plate: { c, a, index }, seen, onOpen }: { plate: Plate; seen: boolean; onOpen: () => void }) {
  const ref = useReveal<HTMLElement>();
  const tall = c.slug === "poster-designs";
  const frame = { "--ar": tall ? "4 / 5" : "4 / 3" } as CSSProperties;
  const media = (() => {
    switch (c.slug) {
      case "logo-designs":
        return <FlipFrame label={`${a.code} mat`} front={<Slot asset={a} lead={index === 0} mat="dark" style={frame} />} back={<Slot asset={a} lead={index === 0} mat="light" style={frame} />} />;
      case "poster-designs":
        return <FlipFrame label={`${a.code} brief`} front={<Slot asset={a} style={frame} />} back={<PosterBrief asset={a} onOpen={onOpen} />} />;
      case "shirt-designing":
        return <FlipFrame label={`${a.code} specs`} front={<Slot asset={a} style={frame} />} back={<ShirtSpecs asset={a} onOpen={onOpen} />} />;
      default:
        return <Slot asset={a} style={frame} />;
    }
  })();

  return (
    <figure ref={ref} className={`plate has-stretch ${tall ? "plate--tall" : ""}`}>
      <div className="plate__media reveal-scale">{media}</div>
      <figcaption className="plate__cap">
        <span className="mono plate__code">{seen && <span className="plate__seen" aria-label="seen">✓ </span>}{a.code}</span>
        <button type="button" className="stretch plate__title" data-cursor="View" onClick={onOpen}>
          {a.title} <span className="arr arr--ext" aria-hidden="true">↗</span>
        </button>
      </figcaption>
      {a.caption && <p className="plate__desc">{a.caption}</p>}
    </figure>
  );
}

/* ---------- Filter chips with a single gliding pill ---------- */
function FilterChips({ value, onChange }: { value: FilterId; onChange: (f: FilterId) => void }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);

  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const measure = () => {
      const btn = el.querySelector<HTMLButtonElement>(`[data-filter="${value}"]`);
      if (btn) setPill({ x: btn.offsetLeft, w: btn.offsetWidth });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [value]);

  return (
    <div className="chips" ref={wrap} role="group" aria-label="Filter work">
      {pill && <span className="chips__pill" aria-hidden="true" style={{ "--x": `${pill.x}px`, "--w": `${pill.w}px` } as CSSProperties} />}
      {FILTERS.map((f) => (
        <button
          key={f.id}
          type="button"
          className="chip chips__chip"
          data-filter={f.id}
          aria-pressed={value === f.id}
          onClick={(e) => { onChange(f.id); e.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" }); }}
        >
          {f.label}
        </button>
      ))}
    </div>
  );
}

/* ---------- Expandable search ---------- */
function SearchBox({ value, onChange }: { value: string; onChange: (q: string) => void }) {
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (open) input.current?.focus(); }, [open]);
  const close = () => { onChange(""); setOpen(false); };

  return (
    <div className={`search ${open ? "is-open" : ""}`} role="search">
      <button
        type="button"
        className="search__toggle"
        aria-label={open ? "Close search" : "Search work"}
        aria-expanded={open}
        onClick={() => (open ? close() : setOpen(true))}
      >
        <Swap active={open ? 1 : 0} items={[<SearchIcon />, <span aria-hidden="true">✕</span>]} />
      </button>
      <label htmlFor="work-search" className="sr-only">Search by category, slot or file name</label>
      <input
        ref={input}
        id="work-search"
        className="search__input"
        type="search"
        placeholder="STELLAVIVA, poster, PH-03…"
        value={value}
        tabIndex={open ? 0 : -1}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Escape") close(); }}
        onBlur={() => { if (!value) setOpen(false); }}
        autoComplete="off"
      />
    </div>
  );
}

const SearchIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" strokeLinecap="round" />
  </svg>
);

/* ---------- Grid/List toggle with squash ---------- */
function LayoutToggle({ value, onChange }: { value: Layout; onChange: (l: Layout) => void }) {
  const [moves, setMoves] = useState(0);
  const set = (l: Layout) => { if (l !== value) { onChange(l); setMoves((m) => m + 1); } };
  return (
    <div className="toggle" role="group" aria-label="Layout" data-value={value}>
      <span key={moves} className={`toggle__thumb ${moves ? "is-moving" : ""}`} aria-hidden="true" />
      {(["grid", "list"] as const).map((l) => (
        <button key={l} type="button" className="toggle__btn" aria-pressed={value === l} onClick={() => set(l)}>
          <Swap active={value === l ? 1 : 0} items={[<LayoutIcon kind={l} />, <LayoutIcon kind={l} on />]} />
          <span>{l === "grid" ? "Grid" : "Index"}</span>
        </button>
      ))}
    </div>
  );
}

const LayoutIcon = ({ kind, on }: { kind: Layout; on?: boolean }) => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
    {kind === "grid"
      ? <><rect x="1" y="1" width="5" height="5" /><rect x="8" y="1" width="5" height="5" /><rect x="1" y="8" width="5" height="5" /><rect x="8" y="8" width="5" height="5" /></>
      : <><rect x="1" y="1.5" width="12" height="3" /><rect x="1" y="5.5" width="12" height="3" /><rect x="1" y="9.5" width="12" height="3" /></>}
  </svg>
);

export function PosterBrief({ asset, href, onOpen }: { asset: Asset; href?: string; onOpen?: () => void }) {
  return (
    <div className="brief-card" style={{ aspectRatio: `${asset.w} / ${asset.h}` }}>
      <dl>
        <div><dt>Role</dt><dd>Art direction &amp; layout</dd></div>
        <div><dt>Format</dt><dd>Portrait poster · {asset.w}×{asset.h}</dd></div>
        <div><dt>Concept</dt><dd>{asset.code === "PS-01" ? "One line, one face: “The future of makeup is you.”" : "One bold idea, carried by type and image."}</dd></div>
      </dl>
      <BriefCta href={href} onOpen={onOpen} label="Open Full View" />
    </div>
  );
}

export function ShirtSpecs({ asset, href, onOpen }: { asset: Asset; href?: string; onOpen?: () => void }) {
  return (
    <div className="brief-card brief-card--compact" style={{ aspectRatio: `${asset.w} / ${asset.h}` }}>
      <dl>
        <div><dt>Placement</dt><dd>{asset.code === "SH-01" ? "Front: small chest crest · Back: full print" : "Centre chest / full back"}</dd></div>
        <div><dt>Print</dt><dd>Screen / DTF · 1–2 colours on navy</dd></div>
      </dl>
      <BriefCta href={href} onOpen={onOpen} label="Open Detail" />
    </div>
  );
}

function BriefCta({ href, onOpen, label }: { href?: string; onOpen?: () => void; label: string }) {
  return onOpen ? (
    <button type="button" className="u-link brief-card__cta" onClick={onOpen}>{label} <span className="arr" aria-hidden="true">→</span></button>
  ) : (
    <a href={href} className="u-link brief-card__cta">{label} <span className="arr" aria-hidden="true">→</span></a>
  );
}
