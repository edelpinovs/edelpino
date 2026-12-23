import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { author } from "@/lib/site";

export function SiteFooter({ lang, dict }: { lang: Locale; dict: Dictionary }) {
  return (
    <footer className="site-footer">
      <div className="container footer-row">
        <p>
          © {new Date().getFullYear()} {dict.footer.rights}
        </p>
        <ul className="inline-list">
          <li>
            <a href={author.github}>{dict.contact.github}</a>
          </li>
          <li>
            <a href={author.linkedinMexico}>{dict.contact.linkedinMexico}</a>
          </li>
          <li>
            <a href={`/${lang}/rss.xml`}>{dict.blog.rss}</a>
          </li>
          <li>
            <a href={`${author.github}/edelpino`}>{dict.footer.source}</a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
