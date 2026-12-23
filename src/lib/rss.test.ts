import { describe, expect, it } from "vitest";
import { buildRss } from "./rss";

describe("buildRss", () => {
  it("escapes text and formats dates", () => {
    const xml = buildRss({
      title: "Blog & notas",
      description: "Lo <nuevo>",
      siteUrl: "https://a.dev/es",
      feedUrl: "https://a.dev/es/rss.xml",
      lang: "es",
      items: [
        {
          title: 'C# "rápido"',
          url: "https://a.dev/es/blog/x",
          date: "2026-12-23",
          summary: "a'b",
        },
      ],
    });
    expect(xml).toContain("<title>Blog &amp; notas</title>");
    expect(xml).toContain("<description>Lo &lt;nuevo&gt;</description>");
    expect(xml).toContain("<title>C# &quot;rápido&quot;</title>");
    expect(xml).toContain("<pubDate>Wed, 23 Dec 2026 12:00:00 GMT</pubDate>");
    expect(xml).toContain("a&apos;b");
  });

  it("works with no items", () => {
    const xml = buildRss({
      title: "t",
      description: "d",
      siteUrl: "https://a.dev",
      feedUrl: "https://a.dev/rss.xml",
      lang: "en",
      items: [],
    });
    expect(xml).not.toContain("<item>");
  });
});
