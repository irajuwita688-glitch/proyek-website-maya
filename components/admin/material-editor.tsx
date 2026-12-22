"use client";

import {
  AlertCircle,
  ArrowLeft,
  Braces,
  Eye,
  Image as ImageIcon,
  Lightbulb,
  Loader2,
  PenLine,
  Save,
  Sigma,
  Sparkles,
  Table,
  Upload,
} from "lucide-react";
import Link from "next/link";
import {
  useActionState,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import {
  saveMaterialAction,
  uploadImageAction,
  type EditorState,
} from "@/app/admin/actions";
import { MarkdownMathRenderer } from "@/components/math/markdown-math-renderer";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/field";
import { Toggle } from "@/components/ui/toggle";
import type { Material, Topic } from "@/lib/types";
import { cn, slugify } from "@/lib/utils";

type MaterialEditorProps = {
  material?: Material | null;
  topics: Topic[];
  nextOrder: number;
  demoMode: boolean;
};

const SNIPPETS = {
  inline: {
    label: "Rumus inline",
    before: "$E = k\\frac{|q|}{r^2}$",
    after: "",
    icon: Sigma,
    hint: "Rumus di dalam paragraf",
  },
  block: {
    label: "Rumus blok",
    before: "\n\n$$\nE = k\\frac{|q|}{r^2}\n$$\n\n",
    after: "",
    icon: Braces,
    hint: "Rumus di baris sendiri",
  },
  solution: {
    label: "Pembahasan",
    before: "\n\n:::pembahasan Pembahasan\nTulis langkah penyelesaian di sini.\n:::\n\n",
    after: "",
    icon: Lightbulb,
    hint: "Accordion jawaban",
  },
  table: {
    label: "Tabel",
    before:
      "\n\n| Besaran | Simbol | Satuan |\n| :--- | :--- | :--- |\n| Muatan | $q$ | C |\n| Jarak | $r$ | m |\n\n",
    after: "",
    icon: Table,
    hint: "Tabel ringkas",
  },
} as const;

export function MaterialEditor({
  material,
  topics,
  nextOrder,
  demoMode,
}: MaterialEditorProps) {
  const editing = Boolean(material);
  const [state, formAction, pending] = useActionState<EditorState, FormData>(
    saveMaterialAction,
    {},
  );

  const [title, setTitle] = useState(material?.title ?? "");
  const [slug, setSlug] = useState(material?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(material));
  const [summary, setSummary] = useState(material?.summary ?? "");
  const [content, setContent] = useState(material?.content_markdown ?? "");
  const [topicId, setTopicId] = useState(material?.topic_id ?? topics[0]?.id ?? "");
  const [newTopic, setNewTopic] = useState("");
  const [orderIndex, setOrderIndex] = useState(
    String(material?.order_index ?? nextOrder),
  );
  const [published, setPublished] = useState(
    material?.is_published ?? true,
  );
  const [view, setView] = useState<"tulis" | "pratinjau">("tulis");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const formRef = useRef<HTMLFormElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const baselineTopicId = material?.topic_id ?? topics[0]?.id ?? "";
  const baselineOrder = String(material?.order_index ?? nextOrder);
  const baselinePublished = material?.is_published ?? true;
  const dirty =
    title !== (material?.title ?? "") ||
    slug !== (material?.slug ?? "") ||
    summary !== (material?.summary ?? "") ||
    content !== (material?.content_markdown ?? "") ||
    topicId !== baselineTopicId ||
    newTopic.trim() !== "" ||
    orderIndex !== baselineOrder ||
    published !== baselinePublished;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        if (!pending) formRef.current?.requestSubmit();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [pending]);

  useEffect(() => {
    if (!dirty || pending) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty, pending]);

  const handleTitleChange = (value: string) => {
    setTitle(value);
    if (!slugTouched) setSlug(slugify(value));
  };

  const insertSnippet = (before: string, after = "") => {
    const textarea = textareaRef.current;
    if (!textarea) {
      setContent((current) => current + before + after);
      return;
    }
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = content.slice(start, end);
    const next =
      content.slice(0, start) + before + selected + after + content.slice(end);
    setContent(next);
    requestAnimationFrame(() => {
      textarea.focus();
      const cursor = start + before.length + selected.length;
      textarea.setSelectionRange(cursor, cursor);
    });
  };

  const handleUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const result = await uploadImageAction(formData);
      if (result.error) {
        setUploadError(result.error);
      } else if (result.url) {
        insertSnippet(`\n\n![${file.name}](${result.url})\n\n`);
      }
    } catch {
      setUploadError("Gagal mengunggah gambar. Coba lagi.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <form ref={formRef} action={formAction}>
      {material ? <input type="hidden" name="id" value={material.id} /> : null}

      <div className="flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1 text-[10.5px] font-bold text-slate-400 transition hover:text-brand-600"
          >
            <ArrowLeft size={12} />
            Kembali ke dashboard
          </Link>
          <h1 className="mt-2 text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-3xl">
            {editing ? "Edit materi" : "Tulis materi baru"}
          </h1>
          <p className="mt-1.5 max-w-xl text-[12.5px] leading-relaxed text-muted">
            {editing
              ? "Perbarui isi materi, rumus, atau status publikasinya."
              : "Susun materi dengan Markdown dan LaTeX. Pratinjau di sebelah kanan diperbarui saat kamu menulis."}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin"
            className={buttonStyles({ variant: "secondary", size: "md" })}
          >
            Batal
          </Link>
          <button
            type="submit"
            disabled={pending}
            className={buttonStyles({
              size: "md",
              className: "disabled:opacity-70",
            })}
          >
            {pending ? (
              <>
                <Loader2 size={15} className="animate-spin" />
                Menyimpan...
              </>
            ) : (
              <>
                <Save size={15} />
                {editing ? "Simpan perubahan" : "Simpan materi"}
              </>
            )}
          </button>
        </div>
      </div>

      {state.error ? (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-[12px] font-medium leading-relaxed text-red-700"
        >
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          {state.error}
        </div>
      ) : null}

      <div className="mt-5 flex gap-1 rounded-xl border border-line bg-white p-1 xl:hidden">
        <button
          type="button"
          onClick={() => setView("tulis")}
          className={cn(
            "flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-[11.5px] font-bold transition",
            view === "tulis"
              ? "bg-brand-600 text-white"
              : "text-slate-500 hover:bg-slate-50",
          )}
        >
          <PenLine size={13} />
          Tulis
        </button>
        <button
          type="button"
          onClick={() => setView("pratinjau")}
          className={cn(
            "flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-[11.5px] font-bold transition",
            view === "pratinjau"
              ? "bg-brand-600 text-white"
              : "text-slate-500 hover:bg-slate-50",
          )}
        >
          <Eye size={13} />
          Pratinjau
        </button>
      </div>

      <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-5 xl:grid-cols-2">
        <div
          className={cn(
            "min-w-0 space-y-5",
            view === "pratinjau" ? "hidden xl:block" : "block",
          )}
        >
          <div className="rounded-2xl border border-line bg-white p-4 shadow-soft sm:p-5">
            <div className="mb-4 flex items-center gap-2">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-brand-50 text-brand-600">
                <PenLine size={13} />
              </span>
              <h2 className="text-[12.5px] font-extrabold text-ink">
                Informasi materi
              </h2>
            </div>

            <div className="space-y-3.5">
              <div>
                <Label htmlFor="title">Judul materi</Label>
                <Input
                  id="title"
                  name="title"
                  value={title}
                  onChange={(event) => handleTitleChange(event.target.value)}
                  placeholder="Contoh: Hukum Coulomb"
                  required
                  maxLength={120}
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <Label htmlFor="slug" className="mb-0">
                    Slug URL
                  </Label>
                  <button
                    type="button"
                    onClick={() => {
                      setSlug(slugify(title));
                      setSlugTouched(false);
                    }}
                    className="text-[10px] font-bold text-brand-600 hover:underline"
                  >
                    Buat dari judul
                  </button>
                </div>
                <div className="flex items-center overflow-hidden rounded-xl border border-line bg-white focus-within:border-brand-400 focus-within:ring-4 focus-within:ring-brand-100">
                  <span className="border-r border-line bg-canvas px-2.5 py-2.5 text-[11px] font-semibold text-slate-400">
                    /materi/
                  </span>
                  <input
                    id="slug"
                    name="slug"
                    value={slug}
                    onChange={(event) => {
                      setSlug(event.target.value);
                      setSlugTouched(true);
                    }}
                    placeholder="hukum-coulomb"
                    className="h-10 min-w-0 flex-1 border-0 bg-transparent px-2.5 text-[12px] font-medium text-ink focus:outline-none"
                  />
                </div>
                <p className="mt-1.5 text-[10px] text-slate-400">
                  Gunakan huruf kecil dan tanda hubung. Slug harus unik.
                </p>
              </div>

              <div>
                <Label htmlFor="summary">Ringkasan singkat</Label>
                <Textarea
                  id="summary"
                  name="summary"
                  value={summary}
                  onChange={(event) => setSummary(event.target.value)}
                  placeholder="Satu atau dua kalimat yang muncul di daftar materi."
                  rows={2}
                  maxLength={280}
                  className="min-h-20 text-[12.5px]"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <Label htmlFor="topic_id">Topik</Label>
                  <Select
                    id="topic_id"
                    name="topic_id"
                    value={topicId}
                    onChange={(event) => setTopicId(event.target.value)}
                  >
                    <option value="">Tanpa topik</option>
                    {topics.map((topic) => (
                      <option key={topic.id} value={topic.id}>
                        {topic.name}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <Label htmlFor="order_index">Nomor urut bab</Label>
                  <Input
                    id="order_index"
                    name="order_index"
                    type="number"
                    min={1}
                    max={99}
                    value={orderIndex}
                    onChange={(event) => setOrderIndex(event.target.value)}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="new_topic_name">Topik baru (opsional)</Label>
                <Input
                  id="new_topic_name"
                  name="new_topic_name"
                  value={newTopic}
                  onChange={(event) => setNewTopic(event.target.value)}
                  placeholder="Misal: Fluida Statis"
                />
                <p className="mt-1.5 text-[10px] leading-relaxed text-slate-400">
                  Isi kolom ini untuk membuat topik di luar Listrik Statis.
                  Topik baru otomatis dipakai materi ini.
                </p>
              </div>

              <Toggle
                name="is_published"
                label="Terbitkan materi"
                description="Jika dimatikan, materi disimpan sebagai draft dan tidak tampil di situs publik."
                checked={published}
                onCheckedChange={setPublished}
              />
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-amber-50 text-amber-600">
                  <Braces size={13} />
                </span>
                <h2 className="text-[12.5px] font-extrabold text-ink">
                  Isi materi
                </h2>
              </div>
              <span className="font-mono text-[9.5px] font-semibold text-slate-400">
                {content.length.toLocaleString("id-ID")} karakter
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1 border-b border-line bg-canvas/50 px-2.5 py-2">
              {Object.entries(SNIPPETS).map(([key, snippet]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => insertSnippet(snippet.before, snippet.after)}
                  title={snippet.hint}
                  className="inline-flex items-center gap-1 rounded-md border border-transparent px-2 py-1.5 text-[10.5px] font-bold text-slate-500 transition hover:border-line hover:bg-white hover:text-brand-700"
                >
                  <snippet.icon size={12} />
                  <span className="hidden sm:inline">{snippet.label}</span>
                </button>
              ))}

              <span className="mx-1 h-4 w-px bg-line" />

              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                onChange={handleUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                title={
                  demoMode
                    ? "Unggah gambar ke penyimpanan lokal demo"
                    : "Unggah gambar ke Supabase Storage"
                }
                className="inline-flex items-center gap-1 rounded-md border border-transparent px-2 py-1.5 text-[10.5px] font-bold text-slate-500 transition hover:border-line hover:bg-white hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {uploading ? (
                  <Loader2 size={12} className="animate-spin" />
                ) : (
                  <Upload size={12} />
                )}
                <span className="hidden sm:inline">
                  {uploading ? "Mengunggah..." : "Gambar"}
                </span>
              </button>
            </div>

            {uploadError ? (
              <div className="flex items-start gap-1.5 border-b border-red-100 bg-red-50 px-3.5 py-2 text-[10.5px] leading-relaxed text-red-700">
                <AlertCircle size={12} className="mt-0.5 shrink-0" />
                {uploadError}
              </div>
            ) : null}

            <textarea
              ref={textareaRef}
              id="content_markdown"
              name="content_markdown"
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder={
                "## Judul bagian\n\nTulis penjelasan di sini. Rumus inline: $F = k\\frac{|q_1 q_2|}{r^2}$.\n\n$$\nE = \\frac{F}{q}\n$$\n\n:::pembahasan Pembahasan\nTulis langkah penyelesaian...\n:::"
              }
              spellCheck={false}
              className="min-h-[30rem] w-full resize-y border-0 bg-white p-4 font-mono text-[12px] leading-[1.75] text-ink placeholder:text-slate-300 focus:outline-none focus:ring-0"
            />

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-canvas/40 px-3.5 py-2 text-[9.5px] font-medium text-slate-400">
              <span className="inline-flex items-center gap-1">
                <Sparkles size={10} className="text-amber-400" />
                Markdown + LaTeX (KaTeX)
              </span>
              <span>
                Gunakan <code>##</code> untuk subjudul dan{" "}
                <code>:::pembahasan</code> untuk accordion jawaban.
              </span>
            </div>
          </div>
        </div>

        <div
          className={cn(
            view === "tulis" ? "hidden xl:block" : "block",
          )}
        >
          <div className="rounded-2xl border border-line bg-white shadow-soft xl:sticky xl:top-24">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-emerald-50 text-emerald-600">
                  <Eye size={13} />
                </span>
                <h2 className="text-[12.5px] font-extrabold text-ink">
                  Pratinjau langsung
                </h2>
              </div>
              <Badge variant="green">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Live
              </Badge>
            </div>

            <div className="scrollbar-slim max-h-[75vh] overflow-y-auto p-5">
              {content.trim() ? (
                <MarkdownMathRenderer content={content} />
              ) : (
                <div className="rounded-xl border border-dashed border-line bg-canvas/60 px-5 py-10 text-center">
                  <ImageIcon
                    size={26}
                    className="mx-auto text-slate-300"
                    strokeWidth={1.5}
                  />
                  <p className="mt-2 text-[12px] font-bold text-slate-500">
                    Pratinjau akan muncul di sini
                  </p>
                  <p className="mt-1 text-[10.5px] leading-relaxed text-slate-400">
                    Mulai menulis di panel editor. Rumus LaTeX dan pembahasan
                    langsung terlihat hasilnya.
                  </p>
                </div>
              )}
            </div>

            <div className="border-t border-line bg-canvas/40 px-4 py-2 text-[9.5px] text-slate-400">
              Pratinjau memakai renderer yang sama dengan halaman publik.
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 shadow-soft sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[10.5px] leading-relaxed text-slate-400">
            {published
              ? "Materi akan langsung tampil di halaman publik setelah disimpan."
              : "Materi disimpan sebagai draft dan tidak akan tampil di halaman publik."}
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-[10px] text-slate-400">
            {dirty ? (
              <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                Ada perubahan belum disimpan.
              </span>
            ) : (
              <span>Belum ada perubahan.</span>
            )}
            <span className="text-slate-300">·</span>
            <span>
              Tekan{" "}
              <kbd className="rounded border border-line bg-canvas px-1 py-0.5 font-mono text-[9px] font-bold text-slate-500">
                Ctrl/⌘ + S
              </kbd>{" "}
              untuk menyimpan.
            </span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/admin"
            className={buttonStyles({ variant: "secondary", size: "md" })}
          >
            Batal
          </Link>
          <button
            type="submit"
            disabled={pending}
            className={buttonStyles({
              size: "md",
              className: "disabled:opacity-70",
            })}
          >
            {pending ? (
              <>
                <Loader2 size={15} className="animate-spin" />
                Menyimpan...
              </>
            ) : (
              <>
                <Save size={15} />
                {editing ? "Simpan perubahan" : "Simpan materi"}
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
