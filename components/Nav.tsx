"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import ArrowButton from "@/components/ArrowButton";
import { SMS_HREF } from "@/lib/contact";

// Homepage section anchors — "/#id" works from any route
const navLinks = [
  { label: "Work", href: "/#work" },
  { label: "What we build", href: "/#what-we-build" },
  { label: "How we work", href: "/#how-we-work" },
  // { label: "Shop", href: "/shop" }, // digital products — re-enable later
];

function HamburgerIcon({ open, color }: { open: boolean; color: string }) {
  return (
    <div className="w-6 h-5 flex flex-col justify-between cursor-pointer" aria-hidden={true}>
      <motion.span
        className="block h-[2px] origin-center"
        style={{ backgroundColor: color }}
        animate={open ? { rotate: 45, y: 9 } : { rotate: 0, y: 0 }}
        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] as [number, number, number, number] }}
      />
      <motion.span
        className="block h-[2px]"
        style={{ backgroundColor: color }}
        animate={open ? { opacity: 0, scaleX: 0 } : { opacity: 1, scaleX: 1 }}
        transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] as [number, number, number, number] }}
      />
      <motion.span
        className="block h-[2px] origin-center"
        style={{ backgroundColor: color }}
        animate={open ? { rotate: -45, y: -9 } : { rotate: 0, y: 0 }}
        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] as [number, number, number, number] }}
      />
    </div>
  );
}

const overlayVariants = {
  hidden: { opacity: 0, clipPath: "inset(0 0 100% 0)" },
  visible: {
    opacity: 1,
    clipPath: "inset(0 0 0% 0)",
    transition: { duration: 0.45, ease: [0.4, 0, 0.2, 1] as [number, number, number, number] },
  },
  exit: {
    opacity: 0,
    clipPath: "inset(0 0 100% 0)",
    transition: { duration: 0.35, ease: [0.4, 0, 0.2, 1] as [number, number, number, number] },
  },
};

const listVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07, delayChildren: 0.15 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.4, 0, 0.2, 1] as [number, number, number, number] },
  },
};

export default function Nav({ lightText = false }: { lightText?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoHover, setLogoHover] = useState(false);

  // Use white text only when lightText is requested AND the nav hasn't scrolled into its white-bg state
  const useLight = lightText && !scrolled && !menuOpen;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 border-b transition-colors duration-300 ${
          scrolled || menuOpen
            ? "bg-white border-black/8"
            : "bg-transparent border-transparent"
        }`}
      >
        <div className="max-w-[90rem] mx-auto px-6 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2.5 z-10"
            onClick={() => setMenuOpen(false)}
            onMouseEnter={() => setLogoHover(true)}
            onMouseLeave={() => setLogoHover(false)}
          >
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
              <rect width="28" height="28" rx="7" fill={useLight ? "white" : "var(--color-brand)"} />
              {/* On hover the top arm folds down and the bottom folds up into a horizontal line — same M/L/L structure so they interpolate */}
              <motion.path
                initial={false}
                animate={{ d: logoHover ? "M11.5 14L17.5 14L11.5 14" : "M11.5 8L17.5 14L11.5 20" }}
                transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] as [number, number, number, number] }}
                stroke={useLight ? "var(--color-brand)" : "white"}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className={`text-xl font-bold tracking-tight transition-colors duration-300 ${useLight ? "text-white" : "text-brand"}`}>
              Pivot Studio
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors duration-200 ${
                  useLight ? "text-white/70 hover:text-white" : "text-ink/55 hover:text-ink"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <ArrowButton
              href={SMS_HREF}
              variant={useLight ? "light" : "brand"}
              className="h-9 px-5 text-sm"
              arrowLeft="20px"
            >
              Send a text
            </ArrowButton>
          </nav>

          {/* Mobile hamburger */}
          <button
            className="md:hidden p-1 z-10 focus:outline-none focus-visible:ring-2 focus-visible:ring-black/20"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            <HamburgerIcon open={menuOpen} color={useLight ? "white" : "var(--color-ink)"} />
          </button>
        </div>
      </header>

      {/* Full-screen mobile overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="mobile-menu"
            className="fixed inset-0 z-40 bg-brand flex flex-col md:hidden"
            variants={overlayVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <div className="flex flex-col justify-center flex-1 px-8 pb-16 pt-24">
              <motion.nav
                className="flex flex-col gap-2"
                variants={listVariants}
                initial="hidden"
                animate="visible"
              >
                {navLinks.map((link) => {
                  return (
                    <motion.div key={link.href} variants={itemVariants}>
                      <Link
                        href={link.href}
                        onClick={() => setMenuOpen(false)}
                        className="group flex items-center justify-between py-5 border-b border-white/10 text-white"
                      >
                        <span className="text-4xl font-bold tracking-tight leading-none">
                          {link.label}
                        </span>
                        <motion.span
                          className="text-white/30 group-hover:text-white transition-colors duration-200"
                          animate={{ x: 0, opacity: 0.3 }}
                          transition={{ duration: 0.2 }}
                        >
                          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M5 12h14M12 5l7 7-7 7" />
                          </svg>
                        </motion.span>
                      </Link>
                    </motion.div>
                  );
                })}

                <motion.div variants={itemVariants} className="pt-8">
                  <ArrowButton href={SMS_HREF} variant="light" className="w-full h-14 text-base" arrowLeft="20px">
                    Send a text
                  </ArrowButton>
                </motion.div>
              </motion.nav>
            </div>

            <div className="px-8 pb-10">
              <p className="text-white/20 text-sm font-medium">Pivot Studio</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
