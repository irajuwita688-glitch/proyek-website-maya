import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "danger" | "amber";
type Size = "sm" | "md" | "lg" | "icon";

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-brand-600 text-white shadow-[0_12px_28px_-14px_rgba(37,99,235,0.85)] hover:bg-brand-700 hover:shadow-[0_16px_32px_-14px_rgba(37,99,235,0.9)]",
  secondary:
    "border border-line bg-white text-ink shadow-sm hover:border-brand-200 hover:bg-brand-50/60",
  outline:
    "border border-brand-200 bg-white/70 text-brand-700 hover:border-brand-300 hover:bg-brand-50",
  ghost: "text-slate-600 hover:bg-slate-100 hover:text-ink",
  danger:
    "bg-red-600 text-white shadow-[0_10px_24px_-14px_rgba(220,38,38,0.9)] hover:bg-red-700",
  amber:
    "bg-amber-500 text-white shadow-[0_12px_28px_-14px_rgba(245,158,11,0.9)] hover:bg-amber-600",
};

const SIZES: Record<Size, string> = {
  sm: "h-9 gap-1.5 rounded-lg px-3.5 text-xs",
  md: "h-11 gap-2 rounded-xl px-5 text-sm",
  lg: "h-12 gap-2.5 rounded-xl px-6 text-[15px]",
  icon: "h-10 w-10 rounded-xl",
};

export function buttonStyles({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: Variant;
  size?: Size;
  className?: string;
} = {}) {
  return cn(
    "inline-flex select-none items-center justify-center font-bold tracking-[-0.01em] transition-all duration-200 disabled:pointer-events-none disabled:opacity-50 active:translate-y-px",
    VARIANTS[variant],
    SIZES[size],
    className,
  );
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonStyles({ variant, size, className })}
      {...props}
    />
  );
}
