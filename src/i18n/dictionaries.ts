import type { Locale } from "./config";
import type reference from "./dictionaries/es.json";

// Every language file must have the same keys as the default one (checked in dictionaries.test.ts).
export type Dictionary = typeof reference;

const dictionaries: Record<Locale, () => Promise<Dictionary>> = {
  es: () => import("./dictionaries/es.json").then((m) => m.default),
  en: () => import("./dictionaries/en.json").then((m) => m.default),
};

export function getDictionary(locale: Locale): Promise<Dictionary> {
  return dictionaries[locale]();
}
