import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { getPosts, getProjects, publicFile, publicImages } from "@/lib/content";
import { loopPath } from "@/lib/video";
import { defaultHomePage } from "@/lib/home-default";
import {
  defaultContactPage,
  defaultExperiencePage,
  defaultProjectsPage,
} from "@/lib/page-defaults";
import { loadPage, type EditablePage, type PageData } from "@/lib/pages";
import { author } from "@/lib/site";
import { profiles } from "@/data/profile";
import type { SiteMetadata } from "./types";

/** Data the blocks need (projects, posts, CV), read from content/ and public/ on the server. */
export function loadSiteMetadata(lang: Locale, dict: Dictionary): SiteMetadata {
  return {
    lang,
    dict,
    projects: getProjects(lang).map(({ meta }) => ({
      meta,
      cover: publicImages(`projects/${meta.slug}`)[0],
      loop: publicFile(loopPath(meta.slug)),
    })),
    posts: getPosts("blog", lang),
    cv: publicFile(`cv/cv-${lang}.pdf`),
    formId: process.env.NEXT_PUBLIC_FORMSPREE_FORM_ID,
  };
}

/** The published home page, or the one built from the profile until it is published. */
export function loadHomePage(lang: Locale, dict: Dictionary): PageData {
  const profile = profiles[lang];
  return (
    loadPage("home", lang) ??
    defaultHomePage({
      name: author.name,
      headline: profile.headline,
      about: profile.about,
      location: profile.location,
      lookingFor: profile.lookingFor,
      labels: dict.home,
    })
  );
}

/** Any editable page: the published one, or its default blocks until it is published. */
export function loadEditablePage(page: EditablePage, lang: Locale, dict: Dictionary): PageData {
  if (page === "home") return loadHomePage(lang, dict);
  const saved = loadPage(page, lang);
  if (saved) return saved;
  const profile = profiles[lang];
  if (page === "projects") return defaultProjectsPage(profile, dict);
  if (page === "experience") return defaultExperiencePage(profile, dict);
  return defaultContactPage(profile, dict);
}
