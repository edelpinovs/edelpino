import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EditablePage } from "@/components/editor/EditablePage";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { contact } = await getDictionary(lang);
  return pageMetadata({
    lang,
    title: contact.title,
    description: contact.intro,
    section: "contact",
  });
}

export default async function Contact({ params }: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <EditablePage page="contact" lang={lang} />;
}
