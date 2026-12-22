import fs from "node:fs/promises";
import path from "node:path";
import { cache } from "react";
import { getSupabaseServerClient } from "../supabase/server";
import { isSupabaseConfigured } from "../supabase/config";
import type {
  Material,
  MaterialInput,
  Profile,
  Topic,
} from "../types";
import { seedMaterials } from "./seed";
import { seedProfile, seedTopics } from "./seed-profile";

type DemoDatabase = {
  profile: Profile;
  topics: Topic[];
  materials: Material[];
};

const DB_DIR = path.join(process.cwd(), ".data");
const DB_FILE = path.join(DB_DIR, "db.json");

export class StoreError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "StoreError";
  }
}

/* ------------------------------------------------------------------ */
/*  Demo mode (local JSON file)                                        */
/* ------------------------------------------------------------------ */

function seedDatabase(): DemoDatabase {
  return {
    profile: structuredClone(seedProfile),
    topics: structuredClone(seedTopics),
    materials: structuredClone(seedMaterials),
  };
}

async function persistDemoDatabase(db: DemoDatabase) {
  try {
    await fs.mkdir(DB_DIR, { recursive: true });
    await fs.writeFile(DB_FILE, JSON.stringify(db, null, 2), "utf8");
  } catch {
    throw new StoreError(
      "Mode demo tidak dapat menyimpan perubahan ke disk. Hubungkan Supabase agar data tersimpan permanen.",
    );
  }
}

async function readDemoDatabase(): Promise<DemoDatabase> {
  try {
    const raw = await fs.readFile(DB_FILE, "utf8");
    const parsed = JSON.parse(raw) as DemoDatabase;
    if (
      !parsed ||
      !Array.isArray(parsed.materials) ||
      !Array.isArray(parsed.topics)
    ) {
      throw new Error("invalid database");
    }
    return parsed;
  } catch {
    const seeded = seedDatabase();
    await persistDemoDatabase(seeded).catch(() => undefined);
    return seeded;
  }
}

/* ------------------------------------------------------------------ */
/*  Public read API                                                    */
/* ------------------------------------------------------------------ */

export const getProfile = cache(async (): Promise<Profile> => {
  if (isSupabaseConfigured) {
    try {
      const supabase = await getSupabaseServerClient();
      if (supabase) {
        const { data } = await supabase
          .from("profiles")
          .select("*")
          .limit(1)
          .maybeSingle();
        if (data) return data as Profile;
      }
    } catch (error) {
      console.error("[store] getProfile fallback:", error);
    }
    return seedProfile;
  }

  const db = await readDemoDatabase();
  return db.profile ?? seedProfile;
});

export const getTopics = cache(async (): Promise<Topic[]> => {
  if (isSupabaseConfigured) {
    try {
      const supabase = await getSupabaseServerClient();
      if (supabase) {
        const { data, error } = await supabase
          .from("topics")
          .select("*")
          .order("order_index", { ascending: true });
        if (!error && data) return data as Topic[];
      }
    } catch (error) {
      console.error("[store] getTopics fallback:", error);
    }
    return seedTopics;
  }

  const db = await readDemoDatabase();
  return [...db.topics].sort((a, b) => a.order_index - b.order_index);
});

const loadMaterials = cache(
  async (includeDrafts: boolean): Promise<Material[]> => {
    if (isSupabaseConfigured) {
      try {
        const supabase = await getSupabaseServerClient();
        if (supabase) {
          let query = supabase.from("materials").select("*");
          if (!includeDrafts) query = query.eq("is_published", true);
          const { data, error } = await query
            .order("order_index", { ascending: true })
            .order("created_at", { ascending: true });
          if (!error && data) return data as Material[];
        }
      } catch (error) {
        console.error("[store] getMaterials fallback:", error);
      }
      return includeDrafts
        ? seedMaterials
        : seedMaterials.filter((material) => material.is_published);
    }

    const db = await readDemoDatabase();
    const materials = includeDrafts
      ? db.materials
      : db.materials.filter((material) => material.is_published);
    return [...materials].sort(
      (a, b) =>
        a.order_index - b.order_index ||
        a.created_at.localeCompare(b.created_at),
    );
  },
);

