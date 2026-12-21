import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useMagnetic, useMediaQuery } from "../hooks/motion";
import { Swap } from "./ui";
import { SECTIONS } from "./sections";
import { useActiveSection } from "../hooks/useActiveSection";
import "./Header.css";

const LINKS = SECTIONS.map((s) => ({ href: `#${s.id}`, label: s.label, id: s.id }));

export function Header({ onHome }: { onHome: boolean }) {
  const [open, setOpen] = useState(false);
  const desktop = useMediaQuery("(min-width: 861px)");
  const cta = useMagnetic<HTMLAnchorElement>(0.25);
  const toggle = useRef<HTMLButtonElement>(null);
  const drawer = useRef<HTMLDivElement>(null);

  useEffect(() => { if (desktop) setOpen(false); }, [desktop]);

  useEffect(() => {
    document.body.classList.toggle("is-locked", open);
    if (!open) return;
    drawer.current?.querySelector<HTMLElement>("a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); toggle.current?.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const active = useActiveSection(onHome);

  return (
    <>
      <header className="site-header">
        <div className="container site-header__inner">
          <a className="wordmark" href="#top"><span className="star" aria-hidden="true">✱</span> KLEO <span className="wordmark__handle">@kleoxd</span></a>
          <nav className="site-nav" aria-label="Primary">
            {LINKS.map((l) => (
              <a key={l.id} href={l.href} className="site-nav__link" aria-current={active === l.id ? "true" : undefined}>
                {l.label}
              </a>
            ))}
          </nav>
          <div className="site-header__actions">
            <a className="btn btn--ghost btn--sm site-header__hall" href="#/gallery" data-cursor="Walk in">
              <span className="hall-glyph" aria-hidden="true">◇</span> 3D Hall
            </a>
            <a ref={cta} className="btn btn--primary btn--sm site-header__cta" href="#inquiry">Start a Project</a>
          </div>
          <button
            ref={toggle}
            type="button"
            className="menu-btn"
            aria-expanded={open}
            aria-controls="nav-drawer"
            onClick={() => setOpen((o) => !o)}
          >
            <Swap active={open ? 1 : 0} items={[
              <span className="menu-btn__label"><span className="mono">Menu</span><span className="menu-btn__icon">≡</span></span>,
              <span className="menu-btn__label"><span className="mono">Close</span><span className="menu-btn__icon">✕</span></span>,
            ]} />
          </button>
        </div>
      </header>

      <div
        id="nav-drawer"
        ref={drawer}
        className={`drawer ${open ? "is-open" : ""}`}
        inert={!open}
        aria-hidden={!open}
        onClick={(e) => { if ((e.target as HTMLElement).closest("a")) setOpen(false); }}
      >
        <nav aria-label="Mobile">
          {LINKS.map((l, i) => (
            <a key={l.id} href={l.href} className="drawer__link" style={{ "--i": i } as CSSProperties}>
              <span className="mono">0{i + 1}</span>{l.label}<span className="arr" aria-hidden="true">→</span>
            </a>
          ))}
        </nav>
        <div className="drawer__actions">
          <a className="btn btn--ghost drawer__cta" href="#/gallery">3D Hall</a>
          <a className="btn btn--primary drawer__cta" href="#inquiry">Start a Project</a>
        </div>
      </div>
    </>
  );
}
