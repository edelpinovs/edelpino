"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { locales, type Locale } from "@/i18n/config";
import { switchLocalePath, type Section } from "@/lib/routes";

export function LanguageSwitch({
  lang,
  label,
  available,
}: {
  lang: Locale;
  label: string;
  available: Partial<Record<Section, Partial<Record<Locale, string[]>>>>;
}) {
  const pathname = usePathname();
  const to = locales.find((l) => l !== lang) ?? lang;
  return (
    <Link className="lang-switch" href={switchLocalePath(pathname, to, available)} hrefLang={to}>
      {label}
    </Link>
  );
}
