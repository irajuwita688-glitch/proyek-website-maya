import {
  ArrowUpRight,
  Atom,
  BookOpen,
  FlaskConical,
  GraduationCap,
  Mail,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { BrandMark } from "@/components/brand-logo";
import { OWNER_EMAIL } from "@/lib/site";
import type { Profile } from "@/lib/types";

const LINKS = [
  { href: "/", label: "Beranda", icon: Atom },
  { href: "/materi", label: "Materi Listrik Statis", icon: BookOpen },
  { href: "/simulasi", label: "Laboratorium Virtual", icon: FlaskConical },
];

export function SiteFooter({ profile }: { profile: Profile }) {
  return (
    <footer className="site-footer mt-24 border-t border-line bg-white">
      <div className="container-page py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <BrandMark />
              <div className="min-w-0">
                <p className="truncate text-base font-extrabold tracking-tight text-ink">
                  {profile.full_name}
                </p>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-600">
                  Pendidikan Fisika
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
              Ruang belajar fisika yang menggabungkan portofolio akademik,
              materi Listrik Statis, dan laboratorium simulasi interaktif.
              Dibuat agar konsep yang abstrak bisa dilihat dan dicoba.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-full border border-line bg-canvas px-3 py-1 text-[11px] font-semibold text-slate-600">
                Next.js
              </span>
              <span className="rounded-full border border-line bg-canvas px-3 py-1 text-[11px] font-semibold text-slate-600">
                Supabase
              </span>
              <span className="rounded-full border border-line bg-canvas px-3 py-1 text-[11px] font-semibold text-slate-600">
                KaTeX
              </span>
              <span className="rounded-full border border-line bg-canvas px-3 py-1 text-[11px] font-semibold text-slate-600">
                Vercel
              </span>
            </div>
            <a
              href={`mailto:${OWNER_EMAIL}`}
              data-testid="footer-owner-email"
              className="mt-5 flex w-full max-w-sm items-start gap-2.5 rounded-xl border border-line bg-canvas px-3 py-2.5 transition hover:border-brand-200 hover:bg-brand-50/60"
              aria-label={`Kirim email ke pengelola website, ${OWNER_EMAIL}`}
            >
              <Mail size={15} className="mt-0.5 shrink-0 text-brand-500" />
              <span className="min-w-0">
                <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
                  Kontak pemilik &amp; pengelola website
                </span>
                <span className="mt-0.5 block break-all text-[12.5px] font-semibold text-slate-700">
                  {OWNER_EMAIL}
                </span>
              </span>
            </a>
          </div>

          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-slate-400">
              Jelajahi
            </p>
            <ul className="mt-4 space-y-2.5">
              {LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-brand-700"
                  >
                    <link.icon
                      size={15}
                      className="text-slate-400 transition group-hover:text-brand-500"
                    />
                    {link.label}
                    <ArrowUpRight
                      size={13}
                      className="opacity-0 transition group-hover:opacity-100"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-slate-400">
              Afiliasi
            </p>
            <div className="mt-4 flex items-start gap-2.5 text-sm leading-relaxed text-slate-600">
              <GraduationCap
                size={17}
                className="mt-0.5 shrink-0 text-brand-500"
              />
              <p>
                {profile.department}
                <br />
                {profile.faculty}
                <br />
                <span className="font-semibold text-ink">
                  {profile.university}
                </span>
              </p>
            </div>
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-amber-100 bg-amber-50/70 px-3 py-2 text-[11px] font-semibold text-amber-800">
              <Sparkles size={14} />
              Media pembelajaran interaktif
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {profile.full_name}. Dibuat untuk
            pembelajaran fisika.
          </p>
          <p className="flex items-center gap-1.5">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Bisa diakses gratis oleh siswa
          </p>
        </div>
      </div>
    </footer>
  );
}
