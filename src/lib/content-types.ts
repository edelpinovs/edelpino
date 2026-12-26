import type { Locale } from "@/i18n/config";

// Types shared by the server loader and client components (no Node imports here).

export type Collection = "projects" | "blog" | "notes";

export const projectKinds = ["university", "work", "product", "client", "hobby"] as const;
export type ProjectKind = (typeof projectKinds)[number];

export interface BaseMeta {
  slug: string;
  lang: Locale;
  title: string;
  summary: string;
  /** YYYY-MM-DD. Required for posts and notes; empty for projects without one. */
  date: string;
  tags: string[];
  draft: boolean;
}

export interface PostMeta extends BaseMeta {
  collection: "blog" | "notes";
}

export interface ProjectMeta extends BaseMeta {
  collection: "projects";
  order: number;
  featured: boolean;
  kind: ProjectKind;
  role: string;
  stack: string[];
  status: string;
  demo?: string;
  repo?: string;
  /** Full demo video on YouTube (watch, share or shorts link). */
  video?: string;
}

export type EntryMeta = PostMeta | ProjectMeta;

export interface Entry<M extends EntryMeta = EntryMeta> {
  meta: M;
  body: string;
}
