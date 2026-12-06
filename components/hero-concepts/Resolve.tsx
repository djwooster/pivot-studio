"use client";

import { ConceptFrame, type PillSpec } from "./Frame";
import {
  DotBatch,
  clamp,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  glow,
  hash,
  lerp,
  memoScene,
  useDotCanvas,
  type DrawFn,
} from "./dots";

const PILL_DELAY = 3.1;
const SETTLE_START = 0.7; // chaos holds, then dots move into the grid over ~2s
const LOOSEN_START = 4.5;
const LOOSEN_EVERY = 6;

type Scene = {
  g: number;
  gcx: number;
  gcy: number;
  // per-dot: grid pos, chaos pos, drift phase, settle delay, grid alpha, orange order (-1 = navy)
  gx: number[];
  gy: number[];
  sx: number[];
  sy: number[];
  ph: number[];
  delay: number[];
  alpha: number[];
  orange: number[];
  pills: PillSpec[];
};

const scene = memoScene((w, h): Scene => {
  const mobile = w < 768;
  const g = mobile ? 20 : 18;
  const gw = mobile ? w - 48 : clamp(w - 440, 320, 880);
  const cols = Math.floor(gw / g) + 1;
  const rows = Math.floor((h * 0.78) / g) + 1;
  const gx0 = (w - (cols - 1) * g) / 2;
  const gy0 = h * 0.1;
  const gcx = w / 2;
  const gcy = gy0 + ((rows - 1) * g) / 2;

  // Ascending bar pattern in orange: heights 1–4, every other column
  const baseRow = rows - 4;
  const c0 = Math.floor(cols * (mobile ? 0.5 : 0.56));
  const orangeCells = new Map<string, number>();
  let order = 0;
  for (let b = 0; b < 4; b++)
    for (let k = 0; k <= b; k++) orangeCells.set(`${c0 + b * 2},${baseRow - k}`, order++);

  const s: Scene = { g, gcx, gcy, gx: [], gy: [], sx: [], sy: [], ph: [], delay: [], alpha: [], orange: [], pills: [] };
  let i = 0;
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++, i++) {
      const x = gx0 + c * g;
      const y = gy0 + r * g;
      const dist = Math.hypot((x - gcx) / (gw / 2), (y - gcy) / ((rows * g) / 2));
      s.gx.push(x);
      s.gy.push(y);
      s.sx.push(hash(i * 1.31) * w);
      s.sy.push(hash(i * 2.17 + 4) * h);
      s.ph.push(hash(i * 3.7) * 6.28);
      s.delay.push(hash(i * 5.1) * 0.5 + dist * 0.3);
      s.alpha.push(0.14 + 0.34 * Math.exp(-dist * dist * 1.2));
      s.orange.push(orangeCells.get(`${c},${r}`) ?? -1);
    }

  const gx1 = gx0 + (cols - 1) * g;
  const topBar = { x: gx0 + (c0 + 6) * g, y: gy0 + (baseRow - 3) * g };
  s.pills = [
    { label: "Less admin", x: Math.max(100, gx0 - 120), y: gy0 + rows * g * 0.32 },
    { label: "More customers", x: Math.min(w - 100, gx1 + 120), y: gy0 + rows * g * 0.16 },
    { label: "Growth without hiring", accent: true, x: Math.min(w - 110, topBar.x + 40), y: topBar.y - 48 },
  ];
  return s;
});

const navy = new DotBatch();
const orange = new DotBatch();

const draw: DrawFn = (ctx, { w, h, t, c }) => {
  const sc = scene(w, h);
  const r = sc.g * 0.11;
  const cycle = Math.floor((t - LOOSEN_START) / LOOSEN_EVERY);
  const ct = t - LOOSEN_START - cycle * LOOSEN_EVERY;

  for (let i = 0; i < sc.gx.length; i++) {
    const ph = sc.ph[i];
    // Chaos: slow random drift
    const cx = sc.sx[i] + Math.sin(t * 0.35 + ph) * 22;
    const cy = sc.sy[i] + Math.cos(t * 0.28 + ph * 1.3) * 18;
    const e = easeInOutCubic((t - SETTLE_START - sc.delay[i]) / 1.6);

    let x = lerp(cx, sc.gx[i], e);
    let y = lerp(cy, sc.gy[i], e);

    // Gentle ripple through the settled grid
    const d = Math.hypot(sc.gx[i] - sc.gcx, sc.gy[i] - sc.gcy);
    const wave = Math.sin(d / 38 - t * 1.4);
    y += e * 1.6 * wave;

    // Every few seconds, a few dots loosen and snap back
    if (cycle >= 0 && sc.orange[i] < 0 && hash(i * 13.1 + cycle * 7.3) < 0.012) {
      const f = ct < 0.35 ? easeOutCubic(ct / 0.35) : ct < 1.2 ? 1 : 1 - easeOutBack((ct - 1.2) / 0.45);
      const ang = hash(i * 9.7 + cycle) * 6.28;
      const dist = 10 + hash(i * 4.3 + cycle) * 8;
      x += Math.cos(ang) * dist * f + Math.sin(ct * 3 + ph) * 1.5 * clamp(f);
      y += Math.sin(ang) * dist * f;
    }

    const a = lerp(0.22, sc.alpha[i] + 0.04 * wave, e);
    const o = sc.orange[i] >= 0 ? easeOutCubic((t - 2.9 - sc.orange[i] * 0.1) / 0.5) : 0;
    navy.add(x, y, r, a * (1 - o));
    if (o > 0) {
      orange.add(x, y, r * 1.3, 0.92 * o);
      glow(ctx, x, y, 9, c.orange, (0.14 + 0.05 * Math.sin(t * 1.5 + sc.orange[i])) * o);
    }
  }
  navy.flush(ctx, c.navy);
  orange.flush(ctx, c.orange);
};

export default function Resolve() {
  const { wrapRef, canvasRef, size } = useDotCanvas(draw, 4.2);
  const pills = size.w ? scene(size.w, size.h).pills : [];
  return <ConceptFrame wrapRef={wrapRef} canvasRef={canvasRef} size={size} pills={pills} delay={PILL_DELAY} float />;
}
