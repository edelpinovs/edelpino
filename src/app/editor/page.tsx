import { notFound } from "next/navigation";
import { toSiteData } from "@/components/editor/config";
import { Editor } from "@/components/editor/Editor";
import { loadHomePage, loadSiteMetadata } from "@/components/editor/load";
import { defaultLocale, isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { editorEnabled, loadTheme, withTheme } from "@/lib/pages";
import { defaultTheme } from "@/lib/theme";

export const dynamic = "force-dynamic";

// Visual editor: only with `npm run dev`. In production this page does not exist (404).
export default async function EditorPage({ searchParams }: PageProps<"/editor">) {
  if (!editorEnabled()) notFound();
  const { lang: requested } = await searchParams;
  const lang = typeof requested === "string" && isLocale(requested) ? requested : defaultLocale;
  const dict = await getDictionary(lang);
  const page = withTheme(loadHomePage(lang, dict), loadTheme() ?? defaultTheme);
  return (
    <Editor
      page="home"
      lang={lang}
      data={toSiteData(page)}
      metadata={loadSiteMetadata(lang, dict)}
    />
  );
}
