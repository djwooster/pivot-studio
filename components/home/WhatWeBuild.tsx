"use client";

import { useRef } from "react";
import { motion, useInView, type Variants } from "framer-motion";

const EASE: [number, number, number, number] = [0.25, 0.1, 0.25, 1];

// image: null renders a placeholder until the visual direction is decided
const items = [
  { name: "Websites with logins", line: "A site that sells, with a members area built in.", image: null },
  { name: "Mobile apps", line: "Your brand on your clients' home screens.", image: null },
  { name: "Client portals", line: "One place for clients to log in, book, and pay.", image: null },
  { name: "Booking & scheduling", line: "Clients book and pay without the back-and-forth.", image: null },
  { name: "Reporting & analytics", line: "See what's working at a glance.", image: null },
  { name: "AI & automations", line: "Follow-ups, reminders, and admin on autopilot.", image: null },
];

const stagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
};

export default function WhatWeBuild() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section className="bg-white py-28 px-6 scroll-mt-16" id="what-we-build" ref={ref}>
      <div className="max-w-[90rem] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: 0.5, ease: EASE }}
          className="mb-16"
        >
          <p className="text-sm font-semibold uppercase tracking-[0.15em] text-brand mb-4">
            What We Build
          </p>
          <h2 className="section-headline text-ink max-w-2xl">
            Built for the way your business actually works.
          </h2>
        </motion.div>

        <motion.div
          variants={stagger}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-brand/10 border border-brand/10 rounded-2xl overflow-hidden"
        >
          {items.map((item, i) => (
            <motion.div key={item.name} variants={fadeUp} className="bg-white p-6 md:p-8 flex flex-col gap-6">
              {/* Image placeholder — carries the card */}
              <div className="relative w-full aspect-[4/3] rounded-xl bg-brand-tint flex items-center justify-center">
                <span className="text-sm font-medium text-brand/35">Image</span>
              </div>

              <div className="flex flex-col gap-2">
                <span className="self-start rounded-md border border-brand/15 px-2 py-0.5 text-xs font-medium text-brand/50">
                  0{i + 1}
                </span>
                <h3 className="text-lg font-bold text-ink leading-snug">{item.name}</h3>
                <p className="text-base text-ink/50">{item.line}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
