import Link from "next/link";
import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-brand-500 via-brand-600 to-brand-800 shadow-[0_10px_24px_-10px_rgba(37,99,235,0.9)]",
        className,
      )}
      aria-hidden
    >
      <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.45),transparent_55%)]" />
      <svg viewBox="0 0 32 32" className="relative h-6 w-6" fill="none">
        <ellipse
          cx="16"
          cy="16"
          rx="12"
          ry="5.2"
          stroke="white"
          strokeWidth="1.7"
          transform="rotate(32 16 16)"
        />
        <ellipse
          cx="16"
          cy="16"
          rx="12"
          ry="5.2"
          stroke="white"
          strokeWidth="1.7"
          opacity="0.75"
          transform="rotate(-32 16 16)"
        />
        <circle cx="16" cy="16" r="2.6" fill="#fbbf24" />
        <circle cx="26.4" cy="10" r="1.8" fill="white" />
      </svg>
      <span className="absolute right-0.5 top-0.5 h-2 w-2 rounded-full bg-amber-400 ring-2 ring-white/80" />
    </span>
  );
}

export function BrandLogo({
  compact = false,
  name = "Maya Olinvia",
  href = "/",
}: {
  compact?: boolean;
  name?: string;
  href?: string;
}) {
  return (
    <Link
      href={href}
      className="group flex min-w-0 items-center gap-2.5"
      aria-label={`Beranda ${name}`}
    >
      <BrandMark className="transition-transform duration-300 group-hover:rotate-6" />
      <span className="min-w-0 leading-tight">
        <span className="block truncate text-[15px] font-extrabold tracking-[-0.03em] text-ink">
          {name}
        </span>
        <span className="block text-[10px] font-bold uppercase tracking-[0.17em] text-brand-600">
          {compact ? "Fisika" : "Pendidikan Fisika"}
        </span>
      </span>
    </Link>
  );
}
