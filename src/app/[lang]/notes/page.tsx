import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Mdx } from "@/components/Mdx";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getPosts } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/notes">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { notes } = await getDictionary(lang);
  return pageMetadata({ lang, title: notes.title, description: notes.intro, section: "notes" });
}

/** Notes are short, so they are shown whole on one page, each with its own anchor. */
export default async function Notes({ params }: PageProps<"/[lang]/notes">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  const notes = getPosts("notes", lang);
  return (
    <>
      <h1>{dict.notes.title}</h1>
      <p className="lead">{dict.notes.intro}</p>
      {notes.length === 0 && <p className="muted">{dict.notes.empty}</p>}
      {notes.map(({ meta, body }) => (
        <article key={meta.slug} id={meta.slug} className="note">
          <h2>
            <a href={`#${meta.slug}`}>{meta.title}</a>
          </h2>
          <p className="muted">
            <time dateTime={meta.date}>{formatDate(meta.date, lang)}</time>
            {meta.tags.length > 0 && ` · ${meta.tags.join(", ")}`}
            {meta.draft && <span className="badge"> {dict.blog.draft}</span>}
          </p>
          <Mdx source={body} />
        </article>
      ))}
    </>
  );
}
