"use client";

import { useEffect, useRef, type ReactNode } from "react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type Variants,
} from "framer-motion";
import { ArrowUpRight, CalendarCheck, Check } from "lucide-react";

const EASE: [number, number, number, number] = [0.25, 0.1, 0.25, 1];

// Floating UI card inside an illustration — lifts when the parent card is hovered
const floatCard =
  "rounded-xl border border-brand/10 bg-white shadow-md transition-all duration-300 ease-out group-hover:-translate-y-0.5 group-hover:shadow-lg motion-reduce:transition-none motion-reduce:group-hover:translate-y-0";

function IllustrationFrame({ children }: { children: ReactNode }) {
  return (
    <div aria-hidden="true" className="relative h-60 w-full overflow-hidden">
      {/* Faint grid that fades out toward the edges */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, color-mix(in srgb, var(--color-brand) 7%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in srgb, var(--color-brand) 7%, transparent) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
          maskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)",
          WebkitMaskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)",
        }}
      />
      <div className="relative flex h-full flex-col items-center justify-center gap-3 px-6">{children}</div>
    </div>
  );
}

// Plays once the illustration scrolls into view; reduced-motion users get the final state immediately
function useIllustrationPlay() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const reduce = useReducedMotion() ?? false;
  return { ref, play: inView || reduce, reduce };
}

function EfficientIllustration() {
  const { ref, play, reduce } = useIllustrationPlay();
  // A 6s story on loop: booking lands → payment confirms → reminder goes out → reset
  const loop = { duration: 6, repeat: Infinity, ease: "easeInOut" as const };

  return (
    <IllustrationFrame>
      <div ref={ref} className={`${floatCard} flex items-center gap-3 px-4 py-3`}>
        <span className="relative flex size-9 items-center justify-center rounded-lg bg-brand-tint text-brand">
          <CalendarCheck className="size-[18px]" strokeWidth={2} />
          {/* Soft ping each time a booking "lands" */}
          {!reduce && play && (
            <motion.span
              className="absolute inset-0 rounded-lg border border-brand/40"
              animate={{ scale: [1, 1, 1.35], opacity: [0, 0.8, 0] }}
              transition={{ ...loop, times: [0, 0.05, 0.25] }}
            />
          )}
        </span>
        <div className="flex flex-col">
          <span className="text-sm font-semibold text-ink">Session booked</span>
          <motion.span
            className="text-xs text-ink/50"
            initial={false}
            animate={reduce ? { opacity: 1 } : play ? { opacity: [0, 0, 1, 1, 0] } : { opacity: 0 }}
            transition={reduce ? undefined : { ...loop, times: [0, 0.15, 0.25, 0.9, 1] }}
          >
            Paid $150 · Stripe
          </motion.span>
        </div>
      </div>
      <motion.span
        className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700"
        initial={false}
        animate={
          reduce
            ? { opacity: 1, y: 0, scale: 1 }
            : play
              ? { opacity: [0, 0, 1, 1, 0], y: [6, 6, 0, 0, 0], scale: [0.95, 0.95, 1, 1, 0.98] }
              : { opacity: 0, y: 6, scale: 0.95 }
        }
        transition={reduce ? undefined : { ...loop, times: [0, 0.35, 0.45, 0.9, 1] }}
      >
        <Check className="size-3.5" strokeWidth={2.5} />
        Reminder sent
      </motion.span>
    </IllustrationFrame>
  );
}

const SPARK_LINE = "M2 42 L22 38 L42 40 L62 30 L82 32 L102 22 L122 18 L142 10 L158 4";

