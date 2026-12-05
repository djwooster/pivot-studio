"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";

const EASE: [number, number, number, number] = [0.25, 0.1, 0.25, 1];

// Scaffold only — the live, animated app UI inside the phone gets its own pass
export default function MobileApp() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section className="bg-brand py-28 px-6" id="mobile-apps">
      <div className="max-w-[90rem] mx-auto grid md:grid-cols-2 gap-16 items-center" ref={ref}>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: 0.5, ease: EASE }}
          className="flex flex-col gap-6"
        >
          <p className="text-sm font-semibold uppercase tracking-[0.15em] text-white/45">
            Mobile Apps
          </p>
          <h2 className="section-headline text-white max-w-xl">
            Your brand, on their home screen.
          </h2>
          <p className="text-xl text-white/60 leading-relaxed max-w-md">
            iOS and Android apps your clients open every day.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 32 }}
          transition={{ duration: 0.6, ease: EASE, delay: 0.15 }}
          className="flex justify-center"
        >
          {/* Phone frame placeholder */}
          <div className="relative w-[300px] aspect-[9/19.5] rounded-[48px] border-[10px] border-ink bg-white shadow-2xl">
            <div className="absolute top-3 left-1/2 -translate-x-1/2 w-24 h-7 rounded-full bg-ink" />
            <div className="absolute inset-0 flex items-center justify-center text-sm font-medium text-brand/35">
              App UI coming soon
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
