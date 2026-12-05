"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import Image from "next/image";
import ArrowButton from "@/components/ArrowButton";
import { SMS_HREF } from "@/lib/contact";

// Official LinkedIn "in" glyph (filled), cropped to the glyph without its box
function LinkedInIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="2.5 2.5 19 19" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452z" />
    </svg>
  );
}

// Add more profiles here (e.g. Instagram, YouTube) — each renders as an icon button
const socials = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/djwooster/", Icon: LinkedInIcon },
];

const EASE: [number, number, number, number] = [0.25, 0.1, 0.25, 1];

// Photo left; right column pins the name to the top and body + CTA to the bottom
export default function About() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section className="bg-white py-28 px-6" id="about">
      <div className="max-w-[90rem] mx-auto grid md:grid-cols-2 gap-10 md:gap-16" ref={ref}>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="relative w-full aspect-square overflow-hidden rounded-2xl"
        >
          <Image
            src="/dj-headshot.jpg"
            alt="DJ Wooster, founder of Pivot Studio"
            fill
            className="object-cover object-center"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: 0.6, ease: EASE, delay: 0.15 }}
          className="flex flex-col justify-between gap-12 md:py-2"
        >
          <div className="flex flex-col gap-4">
            <p className="text-sm font-semibold uppercase tracking-[0.15em] text-brand">
              Founder, Pivot Studio
            </p>
            <h2 className="section-headline text-ink">DJ Wooster</h2>
          </div>

          <div className="flex flex-col gap-8 max-w-lg">
            <p className="text-lg text-ink/55 leading-relaxed">
              A design leader who takes apps and websites from concept to production in weeks, not months. You work with DJ directly, from first text to launch.
            </p>
            <div className="flex gap-3">
              {socials.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-10 h-10 flex items-center justify-center rounded-lg bg-brand-tint text-brand hover:bg-brand hover:text-white transition-colors duration-200"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
            <div>
              <ArrowButton href={SMS_HREF} variant="brand" className="w-full sm:w-auto h-12 px-7 text-sm" arrowLeft="22px">
                Send us a text
              </ArrowButton>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
