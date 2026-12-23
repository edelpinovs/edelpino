import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { isLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { slugsByLocale } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { author, siteUrl } from "@/lib/site";
import "../globals.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { meta } = await getDictionary(lang);
  return {
    metadataBase: new URL(siteUrl),
    title: { default: meta.title, template: `%s · ${author.name}` },
    authors: [{ name: author.name, url: author.github }],
    ...pageMetadata({ lang, description: meta.description }),
    alternates: {
      ...pageMetadata({ lang, description: meta.description }).alternates,
      types: { "application/rss+xml": `${siteUrl}/${lang}/rss.xml` },
    },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  const available = {
    projects: slugsByLocale("projects"),
    blog: slugsByLocale("blog"),
    notes: slugsByLocale("notes"),
  };
  return (
    <html lang={lang}>
      <body>
        <SiteHeader lang={lang} nav={dict.nav} available={available} />
        <main id="content" className="container">
          {children}
        </main>
        <SiteFooter lang={lang} dict={dict} />
      </body>
    </html>
  );
}
