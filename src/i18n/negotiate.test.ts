import { describe, expect, it } from "vitest";
import { defaultLocale, locales } from "./config";
import { negotiateLocale } from "./negotiate";

describe("negotiateLocale", () => {
  it("returns the default locale without a header", () => {
    expect(negotiateLocale(null)).toBe(defaultLocale);
    expect(negotiateLocale("")).toBe(defaultLocale);
  });

  it("matches a region tag to its base language", () => {
    for (const locale of locales) {
      expect(negotiateLocale(`${locale}-XX`)).toBe(locale);
    }
  });

  it("respects quality weights and keeps header order on ties", () => {
    const [first] = locales;
    expect(negotiateLocale(`fr;q=0.9,${first};q=0.4`)).toBe(first);
    expect(negotiateLocale(`${first.toUpperCase()}-MX;q=0.5,fr;q=0.5`)).toBe(first);
    for (const locale of locales) {
      expect(negotiateLocale(`de;q=0.2, ${locale} ;q=0.8`)).toBe(locale);
    }
  });

  it("treats malformed weights and empty entries as unusable", () => {
    expect(negotiateLocale(`${locales[0]};q=abc`)).toBe(defaultLocale);
    expect(negotiateLocale(" , ;q=1")).toBe(defaultLocale);
  });

  it("ignores unsupported and zero-weight languages", () => {
    expect(negotiateLocale("fr-FR,de;q=0.8")).toBe(defaultLocale);
    expect(negotiateLocale(`${locales[0]};q=0`)).toBe(defaultLocale);
  });
});
