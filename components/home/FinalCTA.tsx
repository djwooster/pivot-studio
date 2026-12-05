"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import ArrowButton from "@/components/ArrowButton";
import { SMS_HREF, PHONE_DISPLAY } from "@/lib/contact";

const EASE: [number, number, number, number] = [0.25, 0.1, 0.25, 1];

export default function FinalCTA() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section className="bg-brand py-32 px-6" id="contact">
      <div className="max-w-[90rem] mx-auto" ref={ref}>
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 32 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="flex flex-col items-start md:items-center gap-8"
        >
          <p className="text-sm font-semibold uppercase tracking-[0.15em] text-white/45">
            The First Step
          </p>

          <h2
            className="font-extrabold text-white text-left md:text-center"
            style={{ fontSize: "clamp(28px, 3.2vw, 48px)", letterSpacing: "-0.03em", lineHeight: 1.08 }}
          >
            Tell us what&apos;s slowing you down.
          </h2>

          <p className="text-lg text-white/60 max-w-lg leading-relaxed md:text-center">
            Send a text about your business and what you want to build. You&apos;ll hear back from DJ directly.
          </p>

          <ArrowButton href={SMS_HREF} variant="light" className="w-full md:w-auto h-14 px-10 text-base">
            Send us a text
          </ArrowButton>

          <p className="text-sm text-white/40">{PHONE_DISPLAY}</p>
        </motion.div>
      </div>
    </section>
  );
}
