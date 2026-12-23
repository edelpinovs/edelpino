import { describe, expect, it } from "vitest";
import { extractHeadings, readingTime } from "./markdown";

describe("readingTime", () => {
  it("rounds to whole minutes, at least one", () => {
    expect(readingTime("")).toBe(1);
    expect(readingTime("palabra ".repeat(450))).toBe(2);
    expect(readingTime("word ".repeat(300), 100)).toBe(3);
  });
});

describe("extractHeadings", () => {
  it("returns h2 and h3 with rehype-slug ids", () => {
    const md = [
      "# Título",
      "## Primer paso",
      "texto",
      "### El `código` y [enlace](https://a.dev)",
      "```bash",
      "## no es título",
      "```",
      "## Primer paso",
    ].join("\n");
    expect(extractHeadings(md)).toEqual([
      { depth: 2, text: "Primer paso", id: "primer-paso" },
      { depth: 3, text: "El código y enlace", id: "el-código-y-enlace" },
      { depth: 2, text: "Primer paso", id: "primer-paso-1" },
    ]);
  });
});
