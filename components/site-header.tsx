"use client";

import { AnimatePresence, motion } from "framer-motion";
import { LayoutDashboard, LogIn, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { buttonStyles } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Beranda" },
  { href: "/materi", label: "Materi" },
  { href: "/simulasi", label: "Simulasi" },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader({
  isAdmin,
  profileName = "Maya Olinvia",
}: {
  isAdmin: boolean;
  profileName?: string;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <header className="site-header sticky top-0 z-40 border-b border-line/80 bg-white/80 backdrop-blur-xl">
      <div className="container-page flex h-16 items-center justify-between gap-4 sm:h-[4.5rem]">
        <BrandLogo name={profileName} />

        <nav className="hidden items-center gap-1 md:flex" aria-label="Navigasi utama">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors",
                isActive(pathname, item.href)
                  ? "text-brand-700"
                  : "text-slate-600 hover:bg-slate-50 hover:text-ink",
              )}
            >
              {item.label}
              {isActive(pathname, item.href) ? (
                <span className="absolute inset-x-3.5 -bottom-[1.15rem] h-0.5 rounded-full bg-brand-600 sm:-bottom-[1.3rem]" />
              ) : null}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href={isAdmin ? "/admin" : "/login"}
            className={buttonStyles({
              variant: isAdmin ? "primary" : "secondary",
              size: "sm",
              className: "hidden sm:inline-flex",
            })}
          >
            {isAdmin ? (
              <LayoutDashboard size={15} />
            ) : (
              <LogIn size={15} />
            )}
            {isAdmin ? "Dashboard" : "Masuk Admin"}
          </Link>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-white text-slate-700 transition hover:bg-slate-50 md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Tutup menu" : "Buka menu"}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="overflow-hidden border-t border-line bg-white md:hidden"
          >
            <div className="container-page space-y-1 py-4">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center justify-between rounded-xl px-3.5 py-3 text-sm font-bold transition",
                    isActive(pathname, item.href)
                      ? "bg-brand-50 text-brand-700"
                      : "text-slate-700 hover:bg-slate-50",
                  )}
                >
                  {item.label}
                  <span className="text-xs font-semibold text-slate-400">
                    {item.href === "/" ? "01" : item.href === "/materi" ? "02" : "03"}
                  </span>
                </Link>
              ))}
              <Link
                href={isAdmin ? "/admin" : "/login"}
                className={buttonStyles({
                  variant: isAdmin ? "primary" : "secondary",
                  size: "md",
                  className: "mt-2 w-full",
                })}
              >
                {isAdmin ? <LayoutDashboard size={16} /> : <LogIn size={16} />}
                {isAdmin ? "Buka Dashboard" : "Masuk Admin"}
              </Link>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
