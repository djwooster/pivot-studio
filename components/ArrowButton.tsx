import type { ReactNode } from "react";

interface Props {
  href: string;
  children: ReactNode;
  variant?: "dark" | "light" | "brand";
  external?: boolean;
  className?: string;
  arrowLeft?: string; // left offset matching button's px padding, e.g. "20px"
}

const ArrowSVG = () => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path
      d="M3 8H13M9 4l4 4-4 4"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default function ArrowButton({
  href,
  children,
  variant = "dark",
  external = false,
  className = "",
  arrowLeft = "28px",
}: Props) {
  const base =
    "group relative inline-flex items-center justify-center gap-2 font-bold overflow-hidden rounded-lg transition-colors duration-200";
  const variants = {
    dark: "bg-ink text-white hover:bg-ink/85",
    light: "bg-white text-brand hover:bg-white/90",
    brand: "bg-brand text-white hover:bg-brand-hover",
  };

  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className={`${base} ${variants[variant]} ${className}`}
      style={{ '--cta-arrow-left': arrowLeft } as React.CSSProperties}
    >
      {/* Enters from the left on hover */}
      <span className="cta-arrow-in">
        <ArrowSVG />
      </span>

      {/* Text — nudges right to make room for incoming arrow */}
      <span className="cta-text">{children}</span>

      {/* Exits to the right on hover */}
      <span className="cta-arrow-out">
        <ArrowSVG />
      </span>
    </a>
  );
}
