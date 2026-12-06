"use client";

import type { RefObject } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";

const EASE: [number, number, number, number] = [0.25, 0.1, 0.25, 1];

export const LABELS = ["More customers", "Less admin", "Growth without hiring"];

/** Pill content: a plain label, or a before → after pair when `to` is set. */
export type PillItem = { label: string; to?: string; accent?: boolean };

/**
 * A pill centered at (x, y). With an anchor (ax, ay) it gets a 1px connector:
 * "hv" = horizontal then vertical, "vh" = vertical then horizontal, "curve" = gentle quadratic.
 * The line starts at the pill's center and runs underneath it, so it appears to leave the pill's edge.
 */
export type PillSpec = PillItem & {
  x: number;
  y: number;
  ax?: number;
  ay?: number;
  path?: "hv" | "vh" | "curve";
};

/**
 * Before → after pills show the muted "before" word first, then reveal the arrow and the
 * "after" word `revealDelay` seconds later. Width is reserved up front so nothing shifts.
 */
export function Pill({ label, to, accent, revealDelay }: PillItem & { revealDelay?: number }) {
  const reduce = useReducedMotion() ?? false;
  const animate = revealDelay !== undefined && !reduce;
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-brand/10 bg-white px-3.5 py-1.5 text-sm text-ink shadow-lg shadow-brand/8">
      <span className={`size-1.5 shrink-0 rounded-full ${accent ? "bg-signal" : "bg-brand"}`} />
      {to ? (
        <span className="inline-flex items-center gap-1.5">
          <span className="text-muted-foreground">{label}</span>
          <motion.span
            className="inline-flex items-center gap-1.5"
            initial={animate ? { opacity: 0, x: -4 } : false}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, ease: EASE, delay: revealDelay ?? 0 }}
          >
            <ArrowRight aria-hidden="true" className="size-3 text-muted-foreground" strokeWidth={2} />
            <span className="font-medium text-ink">{to}</span>
          </motion.span>
        </span>
      ) : (
        <span className="font-medium">{label}</span>
      )}
    </span>
  );
}

// Snap to half pixels so 1px lines render crisp
const px = (v: number) => Math.round(v) + 0.5;

function linePath(p: PillSpec) {
  const x = px(p.x);
  const y = px(p.y);
  const ax = px(p.ax ?? p.x);
  const ay = px(p.ay ?? p.y);
  if (p.path === "vh") return `M${x} ${y} V${ay} H${ax}`;
  if (p.path === "curve") return `M${x} ${y} Q${ax} ${y} ${ax} ${ay}`;
  return `M${x} ${y} H${ax} V${ay}`;
}

export function ConceptFrame({
  wrapRef,
  canvasRef,
  size,
  pills,
  items,
  delay,
  stagger = 0.15,
  float = false,
}: {
  wrapRef: RefObject<HTMLDivElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  size: { w: number; h: number };
  pills: PillSpec[];
  /** Mobile row contents; defaults to the plain outcome labels. */
  items?: PillItem[];
  /** Seconds before the first pill appears — matches the canvas timeline. */
  delay: number;
  stagger?: number;
  /** Pills drift gently instead of sitting still. */
  float?: boolean;
}) {
  const reduce = useReducedMotion() ?? false;
  const accent = pills.find((p) => p.accent)?.label;
  const row = items ?? LABELS.map((l) => ({ label: l, accent: l === accent }));

  return (
    <div className="w-full">
      {/* Mobile: compact row above the visual, no connectors */}
      <div className="mb-6 flex flex-wrap justify-center gap-2 px-6 md:hidden">
        {row.map((it) => (
          <Pill key={it.label} {...it} />
        ))}
      </div>

      <div ref={wrapRef} className="relative h-[320px] w-full md:h-[460px]">
        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />

        {size.w >= 768 && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden md:block">
            <svg width={size.w} height={size.h} className="absolute inset-0">
              {pills.map((p, i) =>
                p.ax === undefined ? null : (
                  <motion.path
                    key={p.label}
                    d={linePath(p)}
                    fill="none"
                    stroke={p.accent ? "var(--color-signal)" : "var(--color-brand)"}
                    strokeOpacity={p.accent ? 0.7 : 0.25}
                    strokeWidth={1}
                    initial={reduce ? false : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.7, ease: EASE, delay: delay + 0.2 + i * stagger }}
                  />
                ),
              )}
            </svg>

            {pills.map((p, i) => (
              <div key={p.label} className="absolute" style={{ left: p.x, top: p.y }}>
                <motion.div
                  className="-translate-x-1/2 -translate-y-1/2"
                  initial={reduce ? false : { opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, ease: EASE, delay: delay + i * stagger }}
                >
                  <motion.div
                    animate={float && !reduce ? { y: [0, -5, 0] } : undefined}
                    transition={{ duration: 5 + i, repeat: Infinity, ease: "easeInOut", delay: i * 0.8 }}
                  >
                    <Pill label={p.label} to={p.to} accent={p.accent} revealDelay={delay + i * stagger + 0.3} />
                  </motion.div>
                </motion.div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
