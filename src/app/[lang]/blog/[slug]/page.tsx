import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Mdx } from "@/components/Mdx";
import { isLocale, locales, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getEntry, getPosts, slugsByLocale } from "@/lib/content";
import { extractHeadings, readingTime } from "@/lib/markdown";
import { localePath } from "@/lib/routes";
import { pageMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  const params = locales.flatMap((lang) =>
    getPosts("blog", lang).map(({ meta }) => ({ lang, slug: meta.slug })),
  );
  // Next needs at least one entry to export the route; it returns 404.
  return params.length > 0 ? params : [{ lang: locales[0], slug: "_" }];
}

function load(lang: string, slug: string) {
  if (!isLocale(lang)) return undefined;
  const entry = getEntry("blog", lang, slug);
  return entry ? { lang, ...entry } : undefined;
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/blog/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const found = load(lang, slug);
  if (!found) return {};
  const slugs = slugsByLocale("blog");
  const languages = locales.filter((l: Locale) => slugs[l].includes(slug));
  return pageMetadata({
    lang: found.lang,
    title: found.meta.title,
    description: found.meta.summary,
    section: "blog",
    slug,
    languages,
    type: "article",
  });
}

export default async function Post({ params }: PageProps<"/[lang]/blog/[slug]">) {
  const { lang, slug } = await params;
  const found = load(lang, slug);
  if (!found) notFound();
  const { meta, body } = found;
  const { blog: dict } = await getDictionary(found.lang);
  const headings = extractHeadings(body);

  return (
    <article className="post">
      <p>
        <Link href={localePath(found.lang, "blog")}>← {dict.back}</Link>
      </p>
      <h1>{meta.title}</h1>
      <p className="muted">
        <time dateTime={meta.date}>{formatDate(meta.date, found.lang)}</time> · {readingTime(body)}{" "}
        {dict.minutes}
        {meta.draft && <span className="badge"> {dict.draft}</span>}
      </p>
      {meta.tags.length > 0 && (
        <ul className="chips" aria-label={dict.tags}>
          {meta.tags.map((tag) => (
            <li key={tag}>
              <Link href={localePath(found.lang, "blog", "tag", tag)}>{tag}</Link>
            </li>
          ))}
        </ul>
      )}
      {headings.length >= 3 && (
        <nav className="toc" aria-label={dict.toc}>
          <p>{dict.toc}</p>
          <ul>
            {headings.map((h) => (
              <li key={h.id} className={h.depth === 3 ? "sub" : undefined}>
                <a href={`#${h.id}`}>{h.text}</a>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <Mdx source={body} />
    </article>
  );
}
