import type { Metadata } from "next";
import {
  ArrowLeft,
  BookOpen,
  Clock3,
  GraduationCap,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleReader } from "@/components/article-reader";
import { Badge } from "@/components/ui/badge";
import {
  getMaterialBySlug,
  getMaterials,
  getProfile,
  getTopics,
} from "@/lib/data/store";
import { formatDate, readingTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const material = await getMaterialBySlug(slug);

  if (!material) {
    return { title: "Materi tidak ditemukan" };
  }

  const description =
    material.summary ??
    `Materi Listrik Statis: ${material.title}. Dilengkapi rumus, contoh soal, dan pembahasan.`;

  return {
    title: material.title,
    description,
    alternates: { canonical: `/materi/${material.slug}` },
    openGraph: {
      title: `${material.title} · Maya Olinvia`,
      description,
      type: "article",
      url: `/materi/${material.slug}`,
      publishedTime: material.created_at,
      modifiedTime: material.updated_at,
      authors: ["Maya Olinvia"],
      images: [
        {
          url: "/og-cover.png",
          width: 1200,
          height: 630,
          alt: "Maya Olinvia · Belajar Fisika Listrik Statis",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${material.title} · Maya Olinvia`,
      description,
      images: ["/og-cover.png"],
    },
  };
}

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

export default async function MaterialDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const material = await getMaterialBySlug(slug);

  if (!material) notFound();

  const [materials, profile, topics] = await Promise.all([
    getMaterials(),
    getProfile(),
    getTopics(),
  ]);
  const topic = topics.find((item) => item.id === material.topic_id);
  const topicLabel = topic?.name ?? "Listrik Statis";
  const authorName = profile.full_name || "Maya Olinvia";
  const authorInitials = initialsOf(authorName);

  const chapters = materials.map((item) => ({
    title: item.title,
    slug: item.slug,
    order_index: item.order_index,
  }));
  const index = materials.findIndex((item) => item.slug === material.slug);
  const prev = index > 0 ? chapters[index - 1] : null;
  const next =
    index >= 0 && index < chapters.length - 1 ? chapters[index + 1] : null;

  return (
    <>
      <section className="relative overflow-hidden border-b border-line bg-white">
        <div className="pointer-events-none absolute inset-0 surface-grid opacity-30 [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)]" />
        <div className="pointer-events-none absolute right-8 top-1/2 hidden -translate-y-1/2 select-none font-mono text-[11rem] font-extrabold leading-none text-brand-50 lg:block">
          {String(material.order_index).padStart(2, "0")}
        </div>

        <div className="container-page relative py-8 sm:py-11">
          <nav className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-slate-400">
            <Link href="/" className="transition hover:text-brand-600">
              Beranda
            </Link>
            <span>/</span>
            <Link href="/materi" className="transition hover:text-brand-600">
              Materi
            </Link>
            <span>/</span>
            <span className="max-w-[16rem] truncate text-slate-600">
              {material.title}
            </span>
          </nav>

          <div className="mt-5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="brand">
                <BookOpen size={12} />
                Bab {material.order_index}
              </Badge>
              <Badge variant="amber">{topicLabel}</Badge>
              <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-slate-400">
                <Clock3 size={11} />
                {readingTime(material.content_markdown)} menit baca
              </span>
            </div>

            <h1 className="mt-4 text-3xl font-extrabold leading-[1.12] tracking-[-0.035em] text-ink sm:text-4xl lg:text-[2.75rem]">
              {material.title}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-[15px]">
              {material.summary}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11.5px] font-semibold text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                {profile.avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={profile.avatar_url}
                    alt=""
                    width={24}
                    height={24}
                    className="h-6 w-6 rounded-full object-cover object-[50%_28%] ring-1 ring-brand-100"
                  />
                ) : (
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-[9px] font-extrabold text-white">
                    {authorInitials}
                  </span>
                )}
                {authorName}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <GraduationCap size={13} className="text-brand-500" />
                {profile.department}
              </span>
              <span>Diperbarui {formatDate(material.updated_at, true)}</span>
            </div>
          </div>
        </div>
      </section>

      <ArticleReader
        content={material.content_markdown}
        chapters={chapters}
        currentSlug={material.slug}
        prev={prev}
        next={next}
      />

      <div className="container-page pb-14">
        <div className="no-print flex flex-col items-start justify-between gap-4 rounded-2xl border border-brand-100 bg-gradient-to-r from-brand-50 via-white to-amber-50 px-5 py-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <Sparkles size={18} className="text-amber-500" />
            <p className="text-[12.5px] font-semibold text-slate-600">
              Sudah selesai membaca? Praktikkan konsepnya di laboratorium
              virtual.
            </p>
          </div>
          <Link
            href="/simulasi"
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3.5 py-2 text-[12px] font-bold text-white shadow-sm transition hover:bg-brand-700"
          >
            Buka Simulasi
            <ArrowLeft size={13} className="rotate-180" />
          </Link>
        </div>
      </div>
    </>
  );
}
