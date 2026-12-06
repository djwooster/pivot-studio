"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import ArrowButton from "@/components/ArrowButton";
import { SMS_HREF } from "@/lib/contact";
import { AppIcon, Notification, SQUIRCLE, SYSTEM_FONT } from "@/components/home/device";

const EASE: [number, number, number, number] = [0.25, 0.1, 0.25, 1];

function fadeUp(delay: number) {
  return {
    initial: { opacity: 0, y: 28 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, ease: EASE, delay },
  };
}

// In order of arrival — the last one ends up on top of the stack
const NOTIFICATIONS = [
  { title: "New lead", detail: "Quiz completed: 12-Week Strength" },
  { title: "Session booked", detail: "Tue 10:00" },
  { title: "Payment received", detail: "$129" },
  { title: "Membership renewed", detail: "$49/mo" },
];

// Stack slot by age (0 = newest). Banners are ~52px tall; the 4th tucks behind the 3rd and peeks out.
const SLOTS = [
  { y: 0, scale: 1, opacity: 1 },
  { y: 60, scale: 0.98, opacity: 1 },
  { y: 120, scale: 0.96, opacity: 0.95 },
  { y: 132, scale: 0.9, opacity: 0.7 },
];

const FIRST_DELAY = 600;
const INTERVAL = 1200;

function StatusBar() {
  return (
    <div className="absolute inset-x-0 top-0 flex h-12 items-center justify-between px-6 text-[14px] font-semibold text-ink md:px-8">
      <span>9:41</span>
      <span className="flex items-center gap-1.5">
        {/* Signal */}
        <svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor">
          <rect x="0" y="7" width="3" height="4" rx="1" />
          <rect x="4.5" y="5" width="3" height="6" rx="1" />
          <rect x="9" y="2.5" width="3" height="8.5" rx="1" />
          <rect x="13.5" y="0" width="3" height="11" rx="1" />
        </svg>
        {/* Wi-Fi */}
        <svg width="15" height="11" viewBox="0 0 15 11" fill="currentColor">
          <path d="M7.5 2.2c2.2 0 4.2.8 5.7 2.2l1.1-1.1A9.6 9.6 0 0 0 7.5.6 9.6 9.6 0 0 0 .7 3.3l1.1 1.1a8 8 0 0 1 5.7-2.2Z" />
          <path d="M7.5 5.4c1.3 0 2.5.5 3.4 1.3L12 5.6a6.4 6.4 0 0 0-9 0l1.1 1.1c.9-.8 2.1-1.3 3.4-1.3Z" />
          <path d="M7.5 8.4c.5 0 .9.2 1.3.5L7.5 10.3 6.2 8.9c.4-.3.8-.5 1.3-.5Z" />
        </svg>
        {/* Battery */}
        <svg width="25" height="12" viewBox="0 0 25 12" fill="none">
          <rect x="0.5" y="0.5" width="21" height="11" rx="3.2" stroke="currentColor" strokeOpacity="0.4" />
          <rect x="2" y="2" width="18" height="8" rx="2" fill="currentColor" />
          <path d="M23 4v4c.8-.3 1.3-1.1 1.3-2S23.8 4.3 23 4Z" fill="currentColor" fillOpacity="0.4" />
        </svg>
      </span>
    </div>
  );
}

function HomeScreenGrid() {
  return (
    <div className="absolute inset-x-5 top-[262px] grid grid-cols-4 gap-x-4 gap-y-5 md:inset-x-7 md:top-[270px] md:gap-x-5">
      {/* Your App — first slot, the only real icon */}
      <div className="flex flex-col items-center gap-1.5">
        <AppIcon className="aspect-square w-full drop-shadow-[0_3px_6px_rgba(0,0,0,0.14)]" />
        <span className="text-[11px] leading-none text-ink/85 md:text-[12px]">Your App</span>
      </div>
      {/* Blank placeholders so Your App stands out */}
      {Array.from({ length: 15 }, (_, i) => (
        <div key={i} className="flex flex-col items-center gap-1.5">
          <svg viewBox="0 0 100 100" className="aspect-square w-full">
            <path d={SQUIRCLE} fill="white" fillOpacity="0.35" />
          </svg>
          <span className="h-[7px] w-3/5 rounded-full bg-white/35" />
        </div>
      ))}
    </div>
  );
}

