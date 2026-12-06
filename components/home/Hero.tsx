"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import ArrowButton from "@/components/ArrowButton";
import { SMS_HREF } from "@/lib/contact";
import { CONCEPTS } from "@/components/hero-concepts";

const EASE: [number, number, number, number] = [0.25, 0.1, 0.25, 1];
// The "4" concept switcher only runs in dev, and only when more than one concept is enabled
const SWITCHER = process.env.NODE_ENV === "development" && CONCEPTS.length > 1;

function fadeUp(delay: number) {
  return {
    initial: { opacity: 0, y: 28 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, ease: EASE, delay },
  };
}

/** Dot-matrix visual. Skyline (concept 1) is the default everywhere. */
function HeroVisual() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!SWITCHER) return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (e.key !== "4" || el?.closest("input, textarea, [contenteditable='true']")) return;
      setIndex((i) => (i + 1) % CONCEPTS.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const { name, Component } = CONCEPTS[index];

  return (
    <>
      <Component key={name} />
      {SWITCHER && (
        <div className="fixed bottom-4 right-4 z-50 rounded-lg border border-brand/15 bg-white px-2.5 py-1.5 font-mono text-xs text-ink/70">
          Concept {index + 1}/{CONCEPTS.length} · {name}
        </div>
      )}
    </>
  );
}

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-white" id="home">
      <div className="mx-auto flex max-w-[90rem] flex-col items-center px-6 pt-[152px] text-center md:pt-[160px]">
        <motion.h1
          {...fadeUp(0.1)}
          className="w-full font-semibold leading-[1.05] tracking-[-0.035em] text-ink"
          style={{ fontSize: "clamp(2.25rem, 3.8vw, 3rem)", textWrap: "balance" }}
        >
          <span className="block">We build apps and websites</span>
          <span className="block text-signal md:whitespace-nowrap">custom-tailored to your business.</span>
        </motion.h1>
        <motion.p
          {...fadeUp(0.25)}
          className="mt-5 max-w-xl text-lg text-ink/55 md:max-w-none md:whitespace-nowrap md:text-xl"
          style={{ textWrap: "balance" }}
        >
          Modern tools that save you time and grow your business.
        </motion.p>
        <motion.div {...fadeUp(0.4)} className="mt-8 w-full max-w-[320px] sm:w-auto sm:max-w-none">
          <ArrowButton href={SMS_HREF} variant="brand" className="w-full sm:w-auto h-11 px-6 text-[15px]" arrowLeft="24px">
            Send us a text
          </ArrowButton>
        </motion.div>
      </div>

      {/* Full-bleed visual; it runs to the section's bottom edge and the fade softens it */}
      <div className="mt-12 md:mt-14">
        <HeroVisual />
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[60px] bg-gradient-to-t from-white to-transparent" />
    </section>
  );
}
