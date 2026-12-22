import type { MetadataRoute } from "next";
import { getMaterials } from "@/lib/data/store";

export const dynamic = "force-dynamic";

function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(
    /\/+$/,
    "",
  );
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const now = new Date();

  let materials: Awaited<ReturnType<typeof getMaterials>> = [];
  try {
    materials = await getMaterials();
  } catch (error) {
    console.error("[sitemap] getMaterials:", error);
  }

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    {
      url: `${base}/materi`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${base}/simulasi`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];

  const materialRoutes: MetadataRoute.Sitemap = materials.map((material) => ({
    url: `${base}/materi/${material.slug}`,
    lastModified: material.updated_at ? new Date(material.updated_at) : now,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...staticRoutes, ...materialRoutes];
}