function ProfitableIllustration() {
  const { ref, play, reduce } = useIllustrationPlay();
  const count = useMotionValue(reduce ? 12 : 0);
  const rounded = useTransform(count, (v) => `+${Math.round(v)}`);

  useEffect(() => {
    if (!play) return;
    if (reduce) { count.set(12); return; }
    const controls = animate(count, 12, { duration: 1.2, delay: 0.5, ease: "easeOut" });
    return () => controls.stop();
  }, [play, reduce, count]);

  const show = (delay: number) =>
    reduce ? { initial: false as const } : { initial: { opacity: 0 }, animate: play ? { opacity: 1 } : {}, transition: { duration: 0.5, delay } };

  return (
    <IllustrationFrame>
      <motion.span
        className="inline-flex items-center gap-1 rounded-full bg-brand-tint px-3 py-1 text-xs font-medium text-brand"
        {...show(0.3)}
      >
        <ArrowUpRight className="size-3.5" strokeWidth={2.5} />
        <motion.span className="tabular-nums">{rounded}</motion.span> new clients
      </motion.span>
      <div ref={ref} className={`${floatCard} w-48 px-4 pt-3 pb-4`}>
        <span className="text-xs text-ink/50">This month</span>
        <svg viewBox="0 0 160 48" className="mt-2 h-12 w-full overflow-visible" fill="none">
          <motion.path d={`${SPARK_LINE} L158 48 L2 48 Z`} fill="var(--color-brand)" fillOpacity="0.08" {...show(1)} />
          <motion.path
            d={SPARK_LINE}
            stroke="var(--color-brand)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={reduce ? false : { pathLength: 0 }}
            animate={play ? { pathLength: 1 } : {}}
            transition={{ duration: 1.4, ease: "easeInOut", delay: 0.2 }}
          />
          <motion.circle cx="158" cy="4" r="3" fill="var(--color-brand)" {...show(1.5)} />
          {/* Gentle "live" ping on the latest data point */}
          {!reduce && play && (
            <motion.circle
              cx="158"
              cy="4"
              fill="none"
              stroke="var(--color-brand)"
              strokeWidth="1.5"
              initial={{ r: 3, opacity: 0 }}
              animate={{ r: [3, 10], opacity: [0.5, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeOut", delay: 1.8, repeatDelay: 0.6 }}
            />
          )}
        </svg>
      </div>
    </IllustrationFrame>
  );
}

type Benefit = { title: string; body: string; illustration: ReactNode };

const benefits: Benefit[] = [
  {
    title: "Efficient",
    body: "Bookings, follow-ups, and payments run on their own. Sell programs and products right from your site with Stripe built in.",
    illustration: <EfficientIllustration />,
  },
  {
    title: "Profitable",
    body: "Get your hours back and put them into more clients and more sales, without hiring anyone.",
    illustration: <ProfitableIllustration />,
  },
];

function BenefitCard({ title, body, illustration, variants }: Benefit & { variants: Variants }) {
  return (
    <motion.div variants={variants} className="group flex flex-col overflow-hidden rounded-2xl border border-brand/10 bg-white">
      {illustration}
      <div className="flex flex-col gap-2 p-8 pt-2">
        <h3 className="text-xl font-semibold text-ink">{title}</h3>
        <p className="text-base text-ink/55" style={{ textWrap: "pretty" }}>{body}</p>
      </div>
    </motion.div>
  );
}

export default function Outcomes() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });
  const reduceMotion = useReducedMotion();
  const offset = reduceMotion ? 0 : 24;

  const stagger: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.1 } },
  };
  const fadeUp: Variants = {
    hidden: { opacity: 0, y: offset },
    visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
  };

  return (
    <section className="bg-brand-tint py-28 px-6" id="what-you-get">
      <div className="max-w-[90rem] mx-auto" ref={ref}>
        <motion.div
          initial={{ opacity: 0, y: offset }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: offset }}
          transition={{ duration: 0.5, ease: EASE }}
          className="mb-16"
        >
          <p className="text-sm font-semibold uppercase tracking-[0.15em] text-brand mb-4">
            What your business becomes
          </p>
          <h2 className="section-headline text-ink mb-5" style={{ textWrap: "balance" }}>
            Less busywork. More <span className="text-brand">business.</span>
          </h2>
          <p className="max-w-2xl text-lg text-ink/55" style={{ textWrap: "pretty" }}>
            We build the systems that handle the admin, so you can focus on clients and growth.
          </p>
        </motion.div>

        <motion.div
          variants={stagger}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          {benefits.map((b) => (
            <BenefitCard key={b.title} {...b} variants={fadeUp} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}
