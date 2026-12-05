"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";

const EASE: [number, number, number, number] = [0.25, 0.1, 0.25, 1];

// Wordmark placeholders — swap for logo files when available
const companies = [
  "Memorial Sloan Kettering",
  "US Bank",
  "National Grid",
  "Riverside Insights",
  "Inbound Health",
];

// Duplicated so the -50% loop is seamless
const track = [...companies, ...companies];

// One leaf, 8 units long, pointing along +x from its base
const LEAF = "M0 0C2.5-2.2 6-2.2 8 0C6 2.2 2.5 2.2 0 0Z";

// [x, y, angle] — placed along the stem curve, outer/inner pairs plus a tip leaf
const leaves: [number, number, number][] = [
  [10, 25.1, -157], [10, 25.1, -87],
  [7.6, 19.9, -142], [7.6, 19.9, -72],
  [6.8, 14.5, -125], [6.8, 14.5, -55],
  [7.6, 8.9, -109], [7.6, 8.9, -39],
  [10, 3, -62],
];

/** Left laurel sprig; mirror with -scale-x-100 for the right side */
function Laurel({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 -5 18 36" className={`h-7 w-auto ${className}`} fill="currentColor" aria-hidden="true">
      <path d="M14 30Q2 18 10 3" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
      {leaves.map(([x, y, a], i) => (
        <path key={i} d={LEAF} transform={`translate(${x} ${y}) rotate(${a})`} />
      ))}
    </svg>
  );
}

export default function TrustedBy() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-60px" });

  const reveal = (fromX: number) => ({
    initial: { opacity: 0, x: fromX },
    animate: isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: fromX },
    transition: { duration: 0.9, ease: EASE, delay: 0.1 },
  });

  return (
    <section className="bg-white border-y border-brand/10 py-12 overflow-hidden" aria-label="Trusted by">
      <div className="flex flex-col gap-8">
        <div ref={ref} className="flex items-center justify-center gap-3 px-6 text-brand-light">
          {/* Branches start tucked in and spread outward */}
          <motion.span {...reveal(10)} className="flex">
            <Laurel />
          </motion.span>
          <p className="text-sm font-medium uppercase">Trusted by teams at</p>
          <motion.span {...reveal(-10)} className="flex">
            <Laurel className="-scale-x-100" />
          </motion.span>
        </div>
        <div className="relative flex overflow-hidden">
          <motion.ul
            className="flex items-center gap-16 pr-16 shrink-0"
            animate={{ x: ["0%", "-50%"] }}
            transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
          >
            {track.map((name, i) => (
              <li
                key={`${name}-${i}`}
                aria-hidden={i >= companies.length}
                className="text-xl md:text-2xl font-bold tracking-tight text-brand whitespace-nowrap"
              >
                {name}
              </li>
            ))}
          </motion.ul>
        </div>
      </div>
    </section>
  );
}
