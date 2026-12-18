import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useViewed } from "../hooks/viewed";
import {
  CATEGORIES, FILTERS, TOTAL_ASSETS, countLabel, searchCategory,
  type Asset, type Category, type FilterId,
} from "../data/portfolio";
import { useReveal } from "../hooks/motion";
import { FlipFrame, Slot, Swap } from "./ui";
import "./Work.css";

type Layout = "grid" | "list";

interface WorkProps { filter: FilterId; onFilter: (f: FilterId) => void }

export function Work({ filter, onFilter }: WorkProps) {
  const [layout, setLayout] = useState<Layout>("grid");
  const [query, setQuery] = useState("");

  const results = CATEGORIES
    .map((c) => ({ c, ...searchCategory(c, query) }))
    .filter((r) => (filter === "all" || r.c.group === filter) && r.match);
  const narrowed = filter !== "all" || query.trim() !== "";
  const seen = useViewed();

  return (
    <section id="work" className="section" aria-labelledby="work-title">
      <div className="container">
        <header className="section-head">
          <p className="eyebrow">
            Selected Work / {TOTAL_ASSETS} Assets
            {seen.size > 0 && <span className="work__seen"> · {seen.size === TOTAL_ASSETS ? "all seen ✓" : `${seen.size} seen`}</span>}
          </p>
          <h2 id="work-title" className="h2">Selected Work</h2>
          <a className="u-link section-head__aside" href="#/gallery">Walk through it in 3D <span className="arr" aria-hidden="true">→</span></a>
        </header>

        <div className="work-bar">
          <FilterChips value={filter} onChange={onFilter} />
          <div className="work-bar__tools">
            <SearchBox value={query} onChange={setQuery} />
            <LayoutToggle value={layout} onChange={setLayout} />
          </div>
        </div>
        <p className="sr-only" role="status">{results.length} of 7 categories shown</p>

        {results.length === 0 ? (
          <div className="work-empty">
            <p className="h2">No match for “{query}”.</p>
            <button type="button" className="btn btn--ghost" onClick={() => { setQuery(""); onFilter("all"); }}>
              Clear search &amp; filters
            </button>
          </div>
        ) : (
          <div className={`bento ${layout === "list" ? "is-list" : ""} ${narrowed ? "is-filtered" : ""}`}>
            {results.map(({ c, hits }) => (
              <WorkCard key={c.slug} category={c} hits={hits} list={layout === "list"} />
            ))}
          </div>
        )}
      </div>
    </section>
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
          <span>{l === "grid" ? "Grid" : "List"}</span>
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

/* ---------- Bento card ---------- */
function WorkCard({ category: c, hits, list }: { category: Category; hits: Asset[]; list: boolean }) {
  const ref = useReveal<HTMLElement>();
  const href = `#/work/${c.slug}`;
  return (
    <article ref={ref} className={`card card--${c.slug} has-stretch`}>
      <div className="card__media reveal-scale" style={{ viewTransitionName: `media-${c.slug}` } as CSSProperties}>
        {list ? <Slot asset={c.assets[0]} fill /> : <CardMedia c={c} href={href} />}
      </div>
      <div className="card__meta">
        <span className="mono card__no">{c.no}</span>
        <div className="card__text">
          <h3 className="card__title"><a href={href} className="stretch" data-cursor="Open">{c.title}</a></h3>
          <p className="card__sub">
            {hits.length ? <>Match: <span className="mono">{hits.map((h) => h.file).join(", ")}</span></> : c.subtitle}
          </p>
        </div>
        <span className="mono card__count">{countLabel(c.assets.length)}</span>
        <span className="arr card__arr" aria-hidden="true">→</span>
      </div>
    </article>
  );
}

function CardMedia({ c, href }: { c: Category; href: string }): ReactNode {
  const a = c.assets;
  switch (c.slug) {
    case "design-thinking":
      return (
        <div className="m-dt">
          <Slot asset={a[0]} fill />
          <Slot asset={a[1]} />
          <Slot asset={a[2]} />
        </div>
      );
    case "logo-designs":
      return (
        <div className="m-lg">
          <FlipFrame
            label="STELLAVIVA mat"
            front={<Slot asset={a[0]} lead mat="dark" />}
            back={<Slot asset={a[0]} lead mat="light" />}
          />
          <div className="m-lg__row">{a.slice(1).map((x) => <Slot key={x.code} asset={x} />)}</div>
        </div>
      );
    case "creative-photography":
      return <div className="m-ph">{a.map((x) => <Slot key={x.code} asset={x} fill />)}</div>;
    case "social-media-management":
      return (
        <div className="m-sm">
          {a.map((x) => (
            <div key={x.code} className="post">
              <div className="post__head"><span className="post__avatar" /> <span className="mono">{x.code}</span></div>
              <Slot asset={x} />
              <div className="post__foot" aria-hidden="true"><span>♡</span><span>◯</span><span>↗</span></div>
            </div>
          ))}
        </div>
      );
    case "poster-designs":
      return (
        <div className="m-pair">
          {a.map((x) => (
            <FlipFrame
              key={x.code}
              label={`${x.code} brief`}
              front={<Slot asset={x} />}
              back={<PosterBrief asset={x} href={href} />}
            />
          ))}
        </div>
      );
    case "shirt-designing":
      return (
        <div className="m-stack">
          {a.map((x) => (
            <FlipFrame
              key={x.code}
              label={`${x.code} specs`}
              front={<Slot asset={x} />}
              back={<ShirtSpecs asset={x} href={href} />}
            />
          ))}
        </div>
      );
    default:
      return <Slot asset={a[0]} />;
  }
}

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
        <div><dt>Placement</dt><dd>{asset.code === "SH-02" ? "Front: small chest crest · Back: full print" : "Centre chest / full back"}</dd></div>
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
