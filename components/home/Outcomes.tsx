"use client";

import { useRef } from "react";
import { motion, useInView, type Variants } from "framer-motion";

const EASE: [number, number, number, number] = [0.25, 0.1, 0.25, 1];

const outcomes = [
  { title: "More customers", body: "Visitors turn into paying clients, and leads get followed up automatically." },
  { title: "Clients who stay", body: "Apps and portals that keep clients engaged and coming back." },
  { title: "Less admin", body: "Booking, reminders, and invoices run on their own." },
  { title: "Growth without hiring", body: "Take on more clients with the team you already have." },
];

const stagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
};

export default function Outcomes() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section className="bg-brand-tint py-28 px-6" id="what-you-get">
      <div className="max-w-[90rem] mx-auto" ref={ref}>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: 0.5, ease: EASE }}
          className="mb-16"
        >
          <p className="text-sm font-semibold uppercase tracking-[0.15em] text-brand mb-4">
            What You Get
          </p>
          <h2 className="section-headline text-ink" style={{ textWrap: "balance" }}>
            More clients. Less admin. Room to grow.
          </h2>
        </motion.div>

        <motion.div
          variants={stagger}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {outcomes.map((o, i) => (
            <motion.div
              key={o.title}
              variants={fadeUp}
              className="rounded-2xl bg-white border border-brand/10 p-6 flex flex-col gap-6"
            >
              {/* Image placeholder — visual direction TBD */}
              <div className="relative w-full aspect-[4/3] rounded-xl bg-brand-tint flex items-center justify-center">
                <span className="text-sm font-medium text-brand/35">Image</span>
              </div>
              <div className="flex flex-col gap-2">
                <span className="self-start rounded-md border border-brand/15 px-2 py-0.5 text-xs font-medium text-brand/50">
                  0{i + 1}
                </span>
                <h3 className="text-lg font-bold text-ink leading-snug">{o.title}</h3>
                <p className="text-base text-ink/50">{o.body}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
