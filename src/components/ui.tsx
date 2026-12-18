import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { assetUrl, type Asset } from "../data/portfolio";
import type { Phase } from "../hooks/motion";

/* ---------- Slot: locked-ratio frame. Skeleton → image (if the file exists) or labelled placeholder ---------- */
interface SlotProps {
  asset: Asset;
  fill?: boolean;
  lead?: boolean;
  mat?: "dark" | "light";
  className?: string;
  label?: string;
  eager?: boolean;
  style?: CSSProperties;
}

export function Slot({ asset, fill, lead, mat, className = "", label, eager, style }: SlotProps) {
  const url = assetUrl(asset);
  const [state, setState] = useState<"loading" | "loaded" | "empty">("loading");

  useEffect(() => {
    if (url) return; // the <img> onLoad/onError settles the state
    const t = window.setTimeout(() => setState("empty"), 240);
    return () => window.clearTimeout(t);
  }, [url]);

  const contain = asset.fit === "contain" || mat;
  const cls = [
    "slot", `slot--${state}`, fill && "slot--fill", lead && "slot--lead",
    contain && "slot--contain", mat === "light" && "slot--mat-light", className,
  ].filter(Boolean).join(" ");

  return (
    <div className={cls} style={{ "--ar": `${asset.w} / ${asset.h}`, ...style } as CSSProperties} data-code={asset.code}>
      {url && (
        <img
          className="slot__img"
          src={url}
          alt={label ?? asset.title}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          onLoad={() => setState("loaded")}
          onError={() => setState("empty")}
        />
      )}
      <div className="slot__ph" aria-hidden={state !== "empty"}>
        <span className="slot__code">{asset.code}</span>
        <span className="slot__foot">
          <span className="slot__file">{asset.file}</span>
          <span className="slot__dims">{asset.w}×{asset.h}</span>
        </span>
      </div>
      <div className="slot__skeleton" aria-hidden="true" />
    </div>
  );
}

/* ---------- Swap: crossfade two (or more) labels/icons with blur ---------- */
export function Swap({ active, items }: { active: number; items: ReactNode[] }) {
  return (
    <span className="swap">
      {items.map((item, i) => (
        <span key={i} data-active={String(i === active)} aria-hidden={i !== active}>{item}</span>
      ))}
    </span>
  );
}

/* ---------- Flip frame: corner "Flip ↻" button; the rest of the card keeps its own action ---------- */
interface FlipProps { front: ReactNode; back: ReactNode; label: string; className?: string }

export function FlipFrame({ front, back, label, className = "" }: FlipProps) {
  const [flipped, setFlipped] = useState(false);
  return (
    <div className={`flip ${flipped ? "is-flipped" : ""} ${className}`}>
      <div className="flip__inner">
        <div className="flip__face flip__front" inert={flipped}>{front}</div>
        <div className="flip__face flip__back" inert={!flipped}>{back}</div>
      </div>
      <button
        type="button"
        className="flip__btn"
        aria-pressed={flipped}
        aria-label={`Flip ${label}`}
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); setFlipped((f) => !f); }}
      >
        Flip <span className="flip__glyph" aria-hidden="true">↻</span>
      </button>
    </div>
  );
}

/* ---------- Action button: pulse → progress fill → "Copied ✓" ---------- */
interface ActionButtonProps {
  phase: Phase;
  idle: ReactNode;
  progress: string;
  done: string;
  className?: string;
  type?: "button" | "submit";
  onClick?: () => void;
}

export function ActionButton({ phase, idle, progress, done, className = "btn--ghost btn--sm", type = "button", onClick }: ActionButtonProps) {
  const idx = phase === "idle" ? 0 : phase === "progress" ? 1 : 2;
  return (
    <button type={type} className={`btn ${className}`} data-phase={phase} onClick={onClick} aria-live="polite">
      <span className="btn__fill" aria-hidden="true" />
      <Swap active={idx} items={[idle, progress, done]} />
    </button>
  );
}
