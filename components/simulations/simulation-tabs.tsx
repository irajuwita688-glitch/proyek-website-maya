"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Compass, Gauge, Sparkles } from "lucide-react";
import { useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";
import { CoulombSimulation } from "./coulomb-simulation";
import { ElectricFieldSimulation } from "./electric-field-simulation";

const TABS = [
  {
    id: "coulomb" as const,
    label: "Hukum Coulomb",
    short: "Gaya Coulomb",
    description: "Interaksi dua muatan & panah gaya",
    icon: Gauge,
  },
  {
    id: "field" as const,
    label: "Medan Listrik",
    short: "Medan Listrik",
    description: "Garis medan & sensor titik uji",
    icon: Compass,
  },
];

type TabId = (typeof TABS)[number]["id"];

export function SimulationTabs() {
  const [active, setActive] = useState<TabId>("coulomb");
  const tabRefs = useRef<Partial<Record<TabId, HTMLButtonElement | null>>>({});

  const selectTab = (id: TabId, focus = false) => {
    setActive(id);
    if (focus) tabRefs.current[id]?.focus();
  };

  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (index + 1) % TABS.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (index - 1 + TABS.length) % TABS.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = TABS.length - 1;
    }
    if (nextIndex === null) return;
    event.preventDefault();
    selectTab(TABS[nextIndex].id, true);
  };

  return (
    <div>
      <div
        role="tablist"
        aria-label="Pilih simulasi"
        className="grid gap-2 rounded-2xl border border-line bg-canvas p-1.5 sm:grid-cols-2"
      >
        {TABS.map((tab, index) => {
          const selected = active === tab.id;
          return (
            <button
              key={tab.id}
              ref={(node) => {
                tabRefs.current[tab.id] = node;
              }}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`panel-${tab.id}`}
              id={`tab-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => selectTab(tab.id)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
              className={cn(
                "relative flex items-center gap-3 rounded-xl px-4 py-3 text-left transition-all duration-200",
                selected
                  ? "bg-white shadow-soft ring-1 ring-brand-100"
                  : "hover:bg-white/60",
              )}
            >
              <span
                className={cn(
                  "grid h-9 w-9 shrink-0 place-items-center rounded-lg transition",
                  selected
                    ? "bg-brand-600 text-white shadow-sm"
                    : "bg-white text-slate-400 ring-1 ring-line",
                )}
              >
                <tab.icon size={17} />
              </span>
              <span className="min-w-0">
                <span
                  className={cn(
                    "block text-[13px] font-extrabold leading-tight",
                    selected ? "text-ink" : "text-slate-500",
                  )}
                >
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden">{tab.short}</span>
                </span>
                <span className="mt-0.5 hidden text-[10.5px] font-medium text-slate-400 sm:block">
                  {tab.description}
                </span>
              </span>
              {selected ? (
                <motion.span
                  layoutId="sim-tab-dot"
                  className="ml-auto hidden h-1.5 w-1.5 rounded-full bg-brand-600 sm:block"
                />
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="mt-5">
        <div
          role="tabpanel"
          id="panel-coulomb"
          aria-labelledby="tab-coulomb"
          hidden={active !== "coulomb"}
        >
          <CoulombSimulation />
        </div>
        <div
          role="tabpanel"
          id="panel-field"
          aria-labelledby="tab-field"
          hidden={active !== "field"}
        >
          <ElectricFieldSimulation />
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.p
          key={active}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="mt-4 flex items-start gap-2 rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-[11px] leading-relaxed text-slate-500"
        >
          <Sparkles size={13} className="mt-0.5 shrink-0 text-amber-500" />
          {active === "coulomb"
            ? "Seret q₁ atau q₂ di kanvas, atau gunakan slider. Nilai gaya dihitung ulang setiap kali posisi atau muatan berubah."
            : "Klik di mana saja pada kanvas untuk memindahkan sensor. Garis medan digambar ulang seketika saat muatan dipindahkan."}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
