"use client";

import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Loader2,
  Save,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { saveProfileAction, type ProfileState } from "@/app/admin/actions";
import { buttonStyles } from "@/components/ui/button";
import { FieldHint, Input, Label, Textarea } from "@/components/ui/field";
import type { Profile } from "@/lib/types";

const initialState: ProfileState = {};

const ALLOWED_AVATAR_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
];
const MAX_AVATAR_BYTES = 5 * 1024 * 1024;

function isPreviewableAvatar(value: string) {
  if (!value) return false;
  if (value.startsWith("/")) {
    return !value.startsWith("//") && !value.startsWith("/\\");
  }
  return /^https?:\/\//i.test(value);
}

function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "MO"
  );
}

export function ProfileEditor({ profile }: { profile: Profile }) {
  const [state, formAction, pending] = useActionState(
    saveProfileAction,
    initialState,
  );

  const [name, setName] = useState(profile.full_name);
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url ?? "");
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [removeAvatar, setRemoveAvatar] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (filePreview) URL.revokeObjectURL(filePreview);
    };
  }, [filePreview]);

  // Unsafe schemes (e.g. "javascript:") never reach the <img> preview; the
  // server action rejects them with a clear message on submit.
  const preview =
    filePreview ?? (removeAvatar || !isPreviewableAvatar(avatarUrl) ? "" : avatarUrl);

  // Removes a previously picked file so it is not submitted after the admin
  // switches to a URL, toggles "hapus foto", or picks an invalid file.
  const clearSelectedFile = () => {
    if (filePreview) URL.revokeObjectURL(filePreview);
    setFilePreview(null);
    setFileName(null);
    setFileError(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
      clearSelectedFile();
      setFileError("Format foto harus JPG, PNG, WebP, GIF, atau AVIF.");
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      clearSelectedFile();
      setFileError("Ukuran foto maksimal 5 MB.");
      return;
    }
    if (filePreview) URL.revokeObjectURL(filePreview);
    setFilePreview(URL.createObjectURL(file));
    setFileName(file.name);
    setFileError(null);
    setRemoveAvatar(false);
  };

  return (
    <form action={formAction}>
      <div className="flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1 text-[10.5px] font-bold text-slate-400 transition hover:text-brand-600"
          >
            ← Kembali ke dashboard
          </Link>
          <h1 className="mt-2 text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-3xl">
            Profil pemilik website
          </h1>
          <p className="mt-1.5 max-w-xl text-[12.5px] leading-relaxed text-muted">
            Foto dan identitas ini tampil di beranda: kartu portofolio, lencana
            identitas pada hero, serta sapaan dashboard.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/"
            target="_blank"
            className={buttonStyles({ variant: "secondary", size: "md" })}
          >
            Lihat beranda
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
                Simpan profil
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

      <div className="mt-6 grid gap-5 lg:grid-cols-[19rem_minmax(0,1fr)]">
        {/* Photo */}
        <div className="rounded-2xl border border-line bg-white p-5 shadow-soft">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
            Foto profil
          </p>

          <div className="relative mx-auto mt-4 w-fit">
            <div className="absolute -inset-2 rounded-[2rem] bg-gradient-to-br from-brand-200/60 to-amber-200/60 blur-md" />
            <div className="relative grid aspect-[3/4] w-40 place-items-center overflow-hidden rounded-2xl border-4 border-white bg-gradient-to-br from-brand-500 to-brand-800 shadow-lift ring-1 ring-brand-100">
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={preview}
                  alt={`Foto ${name || "pemilik website"}`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-4xl font-extrabold tracking-tight text-white/90">
                  {initials(name)}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="absolute -bottom-1 right-0 grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-brand-700 shadow-lift transition hover:bg-brand-50"
              aria-label="Pilih foto profil"
              title="Pilih foto profil"
            >
              <Camera size={17} />
            </button>
          </div>

          <input
            ref={fileRef}
            type="file"
            name="avatar_file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
            className="hidden"
            onChange={(event) => handleFile(event.target.files?.[0])}
          />

          <div className="mt-5 space-y-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className={buttonStyles({
                variant: "secondary",
                size: "sm",
                className: "w-full",
              })}
            >
              <Upload size={14} />
              {fileName ? "Ganti berkas" : "Unggah foto"}
            </button>
            <p className="text-center text-[10px] leading-relaxed text-slate-400">
              JPG, PNG, WebP, atau GIF · maksimal 5 MB · disarankan potret 3:4
              (mis. 720×960 px)
            </p>
            {fileError ? (
              <p
                role="alert"
                className="flex items-start justify-center gap-1.5 rounded-lg bg-red-50 px-2 py-1.5 text-center text-[10px] font-semibold text-red-700"
              >
                <AlertCircle size={11} className="mt-0.5 shrink-0" />
                {fileError}
              </p>
            ) : null}
            {fileName ? (
              <div className="flex items-center justify-between gap-2 rounded-lg bg-emerald-50 px-2 py-1.5">
                <p className="min-w-0 truncate text-[10px] font-semibold text-emerald-700">
                  {fileName}
                </p>
                <button
                  type="button"
                  onClick={clearSelectedFile}
                  className="inline-flex shrink-0 items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[10px] font-bold text-emerald-800 transition hover:bg-emerald-100"
                  title="Batalkan berkas yang dipilih dan gunakan foto dari tautan"
                >
                  <X size={11} />
                  Batalkan
                </button>
              </div>
            ) : null}
          </div>

          {avatarUrl && !filePreview ? (
            <label className="mt-4 flex items-start gap-2 rounded-xl border border-line bg-canvas px-3 py-2.5 text-[11px] font-medium text-slate-600">
              <input
                type="checkbox"
                name="remove_avatar"
                checked={removeAvatar}
                onChange={(event) => {
                  clearSelectedFile();
                  setRemoveAvatar(event.target.checked);
                }}
                className="mt-0.5 h-3.5 w-3.5 rounded border-line text-brand-600"
              />
              <span className="flex items-start gap-1.5">
                <Trash2 size={12} className="mt-0.5 shrink-0 text-slate-400" />
                Hapus foto dan pakai inisial nama
              </span>
            </label>
          ) : null}

          <div className="mt-4 border-t border-line pt-4">
            <Label htmlFor="avatar_url" className="text-[11.5px]">
              Atau tempel tautan foto
            </Label>
            <Input
              id="avatar_url"
              name="avatar_url"
              value={avatarUrl}
              onChange={(event) => {
                clearSelectedFile();
                setRemoveAvatar(false);
                setAvatarUrl(event.target.value);
              }}
              placeholder="https://…/foto.jpg"
              className="h-9 text-[11.5px]"
            />
            <FieldHint className="text-[10px]">
              Berguna bila foto sudah dihosting di tempat lain. Mengetik tautan
              menggantikan berkas yang dipilih; tekan Batalkan pada nama berkas
              untuk batal mengunggah.
            </FieldHint>
          </div>
        </div>

        {/* Identity */}
        <div className="rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
            Identitas akademik
          </p>

          <div className="mt-4 space-y-4">
            <div>
              <Label htmlFor="full_name">Nama lengkap</Label>
              <Input
                id="full_name"
                name="full_name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Maya Olinvia"
                required
              />
            </div>

            <div>
              <Label htmlFor="role_title">Peran / jabatan</Label>
              <Input
                id="role_title"
                name="role_title"
                defaultValue={profile.role_title}
                placeholder="Mahasiswa Pendidikan Fisika"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="department">Program studi</Label>
                <Input
                  id="department"
                  name="department"
                  defaultValue={profile.department}
                  placeholder="Program Studi Pendidikan Fisika"
                />
              </div>
              <div>
                <Label htmlFor="faculty">Fakultas</Label>
                <Input
                  id="faculty"
                  name="faculty"
                  defaultValue={profile.faculty}
                  placeholder="Fakultas Ilmu Pendidikan"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="university">Universitas</Label>
              <Input
                id="university"
                name="university"
                defaultValue={profile.university}
                placeholder="Universitas Nurul Huda"
              />
            </div>

            <div>
              <Label htmlFor="bio">Bio singkat</Label>
              <Textarea
                id="bio"
                name="bio"
                defaultValue={profile.bio ?? ""}
                rows={4}
                placeholder="Ceritakan singkat latar belakang dan misi mengajar Anda."
              />
              <FieldHint>
                Muncul pada kartu profil di beranda. Kosongkan untuk memakai
                teks bawaan.
              </FieldHint>
            </div>
          </div>

          <div className="mt-5 flex items-start gap-2 rounded-xl border border-brand-100 bg-brand-50/60 px-3.5 py-3 text-[11px] leading-relaxed text-brand-900">
            <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-brand-600" />
            <p>
              Setelah disimpan, foto langsung dipakai di{" "}
              <strong className="font-bold">beranda</strong> (kartu portofolio
              dan lencana hero) serta avatar dashboard admin.
            </p>
          </div>
        </div>
      </div>
    </form>
  );
}
