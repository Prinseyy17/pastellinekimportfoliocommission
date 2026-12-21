import { useEffect, useRef } from "react";
import { useReducedMotion } from "../hooks/motion";
import clip from "../assets/backdrop/autumn-river.mp4?url";
import "./Backdrop.css";

/**
 * Autumn-light backdrop: footage of golden leaves in a river (Pexels 854519, free licence),
 * under a brown-black tint, with a few coded leaves drifting over it. The coded light shows
 * until the video can play, and stays if it can't.
 * The video pauses while the tab is hidden; under reduced motion it holds one still frame.
 * Dappled light is CSS; the leaves are a small canvas that draws ~30 frames a second,
 * pauses while the tab is hidden, and becomes one still frame under reduced motion.
 */
interface Leaf {
  x: number; y: number; z: number;     // z: 0.35 (far) … 1 (near)
  vy: number; sway: number; phase: number;
  rot: number; spin: number; size: number; hue: number; light: number;
}

const PALETTE = [
  { hue: 38, light: 58 },  // gold
  { hue: 30, light: 52 },  // amber
  { hue: 20, light: 44 },  // rust
  { hue: 44, light: 64 },  // pale sun
  { hue: 8, light: 38 },   // oxblood-brown
];

function makeLeaf(w: number, h: number, anywhere: boolean): Leaf {
  const z = 0.35 + Math.random() * 0.65;
  const tone = PALETTE[Math.floor(Math.random() * PALETTE.length)];
  return {
    x: Math.random() * w,
    y: anywhere ? Math.random() * h : -40 - Math.random() * h * 0.4,
    z,
    vy: (10 + Math.random() * 14) * z,         // px per second
    sway: (14 + Math.random() * 26) * z,
    phase: Math.random() * Math.PI * 2,
    rot: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.9,
    size: (7 + Math.random() * 9) * z,
    hue: tone.hue + (Math.random() - 0.5) * 6,
    light: tone.light + (Math.random() - 0.5) * 8,
  };
}

function drawLeaf(ctx: CanvasRenderingContext2D, l: Leaf, t: number) {
  const s = l.size;
  // Leaves catch the light as they turn: brightness follows the flip.
  const turn = Math.cos(t * 0.9 + l.phase);
  ctx.save();
  ctx.translate(l.x + Math.sin(t * 0.6 + l.phase) * l.sway, l.y);
  ctx.rotate(l.rot);
  ctx.scale(1, 0.55 + 0.45 * Math.abs(turn));
  ctx.globalAlpha = 0.22 + 0.5 * l.z;
  const lit = l.light + 10 * Math.max(0, turn);
  ctx.fillStyle = `hsl(${l.hue} 78% ${lit}%)`;
  ctx.beginPath();
  ctx.moveTo(0, -s);
  ctx.bezierCurveTo(s * 0.9, -s * 0.5, s * 0.8, s * 0.6, 0, s);
  ctx.bezierCurveTo(-s * 0.8, s * 0.6, -s * 0.9, -s * 0.5, 0, -s);
  ctx.fill();
  // midrib
  ctx.globalAlpha *= 0.5;
  ctx.strokeStyle = `hsl(${l.hue} 60% ${lit - 18}%)`;
  ctx.lineWidth = Math.max(0.6, s * 0.07);
  ctx.beginPath(); ctx.moveTo(0, -s * 0.9); ctx.lineTo(0, s * 1.25); ctx.stroke();
  ctx.restore();
}

function useBackdropVideo(reduced: boolean) {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const ready = () => v.classList.add("is-ready");
    v.addEventListener("loadeddata", ready);
    if (v.readyState >= 2) ready();
    if (reduced) { v.pause(); return () => v.removeEventListener("loadeddata", ready); }
    const play = () => { if (!document.hidden) v.play().catch(() => {}); };
    const onVis = () => (document.hidden ? v.pause() : play());
    play();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      v.removeEventListener("loadeddata", ready);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [reduced]);
  return video;
}

export function Backdrop() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const video = useBackdropVideo(reduced);

  useEffect(() => {
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;

    let w = 0, h = 0, leaves: Leaf[] = [];
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth; h = window.innerHeight;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // The footage already carries most of the leaves; a few coded ones add depth in front.
      const count = Math.round(Math.min(14, Math.max(6, (w * h) / 110000)));
      leaves = Array.from({ length: count }, () => makeLeaf(w, h, true)).sort((a, b) => a.z - b.z);
    };
    resize();

    const paint = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const l of leaves) drawLeaf(ctx, l, t);
    };

    if (reduced) { paint(0); window.addEventListener("resize", resize); return () => window.removeEventListener("resize", resize); }

    let raf = 0, last = 0, acc = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      acc += dt;
      if (acc < 1 / 30) return;          // ~30 fps is plenty for drifting leaves
      const step = acc; acc = 0;
      for (let i = 0; i < leaves.length; i++) {
        const l = leaves[i];
        l.y += l.vy * step;
        l.rot += l.spin * step;
        if (l.y - l.size > h + 20) leaves[i] = makeLeaf(w, h, false);
      }
      paint(now / 1000);
    };
    const start = () => { if (!raf && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    const onVis = () => (document.hidden ? stop() : start());

    start();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      stop();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [reduced]);

  return (
    <div className="backdrop" aria-hidden="true">
      <div className="backdrop__light backdrop__light--a" />
      <div className="backdrop__light backdrop__light--b" />
      <div className="backdrop__water" />
      <video
        ref={video}
        className="backdrop__video"
        src={clip}
        muted
        loop
        playsInline
        preload={reduced ? "metadata" : "auto"}
        autoPlay={!reduced}
        disablePictureInPicture
        tabIndex={-1}
      />
      <canvas ref={canvas} className="backdrop__leaves" />
      <div className="backdrop__tint" />
    </div>
  );
}
