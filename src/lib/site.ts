/** Public address of the site. Vercel's free address until there is a custom domain. */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://edelpino.vercel.app").replace(
  /\/+$/,
  "",
);

export const author = {
  name: "Edel Pino González",
  github: "https://github.com/edelpinovs",
  linkedinMexico: "https://www.linkedin.com/in/edelpinoglez/",
  linkedinCuba: "https://www.linkedin.com/in/edel-pino/",
} as const;

/** "/es/blog" → "https://edelpino.vercel.app/es/blog". */
export function absoluteUrl(path: string, base: string = siteUrl): string {
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Formats an ISO date (YYYY-MM-DD) for the given language, without time zone shifts. */
export function formatDate(iso: string, lang: string): string {
  const date = new Date(`${iso}T12:00:00Z`);
  return new Intl.DateTimeFormat(lang, {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}
