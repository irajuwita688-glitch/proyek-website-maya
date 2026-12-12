"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

type ToggleProps = {
  name: string;
  label: string;
  description?: string;
  defaultChecked?: boolean;
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
};

export function Toggle({
  name,
  label,
  description,
  defaultChecked = false,
  checked,
  onCheckedChange,
}: ToggleProps) {
  const [internal, setInternal] = useState(defaultChecked);
  const isControlled = typeof checked === "boolean";
  const value = isControlled ? checked : internal;

  const handleChange = (next: boolean) => {
    if (!isControlled) setInternal(next);
    onCheckedChange?.(next);
  };

  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-line bg-white px-3.5 py-3 transition hover:border-brand-200">
      <span>
        <span className="block text-[13px] font-bold text-ink">{label}</span>
        {description ? (
          <span className="mt-0.5 block text-xs leading-relaxed text-muted">
            {description}
          </span>
        ) : null}
      </span>
      <span className="relative inline-flex shrink-0">
        <input
          type="checkbox"
          name={name}
          checked={value}
          onChange={(event) => handleChange(event.target.checked)}
          className="peer sr-only"
        />
        <span
          className={cn(
            "h-6 w-11 rounded-full bg-slate-200 transition-colors duration-200",
            "peer-checked:bg-brand-600 peer-focus-visible:ring-4 peer-focus-visible:ring-brand-100",
          )}
        />
        <span
          className={cn(
            "pointer-events-none absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200",
            value && "translate-x-5",
          )}
        />
      </span>
    </label>
  );
}
