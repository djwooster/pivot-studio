"use client";

import { useRef, type ReactNode } from "react";
import { motion, useInView, useReducedMotion, type Variants } from "framer-motion";
import Eyebrow from "@/components/Eyebrow";

const EASE: [number, number, number, number] = [0.25, 0.1, 0.25, 1];

/* ── Hardware module primitives ─────────────────────────────────────────── */

// Off-white "device body" with a soft outer shadow and a highlight on the top edge
const moduleBody =
  "relative rounded-xl bg-white ring-1 ring-black/5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_12px_24px_-10px_rgba(0,0,0,0.22),0_2px_4px_rgba(0,0,0,0.06)]";

function Screws() {
  const screw = "absolute size-1.5 rounded-full bg-zinc-300 shadow-[inset_0_1px_1px_rgba(0,0,0,0.25)]";
  return (
    <>
      <span className={`${screw} left-2 top-2`} />
      <span className={`${screw} right-2 top-2`} />
      <span className={`${screw} left-2 bottom-2`} />
      <span className={`${screw} right-2 bottom-2`} />
    </>
  );
}

function Led({ className = "" }: { className?: string }) {
  return (
    <span className="relative inline-block size-2 rounded-full bg-zinc-300 shadow-[inset_0_1px_1px_rgba(0,0,0,0.2)]">
      <span className={`absolute inset-0 rounded-full bg-signal shadow-[0_0_6px_var(--color-signal)] ${className}`} />
    </span>
  );
}

/* ── FIG 01: Access toggle ──────────────────────────────────────────────── */

// Rests on MEMBERS with the LED lit. On card hover it flicks up to PUBLIC (LED off) and back down.
function AccessToggle() {
  const label = "font-mono text-[9px] uppercase tracking-[0.14em]";
  return (
    <div className={`${moduleBody} flex items-center gap-5 px-7 py-5`}>
      <Screws />
      <div className="flex h-14 flex-col justify-between">
        <span className={`${label} text-ink/45`}>Public</span>
        <span className={`${label} font-semibold text-ink/75`}>Members</span>
      </div>
      {/* Vertical track — knob travel is 28px (56 track − 4 padding − 24 knob) */}
      <div className="h-14 w-7 rounded-full bg-ink p-0.5 shadow-[inset_0_2px_4px_rgba(0,0,0,0.5)]">
        <span className="mt-7 block size-6 rounded-full bg-white shadow-[0_2px_3px_rgba(0,0,0,0.35),inset_0_-1px_1px_rgba(0,0,0,0.12)] group-hover:animate-[access-toggle-knob_1.1s_ease-in-out] motion-reduce:group-hover:animate-none" />
      </div>
      <Led className="group-hover:animate-[access-toggle-led_1.1s_ease-in-out] motion-reduce:group-hover:animate-none" />
    </div>
  );
}

/* ── FIG 02: Phone corner ───────────────────────────────────────────────── */

// iOS icon shape: superellipse (n=5) sampled into a smooth polygon in a 100×100 box
const SQUIRCLE = (() => {
  const n = 5;
  const pts: string[] = [];
  for (let i = 0; i < 160; i++) {
    const t = (i / 160) * Math.PI * 2;
    const c = Math.cos(t), s = Math.sin(t);
    const x = 50 + 50 * Math.sign(c) * Math.abs(c) ** (2 / n);
    const y = 50 + 50 * Math.sign(s) * Math.abs(s) ** (2 / n);
    pts.push(`${x.toFixed(2)} ${y.toFixed(2)}`);
  }
  return `M${pts.join("L")}Z`;
})();

// iOS system font for the "real device" illustrations (FIG 02, FIG 03)
const SYSTEM_FONT = '-apple-system, "SF Pro Text", BlinkMacSystemFont, sans-serif';

// "Your App" icon: white squircle with a made-up mark (one fluid, chunky S-curve with round ends)
function AppIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className}>
      <path d={SQUIRCLE} fill="white" stroke="black" strokeOpacity="0.08" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      <path d="M34 30C34 58 66 42 66 70" fill="none" stroke="black" strokeWidth="21" strokeLinecap="round" />
    </svg>
  );
}

