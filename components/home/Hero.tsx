"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import ArrowButton from "@/components/ArrowButton";
import { SMS_HREF } from "@/lib/contact";
import { CONCEPTS } from "@/components/hero-concepts";

const EASE: [number, number, number, number] = [0.25, 0.1, 0.25, 1];

function fadeUp(delay: number) {
  return {
    initial: { opacity: 0, y: 28 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, ease: EASE, delay },
  };
}

/** Dot-matrix visual. The "4" key cycles concepts until one is picked. */
function HeroVisual() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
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
      <div className="fixed bottom-4 right-4 z-50 rounded-lg border border-brand/15 bg-white px-2.5 py-1.5 font-mono text-xs text-ink/70">
        Concept {index + 1}/{CONCEPTS.length} · {name}
      </div>
    </>
  );
}

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-white" id="home">
      <div className="mx-auto flex max-w-[90rem] flex-col items-center px-6 pt-[112px] text-center md:pt-[120px]">
        <motion.h1
          {...fadeUp(0.1)}
          className="max-w-[1000px] font-semibold leading-[1.05] tracking-[-0.03em] text-ink"
          style={{ fontSize: "clamp(2.25rem, 4.4vw, 3.5rem)", textWrap: "balance" }}
        >
          <span className="md:whitespace-nowrap">We build apps and websites custom-tailored</span>{" "}
          <br className="hidden md:block" />
          to your business.
        </motion.h1>
        <motion.p
          {...fadeUp(0.25)}
          className="mt-5 max-w-xl text-lg text-ink/55 md:text-xl"
          style={{ textWrap: "balance" }}
        >
          We build the systems that run the busywork for you.
        </motion.p>
        <motion.div {...fadeUp(0.4)} className="mt-8 w-full max-w-[320px] sm:w-auto sm:max-w-none">
          <ArrowButton href={SMS_HREF} variant="brand" className="w-full sm:w-auto h-14 px-8 text-base">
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