export async function getMaterials(options?: {
  includeDrafts?: boolean;
}): Promise<Material[]> {
  return loadMaterials(options?.includeDrafts ?? false);
}

const loadMaterialBySlug = cache(
  async (slug: string, includeDrafts: boolean): Promise<Material | null> => {
    if (isSupabaseConfigured) {
      try {
        const supabase = await getSupabaseServerClient();
        if (supabase) {
          let query = supabase.from("materials").select("*").eq("slug", slug);
          if (!includeDrafts) query = query.eq("is_published", true);
          const { data } = await query.maybeSingle();
          if (data) return data as Material;
          return null;
        }
      } catch (error) {
        console.error("[store] getMaterialBySlug fallback:", error);
      }
      return (
        seedMaterials.find(
          (material) =>
            material.slug === slug &&
            (includeDrafts || material.is_published),
        ) ?? null
      );
    }

    const db = await readDemoDatabase();
    return (
      db.materials.find(
        (material) =>
          material.slug === slug &&
          (includeDrafts || material.is_published),
      ) ?? null
    );
  },
);

export async function getMaterialBySlug(
  slug: string,
  options?: { includeDrafts?: boolean },
): Promise<Material | null> {
  return loadMaterialBySlug(slug, options?.includeDrafts ?? false);
}

export const getMaterialById = cache(
  async (id: string): Promise<Material | null> => {
    if (isSupabaseConfigured) {
      try {
        const supabase = await getSupabaseServerClient();
        if (supabase) {
          const { data } = await supabase
            .from("materials")
            .select("*")
            .eq("id", id)
            .maybeSingle();
          return (data as Material) ?? null;
        }
      } catch (error) {
        console.error("[store] getMaterialById fallback:", error);
      }
      return seedMaterials.find((material) => material.id === id) ?? null;
    }

    const db = await readDemoDatabase();
    return db.materials.find((material) => material.id === id) ?? null;
  },
);

/* ------------------------------------------------------------------ */
/*  Profile mutations                                                  */
/* ------------------------------------------------------------------ */

export type ProfileInput = {
  full_name: string;
  role_title: string;
  department: string;
  faculty: string;
  university: string;
  bio: string | null;
  avatar_url: string | null;
};

export async function updateProfile(input: ProfileInput): Promise<Profile> {
  const now = new Date().toISOString();

  if (isSupabaseConfigured) {
    const supabase = await getSupabaseServerClient();
    if (!supabase) throw new StoreError("Klien Supabase tidak tersedia.");

    const current = await getProfile();
    const { data, error } = await supabase
      .from("profiles")
      .update({ ...input, updated_at: now })
      .eq("id", current.id)
      .select("*")
      .single();
    if (error) throw new StoreError(error.message);
    return data as Profile;
  }

  const db = await readDemoDatabase();
  const updated: Profile = {
    ...(db.profile ?? seedProfile),
    ...input,
    updated_at: now,
  };
  db.profile = updated;
  await persistDemoDatabase(db);
  return updated;
}

/* ------------------------------------------------------------------ */
/*  Admin mutations                                                    */
/* ------------------------------------------------------------------ */

async function ensureTopic(
  supabase: Awaited<ReturnType<typeof getSupabaseServerClient>>,
  db: DemoDatabase | null,
  name: string,
): Promise<string | null> {
  const trimmed = name.trim();
  if (!trimmed) return null;
  const slug = trimmed
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");

  if (supabase) {
    const { data: existing } = await supabase
      .from("topics")
      .select("id")
      .eq("slug", slug)
      .maybeSingle();
    if (existing?.id) return existing.id as string;

    const { data, error } = await supabase
      .from("topics")
      .insert({ name: trimmed, slug, order_index: 99 })
      .select("id")
      .single();
    if (error) throw new StoreError(error.message);
    return data.id as string;
  }

  if (db) {
    const existing = db.topics.find((topic) => topic.slug === slug);
    if (existing) return existing.id;
    const topic: Topic = {
      id: crypto.randomUUID(),
      name: trimmed,
      slug,
      description: null,
      order_index: db.topics.length + 1,
      created_at: new Date().toISOString(),
    };
    db.topics.push(topic);
    return topic.id;
  }

  return null;
}

