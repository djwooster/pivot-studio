import type { ReactNode } from "react";

// Section eyebrow: mono pill with a signal-orange dot. tone="dark" for use on brand/dark backgrounds.
export default function Eyebrow({
  children,
  tone = "light",
  className = "",
}: {
  children: ReactNode;
  tone?: "light" | "dark";
  className?: string;
}) {
  const colors = tone === "dark" ? "border-white/15 text-white/70" : "border-zinc-200 bg-white text-ink/65";
  return (
    <span
      className={`flex w-fit items-center gap-2 rounded-full border px-3 py-1 font-mono text-[11px] uppercase tracking-[0.15em] ${colors} ${className}`}
    >
      <span className="size-1.5 rounded-full bg-signal" />
      {children}
    </span>
  );
}
