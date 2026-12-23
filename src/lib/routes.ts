import { isLocale, locales, type Locale } from "../i18n/config";

export type Section = "projects" | "experience" | "blog" | "notes" | "contact";

/** URL segment of each section, per language: /es/proyectos, /en/projects. */
export const sectionSegments: Record<Locale, Record<Section, string>> = {
  es: {
    projects: "proyectos",
    experience: "experiencia",
    blog: "blog",
    notes: "notas",
    contact: "contacto",
  },
  en: {
    projects: "projects",
    experience: "experience",
    blog: "blog",
    notes: "notes",
    contact: "contact",
  },
};

const sections = Object.keys(sectionSegments.en) as Section[];

/** Builds a localized path: localePath("es", "projects", "pades") → "/es/proyectos/pades". */
export function localePath(lang: Locale, section?: Section, ...rest: string[]): string {
  const parts: string[] = [lang];
  if (section) parts.push(sectionSegments[lang][section]);
  parts.push(...rest.filter(Boolean).map(encodeURIComponent));
  return `/${parts.join("/")}`;
}

/** Finds the section for a segment in any language ("proyectos" or "projects" → "projects"). */
export function sectionFromSegment(segment: string): Section | undefined {
  return sections.find((s) => locales.some((l) => sectionSegments[l][s] === segment));
}

/**
 * Rewrites that serve localized URLs from the English route folders.
 * /es/proyectos/x is served by src/app/[lang]/projects/[slug].
 */
export function localizedRewrites(): { source: string; destination: string }[] {
  return locales.flatMap((lang) =>
    sections
      .filter((s) => sectionSegments[lang][s] !== s)
      .flatMap((s) => [
        { source: `/${lang}/${sectionSegments[lang][s]}`, destination: `/${lang}/${s}` },
        {
          source: `/${lang}/${sectionSegments[lang][s]}/:path*`,
          destination: `/${lang}/${s}/:path*`,
        },
      ]),
  );
}

/**
 * Same page in another language. Keeps the slug when that language has it,
 * otherwise falls back to the section index.
 * available: slugs that exist per section and language.
 */
export function switchLocalePath(
  pathname: string,
  to: Locale,
  available: Partial<Record<Section, Partial<Record<Locale, string[]>>>> = {},
): string {
  const [first, second, ...rest] = pathname.split("/").filter(Boolean);
  if (!first || !isLocale(first) || !second) return localePath(to);
  const section = sectionFromSegment(second);
  if (!section) return localePath(to);
  const slug = rest[0];
  if (!slug) return localePath(to, section);
  const list = available[section]?.[to];
  if (list && !list.includes(decodeURIComponent(slug))) return localePath(to, section);
  return localePath(to, section, ...rest.map(decodeURIComponent));
}
