import fs from "node:fs/promises";
import path from "node:path";
import { SUPABASE_BUCKET, isSupabaseConfigured } from "./supabase/config";
import { getSupabaseServerClient } from "./supabase/server";
import { slugify } from "./utils";

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "image/avif",
];

export const DEMO_UPLOAD_DIR = path.join(process.cwd(), ".data", "uploads");

export type UploadResult = { url: string } | { error: string };

export function isAllowedImage(file: File) {
  return ALLOWED_TYPES.includes(file.type);
}

/**
 * Stores an uploaded image.
 * - With Supabase configured: uploads to the `materials` storage bucket.
 * - Demo mode: writes to `.data/uploads/<folder>` and serves it through
 *   `/api/uploads/<folder>/<file>`.
 */
export async function saveUpload(
  file: File,
  folder = "umum",
): Promise<UploadResult> {
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Pilih berkas gambar terlebih dahulu." };
  }
  if (!isAllowedImage(file)) {
    return { error: "Berkas harus berupa gambar (JPG, PNG, WebP, GIF, atau SVG)." };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return { error: "Ukuran gambar maksimal 5 MB." };
  }

  const extension =
    file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") ||
    "png";
  const base = slugify(file.name.replace(/\.[^.]+$/, "")) || "gambar";
  const fileName = `${Date.now()}-${base}.${extension}`;

  if (isSupabaseConfigured) {
    const supabase = await getSupabaseServerClient();
    if (!supabase) return { error: "Klien Supabase tidak tersedia." };

    const objectPath = `uploads/${folder}/${fileName}`;
    const { error } = await supabase.storage
      .from(SUPABASE_BUCKET)
      .upload(objectPath, file, { contentType: file.type, upsert: false });

    if (error) return { error: `Gagal mengunggah: ${error.message}` };

    const { data } = supabase.storage
      .from(SUPABASE_BUCKET)
      .getPublicUrl(objectPath);
    return { url: data.publicUrl };
  }

  try {
    const directory = path.join(DEMO_UPLOAD_DIR, folder);
    await fs.mkdir(directory, { recursive: true });
    const bytes = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(path.join(directory, fileName), bytes);
    return { url: `/api/uploads/${folder}/${fileName}` };
  } catch (error) {
    console.error("[upload] demo:", error);
    return {
      error:
        "Gambar gagal disimpan ke penyimpanan lokal. Periksa ruang disk lalu coba lagi.",
    };
  }
}
