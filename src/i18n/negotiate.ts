import { defaultLocale, isLocale, type Locale } from "./config";

/**
 * Picks the best supported locale from an Accept-Language header.
 * "en-US,en;q=0.9,es;q=0.8" → "en". Falls back to the default locale.
 */
export function negotiateLocale(acceptLanguage: string | null | undefined): Locale {
  if (!acceptLanguage) return defaultLocale;
  const ranked = acceptLanguage
    .split(",")
    .map((part, index) => {
      const tag = part.replace(/;.*/, "").trim().toLowerCase();
      const q = /;\s*q=([^;]*)/.exec(part)?.[1];
      const weight = q === undefined ? 1 : Number(q);
      return { tag, weight: Number.isFinite(weight) ? weight : 0, index };
    })
    .filter((entry) => entry.tag && entry.weight > 0)
    .sort((a, b) => b.weight - a.weight || a.index - b.index);

  for (const { tag } of ranked) {
    const base = tag.replace(/-.*/, "");
    if (isLocale(tag)) return tag;
    if (isLocale(base)) return base;
  }
  return defaultLocale;
}
