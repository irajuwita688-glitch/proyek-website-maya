import type { Profile, Topic } from "../types";

export const seedProfile: Profile = {
  id: "11111111-1111-4111-8111-111111111111",
  full_name: "Maya Olinvia",
  role_title: "Mahasiswa Pendidikan Fisika",
  department: "Program Studi Pendidikan Fisika",
  faculty: "Fakultas Ilmu Pendidikan",
  university: "Universitas Nurul Huda",
  bio: "Calon guru fisika yang percaya bahwa konsep sulit jadi mudah ketika bisa dilihat, disentuh, dan dicoba sendiri. Elektra lahir dari kelas-kelas sore: ruang belajar kecil tempat rasa ingin tahu dijaga.",
  avatar_url: "/profil/foto-maya.jpg",
  updated_at: "2026-11-20T08:00:00.000Z",
};

export const seedTopics: Topic[] = [
  {
    id: "4f6a1c1e-9b1a-4d1e-8c3a-1a2b3c4d5e6f",
    name: "Listrik Statis",
    slug: "listrik-statis",
    description:
      "Dari muatan yang saling tarik-menarik sampai kapasitor di dalam perangkat elektronik.",
    order_index: 1,
    created_at: "2026-11-20T08:00:00.000Z",
  },
];

export const PROFILE = seedProfile;
export const TOPICS = seedTopics;
