"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import {
  StoreError,
  deleteMaterial,
  getMaterialById,
  saveMaterial,
  setMaterialPublished,
  updateProfile,
} from "@/lib/data/store";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { MaterialInput } from "@/lib/types";
import { saveUpload } from "@/lib/upload";
import { slugify } from "@/lib/utils";

export type EditorState = {
  error?: string;
};

export type ProfileState = {
  error?: string;
};

const LIMITS = {
  title: 160,
  summary: 400,
  content: 200_000,
  topicName: 80,
  fullName: 120,
  roleTitle: 120,
  department: 140,
  faculty: 140,
  university: 160,
  bio: 1200,
  avatarUrl: 2048,
} as const;

function revalidateAll(slug?: string) {
  revalidatePath("/", "layout");
  revalidatePath("/materi");
  revalidatePath("/simulasi");
  revalidatePath("/admin");
  revalidatePath("/admin/profil");
  if (slug) revalidatePath(`/materi/${slug}`);
}

function isSafeAvatarUrl(value: string) {
  if (value.length > LIMITS.avatarUrl) return false;
  if (/[\s\u0000-\u001f]/.test(value)) return false;
  if (value.startsWith("/")) {
    return !value.startsWith("//") && !value.startsWith("/\\");
  }
  return /^https?:\/\//i.test(value);
}

export async function saveMaterialAction(
  _previous: EditorState,
  formData: FormData,
): Promise<EditorState> {
  await requireAdmin("/admin");

  const id = String(formData.get("id") ?? "").trim() || undefined;
  const title = String(formData.get("title") ?? "").trim();
  const summary = String(formData.get("summary") ?? "").trim();
  const content = String(formData.get("content_markdown") ?? "");
  const rawSlug = String(formData.get("slug") ?? "").trim();
  const topicId = String(formData.get("topic_id") ?? "").trim() || null;
  const newTopicName = String(formData.get("new_topic_name") ?? "").trim();
  const rawOrder = String(formData.get("order_index") ?? "").trim();
  const orderIndex = rawOrder === "" ? 1 : Number(rawOrder);
  const isPublished = formData.get("is_published") === "on";

  if (!title) return { error: "Judul materi wajib diisi." };
  if (title.length > LIMITS.title) {
    return {
      error: `Judul materi maksimal ${LIMITS.title} karakter.`,
    };
  }
  if (!content.trim()) return { error: "Isi materi belum ditulis." };
  if (content.length > LIMITS.content) {
    return {
      error: `Isi materi terlalu panjang (maksimal ${LIMITS.content.toLocaleString("id-ID")} karakter).`,
    };
  }
  if (summary.length > LIMITS.summary) {
    return {
      error: `Ringkasan maksimal ${LIMITS.summary} karakter.`,
    };
  }
  if (newTopicName.length > LIMITS.topicName) {
    return {
      error: `Nama topik baru maksimal ${LIMITS.topicName} karakter.`,
    };
  }
  if (
    !Number.isInteger(orderIndex) ||
    orderIndex < 1 ||
    orderIndex > 99
  ) {
    return {
      error: "Nomor urut bab harus berupa angka bulat antara 1 dan 99.",
    };
  }

  const slug = slugify(rawSlug || title);
  if (!slug) {
    return { error: "Slug tidak valid. Gunakan huruf, angka, atau tanda hubung." };
  }

  const input: MaterialInput = {
    title,
    slug,
    summary,
    content_markdown: content,
    order_index: orderIndex,
    is_published: isPublished,
    topic_id: newTopicName ? null : topicId,
    new_topic_name: newTopicName || undefined,
  };

  let previousSlug: string | null = null;
  if (id) {
    try {
      previousSlug = (await getMaterialById(id))?.slug ?? null;
    } catch {
      // Only used to clear the old URL from the cache; safe to ignore.
    }
  }

  try {
    await saveMaterial(input, id);
  } catch (error) {
    console.error("[admin] saveMaterial:", error);
    return {
      error:
        error instanceof StoreError
          ? error.message
          : "Materi gagal disimpan. Coba lagi atau periksa koneksi database.",
    };
  }

  revalidateAll(slug);
  if (previousSlug && previousSlug !== slug) revalidateAll(previousSlug);
  redirect(`/admin?status=${id ? "diperbarui" : "dibuat"}`);
}

