"use client";

import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Sparkles,
} from "lucide-react";
import { useActionState, useState } from "react";
import {
  demoLoginAction,
  signInAction,
  type AuthState,
} from "@/app/(site)/login/actions";
import { buttonStyles } from "@/components/ui/button";

export function LoginForm({
  next,
  demoMode,
}: {
  next: string;
  demoMode: boolean;
}) {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    signInAction,
    {},
  );
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div>
      <form action={formAction} className="space-y-4">
        <input type="hidden" name="next" value={next} />

        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block text-[12.5px] font-bold text-ink"
          >
            Email admin
          </label>
          <div className="relative">
            <Mail
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="nama@email.com"
              className="h-11 w-full rounded-xl border border-line bg-white pl-10 pr-3.5 text-sm text-ink transition placeholder:text-slate-400 focus:border-brand-400 focus:outline-none focus:ring-4 focus:ring-brand-100 disabled:bg-slate-50"
              disabled={pending}
            />
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="password"
              className="block text-[12.5px] font-bold text-ink"
            >
              Kata sandi
            </label>
            <span className="text-[10.5px] font-medium text-slate-400">
              Diatur di Supabase Auth
            </span>
          </div>
          <div className="relative">
            <Lock
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              placeholder="••••••••"
              className="h-11 w-full rounded-xl border border-line bg-white pl-10 pr-11 text-sm text-ink transition placeholder:text-slate-400 focus:border-brand-400 focus:outline-none focus:ring-4 focus:ring-brand-100 disabled:bg-slate-50"
              disabled={pending}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
              aria-label={
                showPassword
                  ? "Sembunyikan kata sandi"
                  : "Tampilkan kata sandi"
              }
            >
              {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </div>

        {state.error ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-[12px] font-medium leading-relaxed text-red-700"
          >
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
            {state.error}
          </div>
        ) : null}

        <button
          type="submit"
          disabled={pending}
          className={buttonStyles({
            size: "lg",
            className: "w-full disabled:opacity-70",
          })}
        >
          {pending ? (
            <>
              <Loader2 size={17} className="animate-spin" />
              Memeriksa...
            </>
          ) : (
            <>
              Masuk ke Dashboard
              <ArrowRight size={17} />
            </>
          )}
        </button>
      </form>

      {demoMode ? (
        <>
          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-line" />
            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
              Mode pengembangan
            </span>
            <span className="h-px flex-1 bg-line" />
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
            <p className="text-[11px] font-bold text-amber-900">
              Supabase belum dikonfigurasi
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-amber-800/80">
              Kamu bisa menjelajahi dashboard memakai mode demo. Data materi
              disimpan di berkas lokal <code className="rounded bg-white/70 px-1">.data/db.json</code>.
            </p>
            <form action={demoLoginAction} className="mt-3">
              <input type="hidden" name="next" value={next} />
              <button
                type="submit"
                className={buttonStyles({
                  variant: "amber",
                  size: "md",
                  className: "w-full",
                })}
              >
                <Sparkles size={16} />
                Masuk Mode Demo
              </button>
            </form>
          </div>
        </>
      ) : null}

      <p className="mt-5 text-center text-[10.5px] leading-relaxed text-slate-400">
        Halaman ini hanya untuk pengelola materi. Pengunjung tidak perlu login
        untuk membaca materi atau membuka simulasi.
      </p>
    </div>
  );
}
