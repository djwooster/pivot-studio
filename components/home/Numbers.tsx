"use client";

import { useRef } from "react";
import { motion, useInView, type Variants } from "framer-motion";

const EASE: [number, number, number, number] = [0.25, 0.1, 0.25, 1];

// Placeholder stats — replace value with real, sourced client results
const stats = [
  { value: null, label: "More bookings", note: "e.g. lift in bookings after launch" },
  { value: null, label: "Hours saved per week", note: "e.g. admin time removed by automations" },
  { value: null, label: "Weeks to launch", note: "e.g. average signed-to-live time" },
  { value: null, label: "Customer retention", note: "e.g. subscribers kept through day 90" },
];

const stagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
};

export default function Numbers() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section className="bg-brand-tint py-28 px-6" id="results">
      <div className="max-w-[90rem] mx-auto" ref={ref}>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: 0.5, ease: EASE }}
          className="mb-16"
        >
          <p className="text-sm font-semibold uppercase tracking-[0.15em] text-brand mb-4">
            The Numbers
          </p>
          <h2 className="section-headline text-ink max-w-3xl">
            What our clients see.
          </h2>
        </motion.div>

        <motion.div
          variants={stagger}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {stats.map((s) => (
            <motion.div
              key={s.label}
              variants={fadeUp}
              className="rounded-2xl bg-white border border-brand/10 p-8 flex flex-col gap-3 min-h-[220px]"
            >
              <p
                className="font-extrabold leading-none text-brand mt-auto"
                style={{ fontSize: "clamp(40px, 4vw, 60px)", letterSpacing: "-0.04em" }}
              >
                {s.value ?? "—"}
              </p>
              <p className="text-base font-semibold text-ink">{s.label}</p>
              <p className="text-sm text-ink/40">{s.note}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