export async function deleteMaterialAction(formData: FormData) {
  await requireAdmin("/admin");
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  try {
    await deleteMaterial(id);
  } catch (error) {
    console.error("[admin] deleteMaterial:", error);
    redirect("/admin?status=gagal");
  }

  revalidateAll();
  redirect("/admin?status=dihapus");
}

export async function togglePublishAction(formData: FormData) {
  await requireAdmin("/admin");
  const id = String(formData.get("id") ?? "");
  const publish = formData.get("publish") === "true";
  if (!id) return;

  try {
    await setMaterialPublished(id, publish);
  } catch (error) {
    console.error("[admin] togglePublish:", error);
    redirect("/admin?status=gagal");
  }

  revalidateAll();
}

export async function uploadImageAction(
  formData: FormData,
): Promise<{ url?: string; error?: string }> {
  await requireAdmin("/admin");

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return { error: "Pilih berkas gambar terlebih dahulu." };
  }

  const result = await saveUpload(file, "materi");
  if ("error" in result) return { error: result.error };

  return { url: result.url };
}

export async function saveProfileAction(
  _previous: ProfileState,
  formData: FormData,
): Promise<ProfileState> {
  await requireAdmin("/admin/profil");

  const fullName = String(formData.get("full_name") ?? "").trim();
  const roleTitle = String(formData.get("role_title") ?? "").trim();
  const department = String(formData.get("department") ?? "").trim();
  const faculty = String(formData.get("faculty") ?? "").trim();
  const university = String(formData.get("university") ?? "").trim();
  const bio = String(formData.get("bio") ?? "").trim();
  const removeAvatar = formData.get("remove_avatar") === "on";
  let avatarUrl = String(formData.get("avatar_url") ?? "").trim() || null;

  if (!fullName) {
    return { error: "Nama lengkap wajib diisi." };
  }
  if (fullName.length > LIMITS.fullName) {
    return { error: `Nama lengkap maksimal ${LIMITS.fullName} karakter.` };
  }
  if (roleTitle.length > LIMITS.roleTitle) {
    return { error: `Peran / jabatan maksimal ${LIMITS.roleTitle} karakter.` };
  }
  if (department.length > LIMITS.department) {
    return { error: `Program studi maksimal ${LIMITS.department} karakter.` };
  }
  if (faculty.length > LIMITS.faculty) {
    return { error: `Fakultas maksimal ${LIMITS.faculty} karakter.` };
  }
  if (university.length > LIMITS.university) {
    return { error: `Universitas maksimal ${LIMITS.university} karakter.` };
  }
  if (bio.length > LIMITS.bio) {
    return { error: `Bio singkat maksimal ${LIMITS.bio} karakter.` };
  }

  const file = formData.get("avatar_file");
  if (file instanceof File && file.size > 0) {
    const uploaded = await saveUpload(file, "profil");
    if ("error" in uploaded) return { error: uploaded.error };
    avatarUrl = uploaded.url;
  } else if (removeAvatar) {
    avatarUrl = null;
  }

  if (avatarUrl !== null && !isSafeAvatarUrl(avatarUrl)) {
    return {
      error:
        "Tautan foto harus diawali http:// atau https://, atau berupa path lokal yang diawali /.",
    };
  }

  try {
    await updateProfile({
      full_name: fullName,
      role_title: roleTitle || "Mahasiswa Pendidikan Fisika",
      department: department || "Program Studi Pendidikan Fisika",
      faculty: faculty || "Fakultas Ilmu Pendidikan",
      university: university || "Universitas Nurul Huda",
      bio: bio || null,
      avatar_url: avatarUrl,
    });
  } catch (error) {
    console.error("[admin] saveProfile:", error);
    return {
      error:
        error instanceof StoreError
          ? error.message
          : "Profil gagal disimpan. Coba lagi atau periksa koneksi database.",
    };
  }

  revalidateAll();
  redirect("/admin/profil?status=tersimpan");
}

export async function logoutAction() {
  if (isSupabaseConfigured) {
    const supabase = await getSupabaseServerClient();
    await supabase?.auth.signOut();
  }

  const cookieStore = await cookies();
  cookieStore.delete("demo_admin");
  redirect("/");
}
