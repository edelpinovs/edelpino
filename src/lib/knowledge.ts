import { profiles } from "@/data/profile";
import type { Locale } from "@/i18n/config";
import { buildKnowledge, limits, RateLimiter, systemPrompt } from "./assistant";
import { getPosts, getProjects } from "./content";
import { localePath } from "./routes";
import { absoluteUrl, author } from "./site";

// The assistant's instructions plus everything it may say, built once per language and
// shared by the web chat (/api/ask) and the Telegram bot (/api/telegram).

const cache = new Map<Locale, string>();

export function assistantPrompt(lang: Locale): string {
  const cached = cache.get(lang);
  if (cached) return cached;
  const prompt = systemPrompt(
    lang,
    buildKnowledge({
      lang,
      name: author.name,
      contactUrl: absoluteUrl(localePath(lang, "contact")),
      profile: profiles[lang],
      projects: getProjects(lang),
      posts: getPosts("blog", lang),
    }),
  );
  cache.set(lang, prompt);
  return prompt;
}

/** Daily ceiling shared by the web chat and the Telegram bot (per server instance). */
export const dailyLimiter = new RateLimiter(limits.perDay, 24 * 60 * 60 * 1000);
