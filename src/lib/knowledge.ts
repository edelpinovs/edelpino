import { profiles } from "@/data/profile";
import type { Locale } from "@/i18n/config";
import { buildKnowledge, limits, RateLimiter, systemPrompt } from "./assistant";
import { getPosts, getProjects, publicFile, publicImages } from "./content";
import { addressesIn } from "./rich-text";
import { localePath } from "./routes";
import { absoluteUrl, author } from "./site";

// The assistant's instructions plus everything it may say, built once per language and
// shared by the web chat (/api/ask), the Telegram bot (/api/telegram) and WhatsApp
// (/api/whatsapp).

export interface AssistantContext {
  prompt: string;
  /** Addresses the answers may link to or show: only those written in the knowledge. */
  allowed: Set<string>;
}

const cache = new Map<Locale, AssistantContext>();

export function assistantContext(lang: Locale): AssistantContext {
  const cached = cache.get(lang);
  if (cached) return cached;
  const projects = getProjects(lang);
  const knowledge = buildKnowledge({
    lang,
    name: author.name,
    contactUrl: absoluteUrl(localePath(lang, "contact")),
    profile: profiles[lang],
    projects,
    posts: getPosts("blog", lang),
    projectPath: (slug) => localePath(lang, "projects", slug),
    postPath: (slug) => localePath(lang, "blog", slug),
    covers: Object.fromEntries(
      projects.map(({ meta }) => [meta.slug, publicImages(`projects/${meta.slug}`)[0]]),
    ),
    cv: publicFile(`cv/cv-${lang}.pdf`),
    profiles: [
      { label: "GitHub", url: author.github },
      { label: "LinkedIn", url: author.linkedinMexico },
    ],
  });
  const allowed = addressesIn(knowledge);
  allowed.add(localePath(lang, "contact"));
  const context = { prompt: systemPrompt(lang, knowledge), allowed };
  cache.set(lang, context);
  return context;
}

/** The assistant's instructions plus the knowledge. */
export function assistantPrompt(lang: Locale): string {
  return assistantContext(lang).prompt;
}

/** Daily ceiling shared by the web chat, Telegram and WhatsApp (per server instance). */
export const dailyLimiter = new RateLimiter(limits.perDay, 24 * 60 * 60 * 1000);
