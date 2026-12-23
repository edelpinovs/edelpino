import { describe, expect, it } from "vitest";
import { pageMetadata } from "./seo";
import { siteUrl } from "./site";

describe("pageMetadata", () => {
  it("sets the canonical address and every language", () => {
    const meta = pageMetadata({ lang: "es", description: "d", section: "projects" });
    expect(meta.alternates?.canonical).toBe(`${siteUrl}/es/proyectos`);
    expect(meta.alternates?.languages).toEqual({
      es: `${siteUrl}/es/proyectos`,
      en: `${siteUrl}/en/projects`,
    });
    expect(meta.title).toBeUndefined();
    expect(meta.openGraph).toMatchObject({
      type: "website",
      locale: "es_MX",
      images: [{ url: `${siteUrl}/es/opengraph-image` }],
    });
  });

  it("lists only the languages where the page exists", () => {
    const meta = pageMetadata({
      lang: "en",
      title: "Post",
      description: "d",
      section: "blog",
      slug: "hello",
      languages: ["en"],
      type: "article",
    });
    expect(meta.title).toBe("Post");
    expect(meta.alternates?.languages).toEqual({ en: `${siteUrl}/en/blog/hello` });
    expect(meta.openGraph).toMatchObject({ type: "article", locale: "en_US", title: "Post" });
  });
});
