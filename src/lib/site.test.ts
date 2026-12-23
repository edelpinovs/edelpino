import { describe, expect, it } from "vitest";
import { absoluteUrl, formatDate, siteUrl } from "./site";

describe("absoluteUrl", () => {
  it("joins the base and the path", () => {
    expect(absoluteUrl("/es", "https://a.dev")).toBe("https://a.dev/es");
    expect(absoluteUrl("en/blog", "https://a.dev")).toBe("https://a.dev/en/blog");
  });

  it("uses the site address by default", () => {
    expect(absoluteUrl("/es")).toBe(`${siteUrl}/es`);
    expect(siteUrl.endsWith("/")).toBe(false);
  });
});

describe("formatDate", () => {
  it("formats in each language without shifting the day", () => {
    expect(formatDate("2026-12-23", "es")).toBe("23 de diciembre de 2026");
    expect(formatDate("2026-12-23", "en")).toBe("December 23, 2026");
  });
});