function HeroPhone() {
  const reduce = useReducedMotion() ?? false;
  const [count, setCount] = useState(0);

  // Notifications arrive one at a time, then rest. Reduced motion jumps straight to the final stack.
  useEffect(() => {
    if (reduce) {
      setCount(NOTIFICATIONS.length);
      return;
    }
    const timers = NOTIFICATIONS.map((_, i) => setTimeout(() => setCount(i + 1), FIRST_DELAY + i * INTERVAL));
    return () => timers.forEach(clearTimeout);
  }, [reduce]);

  const arrived = NOTIFICATIONS.slice(0, count);

  return (
    <div
      aria-hidden="true"
      className="h-[650px] w-[300px] rounded-[48px] bg-gradient-to-br from-neutral-600 via-neutral-800 to-neutral-900 p-[3px] shadow-[0_50px_90px_-30px_rgba(0,0,0,0.35),0_12px_24px_-12px_rgba(0,0,0,0.2)] md:h-[816px] md:w-[376px] md:rounded-[58px]"
      style={{ fontFamily: SYSTEM_FONT }}
    >
      <div className="h-full rounded-[45px] bg-black p-[7px] md:rounded-[55px] md:p-2">
        <div className="relative h-full overflow-hidden rounded-[38px] bg-gradient-to-b from-stone-200 to-stone-300 md:rounded-[47px]">
          <StatusBar />
          {/* Dynamic Island */}
          <span className="absolute left-1/2 top-3 h-7 w-[84px] -translate-x-1/2 rounded-full bg-black md:w-28" />

          {/* Notification stack */}
          <div className="absolute inset-x-3 top-[58px] md:inset-x-4">
            {arrived.map((n, j) => {
              const age = count - 1 - j;
              const slot = SLOTS[age];
              return (
                <motion.div
                  key={n.title}
                  className="absolute inset-x-0 top-0 origin-top"
                  style={{ zIndex: 10 - age }}
                  initial={reduce ? false : { y: -72, opacity: 0, scale: 1 }}
                  animate={slot}
                  transition={{ type: "spring", stiffness: 260, damping: 26 }}
                >
                  {/* The peeking 4th banner hides its content so it doesn't ghost through the frosted glass */}
                  <Notification
                    large
                    title={n.title}
                    detail={n.detail}
                    time={age === 0 ? "now" : `${age}m ago`}
                    className={age >= 3 ? "[&>*]:opacity-0 [&>*]:transition-opacity" : ""}
                  />
                </motion.div>
              );
            })}
          </div>

          <HomeScreenGrid />
        </div>
      </div>
    </div>
  );
}

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-white" id="home">
      <div className="mx-auto flex max-w-[90rem] flex-col items-center px-6 pt-[112px] text-center md:pt-[120px]">
        <motion.h1
          {...fadeUp(0.1)}
          className="max-w-[900px] font-semibold leading-[1.05] tracking-[-0.03em] text-ink"
          style={{ fontSize: "clamp(2.5rem, 5vw, 4rem)", textWrap: "balance" }}
        >
          Apps and websites <br className="hidden md:block" />
          that grow your business.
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

        {/* Crop window: shows status bar → Your App row. The phone is taller and overflows it;
            the section's overflow-hidden cuts it off at the bottom. */}
        <div className="relative mt-16 h-[360px] w-full md:h-[400px]">
          {/* Faint glow to lift the phone off the white */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-10 h-[420px] w-[640px] -translate-x-1/2 rounded-full"
            style={{ background: "radial-gradient(closest-side, rgba(0,0,0,0.05), transparent)" }}
          />
          <div className="absolute left-1/2 top-0 -translate-x-1/2">
            <HeroPhone />
          </div>
        </div>
      </div>

      {/* Soft fade where the phone meets the bottom edge */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[60px] bg-gradient-to-t from-white to-transparent" />
    </section>
  );
}
