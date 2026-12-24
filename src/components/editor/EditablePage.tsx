import { Render } from "@puckeditor/core/rsc";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import type { EditablePage as Page } from "@/lib/pages";
import { siteConfig, toSiteData } from "./config";
import { loadEditablePage, loadSiteMetadata } from "./load";

/**
 * A page built from editor blocks. Edit it with `npm run dev` at /editor?page=<page>
 * (see docs/EDITOR.md); until it is published it shows its default blocks.
 */
export async function EditablePage({ page, lang }: { page: Page; lang: Locale }) {
  const dict = await getDictionary(lang);
  return (
    <Render
      config={siteConfig}
      data={toSiteData(loadEditablePage(page, lang, dict))}
      metadata={loadSiteMetadata(lang, dict)}
    />
  );
}
