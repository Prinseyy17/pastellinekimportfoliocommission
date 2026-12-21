import { CATEGORIES } from "../data/portfolio";
import { useActiveSection } from "../hooks/useActiveSection";
import { SECTIONS } from "./sections";
import "./Sidebar.css";

/** The left "Catalogue index" index-rail: chapters, then the seven disciplines. Desktop only. */
export function Sidebar({ active: on }: { active: boolean }) {
  const active = useActiveSection(on);
  return (
    <aside className="index-rail" aria-label="Catalogue index">
      <div className="index-rail__inner">
        <p className="index-rail__head mono"><span className="star" aria-hidden="true">✱</span> Catalogue index</p>
        <nav className="index-rail__chapters" aria-label="Chapters">
          {SECTIONS.map((s) => (
            <a key={s.id} href={`#${s.id}`} className="index-rail__chapter" aria-current={active === s.id ? "true" : undefined}>
              <span className="mono">{s.no}</span>{s.label}
              <span className="index-rail__chev" aria-hidden="true">›</span>
            </a>
          ))}
        </nav>

        <p className="index-rail__label mono">Disciplines / {String(CATEGORIES.length).padStart(2, "0")}</p>
        <nav className="index-rail__disciplines" aria-label="Disciplines">
          {CATEGORIES.map((c) => (
            <a key={c.slug} href={`#/work/${c.slug}`} className="index-rail__disc" data-cursor="Open">
              <span className="mono">{c.no}</span>{c.title}
            </a>
          ))}
        </nav>

        <p className="index-rail__colophon mono">Vol. 01<br />Independent portfolio</p>
      </div>
    </aside>
  );
}
