import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MaterialEditor } from "@/components/admin/material-editor";
import { getMaterialById, getTopics } from "@/lib/data/store";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const material = await getMaterialById(id);
  return {
    title: material ? `Edit: ${material.title}` : "Materi tidak ditemukan",
    robots: { index: false, follow: false },
  };
}

export default async function EditMaterialPage({ params }: PageProps) {
  const { id } = await params;
  const [material, topics] = await Promise.all([
    getMaterialById(id),
    getTopics(),
  ]);

  if (!material) notFound();

  return (
    <MaterialEditor
      material={material}
      topics={topics}
      nextOrder={material.order_index}
      demoMode={!isSupabaseConfigured}
    />
  );
}
