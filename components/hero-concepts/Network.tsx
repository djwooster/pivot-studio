"use client";

import { ConceptFrame, type PillSpec } from "./Frame";
import {
  DotBatch,
  clamp,
  dot,
  easeInOutCubic,
  glow,
  hash,
  memoScene,
  spacing,
  useDotCanvas,
  type DrawFn,
} from "./dots";

// Persistent arcs draw in from 0.3s, one every 0.3s, over 1.2s — pills appear as each lands
const ARC_START = 0.3;
const ARC_GAP = 0.3;
const ARC_DRAW = 1.2;
const PILL_DELAY = ARC_START + ARC_DRAW;

// Transient "customer arriving" arcs
const SPAWN_START = 2.2;
const SPAWN_EVERY = 1.3;
const T_DRAW = 1.6;
const T_HOLD = 0.8;
const T_FADE = 1.4;
const T_LIFE = T_DRAW + T_HOLD + T_FADE;

type Arc = { tx: number; ty: number; qx: number; qy: number };
type Scene = {
  nx: number;
  ny: number;
  field: number[]; // [x, y, r, a, phase]
  targets: Arc[];
  persistent: Arc[];
  pills: PillSpec[];
};

const scene = memoScene((w, h): Scene => {
  const mobile = w < 768;
  const s = spacing(w);
  const cx = w / 2;
  const nx = cx;
  const ny = h - (mobile ? 50 : 72);

  const arc = (tx: number, ty: number): Arc => ({
    tx,
    ty,
    qx: (nx + tx) / 2,
    qy: Math.max(-h * 0.2, Math.min(ny, ty) - Math.abs(tx - nx) * 0.25 - h * 0.12),
  });

  const field: number[] = [];
  const targets: Arc[] = [];
  let idx = 0;
  for (let y = s / 2; y < h; y += s) {
    for (let x = s / 2; x < w; x += s, idx++) {
      const dx = (x - cx) / (w * 0.34);
      const dy = (y - h * 0.5) / (h * 0.55);
      const d = Math.exp(-(dx * dx + dy * dy));
      if (d < 0.05) continue;
      field.push(x, y, s * (0.06 + 0.16 * d), 0.1 + 0.4 * d, hash(idx) * 6.28);
      if (d > 0.3 && Math.hypot(x - nx, y - ny) > 140 && hash(idx * 1.7) < 0.08) targets.push(arc(x, y));
    }
  }

  const spread = Math.min(w * (mobile ? 0.34 : 0.29), 430);
  const persistent = [
    arc(nx - spread, h * 0.34),
    arc(nx + spread * 0.18, h * 0.13),
    arc(nx + spread, h * 0.42),
  ];
  const labels = ["Less admin", "More customers", "Growth without hiring"] as const;

  return {
    nx,
    ny,
    field,
    targets,
    persistent,
    // Pills sit just above the end of each persistent arc
    pills: persistent.map((a, i) => ({ label: labels[i], accent: i === 1, x: a.tx, y: a.ty - 24 })),
  };
});

const quad = (a: Arc, nx: number, ny: number, p: number): [number, number] => {
  const m = 1 - p;
  return [m * m * nx + 2 * m * p * a.qx + p * p * a.tx, m * m * ny + 2 * m * p * a.qy + p * p * a.ty];
};

function strokeArc(ctx: CanvasRenderingContext2D, a: Arc, nx: number, ny: number, from: number, to: number) {
  if (to <= from) return;
  const steps = 48;
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const [x, y] = quad(a, nx, ny, from + ((to - from) * i) / steps);
    if (i) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
  }
  ctx.stroke();
}

const batch = new DotBatch();

const draw: DrawFn = (ctx, { w, h, t, c }) => {
  const sc = scene(w, h);
  const { nx, ny } = sc;
  const intro = clamp(t / 0.8);

  for (let i = 0; i < sc.field.length; i += 5) {
    const shimmer = 0.85 + 0.15 * Math.sin(t * 0.8 + sc.field[i + 4]);
    batch.add(sc.field[i], sc.field[i + 1], sc.field[i + 2], sc.field[i + 3] * shimmer * intro);
  }
  batch.flush(ctx, c.navy);

  ctx.lineWidth = 1;

  // Transient arcs: draw out, light the target, then retract toward it
  if (sc.targets.length && t > SPAWN_START) {
    const kMax = Math.floor((t - SPAWN_START) / SPAWN_EVERY);
    for (let k = Math.max(0, kMax - Math.ceil(T_LIFE / SPAWN_EVERY)); k <= kMax; k++) {
      const age = t - SPAWN_START - k * SPAWN_EVERY;
      if (age < 0 || age > T_LIFE) continue;
      const a = sc.targets[Math.floor(hash(k * 3.7 + 0.5) * sc.targets.length)];
      const head = easeInOutCubic(age / T_DRAW);
      const tail = easeInOutCubic((age - T_DRAW - T_HOLD) / T_FADE);
      ctx.strokeStyle = `rgba(${c.orange},${0.42 * (1 - tail * 0.6)})`;
      strokeArc(ctx, a, nx, ny, tail, head);
      if (age < T_DRAW) {
        const [hx, hy] = quad(a, nx, ny, head);
        glow(ctx, hx, hy, 10, c.orange, 0.5);
      } else {
        const lit = 1 - clamp((age - T_DRAW) / 2.2);
        glow(ctx, a.tx, a.ty, 14, c.orange, 0.32 * lit);
        dot(ctx, a.tx, a.ty, 2.2, c.orange, 0.9 * lit);
      }
    }
  }

  // Persistent arcs out to the pills, with a glow traveling along each
  sc.persistent.forEach((a, i) => {
    const start = ARC_START + i * ARC_GAP;
    const head = easeInOutCubic((t - start) / ARC_DRAW);
    if (head <= 0) return;
    ctx.strokeStyle = `rgba(${c.orange},0.5)`;
    strokeArc(ctx, a, nx, ny, 0, head);
    const land = start + ARC_DRAW;
    if (t < land) {
      const [hx, hy] = quad(a, nx, ny, head);
      glow(ctx, hx, hy, 10, c.orange, 0.5);
    } else {
      const q = ((t - land + 1.2 - i * 0.9 + 9) % 3.6) / 1.8;
      if (q <= 1) {
        const [px, py] = quad(a, nx, ny, easeInOutCubic(q));
        glow(ctx, px, py, 9, c.orange, 0.45 * Math.sin(Math.PI * q));
      }
      const on = clamp((t - land) / 0.4);
      glow(ctx, a.tx, a.ty, 12, c.orange, 0.3 * on);
      dot(ctx, a.tx, a.ty, 2.6, c.orange, 0.95 * on);
    }
  });

  // "Your business" node
  const pulse = 0.5 + 0.5 * Math.sin((t * Math.PI * 2) / 3);
  glow(ctx, nx, ny, 26 + 6 * pulse, c.orange, (0.26 + 0.1 * pulse) * intro);
  dot(ctx, nx, ny, 4.5, c.orange, intro);
};

export default function Network() {
  const { wrapRef, canvasRef, size } = useDotCanvas(draw, 5.2);
  const pills = size.w ? scene(size.w, size.h).pills : [];
  return <ConceptFrame wrapRef={wrapRef} canvasRef={canvasRef} size={size} pills={pills} delay={PILL_DELAY} stagger={ARC_GAP} />;
}
