"use client";

import { ConceptFrame, type PillSpec } from "./Frame";
import { DotBatch, anchorDot, clamp, easeOutCubic, edgeFade, glow, memoScene, useDotCanvas, type DrawFn } from "./dots";

const PILL_DELAY = 2.6;
const STAGGER = 0.15;
const COS30 = Math.cos(Math.PI / 6);

// Stepped tower, in stacking order. The tall corner sits at the back; steps come toward the viewer.
const BLOCKS: [number, number, number][] = [
  [0, 0, 0], [1, 0, 0], [0, 1, 0], [2, 0, 0], [1, 1, 0], [0, 2, 0],
  [0, 0, 1], [1, 0, 1], [0, 1, 1],
  [0, 0, 2],
  [0, 0, 3],
];
const TOP = BLOCKS.length - 1;

type Block = {
  order: number;
  z: number;
  ox: number; // screen position of the block's (0,0,0) corner
  oy: number;
  dots: number[]; // [dx, dy, shade] triples relative to the origin
};

type Scene = {
  u: number;
  hex: [number, number][]; // cube silhouette relative to origin, for occlusion
  grid: number[]; // [x, y] pairs
  blocks: Block[]; // sorted back → front for painting
  pills: PillSpec[];
};

const scene = memoScene((w, h): Scene => {
  const mobile = w < 768;
  const u = mobile ? Math.min(40, h / 7.5) : Math.min(60, h / 7.6);
  const cx = w / 2;
  const baseY = h * 0.5 + u;
  const P = (x: number, y: number, z: number): [number, number] => [cx + (x - y) * u * COS30, baseY + (x + y) * u * 0.5 - z * u];
  const V = (x: number, y: number, z: number): [number, number] => [(x - y) * u * COS30, (x + y) * u * 0.5 - z * u];

  // Visible faces drawn as dot lattices, shaded like halftone: top light, left mid, right dark
  const n = mobile ? 4 : 5;
  const face: number[] = [];
  for (let i = 0; i <= n; i++)
    for (let j = 0; j <= n; j++) face.push(...V(i / n, j / n, 1), 0.55);
  for (let i = 0; i <= n; i++)
    for (let k = 0; k < n; k++) face.push(...V(i / n, 1, k / n), 0.34);
  for (let j = 0; j < n; j++)
    for (let k = 0; k < n; k++) face.push(...V(1, j / n, k / n), 0.2);

  const blocks = BLOCKS.map(([x, y, z], order) => {
    const [ox, oy] = P(x, y, z);
    return { order, z, ox, oy, dots: face, depth: x + y + z };
  }).sort((a, b) => a.depth - b.depth);

  // Faint isometric floor grid
  const grid: number[] = [];
  const g = 0.5;
  const mMax = Math.ceil(w / 2 / (g * u * COS30));
  const pMin = Math.floor((-10 - baseY) / (g * u * 0.5));
  const pMax = Math.ceil((h + 10 - baseY) / (g * u * 0.5));
  for (let p = pMin; p <= pMax; p++)
    for (let m = -mMax; m <= mMax; m++) {
      if ((m + p) % 2 !== 0) continue;
      grid.push(cx + m * g * u * COS30, baseY + p * g * u * 0.5);
    }

  const top = P(0.5, 0.5, 4);
  const right = P(3, 0.5, 0.5);
  const left = P(0.5, 3, 0.5);

  return {
    u,
    hex: [V(0, 0, 1), V(1, 0, 1), V(1, 0, 0), V(1, 1, 0), V(0, 1, 0), V(0, 1, 1)],
    grid,
    blocks,
    pills: [
      { label: "Less admin", x: Math.max(110, left[0] - 170), y: left[1] - 84, ax: left[0], ay: left[1], path: "vh" },
      { label: "More customers", x: Math.min(w - 110, right[0] + 170), y: right[1] - 84, ax: right[0], ay: right[1], path: "vh" },
      { label: "Growth without hiring", accent: true, x: Math.min(w - 110, top[0] + 190), y: top[1] - 38, ax: top[0], ay: top[1], path: "hv" },
    ],
  };
});

const navy = new DotBatch();
const orange = new DotBatch();

const draw: DrawFn = (ctx, { w, h, t, c, mobile }) => {
  const sc = scene(w, h);
  const r = mobile ? 1.6 : 1.5;

  // Soft highlight sweeping across the grid
  const sweepX = ((t % 8) / 8) * (w + 600) - 300;
  const sweep = (x: number) => Math.exp(-(((x - sweepX) / 90) ** 2));

  for (let i = 0; i < sc.grid.length; i += 2) {
    const x = sc.grid[i];
    const y = sc.grid[i + 1];
    navy.add(x, y, r, (0.05 + 0.08 * (y / h) + 0.16 * sweep(x)) * edgeFade(x, w, 0.1));
  }
  navy.flush(ctx, c.navy);

  // Blocks rise and stack one by one, then breathe
  const breathe = Math.sin((t * Math.PI * 2) / 5.5);
  for (const b of sc.blocks) {
    const start = 0.3 + b.order * 0.17;
    const e = easeOutCubic((t - start) / 0.55);
    if (e <= 0) continue;
    const ox = b.ox;
    const oy = b.oy + (1 - e) * sc.u * 0.5 - breathe * 0.75 * b.z;
    const isTop = b.order === TOP;

    // Occlude whatever is behind this block
    ctx.fillStyle = "white";
    ctx.beginPath();
    sc.hex.forEach(([hx, hy], i) => (i ? ctx.lineTo(ox + hx, oy + hy) : ctx.moveTo(ox + hx, oy + hy)));
    ctx.closePath();
    ctx.fill();

    const batch = isTop ? orange : navy;
    for (let i = 0; i < b.dots.length; i += 3) {
      const x = ox + b.dots[i];
      const shade = isTop ? 0.35 + b.dots[i + 2] : b.dots[i + 2];
      batch.add(x, oy + b.dots[i + 1], r * 1.1, (shade + 0.12 * sweep(x)) * e);
    }
    if (isTop) {
      glow(ctx, ox, oy - sc.u * 0.5, sc.u * 1.4, c.orange, (0.14 + 0.05 * breathe) * e);
    }
    batch.flush(ctx, isTop ? c.orange : c.navy);
  }

  if (!mobile) {
    sc.pills.forEach((p, i) => {
      const a = clamp((t - PILL_DELAY - 0.9 - i * STAGGER) / 0.4);
      anchorDot(ctx, p.ax!, p.ay!, p.accent ? c.orange : c.navy, p.accent ? a : a * 0.75);
    });
  }
};

export default function Blueprint() {
  const { wrapRef, canvasRef, size } = useDotCanvas(draw, 5);
  const pills = size.w ? scene(size.w, size.h).pills : [];
  return <ConceptFrame wrapRef={wrapRef} canvasRef={canvasRef} size={size} pills={pills} delay={PILL_DELAY} stagger={STAGGER} />;
}
