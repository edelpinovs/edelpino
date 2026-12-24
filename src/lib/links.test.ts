import { describe, expect, it } from "vitest";
import { paragraphs, safeHref } from "./links";

describe("safeHref", () => {
  it.each(["/es/proyectos", "https://github.com/edelpinovs", "mailto:hola@example.com"])(
    "keeps %s",
    (href) => {
      expect(safeHref(` ${href} `)).toBe(href);
    },
  );

  it.each([
    "javascript:alert(1)",
    "//evil.example",
    "http://insecure.example",
    "data:text/html,hi",
    "",
    42,
    undefined,
  ])("drops %j", (href) => {
    expect(safeHref(href)).toBeUndefined();
  });
});

describe("paragraphs", () => {
  it("splits on blank lines and trims", () => {
    expect(paragraphs("Uno\nsigue\n\n  Dos  \n\n\n")).toEqual(["Uno\nsigue", "Dos"]);
  });

  it("returns nothing for empty or non-text values", () => {
    expect(paragraphs("")).toEqual([]);
    expect(paragraphs(null)).toEqual([]);
  });
});
