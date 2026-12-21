import { useState, type FormEvent, type ReactElement } from "react";
import { EMAIL, PORTRAIT, RESUME_URL, SOCIALS } from "../data/portfolio";
import { SECTIONS } from "./sections";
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

/* ---------- 03 / Biography ---------- */
export function Biography() {
  const ref = useReveal<HTMLDivElement>();
  return (
    <section id="biography" className="section" aria-labelledby="bio-title">
      <div className="sheet">
        <header className="chapter-head">
          <p className="eyebrow"><span className="chapter-no">03</span> / Artist file</p>
          <h2 id="bio-title" className="h2">Biography</h2>
        </header>
      </div>
      <div className="sheet about">
        <figure className="about__portrait plate-frame" ref={ref}>
          <div className="reveal-scale"><Slot asset={PORTRAIT} label="Portrait of KLEO" /></div>
          <figcaption className="mono about__cap">Artist file / Portrait study</figcaption>
        </figure>
        <div className="about__body">
          <div className="prose">
            <p className="about__lead">
              Meet Kleo. It’s not her real name (the government knows her as Hazel Ann Gila), but it’s very much her.
            </p>
            <p>
              She makes designs, takes photos and whatever else feels like her. You’ll notice there’s no fixed
              aesthetic here, because she’s a bit of chaos and a mix of everything. She likes it that way. When she
              designs, she figures out the theme first, then checks that it actually matches the project visually.
            </p>
            <p>
              The one she really wants you to see is <a href="#/work/design-thinking">Stellaviva</a>, a design thinking
              project for a uni course: a job platform for students. Kleo was the lead and the mastermind. She did the
              research, logo, app screens in Figma, design deck and slides. The research and the design both turned
              out successful, and yeah, she’s proud of that one.
            </p>
            <p>
              There’s also <a href="#/work/logo-designs">logo designs</a>,{" "}
              <a href="#/work/social-media-management">social media management</a>,{" "}
              <a href="#/work/creative-photography">creative photography</a>,{" "}
              <a href="#/work/poster-designs">posters</a>, <a href="#/work/shirt-designing">class shirts</a> and{" "}
              <a href="#/work/photobooth-layout">photobooth layouts</a>. Different vibes, same author.
            </p>
          </div>
          <ul className="tags" aria-label="Capabilities">
            {CAPABILITIES.map((c) => <li key={c.label}><a className="tag" href={`#/work/${c.to}`}>{c.label}</a></li>)}
          </ul>
          <a className="btn btn--ghost btn--sm" href={RESUME_URL} target="_blank" rel="noopener">
            CV Summary <span className="arr arr--ext" aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </section>
  );
}

/* ---------- 04 / Inquiry ---------- */
type Field = "name" | "email" | "message";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Inquiry() {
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
    <section id="inquiry" className="section contact" aria-labelledby="contact-title">
      <div className="sheet">
        <header className="chapter-head">
          <p className="eyebrow"><span className="chapter-no">04</span> / Correspondence</p>
          <h2 id="contact-title" className="h2">Inquiry</h2>
        </header>
      </div>
      <div className="sheet contact__grid">
        <div className="contact__info">
          <p className="muted">For commissions and collaborations, start a conversation. Replies within two working days.</p>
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
            <ActionButton type="submit" className="btn--primary" phase={sendPhase} idle={<>Open Email Draft <span className="arr arr--ext" aria-hidden="true">↗</span></>} progress="Opening…" done="Opened ✓" />
            <p className="mono contact__status" role="status">{sentTo ? "" : status || "Opens your email app. No submission is stored here."}</p>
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

/* ---------- Colophon ---------- */
export function Footer() {
  return (
    <footer className="footer">
      <div className="footer__top">
        <p className="mono footer__label">Colophon / Vol. 01</p>
        <nav className="footer__nav" aria-label="Footer">
          {SECTIONS.map((s) => <a key={s.id} href={`#${s.id}`} className="u-link">{s.label}</a>)}
          <a href="#/gallery" className="u-link">3D Hall</a>
        </nav>
        <ul className="footer__social">
          {SOCIALS.map((s) => (
            <li key={s.label}><a className="u-link" href={s.href} target="_blank" rel="noopener">{s.label} <span className="arr arr--ext" aria-hidden="true">↗</span></a></li>
          ))}
        </ul>
        <a href="#top" className="mono footer__top-link">Back to top <span className="arr" aria-hidden="true">↑</span></a>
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
      <p className="mono muted footer__copy">© 2026 KLEO · @kleoxd</p>
    </footer>
  );
}