export async function saveMaterial(
  input: MaterialInput,
  id?: string,
): Promise<Material> {
  const now = new Date().toISOString();

  if (isSupabaseConfigured) {
    const supabase = await getSupabaseServerClient();
    if (!supabase) throw new StoreError("Klien Supabase tidak tersedia.");

    let topicId = input.topic_id;
    if (input.new_topic_name?.trim()) {
      topicId = await ensureTopic(supabase, null, input.new_topic_name);
    }

    const duplicate = await supabase
      .from("materials")
      .select("id")
      .eq("slug", input.slug)
      .maybeSingle();
    if (duplicate.data && duplicate.data.id !== id) {
      throw new StoreError(
        "Slug sudah dipakai materi lain. Gunakan slug yang berbeda.",
      );
    }

    const payload = {
      title: input.title,
      slug: input.slug,
      summary: input.summary,
      content_markdown: input.content_markdown,
      order_index: input.order_index,
      is_published: input.is_published,
      topic_id: topicId,
      updated_at: now,
    };

    if (id) {
      const { data, error } = await supabase
        .from("materials")
        .update(payload)
        .eq("id", id)
        .select("*")
        .single();
      if (error) throw new StoreError(error.message);
      return data as Material;
    }

    const { data, error } = await supabase
      .from("materials")
      .insert({ ...payload, created_at: now })
      .select("*")
      .single();
    if (error) throw new StoreError(error.message);
    return data as Material;
  }

  const db = await readDemoDatabase();

  if (db.materials.some((material) => material.slug === input.slug && material.id !== id)) {
    throw new StoreError(
      "Slug sudah dipakai materi lain. Gunakan slug yang berbeda.",
    );
  }

  let topicId = input.topic_id;
  if (input.new_topic_name?.trim()) {
    topicId = await ensureTopic(null, db, input.new_topic_name);
  }

  if (id) {
    const index = db.materials.findIndex((material) => material.id === id);
    if (index === -1) throw new StoreError("Materi tidak ditemukan.");
    const updated: Material = {
      ...db.materials[index],
      title: input.title,
      slug: input.slug,
      summary: input.summary,
      content_markdown: input.content_markdown,
      order_index: input.order_index,
      is_published: input.is_published,
      topic_id: topicId,
      updated_at: now,
    };
    db.materials[index] = updated;
    await persistDemoDatabase(db);
    return updated;
  }

  const created: Material = {
    id: crypto.randomUUID(),
    topic_id: topicId,
    title: input.title,
    slug: input.slug,
    summary: input.summary,
    content_markdown: input.content_markdown,
    order_index: input.order_index,
    is_published: input.is_published,
    created_at: now,
    updated_at: now,
  };
  db.materials.push(created);
  await persistDemoDatabase(db);
  return created;
}

export async function deleteMaterial(id: string): Promise<void> {
  if (isSupabaseConfigured) {
    const supabase = await getSupabaseServerClient();
    if (!supabase) throw new StoreError("Klien Supabase tidak tersedia.");
    const { error } = await supabase.from("materials").delete().eq("id", id);
    if (error) throw new StoreError(error.message);
    return;
  }

  const db = await readDemoDatabase();
  db.materials = db.materials.filter((material) => material.id !== id);
  await persistDemoDatabase(db);
}

export async function setMaterialPublished(
  id: string,
  isPublished: boolean,
): Promise<void> {
  if (isSupabaseConfigured) {
    const supabase = await getSupabaseServerClient();
    if (!supabase) throw new StoreError("Klien Supabase tidak tersedia.");
    const { error } = await supabase
      .from("materials")
      .update({ is_published: isPublished, updated_at: new Date().toISOString() })
      .eq("id", id);
    if (error) throw new StoreError(error.message);
    return;
  }

  const db = await readDemoDatabase();
  const material = db.materials.find((item) => item.id === id);
  if (material) {
    material.is_published = isPublished;
    material.updated_at = new Date().toISOString();
    await persistDemoDatabase(db);
  }
}
