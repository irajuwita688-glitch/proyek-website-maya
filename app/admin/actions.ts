"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import {
  StoreError,
  deleteMaterial,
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

function revalidateAll(slug?: string) {
  revalidatePath("/");
  revalidatePath("/materi");
  revalidatePath("/admin");
  if (slug) revalidatePath(`/materi/${slug}`);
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
  const orderIndex = Number(formData.get("order_index") ?? 1);
  const isPublished = formData.get("is_published") === "on";

  if (!title) return { error: "Judul materi wajib diisi." };
  if (!content.trim()) return { error: "Isi materi belum ditulis." };

  const slug = slugify(rawSlug || title);
  if (!slug) {
    return { error: "Slug tidak valid. Gunakan huruf, angka, atau tanda hubung." };
  }

  const input: MaterialInput = {
    title,
    slug,
    summary,
    content_markdown: content,
    order_index: Number.isFinite(orderIndex) && orderIndex > 0 ? orderIndex : 1,
    is_published: isPublished,
    topic_id: newTopicName ? null : topicId,
    new_topic_name: newTopicName || undefined,
  };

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

  const file = formData.get("avatar_file");
  if (file instanceof File && file.size > 0) {
    const uploaded = await saveUpload(file, "profil");
    if ("error" in uploaded) return { error: uploaded.error };
    avatarUrl = uploaded.url;
  } else if (removeAvatar) {
    avatarUrl = null;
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

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/profil");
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
