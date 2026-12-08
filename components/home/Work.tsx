"use client";

import { useRef, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useInView, type Variants } from "framer-motion";
import Eyebrow from "@/components/Eyebrow";
import PivitCravings from "@/components/home/PivitCravings";
import ReiqOverview from "@/components/home/ReiqOverview";

const EASE: [number, number, number, number] = [0.25, 0.1, 0.25, 1];

type CaseStudy = {
  name: string;
  tag: string;
  outcome: string;
  result: string | null; // null renders a placeholder until we have real numbers
  image: string | null;
  icon?: string; // app icon shown centered in the frame when there's no screenshot yet
  visual?: ReactNode; // coded illustration in place of a screenshot
  href?: string;
};

const work: CaseStudy[] = [
  {
    name: "Pivit",
    tag: "Mobile app · Supplement subscription",
    outcome: "A 90-day companion app that keeps subscribers on track.",
    result: null,
    image: null,
    visual: <PivitCravings />,
  },
  {
    name: "FocusMode",
    tag: "iOS + web app",
    outcome: "A focus timer, live in the App Store.",
    result: null,
    image: null,
    icon: "/work/focusmode-icon.svg",
  },
  {
    name: "RE-IQ",
    tag: "Web app · Real estate",
    outcome: "Every property and lease in one place.",
    result: null,
    image: null,
    visual: <ReiqOverview />,
  },
];

const stagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
};

function Card({ item }: { item: CaseStudy }) {
  const body = (
    <>
      <div className="relative w-full aspect-[4/3] overflow-hidden rounded-xl bg-brand-tint">
        {item.visual ? (
          item.visual
        ) : item.image ? (
          <Image
            src={item.image}
            alt={`${item.name} screenshot`}
            fill
            className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
        ) : item.icon ? (
          // iOS-style tile: ~22% corner radius matches the home screen icon shape
          <div className="absolute inset-0 flex items-center justify-center">
            <Image
              src={item.icon}
              alt={`${item.name} app icon`}
              width={160}
              height={160}
              unoptimized
              className="size-35 rounded-[22%] shadow-[0_18px_36px_-14px_rgba(0,0,0,0.45),0_4px_10px_-4px_rgba(0,0,0,0.2)] transition-transform duration-500 group-hover:scale-[1.04] md:size-40"
            />
          </div>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-brand/35">
            Screenshot coming soon
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2 pt-5 px-1">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink/40">{item.tag}</p>
        <h3 className="text-lg font-bold tracking-tight text-ink">{item.name}</h3>
        <p className="text-base text-ink/55">{item.outcome}</p>
        {item.result ? (
          <p className="text-base font-semibold text-brand">{item.result}</p>
        ) : (
          <span className="self-start rounded-md border border-dashed border-brand/30 px-3 py-1 text-xs font-medium text-brand/60">
            Result coming soon
          </span>
        )}
      </div>
    </>
  );

  return (
    <motion.div variants={fadeUp} className="group">
      {item.href ? (
        <a href={item.href} target="_blank" rel="noopener noreferrer" className="block">
          {body}
        </a>
      ) : (
        body
      )}
    </motion.div>
  );
}

export default function Work() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section className="bg-white py-28 px-6 scroll-mt-16" id="work" ref={ref}>
      <div className="max-w-[90rem] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: 0.5, ease: EASE }}
          className="mb-12 flex flex-col md:flex-row md:items-end md:justify-between gap-6"
        >
          <div>
            <Eyebrow className="mb-5">Our Work</Eyebrow>
            <h2 className="section-headline text-ink max-w-3xl">
              Some of the custom apps we&apos;ve built
            </h2>
          </div>
          {/* TODO: update href when /web-design is renamed (case studies / examples) */}
          <Link
            href="/web-design"
            className="group inline-flex items-center gap-2 text-base font-semibold text-brand shrink-0"
          >
            See all our work
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-1">
              <path d="M3 8H13M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        </motion.div>

        <motion.div
          variants={stagger}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12"
        >
          {work.map((item) => (
            <Card key={item.name} item={item} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}
