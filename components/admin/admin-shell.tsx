"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  ExternalLink,
  FlaskConical,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  ShieldCheck,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { logoutAction } from "@/app/admin/actions";
import { BrandLogo, BrandMark } from "@/components/brand-logo";
import { cn } from "@/lib/utils";

type AdminUser = {
  email: string | null;
  isDemo: boolean;
};

type AdminProfile = {
  fullName: string;
  avatarUrl: string | null;
};

function initialsOf(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "MO"
  );
}

const NAV = [
  {
    href: "/admin",
    label: "Ringkasan",
    icon: LayoutDashboard,
    match: (pathname: string) => pathname === "/admin",
  },
  {
    href: "/admin#daftar-materi",
    label: "Daftar materi",
    icon: BookOpen,
    match: () => false,
  },
  {
    href: "/admin/materi/baru",
    label: "Tulis materi",
    icon: Plus,
    match: (pathname: string) => pathname === "/admin/materi/baru",
  },
  {
    href: "/admin/profil",
    label: "Profil pemilik",
    icon: UserRound,
    match: (pathname: string) => pathname.startsWith("/admin/profil"),
  },
];

function SidebarContent({
  user,
  profile,
  pathname,
  onNavigate,
}: {
  user: AdminUser;
  profile: AdminProfile;
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-line px-5 py-5">
        <BrandLogo name={profile.fullName} />
      </div>

      <div className="px-3 pt-4">
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-brand-800 via-brand-700 to-brand-900 p-3.5 text-white shadow-soft">
          <span className="absolute -right-5 -top-5 h-16 w-16 rounded-full border border-white/15" />
          <div className="relative flex items-center gap-2">
            {profile.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.avatarUrl}
                alt={`Foto ${profile.fullName}`}
                width={32}
                height={32}
                decoding="async"
                className="h-8 w-8 shrink-0 rounded-full object-cover object-[50%_28%] ring-1 ring-inset ring-white/30"
              />
            ) : (
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/15 text-[10px] font-extrabold ring-1 ring-inset ring-white/20">
                {initialsOf(profile.fullName)}
              </span>
            )}
            <div className="min-w-0">
              <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-brand-200">
                Ruang pengajar
              </p>
              <p className="truncate text-[11.5px] font-bold">
                {user.email ?? profile.fullName}
              </p>
            </div>
          </div>
          <div className="relative mt-2.5 flex items-center gap-1.5">
            {user.isDemo ? (
              <span className="rounded-full bg-amber-400/20 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-amber-200 ring-1 ring-inset ring-amber-300/30">
                Mode demo
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-200 ring-1 ring-inset ring-emerald-300/25">
                <ShieldCheck size={9} />
                Terautentikasi
              </span>
            )}
          </div>
        </div>
      </div>

      <nav className="mt-4 space-y-0.5 px-3">
        <p className="mb-2 px-2 text-[9.5px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
          Menu
        </p>
        {NAV.map((item) => {
          const active = item.match(pathname);
          return (
            <Link
              key={item.label}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[12.5px] font-bold transition",
                active
                  ? "bg-brand-50 text-brand-700"
                  : "text-slate-500 hover:bg-slate-50 hover:text-ink",
              )}
            >
              <item.icon size={16} />
              {item.label}
              {active ? (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-brand-600" />
              ) : null}
            </Link>
          );
        })}

        <p className="mb-2 mt-5 px-2 text-[9.5px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
          Pintasan
        </p>
        <Link
          href="/"
          target="_blank"
          onClick={onNavigate}
          className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[12.5px] font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-ink"
        >
          <ExternalLink size={15} />
          Lihat situs publik
        </Link>
        <Link
          href="/simulasi"
          target="_blank"
          onClick={onNavigate}
          className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[12.5px] font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-ink"
        >
          <FlaskConical size={15} />
          Buka simulasi
        </Link>
      </nav>

      <div className="mt-auto border-t border-line p-3">
        {user.isDemo ? (
          <div className="mb-3 rounded-lg bg-amber-50 px-3 py-2 text-[10px] leading-relaxed text-amber-800">
            <span className="flex items-center gap-1 font-bold">
              <Sparkles size={11} />
              Demo lokal
            </span>
            Data disimpan di <code>.data/db.json</code>. Di hosting Vercel,
            perubahan tidak tersimpan permanen sampai Supabase dihubungkan.
          </div>
        ) : null}
        <form action={logoutAction}>
          <button
            type="submit"
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-[12.5px] font-bold text-slate-500 transition hover:bg-red-50 hover:text-red-600"
          >
            <LogOut size={15} />
            Keluar dari dashboard
          </button>
        </form>
        <p className="mt-2 px-3 text-[9px] font-medium text-slate-300">
          Elektra CMS · v1.0
        </p>
      </div>
    </div>
  );
}

export function AdminShell({
  user,
  profile,
  children,
}: {
  user: AdminUser;
  profile: AdminProfile;
  children: ReactNode;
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
    <div className="min-h-screen bg-canvas lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)]">
      <aside className="hidden border-r border-line bg-white lg:sticky lg:top-0 lg:block lg:h-screen">
        <SidebarContent user={user} profile={profile} pathname={pathname} />
      </aside>

      <AnimatePresence>
        {open ? (
          <>
            <motion.button
              type="button"
              aria-label="Tutup menu"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: -320 }}
              animate={{ x: 0 }}
              exit={{ x: -320 }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="fixed inset-y-0 left-0 z-50 w-72 border-r border-line bg-white shadow-lift lg:hidden"
            >
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="absolute right-3 top-3 z-10 grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100"
                aria-label="Tutup menu"
              >
                <X size={17} />
              </button>
              <SidebarContent
                user={user}
                profile={profile}
                pathname={pathname}
                onNavigate={() => setOpen(false)}
              />
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-line bg-white/85 px-4 backdrop-blur lg:hidden">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="grid h-9 w-9 place-items-center rounded-lg border border-line text-slate-600"
              aria-label="Buka menu"
            >
              <Menu size={18} />
            </button>
            <div className="flex items-center gap-2">
              <BrandMark className="h-8 w-8 rounded-lg" />
              <span className="text-[12.5px] font-extrabold text-ink">
                Dashboard
              </span>
            </div>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-[10.5px] font-bold text-slate-500"
          >
            Lihat situs
            <ExternalLink size={12} />
          </Link>
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
          {user.isDemo ? (
            <div className="mb-5 flex flex-col gap-2 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-[11.5px] leading-relaxed text-amber-900 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-start gap-2">
                <Sparkles size={14} className="mt-0.5 shrink-0 text-amber-600" />
                <span>
                  <strong className="font-bold">Mode demo aktif.</strong> Di
                  komputer lokal, materi dan gambar disimpan di{" "}
                  <code>.data/db.json</code> serta <code>.data/uploads</code>. Di
                  hosting Vercel (serverless), perubahan tidak dapat disimpan
                  permanen sampai Supabase dihubungkan.
                </span>
              </p>
              <Link
                href="/materi"
                target="_blank"
                className="shrink-0 rounded-lg border border-amber-300 bg-white px-2.5 py-1.5 text-[10.5px] font-bold text-amber-800 transition hover:bg-amber-100"
              >
                Lihat materi publik
              </Link>
            </div>
          ) : null}

          {children}
        </main>
      </div>
    </div>
  );
}
