"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { ArrowDown } from "lucide-react";

// Coded crop of Pivit's Progress → Cravings card (styles from the Pivit repo's dark theme / TrendCard).
// Decorative: the work card's text below is the accessible content.

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];
const DRAW = 1.2;

// 30 check-ins: choppy around baseline early on, then trending down toward 5
const DATA = [
  8.4, 9.3, 8.2, 8.3, 9.4, 8.1, 9.3, 8.0, 9.4, 8.3, 9.0, 8.1, 8.3, 9.2, 7.6,
  8.6, 6.1, 8.0, 5.9, 8.0, 7.6, 6.2, 6.1, 6.9, 4.8, 6.4, 5.6, 4.6, 6.2, 5.0,
];
const BASELINE = 8.3;
const TICKS = [10, 7, 4, 1];

// Chart space: viewBox 300×100, value domain 1–10 (same scale as the app)
const W = 300;
const H = 100;
const yPct = (v: number) => ((10 - v) / 9) * 100;
const pts = DATA.map((v, i) => [(i / (DATA.length - 1)) * W, (yPct(v) / 100) * H]);
const LINE = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
const FILL = `${LINE} L${W} ${H} L0 ${H} Z`;

export default function PivitCravings() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduce = useReducedMotion() ?? false;
  const [done, setDone] = useState(false);

  const value = useMotionValue(BASELINE);
  const label = useTransform(value, (v) => v.toFixed(1));
  const play = inView || reduce;

  useEffect(() => {
    if (reduce) {
      value.set(5);
      setDone(true);
      return;
    }
    if (!inView) return;
    const controls = animate(value, 5, { duration: DRAW, ease: EASE_OUT });
    const t = setTimeout(() => setDone(true), DRAW * 1000);
    return () => {
      controls.stop();
      clearTimeout(t);
    };
  }, [inView, reduce, value]);

  return (
    <div ref={ref} aria-hidden="true" className="@container absolute inset-0 overflow-hidden bg-pivit-bg font-sans">
      {/* Bleeds off the right and bottom, like a crop of the real screen */}
      <div className="absolute -bottom-4 -right-6 left-6 top-6 flex origin-top-left flex-col rounded-2xl border border-pivit-border bg-pivit-card pb-7 pl-5 pr-11 pt-4 text-pivit-text @[360px]:pb-8 @[360px]:pt-5 transition-transform duration-500 group-hover:scale-[1.02]">
        {/* Top row */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[15px] font-medium leading-6 @[360px]:text-[18px]">Cravings</p>
            <p className="text-xs text-pivit-muted @[360px]:text-[13px]">Lower is better</p>
          </div>
          <motion.span
            className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-pivit-success px-2 py-1 text-xs tabular-nums text-pivit-success"
            initial={false}
            animate={done ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.95 }}
            transition={{ duration: reduce ? 0 : 0.35, ease: EASE_OUT }}
          >
            <ArrowDown className="size-3" />
            40% · Better
          </motion.span>
        </div>

        {/* Big number */}
        <p className="mt-2 leading-none @[360px]:mt-3">
          <motion.span className="text-[30px] font-light @[360px]:text-[40px] tracking-[-0.02em] tabular-nums">{label}</motion.span>
          <span className="text-[13px] text-pivit-muted"> from 8.3</span>
        </p>

        {/* Chart */}
        <div className="mt-3 flex min-h-0 flex-1 gap-2 @[360px]:mt-4">
          <div className="relative w-4 shrink-0">
            {TICKS.map((t) => (
              <span
                key={t}
                className="absolute right-0 -translate-y-1/2 text-[10px] leading-none text-pivit-muted tabular-nums"
                style={{ top: `${yPct(t)}%` }}
              >
                {t}
              </span>
            ))}
          </div>

          <div className="flex min-w-0 flex-1 flex-col">
            <div className="relative min-h-0 flex-1">
              {TICKS.map((t) => (
                <div key={t} className="absolute inset-x-0 border-t border-pivit-border" style={{ top: `${yPct(t)}%` }} />
              ))}

              <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
                <defs>
                  {/* Reveal mask: draws the line left → right */}
                  <clipPath id="pivit-reveal">
                    <motion.rect
                      x="-4"
                      y="-10"
                      height={H + 20}
                      initial={false}
                      animate={{ width: play ? W + 8 : 0 }}
                      transition={{ duration: reduce ? 0 : DRAW, ease: EASE_OUT }}
                    />
                  </clipPath>
                </defs>
                <motion.path
                  d={FILL}
                  fill="var(--color-pivit-data)"
                  initial={false}
                  animate={{ fillOpacity: play ? 0.1 : 0 }}
                  transition={{ duration: reduce ? 0 : DRAW, ease: "easeOut", delay: reduce ? 0 : 0.2 }}
                />
                <path
                  d={LINE}
                  fill="none"
                  stroke="var(--color-pivit-data)"
                  strokeWidth={2}
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                  clipPath="url(#pivit-reveal)"
                />
              </svg>

              {/* Baseline: its own unscaled SVG so the 4/4 dash stays even */}
              <svg className="absolute inset-x-0 h-0.5 w-full -translate-y-1/2 overflow-visible" style={{ top: `${yPct(BASELINE)}%` }}>
                <line x1="0" x2="100%" y1="1" y2="1" stroke="var(--color-pivit-baseline)" strokeWidth={2} strokeDasharray="4 4" />
              </svg>

              {/* Last check-in: gentle pulse once the line lands */}
              {done && (
                <span
                  className="absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-pivit-data"
                  style={{ left: "100%", top: `${yPct(DATA[DATA.length - 1])}%` }}
                >
                  {!reduce && (
                    <motion.span
                      className="absolute inset-0 rounded-full bg-pivit-data"
                      animate={{ scale: [1, 2.6], opacity: [0.5, 0] }}
                      transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
                    />
                  )}
                </span>
              )}
            </div>

            <div className="mt-2 flex justify-between text-[10px] leading-none text-pivit-muted">
              <span>Day 1</span>
              <span>Day 23</span>
              <span>Day 45</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
