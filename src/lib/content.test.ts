import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { locales } from "@/i18n/config";
import {
  ContentError,
  getEntries,
  getEntry,
  getPosts,
  getProjects,
  parseEntry,
  publicFile,
  publicImages,
  slugsByLocale,
  tagCounts,
  type Collection,
} from "./content";

const post = (extra = "") => `---
title: Hola
summary: Resumen
date: 2026-12-23
tags: [next, ci]
${extra}
---
Cuerpo
`;

const project = (extra = "") => `---
title: PADES
summary: Tesis
kind: university
order: 2
role: Autor
status: Prototipo
stack: [Next.js]
demo: https://pades.example
${extra}
---
Texto
`;

describe("parseEntry", () => {
  it("reads a post", () => {
    const { meta, body } = parseEntry("blog", "es", "hola", post());
    expect(meta).toMatchObject({
      collection: "blog",
      slug: "hola",
      title: "Hola",
      date: "2026-12-23",
      tags: ["next", "ci"],
      draft: false,
    });
    expect(body.trim()).toBe("Cuerpo");
  });

  it("reads a project", () => {
    const { meta } = parseEntry("projects", "en", "pades", project("featured: true"));
    expect(meta).toMatchObject({
      kind: "university",
      order: 2,
      featured: true,
      repo: undefined,
      video: undefined,
      date: "",
    });
  });

  it("reads a project video", () => {
    const { meta } = parseEntry(
      "projects",
      "es",
      "pades",
      project("video: https://youtu.be/dQw4w9WgXcQ"),
    );
    expect(meta).toMatchObject({ video: "https://youtu.be/dQw4w9WgXcQ" });
  });

  it.each([
    ["missing title", post().replace("title: Hola\n", "")],
    ["missing summary", post().replace("summary: Resumen\n", "")],
    ["bad date", post().replace("date: 2026-12-23", "date: ayer")],
    ["bad tags", post().replace("tags: [next, ci]", "tags: hola")],
    ["bad draft", post("draft: sí")],
  ])("rejects a post with %s", (_, raw) => {
    expect(() => parseEntry("blog", "es", "hola", raw)).toThrow(ContentError);
  });

  it.each([
    ["bad kind", project().replace("kind: university", "kind: otro")],
    ["missing order", project().replace("order: 2\n", "")],
    ["http demo", project().replace("https://pades.example", "http://pades.example")],
    ["missing role", project().replace("role: Autor\n", "")],
    ["video not on YouTube", project("video: https://vimeo.com/123")],
    ["bad date", project('date: "2026"')],
  ])("rejects a project with %s", (_, raw) => {
    expect(() => parseEntry("projects", "es", "pades", raw)).toThrow(ContentError);
  });

  it("rejects bad file names", () => {
    expect(() => parseEntry("blog", "es", "Mi Post", post())).toThrow(/lowercase/);
  });
});

describe("loading from disk", () => {
  const root = mkdtempSync(join(tmpdir(), "content-"));
  mkdirSync(join(root, "blog", "es"), { recursive: true });
  mkdirSync(join(root, "projects", "es"), { recursive: true });
  writeFileSync(join(root, "blog", "es", "viejo.mdx"), post().replace("2026-12-23", "2025-01-01"));
  writeFileSync(join(root, "blog", "es", "nuevo.mdx"), post());
  writeFileSync(join(root, "blog", "es", "borrador.mdx"), post("draft: true"));
  writeFileSync(join(root, "blog", "es", "nota.txt"), "no es mdx");
  writeFileSync(join(root, "projects", "es", "b.mdx"), project());
  writeFileSync(join(root, "projects", "es", "a.mdx"), project().replace("order: 2", "order: 1"));

  it("sorts posts newest first and hides drafts", () => {
    const slugs = getPosts("blog", "es", { root, includeDrafts: false }).map((e) => e.meta.slug);
    expect(slugs).toEqual(["nuevo", "viejo"]);
    expect(getEntries("blog", "es", { root, includeDrafts: true })).toHaveLength(3);
  });

  it("sorts projects by order", () => {
    expect(getProjects("es", { root }).map((e) => e.meta.slug)).toEqual(["a", "b"]);
  });

  it("finds one entry and lists slugs per language", () => {
    expect(getEntry("blog", "es", "nuevo", { root })?.meta.title).toBe("Hola");
    expect(getEntry("blog", "en", "nuevo", { root })).toBeUndefined();
    expect(slugsByLocale("projects", { root })).toEqual({ es: ["a", "b"], en: [] });
  });

  it("counts tags", () => {
    expect(tagCounts(getPosts("blog", "es", { root, includeDrafts: false }))).toEqual([
      { tag: "ci", count: 2 },
      { tag: "next", count: 2 },
    ]);
  });

  it("lists public images and files", () => {
    mkdirSync(join(root, "public", "projects", "x"), { recursive: true });
    writeFileSync(join(root, "public", "projects", "x", "2.png"), "");
    writeFileSync(join(root, "public", "projects", "x", "1.webp"), "");
    writeFileSync(join(root, "public", "projects", "x", "nota.md"), "");
    expect(publicImages("projects/x", join(root, "public"))).toEqual([
      "/projects/x/1.webp",
      "/projects/x/2.png",
    ]);
    expect(publicImages("projects/y", join(root, "public"))).toEqual([]);
    expect(publicFile("projects/x/2.png", join(root, "public"))).toBe("/projects/x/2.png");
    expect(publicFile("cv/no.pdf", join(root, "public"))).toBeUndefined();
  });
});

// The real content: CI fails if any file is missing a required field.
describe("site content", () => {
  const collections: Collection[] = ["projects", "blog", "notes"];
  it.each(collections)("every %s entry is valid in every language", (collection) => {
    for (const lang of locales) {
      expect(() => getEntries(collection, lang, { includeDrafts: true })).not.toThrow();
    }
  });

  it("every project exists in both languages", () => {
    const slugs = slugsByLocale("projects", { includeDrafts: true });
    expect(slugs.en.sort()).toEqual(slugs.es.sort());
    expect(slugs.es.length).toBeGreaterThan(0);
  });
});
