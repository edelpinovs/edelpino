import type { MetadataRoute } from "next";
import { locales, type Locale } from "@/i18n/config";
import { getPosts, getProjects, slugsByLocale } from "@/lib/content";
import { localePath, type Section } from "@/lib/routes";
import { absoluteUrl } from "@/lib/site";

const sections: (Section | undefined)[] = [
  undefined,
  "projects",
  "experience",
  "blog",
  "notes",
  "contact",
];

function entry(
  path: (l: Locale) => string,
  langs: readonly Locale[],
): MetadataRoute.Sitemap[number][] {
  const languages = Object.fromEntries(langs.map((l) => [l, absoluteUrl(path(l))]));
  return langs.map((l) => ({ url: absoluteUrl(path(l)), alternates: { languages } }));
}

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = sections.flatMap((s) =>
    entry((l) => (s ? localePath(l, s) : localePath(l)), locales),
  );
  const projects = getProjects(locales[0]).flatMap(({ meta }) =>
    entry((l) => localePath(l, "projects", meta.slug), locales),
  );
  const blogSlugs = slugsByLocale("blog", { includeDrafts: false });
  const posts = locales.flatMap((lang) =>
    getPosts("blog", lang, { includeDrafts: false }).flatMap(({ meta }) =>
      lang === locales[0] || !blogSlugs[locales[0]].includes(meta.slug)
        ? entry(
            (l) => localePath(l, "blog", meta.slug),
            locales.filter((l) => blogSlugs[l].includes(meta.slug)),
          )
        : [],
    ),
  );
  return [...pages, ...projects, ...posts];
}
