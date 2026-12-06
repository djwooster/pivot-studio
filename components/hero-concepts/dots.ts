import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

export const TAU = Math.PI * 2;

export type Colors = { navy: string; orange: string };
export type Frame = { w: number; h: number; t: number; c: Colors; mobile: boolean };
export type DrawFn = (ctx: CanvasRenderingContext2D, f: Frame) => void;

/* ---------- math ---------- */

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeOutCubic = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
export const easeInOutCubic = (x: number) => {
  x = clamp(x);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const easeOutBack = (x: number) => {
  x = clamp(x);
  const c1 = 1.70158;
  return 1 + (c1 + 1) * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
export const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

/** Deterministic 0–1 hash, so every frame (and the reduced-motion still) is reproducible. */
export function hash(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** Grid pitch: sparser on mobile for performance. */
export const spacing = (w: number) => (w < 768 ? 16 : 11);

/** 0 at the left/right edges, 1 inside — keeps full-width fields from looking cut off. */
export const edgeFade = (x: number, w: number, band = 0.12) =>
  smoothstep(0, w * band, x) * smoothstep(0, w * band, w - x);

/** Rebuild a scene only when the canvas size changes. */
export function memoScene<S>(build: (w: number, h: number) => S) {
  let key = "";
  let scene: S | undefined;
  return (w: number, h: number): S => {
    const k = `${w}x${h}`;
    if (k !== key || scene === undefined) {
      key = k;
      scene = build(w, h);
    }
    return scene;
  };
}

/* ---------- drawing ---------- */

const LEVELS = 20;

/** Groups dots into alpha buckets so thousands of dots cost ~20 fill calls per color. */
export class DotBatch {
  private buckets: number[][] = Array.from({ length: LEVELS + 1 }, () => []);

  add(x: number, y: number, r: number, a: number) {
    if (a <= 0.01 || r <= 0.2) return;
    this.buckets[Math.min(LEVELS, Math.round(a * LEVELS))].push(x, y, r);
  }

  flush(ctx: CanvasRenderingContext2D, rgb: string) {
    for (let i = 1; i <= LEVELS; i++) {
      const b = this.buckets[i];
      if (!b.length) continue;
      ctx.fillStyle = `rgba(${rgb},${i / LEVELS})`;
      ctx.beginPath();
      for (let j = 0; j < b.length; j += 3) {
        ctx.moveTo(b[j] + b[j + 2], b[j + 1]);
        ctx.arc(b[j], b[j + 1], b[j + 2], 0, TAU);
      }
      ctx.fill();
      b.length = 0;
    }
  }
}

export function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, rgb: string, a: number) {
  if (a <= 0.01) return;
  ctx.fillStyle = `rgba(${rgb},${a})`;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

export function glow(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, rgb: string, a: number) {
  if (a <= 0.01) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, `rgba(${rgb},${a})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, TAU);
  ctx.fill();
}

/** The small glowing dot where a pill's connector lands. */
export function anchorDot(ctx: CanvasRenderingContext2D, x: number, y: number, rgb: string, a: number) {
  glow(ctx, x, y, 11, rgb, 0.25 * a);
  dot(ctx, x, y, 2.6, rgb, 0.9 * a);
}

/** Read brand tokens from CSS so canvas colors stay in sync with globals.css. */
function readColors(): Colors {
  const css = getComputedStyle(document.documentElement);
  const rgb = (name: string, fallback: string) => {
    const hex = css.getPropertyValue(name).trim().replace("#", "");
    if (!/^[0-9a-f]{6}$/i.test(hex)) return fallback;
    return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(",");
  };
  return { navy: rgb("--color-brand", "0,60,99"), orange: rgb("--color-signal", "224,83,32") };
}

/* ---------- canvas loop ---------- */

/**
 * Sizes a canvas to its wrapper with devicePixelRatio scaling and runs `draw` every frame.
 * Pauses offscreen or in a hidden tab; reduced motion renders one still at `staticT`.
 * `draw` must be stable (module-level) — it receives everything it needs via the frame.
 */
export function useDotCanvas(draw: DrawFn, staticT: number) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const reduce = useReducedMotion() ?? false;

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!wrap || !canvas || !ctx) return;

    const c = readColors();
    let w = 0;
    let h = 0;
    let dpr = 1;
    let t = reduce ? staticT : 0;
    let last = 0;
    let raf = 0;
    let running = false;
    let inView = true;

    const render = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      draw(ctx, { w, h, t, c, mobile: w < 768 });
    };

    const frame = (now: number) => {
      t += last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      render();
      raf = requestAnimationFrame(frame);
    };

    const update = () => {
      const should = !reduce && inView && !document.hidden && w > 0;
      if (should && !running) {
        running = true;
        last = 0;
        raf = requestAnimationFrame(frame);
      } else if (!should && running) {
        running = false;
        cancelAnimationFrame(raf);
      }
    };

    const resize = () => {
      const r = wrap.getBoundingClientRect();
      w = Math.round(r.width);
      h = Math.round(r.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      setSize((s) => (s.w === w && s.h === h ? s : { w, h }));
      if (!running) render();
      update();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    io.observe(wrap);
    document.addEventListener("visibilitychange", update);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [draw, staticT, reduce]);

  return { wrapRef, canvasRef, size };
}
