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

const isTyping = (e: KeyboardEvent) =>
  !!(e.target as HTMLElement | null)?.closest("input, textarea, [contenteditable='true']");

export default function Hero() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!SWITCHER) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "4" && !isTyping(e)) setIndex((i) => (i + 1) % CONCEPTS.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const { name, Component } = CONCEPTS[index];

  return (
    <section className="relative overflow-hidden bg-white" id="home">
      {/* Mobile: whole hero, including the top of the skyline, fits in the first screen */}
      <div className="mx-auto flex max-w-[90rem] flex-col items-center px-6 pt-32 text-center md:pt-[160px]">
        {/* Always two lines: below md the h1 widens to 16px side margins and its size scales
            with the viewport so the longer orange line (~15.3em, measured) fits */}
        <motion.h1
          {...fadeUp(0.1)}
          className="-mx-2 w-[calc(100%+1rem)] text-[length:clamp(1.125rem,calc(6.4vw_-_2px),2.25rem)] font-semibold leading-[1.05] tracking-[-0.035em] text-ink md:mx-0 md:w-full md:text-[length:clamp(2.25rem,3.8vw,3rem)]"
          style={{ textWrap: "balance" }}
        >
          <span className="block whitespace-nowrap">We build apps and websites</span>
          <span className="block whitespace-nowrap text-signal">custom-tailored to your business.</span>
        </motion.h1>
        <motion.p
          {...fadeUp(0.25)}
          className="-mx-2 mt-3 w-[calc(100%+1rem)] text-[15px] text-pretty text-ink/55 md:mx-0 md:mt-5 md:w-auto md:whitespace-nowrap md:text-xl"
        >
          Modern tools that save you time and grow your business.
        </motion.p>
        <motion.div {...fadeUp(0.4)} className="mt-6 w-full max-w-[320px] sm:w-auto sm:max-w-none md:mt-8">
          <ArrowButton href={SMS_HREF} variant="brand" className="w-full sm:w-auto h-11 px-6 text-[15px]" arrowLeft="24px">
            Send us a text
          </ArrowButton>
        </motion.div>
      </div>

      {/* Full-bleed visual; it runs to the section's bottom edge and the fade softens it */}
      <div className="mt-8 md:mt-14">
        <Component key={name} />
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[60px] bg-gradient-to-t from-white to-transparent" />

      {SWITCHER && (
        <div className="fixed bottom-4 right-4 z-50 rounded-lg border border-brand/15 bg-white px-2.5 py-1.5 font-mono text-xs text-ink/70">
          Concept {index + 1}/{CONCEPTS.length} · {name}
        </div>
      )}
    </section>
  );
}
