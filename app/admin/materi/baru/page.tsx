import type { Metadata } from "next";
import { MaterialEditor } from "@/components/admin/material-editor";
import { getMaterials, getTopics } from "@/lib/data/store";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tulis materi baru",
  robots: { index: false, follow: false },
};

export default async function NewMaterialPage() {
  const [materials, topics] = await Promise.all([
    getMaterials({ includeDrafts: true }),
    getTopics(),
  ]);

  const nextOrder =
    materials.reduce(
      (highest, material) => Math.max(highest, material.order_index),
      0,
    ) + 1;

  return (
    <MaterialEditor
      topics={topics}
      nextOrder={nextOrder}
      demoMode={!isSupabaseConfigured}
    />
  );
}
