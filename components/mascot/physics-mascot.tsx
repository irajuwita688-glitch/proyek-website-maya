"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronRight,
  EyeOff,
  Lightbulb,
  Sparkles,
  X,
  Zap,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MascotCharacter } from "./mascot-character";

type Spark = { id: number; x: number; y: number; rotate: number };

const MESSAGES: Record<string, string[]> = {
  home: [
    "Hai, aku Elektra! ⚡ Aku elektron yang suka menjelaskan fisika. Mau mulai dari bab mana hari ini?",
    "Fun fact: di dalam satu coulomb ada sekitar 6,24 × 10¹⁸ elektron. Banyak sekali, kan?",
    "Coba buka menu Materi. Semua rumus di sana sudah rapi dan bisa dibaca di proyektor kelas.",
  ],
  materi: [
    "Baca dulu sampai selesai, baru buka pembahasan. Otak lebih kuat kalau sempat mencoba sendiri.",
    "Setiap bab punya kotak “Lihat Pembahasan”. Klik untuk membuka langkah-langkahnya.",
    "Tips presentasi: tekan tombol Mode Fokus supaya materi tampil besar dan bersih di proyektor.",
  ],
  detail: [
    "Rumus yang kamu lihat ditulis dengan LaTeX, jadi tidak pecah saat diperbesar di layar kelas.",
    "Kalau bingung, mulai dari contoh soal. Sering kali konsep jadi jelas lewat angka konkret.",
    "Sudah coba jawab sendiri sebelum membuka pembahasan? Itu kebiasaan belajar yang hebat.",
  ],
  simulasi: [
    "Di Human Static Lab, dekatkan tangan ke generator Van de Graaff lalu nyalakan mesinnya. Rambut berdiri karena muatan sejenis saling menolak!",
    "Di Static Electricity Catcher, gerakkan balon bermuatan untuk menarik potongan kertas netral lewat polarisasi. Ada tiga level tantangan!",
    "Di Electric Field Explorer, seret muatan di lantai hologram 3D. Garis medan rapat menandakan medan kuat, dan panah oranye menunjukkan gaya Coulomb.",
    "Klik lantai di ruang medan untuk memindahkan sensor, lalu amati nilai E dan V berubah seketika.",
  ],
  login: [
    "Halaman ini khusus untuk Maya. Kalau kamu siswa, semua materi dan simulasi tetap terbuka, kok!",
    "Tidak perlu akun untuk belajar. Login hanya dipakai untuk mengelola materi di dashboard.",
  ],
  admin: [
    "Selamat menulis! Gunakan blok :::pembahasan untuk menyembunyikan jawaban contoh soal.",
    "Jangan lupa cek pratinjau sebelum menyimpan. Rumus LaTeX langsung tampil di panel sebelah.",
  ],
};

function contextKey(pathname: string) {
  if (pathname === "/") return "home";
  if (pathname === "/materi") return "materi";
  if (pathname.startsWith("/materi/")) return "detail";
  if (pathname.startsWith("/simulasi")) return "simulasi";
  if (pathname.startsWith("/login")) return "login";
  if (pathname.startsWith("/admin")) return "admin";
  return "home";
}

// Below this width the speech bubble would sit on top of the page content
// (phones, tablets, and narrow preview panes), so it stays collapsed until
// the visitor taps Elektra.
function isWideScreen() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(min-width: 1024px)").matches
  );
}

