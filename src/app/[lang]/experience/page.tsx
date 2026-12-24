import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EditablePage } from "@/components/editor/EditablePage";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/experience">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { experience } = await getDictionary(lang);
  return pageMetadata({
    lang,
    title: experience.title,
    description: experience.intro,
    section: "experience",
  });
}

export default async function Experience({ params }: PageProps<"/[lang]/experience">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <EditablePage page="experience" lang={lang} />;
}
