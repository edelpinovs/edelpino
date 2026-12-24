import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EditablePage } from "@/components/editor/EditablePage";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/projects">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { projects } = await getDictionary(lang);
  return pageMetadata({
    lang,
    title: projects.title,
    description: projects.intro,
    section: "projects",
  });
}

export default async function Projects({ params }: PageProps<"/[lang]/projects">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <EditablePage page="projects" lang={lang} />;
}
