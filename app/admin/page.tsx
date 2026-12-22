import {
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Clock3,
  Eye,
  EyeOff,
  FileText,
  FlaskConical,
  FolderTree,
  GraduationCap,
  Layers,
  Pencil,
  Plus,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { togglePublishAction } from "@/app/admin/actions";
import { DeleteMaterialButton } from "@/components/admin/delete-material-button";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { getMaterials, getProfile, getTopics } from "@/lib/data/store";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

const STATUS: Record<
  string,
  { tone: "green" | "red"; title: string; text: string }
> = {
  dibuat: {
    tone: "green",
    title: "Materi berhasil dibuat",
    text: "Materi baru sudah tersimpan dan siap ditampilkan sesuai status publikasinya.",
  },
  diperbarui: {
    tone: "green",
    title: "Perubahan tersimpan",
    text: "Materi berhasil diperbarui. Halaman publik sudah memakai versi terbaru.",
  },
  dihapus: {
    tone: "green",
    title: "Materi dihapus",
    text: "Materi telah dihapus dari daftar. Tindakan ini tidak dapat dibatalkan.",
  },
  gagal: {
    tone: "red",
    title: "Terjadi kesalahan",
    text: "Materi gagal diproses. Periksa koneksi database lalu coba lagi.",
  },
};

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const params = await searchParams;
  const [materials, topics, profile] = await Promise.all([
    getMaterials({ includeDrafts: true }),
    getTopics(),
    getProfile(),
  ]);

  const published = materials.filter((material) => material.is_published);
  const drafts = materials.filter((material) => !material.is_published);
  const sorted = [...materials].sort(
    (a, b) => a.order_index - b.order_index,
  );
  const topicName = new Map(topics.map((topic) => [topic.id, topic.name]));
  const status = params.status ? STATUS[params.status] : undefined;

  const stats = [
    {
      label: "Total materi",
      value: materials.length,
      hint: "termasuk draft",
      icon: FileText,
      tone: "brand",
    },
    {
      label: "Diterbitkan",
      value: published.length,
      hint: "tampil di situs",
      icon: CheckCircle2,
      tone: "green",
    },
    {
      label: "Draft",
      value: drafts.length,
      hint: "belum terlihat",
      icon: EyeOff,
      tone: "amber",
    },
    {
      label: "Topik aktif",
      value: topics.length,
      hint: "kategori materi",
      icon: Layers,
      tone: "slate",
    },
  ] as const;

  const statTone: Record<string, string> = {
    brand: "bg-brand-50 text-brand-600 ring-brand-100",
    green: "bg-emerald-50 text-emerald-600 ring-emerald-100",
    amber: "bg-amber-50 text-amber-600 ring-amber-100",
    slate: "bg-slate-100 text-slate-500 ring-slate-200",
  };

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-brand-600">
            Dashboard pengajar
          </p>
          <h1 className="mt-1.5 text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-3xl">
            Selamat datang, {profile.full_name.split(" ")[0]}.
          </h1>
          <p className="mt-1.5 max-w-xl text-[12.5px] leading-relaxed text-muted">
            Kelola materi Listrik Statis, atur status publikasi, dan siapkan
            bahan ajar untuk kelas.
          </p>
        </div>
        <Link
          href="/admin/materi/baru"
          className={buttonStyles({ size: "md", className: "shrink-0" })}
        >
          <Plus size={16} />
          Tulis materi baru
        </Link>
      </div>

      {status ? (
        <div
          className={`mt-5 flex items-start gap-2.5 rounded-xl border px-4 py-3 text-[12px] leading-relaxed ${
            status.tone === "green"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {status.tone === "green" ? (
            <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
          ) : (
            <FileText size={16} className="mt-0.5 shrink-0" />
          )}
          <p>
            <strong className="font-bold">{status.title}.</strong> {status.text}
          </p>
        </div>
      ) : null}

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-line bg-white p-4 shadow-soft"
          >
            <div className="flex items-center justify-between">
              <span
                className={`grid h-8 w-8 place-items-center rounded-lg ring-1 ${statTone[stat.tone]}`}
              >
                <stat.icon size={15} />
              </span>
            </div>
            <p className="mt-3 text-2xl font-extrabold leading-none tracking-tight text-ink">
              {stat.value}
            </p>
            <p className="mt-1.5 text-[11px] font-bold text-slate-600">
              {stat.label}
            </p>
            <p className="text-[9.5px] font-medium text-slate-400">
              {stat.hint}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div
          id="daftar-materi"
          className="scroll-mt-24 overflow-hidden rounded-2xl border border-line bg-white shadow-soft"
        >
          <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
            <div>
              <h2 className="text-[13px] font-extrabold text-ink">
                Daftar materi
              </h2>
              <p className="mt-0.5 text-[10.5px] text-muted">
                {materials.length} materi · {published.length} terbit ·{" "}
                {drafts.length} draft
              </p>
            </div>
            <Link
              href="/materi"
              target="_blank"
              className="inline-flex items-center gap-1 text-[10.5px] font-bold text-brand-700 hover:underline"
            >
              Lihat publik
              <ArrowUpRight size={12} />
            </Link>
          </div>

          {sorted.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-brand-50 text-brand-500">
                <FileText size={20} />
              </span>
              <p className="mt-3 text-sm font-bold text-ink">
                Belum ada materi
              </p>
              <p className="mt-1 text-xs text-muted">
                Mulai dengan menulis bab pertama Listrik Statis.
              </p>
              <Link
                href="/admin/materi/baru"
                className={buttonStyles({ size: "sm", className: "mt-4" })}
              >
                <Plus size={14} />
                Tulis materi
              </Link>
            </div>
          ) : (
            <>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[620px] text-left">
                  <thead>
                    <tr className="border-b border-line bg-canvas/70 text-[9.5px] font-extrabold uppercase tracking-[0.12em] text-slate-400">
                      <th className="px-5 py-2.5">Materi</th>
                      <th className="px-3 py-2.5">Status</th>
                      <th className="px-3 py-2.5">Topik</th>
                      <th className="px-3 py-2.5">Diperbarui</th>
                      <th className="px-5 py-2.5 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sorted.map((material) => (
                      <tr
                        key={material.id}
                        className="border-b border-line last:border-0 hover:bg-canvas/60"
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-start gap-2.5">
                            <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-md bg-brand-50 font-mono text-[10px] font-extrabold text-brand-700 ring-1 ring-brand-100">
                              {String(material.order_index).padStart(2, "0")}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-[12.5px] font-bold text-ink">
                                {material.title}
                              </p>
                              <p className="mt-0.5 truncate text-[10px] font-medium text-slate-400">
                                /{material.slug}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3.5">
                          <form action={togglePublishAction}>
                            <input
                              type="hidden"
                              name="id"
                              value={material.id}
                            />
                            <input
                              type="hidden"
                              name="publish"
                              value={String(!material.is_published)}
                            />
                            <button
                              type="submit"
                              className="transition hover:opacity-75"
                              title={
                                material.is_published
                                  ? "Klik untuk menyimpan sebagai draft"
                                  : "Klik untuk menerbitkan"
                              }
                            >
                              <Badge
                                variant={
                                  material.is_published ? "green" : "slate"
                                }
                              >
                                {material.is_published ? (
                                  <Eye size={10} />
                                ) : (
                                  <EyeOff size={10} />
                                )}
                                {material.is_published ? "Terbit" : "Draft"}
                              </Badge>
                            </button>
                          </form>
                        </td>
                        <td className="px-3 py-3.5 text-[11px] font-medium text-slate-500">
                          {material.topic_id
                            ? topicName.get(material.topic_id) ?? "Tanpa topik"
                            : "Tanpa topik"}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3.5 text-[10.5px] font-medium text-slate-400">
                          {formatDate(material.updated_at)}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-end gap-1">
                            <Link
                              href={`/admin/materi/${material.id}`}
                              className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition hover:bg-brand-50 hover:text-brand-700"
                              aria-label={`Edit ${material.title}`}
                              title="Edit materi"
                            >
                              <Pencil size={14} />
                            </Link>
                            <DeleteMaterialButton
                              id={material.id}
                              title={material.title}
                            />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="divide-y divide-line md:hidden">
                {sorted.map((material) => (
                  <div key={material.id} className="px-4 py-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-start gap-2.5">
                        <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-md bg-brand-50 font-mono text-[10px] font-extrabold text-brand-700 ring-1 ring-brand-100">
                          {String(material.order_index).padStart(2, "0")}
                        </span>
                        <div className="min-w-0">
                          <p className="text-[12.5px] font-bold leading-snug text-ink">
                            {material.title}
                          </p>
                          <p className="mt-0.5 text-[10px] text-slate-400">
                            {formatDate(material.updated_at)}
                          </p>
                        </div>
                      </div>
                      <Badge
                        variant={material.is_published ? "green" : "slate"}
                      >
                        {material.is_published ? "Terbit" : "Draft"}
                      </Badge>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <form action={togglePublishAction}>
                        <input type="hidden" name="id" value={material.id} />
                        <input
                          type="hidden"
                          name="publish"
                          value={String(!material.is_published)}
                        />
                        <button
                          type="submit"
                          className="text-[10.5px] font-bold text-brand-700"
                        >
                          {material.is_published
                            ? "Jadikan draft"
                            : "Terbitkan"}
                        </button>
                      </form>
                      <div className="flex items-center gap-1">
                        <Link
                          href={`/admin/materi/${material.id}`}
                          className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[10.5px] font-bold text-slate-500"
                        >
                          <Pencil size={12} />
                          Edit
                        </Link>
                        <DeleteMaterialButton
                          id={material.id}
                          title={material.title}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-line bg-white p-5 shadow-soft">
            <div className="flex items-center gap-3">
              {profile.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.avatar_url}
                  alt={`Foto ${profile.full_name}`}
                  className="h-11 w-11 shrink-0 rounded-full object-cover object-[50%_28%] ring-2 ring-brand-100"
                />
              ) : (
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-[12px] font-extrabold text-white shadow-sm">
                  MO
                </span>
              )}
              <div className="min-w-0">
                <p className="truncate text-[13px] font-extrabold text-ink">
                  {profile.full_name}
                </p>
                <p className="text-[10.5px] font-semibold text-brand-600">
                  {profile.role_title}
                </p>
              </div>
            </div>
            <dl className="mt-4 space-y-2 text-[10.5px]">
              <div className="flex items-start gap-2 text-slate-500">
                <GraduationCap size={13} className="mt-0.5 shrink-0 text-brand-500" />
                <div>
                  <dt className="sr-only">Program studi</dt>
                  <dd>{profile.department}</dd>
                  <dd className="text-slate-400">{profile.faculty}</dd>
                  <dd className="font-semibold text-slate-600">
                    {profile.university}
                  </dd>
                </div>
              </div>
            </dl>
            <Link
              href="/admin/profil"
              className="mt-3 flex items-center justify-center gap-1.5 rounded-lg border border-line bg-canvas px-2.5 py-2 text-[10.5px] font-bold text-slate-600 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
            >
              <Pencil size={12} />
              Ubah foto &amp; profil
            </Link>
          </div>

          <div className="rounded-2xl border border-line bg-white p-4 shadow-soft">
            <p className="text-[9.5px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
              Akses cepat
            </p>
            <div className="mt-3 space-y-1">
              <Link
                href="/admin/materi/baru"
                className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[11.5px] font-bold text-slate-600 transition hover:bg-brand-50 hover:text-brand-700"
              >
                <span className="grid h-7 w-7 place-items-center rounded-md bg-brand-50 text-brand-600">
                  <Plus size={13} />
                </span>
                Tulis materi baru
              </Link>
              <Link
                href="/admin/profil"
                className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[11.5px] font-bold text-slate-600 transition hover:bg-brand-50 hover:text-brand-700"
              >
                <span className="grid h-7 w-7 place-items-center rounded-md bg-brand-50 text-brand-600">
                  <GraduationCap size={13} />
                </span>
                Ubah profil &amp; foto
              </Link>
              <Link
                href="/materi"
                target="_blank"
                className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[11.5px] font-bold text-slate-600 transition hover:bg-brand-50 hover:text-brand-700"
              >
                <span className="grid h-7 w-7 place-items-center rounded-md bg-slate-100 text-slate-500">
                  <BookOpen size={13} />
                </span>
                Buka halaman materi
              </Link>
              <Link
                href="/simulasi"
                target="_blank"
                className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[11.5px] font-bold text-slate-600 transition hover:bg-brand-50 hover:text-brand-700"
              >
                <span className="grid h-7 w-7 place-items-center rounded-md bg-amber-50 text-amber-600">
                  <FlaskConical size={13} />
                </span>
                Cek simulasi virtual
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-white p-4 shadow-soft">
            <div className="flex items-center justify-between">
              <p className="text-[9.5px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
                Topik
              </p>
              <FolderTree size={13} className="text-slate-300" />
            </div>
            <div className="mt-3 space-y-3">
              {topics.map((topic) => {
                const total = materials.filter(
                  (material) => material.topic_id === topic.id,
                ).length;
                const live = materials.filter(
                  (material) =>
                    material.topic_id === topic.id && material.is_published,
                ).length;
                const percent = total > 0 ? (live / total) * 100 : 0;
                return (
                  <div key={topic.id}>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-slate-600">
                        {topic.name}
                      </span>
                      <span className="font-mono text-[9.5px] text-slate-400">
                        {live}/{total}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-brand-500"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
              {topics.length === 0 ? (
                <p className="text-[10.5px] text-slate-400">
                  Belum ada topik. Buat topik baru saat menulis materi.
                </p>
              ) : null}
            </div>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-4">
            <p className="flex items-center gap-1.5 text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-amber-700">
              <Sparkles size={11} />
              Sintaks pembahasan
            </p>
            <pre className="mt-2 overflow-x-auto rounded-lg bg-white/80 p-2.5 font-mono text-[9.5px] leading-relaxed text-amber-900 ring-1 ring-amber-100">
              {":::pembahasan Pembahasan\nLangkah penyelesaian...\n:::"}
            </pre>
            <p className="mt-2 text-[10px] leading-relaxed text-amber-900/70">
              Rumus inline memakai <code>$...$</code>, rumus blok memakai{" "}
              <code>$$...$$</code>. Blok pembahasan otomatis menjadi accordion.
            </p>
          </div>

          <p className="flex items-center gap-1.5 px-1 text-[9.5px] text-slate-400">
            <Clock3 size={11} />
            Perubahan langsung tampil setelah disimpan.
          </p>
        </div>
      </div>
    </div>
  );
}
