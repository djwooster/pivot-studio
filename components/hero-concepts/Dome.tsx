"use client";

import { ConceptFrame, type PillSpec } from "./Frame";
import { DotBatch, anchorDot, clamp, easeOutCubic, glow, memoScene, spacing, useDotCanvas, type DrawFn } from "./dots";

const PILL_DELAY = 1.9;
const STAGGER = 0.15;
const WAVE_START = 2.2;
const WAVE_EVERY = 4.5;

type Scene = {
  s: number;
  cx: number;
  cy: number;
  R: number;
  // flat per-dot arrays: unit direction, ring radius, ring position 0–1
  dx: number[];
  dy: number[];
  rr: number[];
  q: number[];
  pills: PillSpec[];
};

const scene = memoScene((w, h): Scene => {
  const s = spacing(w);
  const cx = w / 2;
  const cy = h - 6;
  const R = Math.min(h * 0.86, w * 0.44);
  const R0 = s * 1.6;
  const K = Math.round(R / (s * 1.25));
  const ringR = (q: number) => R0 + (R - R0) * Math.pow(q, 1.35); // rings tighten toward the center

  const dx: number[] = [];
  const dy: number[] = [];
  const rr: number[] = [];
  const qs: number[] = [];
  for (let k = 0; k <= K; k++) {
    const q = k / K;
    const r = ringR(q);
    const count = Math.max(6, Math.round((Math.PI * r) / (s * (0.85 + 0.55 * q))));
    for (let j = 0; j <= count; j++) {
      const ang = Math.PI + (Math.PI * j) / count;
      dx.push(Math.cos(ang));
      dy.push(Math.sin(ang));
      rr.push(r);
      qs.push(q);
    }
  }

  // Anchor on a ring at an angle (degrees, 180 = left, 270 = up, 360 = right)
  const at = (q: number, deg: number) => {
    const k = Math.round(q * K) / K;
    const r = ringR(k);
    const a = (deg * Math.PI) / 180;
    return { ax: cx + Math.cos(a) * r, ay: cy + Math.sin(a) * r };
  };
  const a = at(0.86, 203);
  const b = at(0.5, 262);
  const c = at(0.7, 328);
  const fit = (x: number) => Math.min(w - 110, Math.max(110, x));

  return {
    s,
    cx,
    cy,
    R,
    dx,
    dy,
    rr,
    q: qs,
    pills: [
      { label: "Less admin", x: fit(a.ax - 150), y: a.ay - 54, ...a, path: "curve" },
      { label: "Growth without hiring", accent: true, x: fit(b.ax + 150), y: 30, ...b, path: "curve" },
      { label: "More customers", x: fit(c.ax + 140), y: c.ay - 64, ...c, path: "curve" },
    ],
  };
});

const navy = new DotBatch();
const orange = new DotBatch();

const draw: DrawFn = (ctx, { w, h, t, c, mobile }) => {
  const sc = scene(w, h);

  // Pulse wave rippling outward every few seconds
  const phase = t > WAVE_START ? ((t - WAVE_START) % WAVE_EVERY) / 3.2 : 2;
  const front = phase * sc.R * 1.15;
  const waveOn = phase <= 1 ? 1 - phase * 0.4 : 0;

  for (let i = 0; i < sc.q.length; i++) {
    const q = sc.q[i];
    const appear = easeOutCubic((t - 0.1 - q * 1.3) / 0.5); // assemble center → out
    if (appear <= 0) continue;
    const r = sc.rr[i] * (0.9 + 0.1 * appear);
    const d = (sc.rr[i] - front) / (sc.s * 2.4);
    const boost = waveOn * Math.exp(-d * d);
    const x = sc.cx + sc.dx[i] * r;
    const y = sc.cy + sc.dy[i] * r;
    const rad = sc.s * (0.22 - 0.09 * q) * (1 + 0.35 * boost);
    const a = (0.58 - 0.46 * q + 0.24 * boost) * appear;
    (q < 0.08 ? orange : navy).add(x, y, rad, a);
  }
  navy.flush(ctx, c.navy);

  // Core: soft orange glow
  const core = easeOutCubic((t - 0.05) / 0.6);
  glow(ctx, sc.cx, sc.cy, sc.s * 7, c.orange, (0.2 + 0.07 * Math.sin(t * 1.2)) * core);
  orange.flush(ctx, c.orange);

  if (!mobile) {
    sc.pills.forEach((p, i) => {
      const a = clamp((t - PILL_DELAY - 0.9 - i * STAGGER) / 0.4);
      anchorDot(ctx, p.ax!, p.ay!, p.accent ? c.orange : c.navy, p.accent ? a : a * 0.7);
    });
  }
};

export default function Dome() {
  const { wrapRef, canvasRef, size } = useDotCanvas(draw, 3.9);
  const pills = size.w ? scene(size.w, size.h).pills : [];
  return <ConceptFrame wrapRef={wrapRef} canvasRef={canvasRef} size={size} pills={pills} delay={PILL_DELAY} stagger={STAGGER} />;
}
