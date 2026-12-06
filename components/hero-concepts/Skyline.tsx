"use client";

import { ConceptFrame, type PillItem, type PillSpec } from "./Frame";
import {
  DotBatch,
  anchorDot,
  clamp,
  dot,
  edgeFade,
  glow,
  hash,
  memoScene,
  spacing,
  useDotCanvas,
  type DrawFn,
} from "./dots";

const PILL_DELAY = 1.5;
// Columns build left → right: column at u starts at u * SWEEP seconds, rising ROW_RATE dots per second
const SWEEP = 1.0;
const ROW_RATE = 48;
const builtRows = (t: number, u: number) => (t - u * SWEEP) * ROW_RATE;
const STAGGER = 0.15;

// Low, middle, top (top is the orange one)
const ITEMS: PillItem[] = [
  { label: "DMs", to: "Bookings" },
  { label: "Spreadsheets", to: "App" },
  { label: "Busy", to: "Booked out", accent: true },
];

// Rough rendered pill size (text-sm, px-3.5, dot + arrow), used to keep pills clear of the columns
const PILL_H = 32;
const pillWidth = (it: PillItem) => 52 + 7.4 * (it.label.length + (it.to?.length ?? 0));

type Col = { x: number; rows: number; u: number };
type Scene = {
  s: number;
  r: number; // dot radius
  edge: boolean; // fade the outer columns (desktop only; mobile runs edge to edge)
  base: number;
  maxRows: number;
  cols: Col[];
  tallest: number;
  pills: PillSpec[];
};

// Mobile: 11 buildings, each two dots wide with a one-dot gap, spanning the full width
const MOBILE_BUILDINGS = 11;

function mobileScene(w: number, h: number): Scene {
  const s = w / (MOBILE_BUILDINGS * 3 - 1);
  const x0 = s / 2;
  const base = h - s * 0.5;
  const maxRows = Math.floor((h * 0.84) / s);
  const tallestB = MOBILE_BUILDINGS - 2;
  const cols: Col[] = [];
  let tallest = 0;
  for (let b = 0; b < MOBILE_BUILDINGS; b++) {
    const tb = b / (MOBILE_BUILDINGS - 1);
    const trend = 0.14 + 0.72 * Math.pow(tb, 1.2) + (hash(b * 7.7 + 1) - 0.5) * 0.16;
    const rows = b === tallestB ? maxRows : Math.max(2, Math.round(maxRows * clamp(trend, 0.1, 0.85)));
    for (let k = 0; k < 3; k++) {
      const x = x0 + (b * 3 + k) * s;
      if (x > w) break;
      if (b === tallestB && k === 0) tallest = cols.length;
      cols.push({ x, rows: k < 2 ? rows : 0, u: x / w });
    }
  }
  return { s, r: s * 0.2, edge: false, base, maxRows, cols, tallest, pills: [] };
}

