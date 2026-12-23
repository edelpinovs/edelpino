import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostList } from "@/components/PostList";
import { isLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getPosts, tagCounts } from "@/lib/content";
import { localePath } from "@/lib/routes";

export const dynamicParams = false;

export function generateStaticParams() {
  const params = locales.flatMap((lang) =>
    tagCounts(getPosts("blog", lang)).map(({ tag }) => ({ lang, tag })),
  );
  // Next needs at least one entry to export the route; it returns 404.
  return params.length > 0 ? params : [{ lang: locales[0], tag: "_" }];
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/blog/tag/[tag]">): Promise<Metadata> {
  const { lang, tag } = await params;
  if (!isLocale(lang)) return {};
  const { blog } = await getDictionary(lang);
  return { title: `${blog.tagTitle} ${decodeURIComponent(tag)}`, robots: { index: false } };
}

export default async function Tag({ params }: PageProps<"/[lang]/blog/tag/[tag]">) {
  const { lang, tag: raw } = await params;
  if (!isLocale(lang)) notFound();
  const tag = decodeURIComponent(raw);
  const posts = getPosts("blog", lang).filter((p) => p.meta.tags.includes(tag));
  if (posts.length === 0) notFound();
  const { blog: dict } = await getDictionary(lang);
  return (
    <>
      <p>
        <Link href={localePath(lang, "blog")}>← {dict.back}</Link>
      </p>
      <h1>
        {dict.tagTitle} “{tag}”
      </h1>
      <PostList lang={lang} posts={posts} dict={dict} />
    </>
  );
}
