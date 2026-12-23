import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostList } from "@/components/PostList";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getPosts, tagCounts } from "@/lib/content";
import { localePath } from "@/lib/routes";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/blog">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { blog } = await getDictionary(lang);
  return pageMetadata({ lang, title: blog.title, description: blog.intro, section: "blog" });
}

export default async function Blog({ params }: PageProps<"/[lang]/blog">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const { blog: dict } = await getDictionary(lang);
  const posts = getPosts("blog", lang);
  const tags = tagCounts(posts);
  return (
    <>
      <h1>{dict.title}</h1>
      <p className="lead">
        {dict.intro} <a href={`/${lang}/rss.xml`}>{dict.rss}</a>
      </p>
      {tags.length > 0 && (
        <ul className="chips" aria-label={dict.tags}>
          {tags.map(({ tag, count }) => (
            <li key={tag}>
              <Link href={localePath(lang, "blog", "tag", tag)}>
                {tag} ({count})
              </Link>
            </li>
          ))}
        </ul>
      )}
      {posts.length > 0 ? (
        <PostList lang={lang} posts={posts} dict={dict} />
      ) : (
        <p className="muted">{dict.empty}</p>
      )}
    </>
  );
}
