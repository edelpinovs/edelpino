import { Render } from "@puckeditor/core/rsc";
import { notFound } from "next/navigation";
import { siteConfig, toSiteData } from "@/components/editor/config";
import { loadHomePage, loadSiteMetadata } from "@/components/editor/load";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

// The home page is built from blocks. Edit it with `npm run dev` at /editor
// (see docs/EDITOR.md); until then it shows the default blocks from the profile.
export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  return (
    <Render
      config={siteConfig}
      data={toSiteData(loadHomePage(lang, dict))}
      metadata={loadSiteMetadata(lang, dict)}
    />
  );
}
