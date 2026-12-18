import { useState, type FormEvent, type ReactElement } from "react";
import { EMAIL, PORTRAIT, RESUME_URL, SOCIALS } from "../data/portfolio";
import { copyText, useActionPhase, useReveal } from "../hooks/motion";
import { ActionButton, Slot } from "./ui";
import "./Closing.css";

const CAPABILITIES = [
  { label: "UI Design", to: "design-thinking" },
  { label: "Brand Identity", to: "logo-designs" },
  { label: "Photography", to: "creative-photography" },
  { label: "Content & Social", to: "social-media-management" },
  { label: "Poster & Print", to: "poster-designs" },
  { label: "Apparel Graphics", to: "shirt-designing" },
  { label: "Event Layouts", to: "photobooth-layout" },
];

/* ---------- About ---------- */
export function About() {
  const ref = useReveal<HTMLDivElement>();
  return (
    <section id="about" className="section" aria-labelledby="about-title">
      <div className="container grid about">
        <div className="about__portrait" ref={ref}>
          <div className="reveal-scale"><Slot asset={PORTRAIT} label="Portrait of KLEO" /></div>
        </div>
        <div className="about__body">
          <p className="eyebrow">About</p>
          <h2 id="about-title" className="h2">About KLEO</h2>
          <div className="prose">
            <p className="about__lead">
              KLEO is a multidisciplinary designer and photographer who starts every project by understanding the
              problem. That habit shows in her <a href="#/work/design-thinking">design thinking</a> work — like
              Stellaviva, a student job platform she helped take from research to brand and UI — and in the
              clean, purposeful marks of her <a href="#/work/logo-designs">logo designs</a>.
            </p>
            <p>
              She plans and designs content through <a href="#/work/social-media-management">social media management</a>,
              and brings the same eye for light and framing to her <a href="#/work/creative-photography">creative photography</a>.
              Posters, class shirts and photobooth layouts round out a practice built on clear ideas and careful craft.
            </p>
          </div>
          <ul className="tags" aria-label="Capabilities">
            {CAPABILITIES.map((c) => <li key={c.label}><a className="tag" href={`#/work/${c.to}`}>{c.label}</a></li>)}
          </ul>
          <a className="u-link" href={RESUME_URL} target="_blank" rel="noopener">
            Resume <span className="arr arr--ext" aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </section>
  );
}

/* ---------- Contact ---------- */
type Field = "name" | "email" | "message";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Contact() {
  const [copyPhase, runCopy] = useActionPhase();
  const [sendPhase, runSend] = useActionPhase(700, 1800);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [status, setStatus] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<Field, string>;
    const next: Partial<Record<Field, string>> = {};
    if (!data.name.trim()) next.name = "Please add your name.";
    if (!EMAIL_RE.test(data.email.trim())) next.email = "Please add a valid email address.";
    if (!data.message.trim()) next.message = "Please write a short message.";
    setErrors(next);
    const first = Object.keys(next)[0] as Field | undefined;
    if (first) { form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus(); setStatus(""); return; }

    runSend();
    const subject = encodeURIComponent(`Project inquiry from ${data.name.trim()}`);
    const body = encodeURIComponent(`${data.message.trim()}\n\n— ${data.name.trim()} (${data.email.trim()})`);
    window.setTimeout(() => { window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`; }, 650);
    setStatus("Your email app will open with the message ready to send.");
    setSentTo(data.name.trim().split(/\s+/)[0]);
  };

  const field = (name: Field, label: string, input: ReactElement) => (
    <div className={`field ${errors[name] ? "is-invalid" : ""}`}>
      <label htmlFor={`f-${name}`} className="mono">{label}</label>
      {input}
      <p id={`f-${name}-err`} className="field__err" aria-live="polite">{errors[name]}</p>
    </div>
  );
  const aria = (name: Field) => ({
    id: `f-${name}`, name, "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `f-${name}-err` : undefined,
  });

  return (
    <section id="contact" className="section contact" aria-labelledby="contact-title">
      <div className="container grid contact__grid">
        <div className="contact__info">
          <p className="eyebrow">Contact</p>
          <h2 id="contact-title" className="display contact__title">Start a project</h2>
          <p className="muted">Briefs, collaborations or a quick hello — replies within two working days.</p>
          <div className="contact__email">
            <a className="contact__mail" href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <ActionButton
              phase={copyPhase}
              onClick={async () => { await copyText(EMAIL); runCopy(); }}
              idle="Copy Email"
              progress="Copying…"
              done="Copied ✓"
            />
          </div>
          <ul className="contact__social">
            {SOCIALS.map((s) => (
              <li key={s.label}>
                <a className="u-link" href={s.href} target="_blank" rel="noopener">
                  {s.label} <span className="arr arr--ext" aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <form className="contact__form" noValidate onSubmit={submit}>
          {field("name", "Name", <input type="text" autoComplete="name" {...aria("name")} />)}
          {field("email", "Email", <input type="email" autoComplete="email" {...aria("email")} />)}
          {field("message", "Message", <textarea rows={6} {...aria("message")} />)}
          <div className="contact__submit">
            <ActionButton type="submit" className="btn--primary" phase={sendPhase} idle="Send Message" progress="Sending…" done="Sent ✓" />
            <p className="mono contact__status" role="status">{sentTo ? "" : status}</p>
          </div>
          {sentTo && (
            <div className="contact__thanks" role="status">
              <span className="contact__check" aria-hidden="true">✓</span>
              <div>
                <p className="contact__thanks-title">Thank you, {sentTo}.</p>
                <p className="muted">
                  Your email app is opening with the message ready — just press send. KLEO replies within two working days.
                </p>
                <p className="contact__thanks-next">
                  While you wait: <a className="u-link" href="#/gallery">walk the gallery <span className="arr" aria-hidden="true">→</span></a>
                </p>
              </div>
            </div>
          )}
        </form>
      </div>
    </section>
  );
}

/* ---------- Footer ---------- */
export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__top">
        <nav className="footer__nav" aria-label="Footer">
          {[["#top", "Top"], ["#work", "Work"], ["#disciplines", "Disciplines"], ["#about", "About"], ["#contact", "Contact"], ["#/gallery", "Gallery"]].map(([h, l]) => (
            <a key={h} href={h} className="u-link">{l}</a>
          ))}
        </nav>
        <ul className="footer__social">
          {SOCIALS.map((s) => (
            <li key={s.label}><a className="u-link" href={s.href} target="_blank" rel="noopener">{s.label} <span className="arr arr--ext" aria-hidden="true">↗</span></a></li>
          ))}
        </ul>
        <p className="mono muted">© 2026 KLEO</p>
      </div>
      <a
        href="#top"
        className="footer__mark"
        aria-label="Back to top"
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          e.currentTarget.style.setProperty("--fx", `${e.clientX - r.left}px`);
          e.currentTarget.style.setProperty("--fy", `${e.clientY - r.top}px`);
        }}
      >
        KLEO
      </a>
    </footer>
  );
}
