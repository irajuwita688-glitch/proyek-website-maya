"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Lightbulb } from "lucide-react";
import { useState, type ReactNode } from "react";

export function SolutionAccordion({
  title,
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="my-5 overflow-hidden rounded-xl border border-amber-200 bg-amber-50/50">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center gap-2.5 px-4 py-3 text-left transition hover:bg-amber-100/50"
        aria-expanded={open}
      >
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-amber-400/20 text-amber-700">
          <Lightbulb size={15} />
        </span>
        <span className="flex-1 text-sm font-extrabold text-amber-900">
          {title?.trim() || "Lihat pembahasan"}
        </span>
        <span className="hidden text-[11px] font-semibold uppercase tracking-wider text-amber-700/70 sm:block">
          {open ? "Tutup" : "Buka"}
        </span>
        <ChevronDown
          size={17}
          className={`shrink-0 text-amber-700 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.26, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="border-t border-amber-200/80 bg-white/70 px-4 py-4">
              <div className="article-body text-[0.95rem]">{children}</div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
