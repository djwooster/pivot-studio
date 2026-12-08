"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { ChevronRight } from "lucide-react";

// Coded crop of RE-IQ's Overview screen (KPI tiles + Properties table), styled from the RE-IQ repo's light theme.
// Decorative: the work card's text below is the accessible content. Figures are illustrative.

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

const KPIS = [
  { label: "NOI · Nov", value: "$573.3k", sub: "+2.4% vs. budget" },
  { label: "Physical occupancy", value: "95.4%" },
  { label: "Collection rate", value: "98.1%" },
];

const ROWS = [
  { name: "Harbor Pointe", noi: "$142.6k", vs: 4.2, occ: "96.1%", col: "98.7%" },
  { name: "Cedar Flats", noi: "$88.3k", vs: -2.8, occ: "93.4%", col: "97.2%" },
  { name: "The Lofts at Mill Creek", noi: "$121.9k", vs: 1.6, occ: "95.8%", col: "98.4%" },
  { name: "Ridgeview Commons", noi: "$67.4k", vs: 6.1, occ: "97.2%", col: "99.0%" },
  { name: "Laurel Park", noi: "$99.1k", vs: 2.3, occ: "95.5%", col: "98.1%" },
  { name: "Oak & Main", noi: "$54.0k", vs: -0.9, occ: "94.0%", col: "96.8%" },
];

const COLS = "grid grid-cols-[minmax(150px,1.6fr)_72px_80px_80px_84px] gap-x-3";

export default function ReiqOverview() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduce = useReducedMotion() ?? false;
  const show = inView || reduce;

  const rise = (i: number) => ({
    initial: false as const,
    animate: show ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 },
    transition: { duration: reduce ? 0 : 0.45, ease: EASE_OUT, delay: reduce ? 0 : 0.1 + i * 0.06 },
  });

  return (
    <div ref={ref} aria-hidden="true" className="@container absolute inset-0 overflow-hidden bg-reiq-frame font-sans text-reiq-text">
      {/* Bleeds off the right and bottom, like a crop of the real screen */}
      <div className="absolute -bottom-4 -right-6 left-6 top-6 origin-top-left overflow-hidden transition-transform duration-500 group-hover:scale-[1.02]">
        <div className="w-[560px] @[400px]:w-[620px]">
          {/* KPI tiles */}
          <div className="grid grid-cols-3 gap-2.5">
            {KPIS.map((k, i) => (
              <motion.div key={k.label} {...rise(i)} className="flex flex-col gap-1 rounded-lg border border-reiq-border bg-reiq-tile p-3">
                <span className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-reiq-muted">{k.label}</span>
                  <ChevronRight className="-mr-0.5 size-3 text-reiq-brand" />
                </span>
                <span className="text-[18px] font-medium leading-6 tracking-tight tabular-nums @[400px]:text-[20px] @[400px]:leading-7">{k.value}</span>
                {k.sub ? (
                  <span className="text-[11px] tabular-nums text-reiq-favorable">{k.sub}</span>
                ) : (
                  <span className="text-[11px] text-reiq-muted">Target 95%</span>
                )}
              </motion.div>
            ))}
          </div>

          {/* Properties table */}
          <motion.section {...rise(3)} className="mt-2.5 rounded-lg border border-reiq-border bg-reiq-card">
            <header className="flex items-center justify-between px-4 pb-2.5 pt-3">
              <h4 className="text-[13px] font-semibold">Properties</h4>
              <span className="text-xs font-medium text-reiq-brand">All properties</span>
            </header>
            <div className={`${COLS} border-y border-reiq-border px-4 py-2 text-[11px] font-medium text-reiq-muted`}>
              <span>Property</span>
              <span className="text-right">NOI</span>
              <span className="text-right">vs. Budget</span>
              <span className="text-right">Occupancy</span>
              <span className="text-right">Collections</span>
            </div>
            {ROWS.map((r, i) => (
              <motion.div
                key={r.name}
                {...rise(4 + i)}
                className={`${COLS} border-b border-reiq-border px-4 py-2 text-[12px] tabular-nums last:border-b-0`}
              >
                <span className="truncate font-medium text-reiq-brand">{r.name}</span>
                <span className="text-right">{r.noi}</span>
                <span className={`text-right ${r.vs >= 0 ? "text-reiq-favorable" : "text-reiq-unfavorable"}`}>
                  {r.vs >= 0 ? "+" : "−"}
                  {Math.abs(r.vs).toFixed(1)}%
                </span>
                <span className="text-right text-reiq-muted">{r.occ}</span>
                <span className="text-right text-reiq-muted">{r.col}</span>
              </motion.div>
            ))}
          </motion.section>
        </div>
      </div>
    </div>
  );
}
