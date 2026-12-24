import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { getPosts, getProjects, publicFile, publicImages } from "@/lib/content";
import { defaultHomePage } from "@/lib/home-default";
import { loadPage, type PageData } from "@/lib/pages";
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
    })),
    posts: getPosts("blog", lang),
    cv: publicFile(`cv/cv-${lang}.pdf`),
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