const scene = memoScene((w, h): Scene => {
  if (w < 768) return mobileScene(w, h);
  const s = spacing(w);
  const n = Math.floor(Math.min(w * 0.92, 1180) / s);
  const x0 = (w - (n - 1) * s) / 2;
  const base = h - s * 0.5;
  const maxRows = Math.floor((h * 0.84) / s);

  // Buildings: runs of 2–6 columns sharing a height, trending upward left → right
  const cols: Col[] = [];
  for (let i = 0, b = 0; i < n; b++) {
    const width = 2 + Math.floor(hash(b * 3.1) * 5);
    const trend = 0.1 + 0.78 * Math.pow(i / (n - 1), 1.3);
    const rows = Math.max(2, Math.round(maxRows * clamp(trend + (hash(b * 7.7 + 1) - 0.5) * 0.26, 0.06, 0.9)));
    for (let k = 0; k < width && i < n; k++, i++) cols.push({ x: x0 + i * s, rows, u: i / (n - 1) });
    if (hash(b * 5.3 + 2) < 0.35 && i < n) {
      cols.push({ x: x0 + i * s, rows: 0, u: i / (n - 1) });
      i++;
    }
  }

  const nearest = (u: number) =>
    cols.reduce((best, c, i) => (c.rows > 0 && Math.abs(c.u - u) < Math.abs(cols[best].u - u) ? i : best), 0);

  // Make the building near 84% the tallest, and anchor on its middle column
  const ti = nearest(0.84);
  const runRows = cols[ti].rows;
  let lo = ti;
  let hi = ti;
  while (lo > 0 && cols[lo - 1].rows === runRows) lo--;
  while (hi < cols.length - 1 && cols[hi + 1].rows === runRows) hi++;
  for (let i = lo; i <= hi; i++) cols[i].rows = maxRows;
  const tallest = Math.round((lo + hi) / 2);

  const top = (i: number) => ({ ax: cols[i].x, ay: base - (cols[i].rows - 1) * s });
  const colTop = (c: Col) => base - (c.rows - 1) * s;

  // Pill sits up and to the left of its anchor, raised if any column under it would touch it
  const place = (it: PillItem, anchor: number, dx: number, dy: number): PillSpec => {
    const { ax, ay } = top(anchor);
    const half = pillWidth(it) / 2;
    const x = Math.max(half + 24, ax - dx);
    let y = ay - dy;
    for (const c of cols) {
      if (c.rows > 0 && c !== cols[anchor] && Math.abs(c.x - x) < half + 8) y = Math.min(y, colTop(c) - PILL_H / 2 - 14);
    }
    return { ...it, x, y: Math.max(PILL_H / 2 + 8, y), ax, ay, path: "hv" };
  };

  return {
    s,
    r: s * 0.17,
    edge: true,
    base,
    maxRows,
    cols,
    tallest,
    pills: [
      place(ITEMS[0], nearest(0.24), 150, 56),
      place(ITEMS[1], nearest(0.52), 160, 56),
      place(ITEMS[2], tallest, 170, 44),
    ],
  };
});

const batch = new DotBatch();

const draw: DrawFn = (ctx, { w, h, t, c, mobile }) => {
  const sc = scene(w, h);
  const r = sc.r;

  sc.cols.forEach((col, i) => {
    // Columns build dot by dot, left → right
    const built = builtRows(t, col.u);
    const fe = sc.edge ? edgeFade(col.x, w, 0.06) : 1;
    const done = built >= col.rows;

    for (let k = 0; k < sc.maxRows; k++) {
      const y = sc.base - k * sc.s;
      const appear = k < col.rows ? clamp(built - k) : 0;
      if (appear > 0) {
        if (i === sc.tallest && k === col.rows - 1) continue; // drawn in orange below
        let a = 0.12 + 0.42 * (k / (sc.maxRows - 1));
        if (done && k >= col.rows - 2) a += 0.14 * (0.5 + 0.5 * Math.sin(t * 1.3 + i * 0.9 + k));
        batch.add(col.x, y, r, a * appear * fe);
      } else {
        // Unlit matrix above the columns, fading upward
        batch.add(col.x, y, r * 0.8, 0.07 * (1 - k / sc.maxRows) * fe);
      }
    }
  });
  batch.flush(ctx, c.navy);

  // Tallest column's top dot: slow orange pulse
  const tc = sc.cols[sc.tallest];
  const topY = sc.base - (tc.rows - 1) * sc.s;
  const on = clamp(builtRows(t, tc.u) - (tc.rows - 1));
  const pulse = 0.5 + 0.5 * Math.sin((t * Math.PI * 2) / 2.6);
  glow(ctx, tc.x, topY, 16 + 6 * pulse, c.orange, (0.26 + 0.14 * pulse) * on);
  dot(ctx, tc.x, topY, r * 1.5, c.orange, 0.95 * on);

  if (!mobile) {
    sc.pills.slice(0, 2).forEach((p, i) => {
      anchorDot(ctx, p.ax!, p.ay!, c.navy, clamp((t - PILL_DELAY - 0.9 - i * STAGGER) / 0.4) * 0.7);
    });
  }
};

export default function Skyline() {
  const { wrapRef, canvasRef, size } = useDotCanvas(draw, 6);
  const pills = size.w ? scene(size.w, size.h).pills : [];
  return (
    <ConceptFrame
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      size={size}
      pills={pills}
      delay={PILL_DELAY}
      stagger={STAGGER}
    />
  );
}
