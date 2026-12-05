"use client";

import { motion } from "framer-motion";
import ArrowButton from "@/components/ArrowButton";
import { SMS_HREF } from "@/lib/contact";

const EASE: [number, number, number, number] = [0.25, 0.1, 0.25, 1];

function fadeUp(delay: number) {
  return {
    initial: { opacity: 0, y: 28 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, ease: EASE, delay },
  };
}

export default function Hero() {
  return (
    <section className="relative bg-brand pt-6" style={{ overflowX: "clip" }} id="home">
      <div className="relative z-10 max-w-[90rem] mx-auto px-6 pt-[136px] pb-24 md:pt-[220px] md:pb-32">
        <motion.h1
          {...fadeUp(0.34)}
          className="font-semibold text-white leading-[1.08] tracking-[-0.03em] mb-10 max-w-5xl"
          style={{ fontSize: "clamp(40px, 5.5vw, 96px)" }}
        >
          Apps and websites that grow your business.
        </motion.h1>

        <motion.div {...fadeUp(0.64)} className="flex flex-col sm:flex-row sm:items-center gap-4">
          <ArrowButton href={SMS_HREF} variant="light" className="w-full sm:w-auto h-14 px-8 text-base">
            Send us a text
          </ArrowButton>
        </motion.div>
      </div>
    </section>
  );
}
