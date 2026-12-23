// Languages the app is served in. `npm run init` rewrites this file.
// The first URL segment is always the locale: /es/..., /en/...
export const locales = ["es", "en"] as const;
export const defaultLocale: Locale = "es";

export type Locale = (typeof locales)[number];

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}
