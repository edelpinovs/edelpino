import { notFound } from "next/navigation";
import { EditablePage } from "@/components/editor/EditablePage";
import { isLocale } from "@/i18n/config";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <EditablePage page="home" lang={lang} />;
}
