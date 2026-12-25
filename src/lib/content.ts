import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";
import { locales, type Locale } from "@/i18n/config";

import {
  projectKinds,
  type Collection,
  type Entry,
  type PostMeta,
  type ProjectKind,
  type ProjectMeta,
} from "./content-types";
import { youtubeId } from "./video";

export * from "./content-types";

/**
 * Folder with the MDX files: content/<collection>/<lang>/<slug>.mdx
 * Every page is prerendered at build time, so the file reads below never run on the server;
 * the turbopackIgnore comments keep Vercel from tracing the whole project.
 */
export const contentRoot = join(process.cwd(), "content");

export class ContentError extends Error {
  constructor(file: string, problem: string) {
    super(`${file}: ${problem}`);
    this.name = "ContentError";
  }
}

const isoDate = /^\d{4}-\d{2}-\d{2}$/;
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function text(data: Record<string, unknown>, key: string, file: string): string {
  const value = data[key];
  if (typeof value !== "string" || !value.trim()) {
    throw new ContentError(file, `"${key}" is required and must be text`);
  }
  return value.trim();
}

function optionalUrl(data: Record<string, unknown>, key: string, file: string): string | undefined {
  const value = data[key];
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value !== "string" || !/^https:\/\//.test(value)) {
    throw new ContentError(file, `"${key}" must be an https:// address`);
  }
  return value;
}

function youtubeUrl(data: Record<string, unknown>, file: string): string | undefined {
  const value = optionalUrl(data, "video", file);
  if (value !== undefined && !youtubeId(value)) {
    throw new ContentError(file, `"video" must be a YouTube link`);
  }
  return value;
}

function list(data: Record<string, unknown>, key: string, file: string): string[] {
  const value = data[key] ?? [];
  if (!Array.isArray(value) || value.some((v) => typeof v !== "string" || !v.trim())) {
    throw new ContentError(file, `"${key}" must be a list of text`);
  }
  return value.map((v: string) => v.trim());
}

/** Parses and validates one MDX file. Throws ContentError with the file and the problem. */
export function parseEntry(collection: Collection, lang: Locale, slug: string, raw: string): Entry {
  const file = `content/${collection}/${lang}/${slug}.mdx`;
  if (!slugPattern.test(slug)) {
    throw new ContentError(file, "file name must be lowercase-with-dashes");
  }
  const { data, content } = matter(raw);
  // YAML turns unquoted dates into Date objects; accept both.
  const rawDate: unknown = data.date;
  const date = rawDate instanceof Date ? rawDate.toISOString().slice(0, 10) : (rawDate ?? "");
  const dateRequired = collection !== "projects";
  if (typeof date !== "string" || (date && !isoDate.test(date)) || (dateRequired && !date)) {
    throw new ContentError(file, `"date" is required as YYYY-MM-DD`);
  }
  if (data.draft !== undefined && typeof data.draft !== "boolean") {
    throw new ContentError(file, `"draft" must be true or false`);
  }
  const base = {
    slug,
    lang,
    title: text(data, "title", file),
    summary: text(data, "summary", file),
    date,
    tags: list(data, "tags", file),
    draft: data.draft === true,
  };
  if (collection !== "projects") {
    return { meta: { ...base, collection }, body: content };
  }
  const kind = data.kind;
  if (!projectKinds.includes(kind as ProjectKind)) {
    throw new ContentError(file, `"kind" must be one of: ${projectKinds.join(", ")}`);
  }
  if (typeof data.order !== "number") {
    throw new ContentError(file, `"order" is required and must be a number`);
  }
  return {
    meta: {
      ...base,
      collection,
      kind: kind as ProjectKind,
      order: data.order,
      featured: data.featured === true,
      role: text(data, "role", file),
      status: text(data, "status", file),
      stack: list(data, "stack", file),
      demo: optionalUrl(data, "demo", file),
      repo: optionalUrl(data, "repo", file),
      video: youtubeUrl(data, file),
    },
    body: content,
  };
}

interface LoadOptions {
  includeDrafts?: boolean;
  root?: string;
}

const showDrafts = process.env.NODE_ENV !== "production";

/** Every entry of a collection in one language, newest first (projects by "order"). */
export function getEntries(
  collection: Collection,
  lang: Locale,
  { includeDrafts = showDrafts, root = contentRoot }: LoadOptions = {},
): Entry[] {
  const dir = join(/*turbopackIgnore: true*/ root, collection, lang);
  if (!existsSync(/*turbopackIgnore: true*/ dir)) return [];
  const entries = readdirSync(/*turbopackIgnore: true*/ dir)
    .filter((name) => name.endsWith(".mdx"))
    .map((name) => {
      const slug = name.replace(/\.mdx$/, "");
      return parseEntry(
        collection,
        lang,
        slug,
        readFileSync(/*turbopackIgnore: true*/ join(/*turbopackIgnore: true*/ dir, name), "utf8"),
      );
    })
    .filter((entry) => includeDrafts || !entry.meta.draft);
  return entries.sort((a, b) => {
    if (a.meta.collection === "projects" && b.meta.collection === "projects") {
      return a.meta.order - b.meta.order;
    }
    return b.meta.date.localeCompare(a.meta.date) || a.meta.slug.localeCompare(b.meta.slug);
  });
}

export function getProjects(lang: Locale, options?: LoadOptions): Entry<ProjectMeta>[] {
  return getEntries("projects", lang, options) as Entry<ProjectMeta>[];
}

export function getPosts(
  collection: "blog" | "notes",
  lang: Locale,
  options?: LoadOptions,
): Entry<PostMeta>[] {
  return getEntries(collection, lang, options) as Entry<PostMeta>[];
}

export function getEntry(
  collection: Collection,
  lang: Locale,
  slug: string,
  options?: LoadOptions,
): Entry | undefined {
  return getEntries(collection, lang, options).find((e) => e.meta.slug === slug);
}

/** Slugs per language, to link a page to its translation. */
export function slugsByLocale(
  collection: Collection,
  options?: LoadOptions,
): Record<Locale, string[]> {
  return Object.fromEntries(
    locales.map((l) => [l, getEntries(collection, l, options).map((e) => e.meta.slug)]),
  ) as Record<Locale, string[]>;
}

/** Tags of a list of entries, most used first. */
export function tagCounts(entries: Entry[]): { tag: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const entry of entries) {
    for (const tag of entry.meta.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return [...counts]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

/** Files in public/<folder> with an image extension, as URLs, sorted by name. */
export function publicImages(folder: string, root = join(process.cwd(), "public")): string[] {
  const dir = join(/*turbopackIgnore: true*/ root, folder);
  if (!existsSync(/*turbopackIgnore: true*/ dir)) return [];
  return readdirSync(/*turbopackIgnore: true*/ dir)
    .filter((name) => /\.(png|jpe?g|webp|gif|avif)$/i.test(name))
    .sort()
    .map((name) => `/${folder}/${name}`);
}

/** URL of a file in public/, or undefined when it does not exist. */
export function publicFile(path: string, root = join(process.cwd(), "public")): string | undefined {
  return existsSync(/*turbopackIgnore: true*/ join(/*turbopackIgnore: true*/ root, path))
    ? `/${path}`
    : undefined;
}