// Cropped bottom-left corner of a phone bleeding off the top and right of the panel,
// with a single "Your App" icon on the home screen. The icon does an iOS-style press on card hover.
function PhoneCorner() {
  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* Titanium edge → black bezel → screen. Radii step down so the curves stay concentric. */}
      {/* left-[72px] keeps the phone edge clear of the FIG label */}
      <div className="absolute -right-16 -top-16 bottom-6 left-[72px] rounded-[56px] bg-gradient-to-br from-neutral-600 via-neutral-800 to-neutral-900 p-[3px] shadow-[0_28px_50px_-18px_rgba(0,0,0,0.4),0_8px_16px_-8px_rgba(0,0,0,0.25)]">
        <div className="h-full rounded-[53px] bg-black p-1.5">
          <div className="relative h-full overflow-hidden rounded-[47px] bg-gradient-to-b from-stone-200 to-stone-300">
            {/* Dock tray behind the icon, running off the right edge like the reference */}
            <div className="absolute bottom-3 left-3 -right-10 h-[124px] rounded-[36px] bg-white/30" />
            {/* Icon + label */}
            <div className="absolute bottom-[22px] left-[27px] flex w-20 flex-col items-center gap-1.5">
              <AppIcon className="size-20 drop-shadow-[0_3px_6px_rgba(0,0,0,0.14)] group-hover:animate-[icon-press_0.45s_ease-out] motion-reduce:group-hover:animate-none" />
              <span className="text-[13px] leading-none text-ink/85" style={{ fontFamily: SYSTEM_FONT }}>
                Your App
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── FIG 03: Notifications over a "Today" sales tile ────────────────────── */

function Notification({
  title,
  time,
  detail,
  className = "",
}: {
  title: string;
  time: string;
  detail: string;
  className?: string;
}) {
  return (
    <div
      className={`absolute flex items-center gap-2.5 rounded-[20px] border border-black/5 bg-white/80 px-3 py-2.5 shadow-[0_10px_24px_-10px_rgba(0,0,0,0.3),0_2px_6px_rgba(0,0,0,0.06)] backdrop-blur-md transition-all duration-300 ease-out motion-reduce:transition-none ${className}`}
    >
      <AppIcon className="size-7 shrink-0 drop-shadow-[0_1px_2px_rgba(0,0,0,0.12)]" />
      <div className="min-w-0 flex-1 leading-tight">
        <div className="flex items-baseline justify-between gap-2">
          <span className="truncate text-[12px] font-semibold text-ink">{title}</span>
          <span className="shrink-0 text-[10px] text-ink/45">{time}</span>
        </div>
        <span className="block truncate text-[11.5px] text-ink/70">{detail}</span>
      </div>
    </div>
  );
}

// Notifications sit on the left, overlapping the tile's top-left corner. The tile's content is padded
// to start just right of them (282px from the panel edge), so it crops on narrow screens instead of hiding.
function StoreNotifications() {
  const bars = [30, 45, 38, 55, 48, 62, 58, 80];
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ fontFamily: SYSTEM_FONT }}>
      {/* Back layer: Today tile — padding % resolves against the panel width */}
      <div
        className="absolute -bottom-6 -right-6 left-[40%] top-[30%] rounded-2xl border border-black/5 bg-white pt-3.5 shadow-[0_18px_40px_-16px_rgba(0,0,0,0.25),0_2px_6px_rgba(0,0,0,0.05)]"
        style={{ paddingLeft: "calc(282px - 40%)" }}
      >
        <div className="w-[150px]">
          <span className="text-[10px] font-medium text-ink/45">Today</span>
          <div className="mt-1.5 flex flex-col gap-1 text-[11.5px] tabular-nums">
            <div className="flex justify-between">
              <span className="text-ink/50">One-time</span>
              <span className="font-semibold text-ink">$388</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink/50">Recurring</span>
              <span className="font-semibold text-ink">$1,470/mo</span>
            </div>
          </div>
          <div className="mt-3 flex h-8 items-end gap-1">
            {bars.map((h, i) => (
              <span
                key={i}
                className={`flex-1 rounded-[2px] ${i === bars.length - 1 ? "bg-signal" : "bg-zinc-200"}`}
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Front layer: back banner first so the top banner stacks over it */}
      <Notification
        title="Membership renewed"
        time="2m ago"
        detail="Monthly · $49/mo"
        className="left-8 top-[96px] w-[236px] group-hover:opacity-60"
      />
      <Notification
        title="Payment received"
        time="now"
        detail="Training program · $129"
        className="left-5 top-[38px] w-[248px] group-hover:translate-y-1"
      />
    </div>
  );
}

