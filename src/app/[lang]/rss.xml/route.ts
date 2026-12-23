import { isLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getPosts } from "@/lib/content";
import { localePath } from "@/lib/routes";
import { buildRss } from "@/lib/rss";
import { absoluteUrl, author } from "@/lib/site";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function GET(_request: Request, { params }: RouteContext<"/[lang]/rss.xml">) {
  const { lang } = await params;
  if (!isLocale(lang)) return new Response("Not found", { status: 404 });
  const { blog } = await getDictionary(lang);
  const posts = getPosts("blog", lang, { includeDrafts: false });
  const xml = buildRss({
    title: `${blog.title} · ${author.name}`,
    description: blog.intro,
    siteUrl: absoluteUrl(localePath(lang)),
    feedUrl: absoluteUrl(`/${lang}/rss.xml`),
    lang,
    items: posts.map(({ meta }) => ({
      title: meta.title,
      url: absoluteUrl(localePath(lang, "blog", meta.slug)),
      date: meta.date,
      summary: meta.summary,
    })),
  });
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
