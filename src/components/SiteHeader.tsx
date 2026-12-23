import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { localePath, type Section } from "@/lib/routes";
import { LanguageSwitch } from "./LanguageSwitch";

const sections: Section[] = ["projects", "experience", "blog", "notes", "contact"];

export function SiteHeader({
  lang,
  nav,
  available,
}: {
  lang: Locale;
  nav: Dictionary["nav"];
  available: Parameters<typeof LanguageSwitch>[0]["available"];
}) {
  return (
    <header className="site-header">
      <a className="skip" href="#content">
        {nav.skip}
      </a>
      <div className="container header-row">
        <Link className="brand" href={localePath(lang)}>
          Edel Pino
        </Link>
        <nav aria-label={nav.menu}>
          <ul className="nav-list">
            {sections.map((s) => (
              <li key={s}>
                <Link href={localePath(lang, s)}>{nav[s]}</Link>
              </li>
            ))}
            <li>
              <LanguageSwitch lang={lang} label={nav.language} available={available} />
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