/* ── Content ────────────────────────────────────────────────────────────── */

type Item = {
  title: string;
  body: string;
  figLabel: string;
  tag?: string;
  illustration: ReactNode | null; // null = illustration not built yet
};

const items: Item[] = [
  { title: "Websites with logins", body: "A site that sells, with a members area built in.", figLabel: "Fig 01", tag: "Access", illustration: <AccessToggle /> },
  { title: "Mobile apps", body: "Your brand on your clients' home screens.", figLabel: "Fig 02", tag: "Device", illustration: <PhoneCorner /> },
  { title: "Online store & memberships", body: "One-time sales and monthly memberships, built right into your site.", figLabel: "Fig 03", illustration: <StoreNotifications /> },
  { title: "Booking & scheduling", body: "Clients book and pay without the back-and-forth.", figLabel: "Fig 04", tag: "Schedule", illustration: null },
  { title: "Reporting & analytics", body: "See what's working at a glance.", figLabel: "Fig 05", tag: "Metrics", illustration: null },
  { title: "AI & automations", body: "Follow-ups, reminders, and admin on autopilot.", figLabel: "Fig 06", tag: "Autopilot", illustration: null },
];

/* ── Card ───────────────────────────────────────────────────────────────── */

function ModuleCard({ item, variants }: { item: Item; variants: Variants }) {
  return (
    <motion.div
      variants={variants}
      className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white"
    >
      <div className="relative h-[220px] shrink-0 border-b border-dotted border-zinc-300 bg-zinc-100" aria-hidden="true">
        {/* Labels sit above the illustration (FIG 02's phone bleeds underneath them) */}
        <span className="absolute left-4 top-3.5 z-10 font-mono text-[10px] uppercase tracking-[0.12em] text-ink/60">
          {item.figLabel}
        </span>
        {item.tag && (
          <span className="absolute right-4 top-3.5 z-10 font-mono text-[10px] uppercase tracking-[0.12em] text-ink/60">
            {item.tag}
          </span>
        )}
        <div className="flex h-full items-center justify-center px-6 pt-6">{item.illustration}</div>
      </div>

      <div className="flex flex-col gap-1.5 p-6">
        <h3 className="text-lg font-semibold text-ink">{item.title}</h3>
        <p className="text-sm text-ink/55" style={{ textWrap: "pretty" }}>{item.body}</p>
      </div>
    </motion.div>
  );
}

/* ── Section ────────────────────────────────────────────────────────────── */

export default function WhatWeBuild() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });
  const offset = useReducedMotion() ? 0 : 24;

  const stagger: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.075 } },
  };
  const fadeUp: Variants = {
    hidden: { opacity: 0, y: offset },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
  };

  return (
    <section className="bg-white py-28 px-6 scroll-mt-16" id="what-we-build" ref={ref}>
      <div className="max-w-[90rem] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: offset }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: offset }}
          transition={{ duration: 0.5, ease: EASE }}
          className="mb-16 flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-12"
        >
          <div>
            <Eyebrow className="mb-5">What we build</Eyebrow>
            <h2 className="section-headline text-ink max-w-2xl" style={{ textWrap: "balance" }}>
              Built for the way your business actually works.
            </h2>
          </div>
          <p className="max-w-md text-base text-ink/55 md:pb-2" style={{ textWrap: "pretty" }}>
            Custom software for the parts of your business off-the-shelf tools can&apos;t handle.
          </p>
        </motion.div>

        <motion.div
          variants={stagger}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {items.map((item) => (
            <ModuleCard key={item.title} item={item} variants={fadeUp} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}
