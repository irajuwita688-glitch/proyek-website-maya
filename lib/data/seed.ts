import type { Material } from "../types";
import {
  chapter1,
  chapter2,
  chapter3,
  chapter4,
  chapter5,
} from "./seed-chapters";

export { seedProfile, seedTopics } from "./seed-profile";
export { chapter1, chapter2, chapter3, chapter4, chapter5 };

const TOPIC_ID = "4f6a1c1e-9b1a-4d1e-8c3a-1a2b3c4d5e6f";
const CREATED = "2026-11-20T08:00:00.000Z";

export const seedMaterials: Material[] = [
  {
    id: "a1000000-0000-4000-8000-000000000001",
    topic_id: TOPIC_ID,
    title: "Muatan Listrik & Sifatnya",
    slug: "muatan-listrik-dan-sifatnya",
    summary:
      "Mengenal proton, elektron, dan neutron; memahami mengapa benda bisa bermuatan serta bagaimana muatan saling berinteraksi.",
    content_markdown: chapter1,
    order_index: 1,
    is_published: true,
    created_at: CREATED,
    updated_at: "2026-11-22T09:30:00.000Z",
  },
  {
    id: "a1000000-0000-4000-8000-000000000002",
    topic_id: TOPIC_ID,
    title: "Hukum Coulomb",
    slug: "hukum-coulomb",
    summary:
      "Menghitung besar gaya listrik antara dua muatan dan menyusun resultan gaya dengan prinsip superposisi.",
    content_markdown: chapter2,
    order_index: 2,
    is_published: true,
    created_at: CREATED,
    updated_at: "2026-11-22T10:10:00.000Z",
  },
  {
    id: "a1000000-0000-4000-8000-000000000003",
    topic_id: TOPIC_ID,
    title: "Medan Listrik",
    slug: "medan-listrik",
    summary:
      "Memetakan medan listrik di sekitar muatan, arah garis gaya, dan cara menghitung kuat medan secara vektor.",
    content_markdown: chapter3,
    order_index: 3,
    is_published: true,
    created_at: CREATED,
    updated_at: "2026-11-23T08:45:00.000Z",
  },
  {
    id: "a1000000-0000-4000-8000-000000000004",
    topic_id: TOPIC_ID,
    title: "Potensial & Energi Potensial Listrik",
    slug: "potensial-dan-energi-potensial-listrik",
    summary:
      "Menghubungkan usaha, beda potensial, dan energi potensial listrik dalam konteks nyata.",
    content_markdown: chapter4,
    order_index: 4,
    is_published: true,
    created_at: CREATED,
    updated_at: "2026-11-23T13:20:00.000Z",
  },
  {
    id: "a1000000-0000-4000-8000-000000000005",
    topic_id: TOPIC_ID,
    title: "Kapasitor & Penerapan Listrik Statis",
    slug: "kapasitor-dan-penerapan-listrik-statis",
    summary:
      "Memahami kapasitor keping sejajar, rangkaian seri-paralel, dan penerapan listrik statis di kehidupan sehari-hari.",
    content_markdown: chapter5,
    order_index: 5,
    is_published: true,
    created_at: CREATED,
    updated_at: "2026-11-24T09:00:00.000Z",
  },
];
