import { ArrowLeft, Compass, SearchX } from "lucide-react";
import Link from "next/link";
import { BrandMark } from "@/components/brand-logo";
import { buttonStyles } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-16">
      <div className="pointer-events-none absolute inset-0 hero-glow" />
      <div className="pointer-events-none absolute inset-0 surface-grid opacity-30 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />

      <div className="relative w-full max-w-md rounded-3xl border border-line bg-white p-8 text-center shadow-lift">
        <div className="mb-4 flex justify-center">
          <BrandMark className="h-12 w-12 rounded-2xl" />
        </div>
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-brand-50 text-brand-600">
          <SearchX size={22} />
        </span>
        <p className="mt-4 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-amber-600">
          Error 404
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-[-0.03em] text-ink">
          Halaman tidak ditemukan
        </h1>
        <p className="mt-2 text-[12.5px] leading-relaxed text-muted">
          Materi yang kamu cari mungkin sudah dipindahkan, masih berupa draft,
          atau alamatnya salah ketik.
        </p>
        <div className="mt-6 flex flex-col gap-2">
          <Link href="/materi" className={buttonStyles({ size: "md" })}>
            <Compass size={15} />
            Jelajahi materi
          </Link>
          <Link
            href="/"
            className={buttonStyles({ variant: "secondary", size: "md" })}
          >
            <ArrowLeft size={15} />
            Kembali ke beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
