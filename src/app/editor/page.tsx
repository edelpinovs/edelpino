import { notFound } from "next/navigation";
import { toSiteData } from "@/components/editor/config";
import { Editor } from "@/components/editor/Editor";
import { loadEditablePage, loadSiteMetadata } from "@/components/editor/load";
import { defaultLocale, isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { editorEnabled, isEditablePage, loadTheme, withTheme } from "@/lib/pages";
import { defaultTheme } from "@/lib/theme";

export const dynamic = "force-dynamic";

// Visual editor: only with `npm run dev`. In production this page does not exist (404).
export default async function EditorPage({ searchParams }: PageProps<"/editor">) {
  if (!editorEnabled()) notFound();
  const { lang: requestedLang, page: requestedPage } = await searchParams;
  const lang =
    typeof requestedLang === "string" && isLocale(requestedLang) ? requestedLang : defaultLocale;
  const page = isEditablePage(requestedPage) ? requestedPage : "home";
  const dict = await getDictionary(lang);
  const data = withTheme(loadEditablePage(page, lang, dict), loadTheme() ?? defaultTheme);
  return (
    <Editor
      key={`${page}-${lang}`}
      page={page}
      lang={lang}
      data={toSiteData(data)}
      metadata={loadSiteMetadata(lang, dict)}
    />
  );
}