export function PhysicsMascot() {
  const pathname = usePathname();
  const key = contextKey(pathname);
  const messages = MESSAGES[key] ?? MESSAGES.home;

  const [mounted, setMounted] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [bubbleOpen, setBubbleOpen] = useState(false);
  const [reacting, setReacting] = useState(false);
  const [messageIndex, setMessageIndex] = useState(0);
  const [sparks, setSparks] = useState<Spark[]>([]);
  const sparkId = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    setMounted(true);
    try {
      setHidden(window.localStorage.getItem("elektra-hidden") === "1");
    } catch {
      // ignore storage access errors
    }
  }, []);

  useEffect(() => {
    if (!mounted) return;
    setBubbleOpen((open) => {
      if (hidden) return false;
      return isWideScreen() ? true : open;
    });
    setMessageIndex(0);
  }, [pathname, mounted, hidden]);

  useEffect(() => {
    if (!mounted || hidden || !isWideScreen()) return;
    const timer = setTimeout(() => setBubbleOpen(true), 1400);
    return () => clearTimeout(timer);
  }, [mounted, hidden]);

  useEffect(() => {
    if (!bubbleOpen || hidden) return;
    const interval = setInterval(() => {
      setMessageIndex((index) => (index + 1) % messages.length);
    }, 16000);
    return () => clearInterval(interval);
  }, [bubbleOpen, hidden, messages.length]);

  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach((timer) => clearTimeout(timer));
    };
  }, []);

  if (pathname.startsWith("/admin")) return null;

  const nextMessage = () => {
    setMessageIndex((index) => (index + 1) % messages.length);
    setBubbleOpen(true);
  };

  const spawnSparks = () => {
    const next: Spark[] = Array.from({ length: 7 }).map(() => ({
      id: sparkId.current++,
      x: (Math.random() - 0.5) * 150,
      y: -Math.random() * 90 - 10,
      rotate: Math.random() * 360,
    }));
    setSparks((current) => [...current, ...next]);
    const timer = setTimeout(() => {
      setSparks((current) =>
        current.filter((spark) => !next.some((item) => item.id === spark.id)),
      );
    }, 900);
    timers.current.push(timer);
  };

  const handleMascotClick = () => {
    setReacting(true);
    spawnSparks();
    nextMessage();
    const timer = setTimeout(() => setReacting(false), 1200);
    timers.current.push(timer);
  };

  const hide = () => {
    setHidden(true);
    setBubbleOpen(false);
    try {
      window.localStorage.setItem("elektra-hidden", "1");
    } catch {
      // ignore
    }
  };

  const show = () => {
    setHidden(false);
    setBubbleOpen(true);
    try {
      window.localStorage.setItem("elektra-hidden", "0");
    } catch {
      // ignore
    }
  };

  if (!mounted) return null;

  return (
    <div className="mascot-dock fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2 sm:bottom-6 sm:right-6">
      <AnimatePresence>
        {!hidden && bubbleOpen ? (
          <motion.div
            key="bubble"
            initial={{ opacity: 0, y: 14, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className="relative w-[min(19rem,calc(100vw-2.5rem))] rounded-2xl border border-brand-100 bg-white p-4 shadow-lift"
            role="status"
            aria-live="polite"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-amber-300 to-amber-500 text-white shadow-sm">
                  <Zap size={14} strokeWidth={2.6} />
                </span>
                <div>
                  <p className="text-sm font-extrabold leading-none text-ink">
                    Elektra
                  </p>
                  <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
                    Asisten fisika
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setBubbleOpen(false)}
                className="rounded-full p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                aria-label="Tutup gelembung dialog"
              >
                <X size={15} />
              </button>
            </div>

            <p className="mt-3 text-[13.5px] leading-relaxed text-slate-600">
              {messages[messageIndex % messages.length]}
            </p>

            <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
              <button
                type="button"
                onClick={nextMessage}
                className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 transition hover:text-brand-800"
              >
                <Lightbulb size={13} />
                Tips lain
                <ChevronRight size={13} />
              </button>
              <button
                type="button"
                onClick={hide}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 transition hover:text-slate-600"
              >
                <EyeOff size={12} />
                Sembunyikan
              </button>
            </div>

            <span className="absolute -bottom-1.5 right-9 h-3 w-3 rotate-45 border-b border-r border-brand-100 bg-white" />
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="relative flex items-center gap-2">
        {hidden ? (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={show}
            className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-white py-2 pl-2 pr-3.5 text-xs font-bold text-brand-800 shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift"
          >
            <span className="grid h-6 w-6 place-items-center rounded-full bg-brand-600 text-white">
              <Sparkles size={13} />
            </span>
            Tampilkan Elektra
          </motion.button>
        ) : (
          <>
            <div className="pointer-events-none absolute inset-0 -z-10 grid place-items-center">
              <span className="h-24 w-24 rounded-full border border-brand-300/60 animate-pulse-ring" />
            </div>
            {sparks.map((spark) => (
              <motion.span
                key={spark.id}
                initial={{ opacity: 1, x: 0, y: 0, scale: 0.6 }}
                animate={{
                  opacity: 0,
                  x: spark.x,
                  y: spark.y,
                  scale: 1.15,
                  rotate: spark.rotate,
                }}
                transition={{ duration: 0.85, ease: "easeOut" }}
                className="pointer-events-none absolute left-1/2 top-1/2 text-amber-400"
              >
                <Zap size={14} fill="currentColor" />
              </motion.span>
            ))}
            <motion.button
              type="button"
              onClick={handleMascotClick}
              aria-label="Sapa Elektra, maskot fisika"
              className="relative drop-shadow-[0_18px_28px_rgba(30,64,175,0.28)]"
              whileHover={{ scale: 1.04, rotate: -1.5 }}
              whileTap={{ scale: 0.94 }}
              animate={reacting ? { y: [0, -10, 0] } : undefined}
              transition={{ duration: 0.5 }}
            >
              <MascotCharacter
                size={106}
                mood={reacting ? "excited" : "happy"}
                waving={reacting}
                decorative
              />
              {!bubbleOpen ? (
                <span className="absolute right-3 top-4 flex h-3 w-3">
                  <span className="absolute h-3 w-3 animate-ping rounded-full bg-amber-400 opacity-75" />
                  <span className="relative h-3 w-3 rounded-full bg-amber-400 ring-2 ring-white" />
                </span>
              ) : null}
            </motion.button>
          </>
        )}
      </div>
    </div>
  );
}
