// Shared "real device" pieces for the hero phone and What We Build (FIG 02, FIG 03)

// iOS system font for device illustrations
export const SYSTEM_FONT = '-apple-system, "SF Pro Text", BlinkMacSystemFont, sans-serif';

// iOS icon shape: superellipse (n=5) sampled into a smooth polygon in a 100×100 box
export const SQUIRCLE = (() => {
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

// "Your App" icon: white squircle with a made-up mark (one fluid, chunky S-curve with round ends)
export function AppIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className}>
      <path d={SQUIRCLE} fill="white" stroke="black" strokeOpacity="0.08" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      <path d="M34 30C34 58 66 42 66 70" fill="none" stroke="black" strokeWidth="21" strokeLinecap="round" />
    </svg>
  );
}

// Frosted iOS notification banner. Positioning comes from className. `large` bumps text for the hero phone.
export function Notification({
  title,
  time,
  detail,
  large = false,
  className = "",
}: {
  title: string;
  time: string;
  detail: string;
  large?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`flex items-center gap-2.5 rounded-[20px] text-left border border-black/5 bg-white/80 px-3 py-2.5 shadow-[0_10px_24px_-10px_rgba(0,0,0,0.3),0_2px_6px_rgba(0,0,0,0.06)] backdrop-blur-md transition-all duration-300 ease-out motion-reduce:transition-none ${className}`}
    >
      <AppIcon className={`${large ? "size-8" : "size-7"} shrink-0 drop-shadow-[0_1px_2px_rgba(0,0,0,0.12)]`} />
      <div className="min-w-0 flex-1 leading-tight">
        <div className="flex items-baseline justify-between gap-2">
          <span className={`truncate font-semibold text-ink ${large ? "text-[13px]" : "text-[12px]"}`}>{title}</span>
          <span className={`shrink-0 text-ink/45 ${large ? "text-[11px]" : "text-[10px]"}`}>{time}</span>
        </div>
        <span className={`block truncate text-ink/70 ${large ? "text-[12.5px]" : "text-[11.5px]"}`}>{detail}</span>
      </div>
    </div>
  );
}
