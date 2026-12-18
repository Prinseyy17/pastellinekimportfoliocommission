import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useMagnetic, useMediaQuery } from "../hooks/motion";
import { Swap } from "./ui";
import "./Header.css";

const LINKS = [
  { href: "#work", label: "Work", id: "work" },
  { href: "#disciplines", label: "Disciplines", id: "disciplines" },
  { href: "#about", label: "About", id: "about" },
  { href: "#contact", label: "Contact", id: "contact" },
];

export function Header({ onHome }: { onHome: boolean }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);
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

  // Highlight the section in view
  useEffect(() => {
    if (!onHome) { setActive(null); return; }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    LINKS.forEach((l) => { const el = document.getElementById(l.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [onHome]);

  return (
    <>
      <header className="site-header">
        <div className="container site-header__inner">
          <a className="wordmark" href="#top">KLEO</a>
          <nav className="site-nav" aria-label="Primary">
            {LINKS.map((l) => (
              <a key={l.id} href={l.href} className="site-nav__link" aria-current={active === l.id ? "true" : undefined}>
                {l.label}
              </a>
            ))}
          </nav>
          <a ref={cta} className="btn btn--primary site-header__cta" href="#contact">Start a Project</a>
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
        <a className="btn btn--primary drawer__cta" href="#contact">Start a Project</a>
      </div>
    </>
  );
}
