export type Topic = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  order_index: number;
  created_at: string;
};

export type Material = {
  id: string;
  topic_id: string | null;
  title: string;
  slug: string;
  summary: string | null;
  content_markdown: string;
  order_index: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

export type Profile = {
  id: string;
  full_name: string;
  role_title: string;
  department: string;
  faculty: string;
  university: string;
  bio: string | null;
  avatar_url: string | null;
  updated_at: string;
};

export type MaterialWithTopic = Material & {
  topic?: Pick<Topic, "id" | "name" | "slug"> | null;
};

export type MaterialInput = {
  title: string;
  slug: string;
  summary: string;
  content_markdown: string;
  order_index: number;
  is_published: boolean;
  topic_id: string | null;
  new_topic_name?: string;
};
