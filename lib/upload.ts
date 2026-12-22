import fs from "node:fs/promises";
import path from "node:path";
import { SUPABASE_BUCKET, isSupabaseConfigured } from "./supabase/config";
import { getSupabaseServerClient } from "./supabase/server";
import { slugify } from "./utils";

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

const MIME_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};

export const DEMO_UPLOAD_DIR = path.join(process.cwd(), ".data", "uploads");

export type UploadResult = { url: string } | { error: string };

export function isAllowedImage(file: File) {
  return Object.hasOwn(MIME_EXTENSIONS, file.type);
}

function startsWith(bytes: Uint8Array, signature: number[], offset = 0) {
  return signature.every((value, index) => bytes[offset + index] === value);
}

/** Checks the stored bytes match the declared image type. */
function matchesImageSignature(bytes: Uint8Array, mime: string) {
  switch (mime) {
    case "image/jpeg":
      return startsWith(bytes, [0xff, 0xd8, 0xff]);
    case "image/png":
      return startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    case "image/gif":
      return startsWith(bytes, [0x47, 0x49, 0x46, 0x38]);
    case "image/webp":
      return (
        startsWith(bytes, [0x52, 0x49, 0x46, 0x46]) &&
        startsWith(bytes, [0x57, 0x45, 0x42, 0x50], 8)
      );
    case "image/avif": {
      if (!startsWith(bytes, [0x66, 0x74, 0x79, 0x70], 4)) return false;
      const brand = String.fromCharCode(...bytes.slice(8, 12));
      return ["avif", "avis", "mif1", "msf1"].includes(brand);
    }
    default:
      return false;
  }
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
    return {
      error: "Berkas harus berupa gambar JPG, PNG, WebP, GIF, atau AVIF.",
    };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return { error: "Ukuran gambar maksimal 5 MB." };
  }

  let bytes: Uint8Array;
  try {
    bytes = new Uint8Array(await file.arrayBuffer());
  } catch {
    return { error: "Berkas gambar tidak dapat dibaca. Coba pilih ulang." };
  }
  if (!matchesImageSignature(bytes, file.type)) {
    return {
      error:
        "Isi berkas tidak cocok dengan format gambarnya. Gunakan gambar asli JPG, PNG, WebP, GIF, atau AVIF.",
    };
  }

  const safeFolder = slugify(folder) || "umum";
  const extension = MIME_EXTENSIONS[file.type];
  const base = slugify(file.name.replace(/\.[^.]+$/, "")) || "gambar";
  const fileName = `${Date.now()}-${base}.${extension}`;

  if (isSupabaseConfigured) {
    const supabase = await getSupabaseServerClient();
    if (!supabase) return { error: "Klien Supabase tidak tersedia." };

    const objectPath = `uploads/${safeFolder}/${fileName}`;
    const { error } = await supabase.storage
      .from(SUPABASE_BUCKET)
      .upload(objectPath, bytes, { contentType: file.type, upsert: false });

    if (error) return { error: `Gagal mengunggah: ${error.message}` };

    const { data } = supabase.storage
      .from(SUPABASE_BUCKET)
      .getPublicUrl(objectPath);
    return { url: data.publicUrl };
  }

  try {
    const directory = path.join(DEMO_UPLOAD_DIR, safeFolder);
    await fs.mkdir(directory, { recursive: true });
    await fs.writeFile(path.join(directory, fileName), bytes);
    return { url: `/api/uploads/${safeFolder}/${fileName}` };
  } catch (error) {
    console.error("[upload] demo:", error);
    return {
      error:
        "Gambar gagal disimpan ke penyimpanan lokal. Periksa ruang disk lalu coba lagi.",
    };
  }
}
