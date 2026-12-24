import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  editorEnabled,
  isEditablePage,
  loadPage,
  loadTheme,
  PageError,
  parsePageData,
  savePublished,
  withTheme,
} from "./pages";
import { defaultTheme } from "./theme";

const block = (id: string, type = "TextBlock") => ({ type, props: { id, title: "Hola" } });

function tempRoot(): string {
  return mkdtempSync(join(tmpdir(), "pages-"));
}

describe("parsePageData", () => {
  it("keeps the blocks and drops the root fields", () => {
    const data = parsePageData(
      { root: { props: { accent: "#000000" } }, content: [block("a")] },
      "f",
    );
    expect(data).toEqual({ root: { props: {} }, content: [block("a")] });
  });

  it.each([
    [null, "must be an object"],
    [{ content: "x" }, '"content" must be a list'],
    [{ content: [block("a", "Script")] }, "unknown type"],
    [{ content: [{ type: "TextBlock", props: {} }] }, "needs props with an id"],
    [{ content: [block("a"), block("a")] }, 'block id "a" is repeated'],
  ])("rejects %j", (raw, problem) => {
    expect(() => parsePageData(raw, "f")).toThrow(PageError);
    expect(() => parsePageData(raw, "f")).toThrow(problem);
  });
});

describe("editorEnabled and isEditablePage", () => {
  it("only enables the editor in development", () => {
    expect(editorEnabled("development")).toBe(true);
    expect(editorEnabled("production")).toBe(false);
    expect(editorEnabled(undefined)).toBe(false);
  });

  it("knows which pages can be edited", () => {
    expect(isEditablePage("home")).toBe(true);
    expect(isEditablePage("admin")).toBe(false);
  });
});

describe("loadPage, loadTheme and savePublished", () => {
  it("returns undefined when nothing was published", () => {
    const root = tempRoot();
    expect(loadPage("home", "es", root)).toBeUndefined();
    expect(loadTheme(root)).toBeUndefined();
  });

  it("saves the blocks per language and the theme for the whole site", () => {
    const root = tempRoot();
    const data = { root: { props: { ...defaultTheme, radius: 0 } }, content: [block("a")] };
    const files = savePublished({ page: "home", lang: "en", data }, root);
    expect(files).toEqual([join(root, "pages", "home.en.json"), join(root, "site", "theme.json")]);
    expect(loadPage("home", "en", root)?.content).toEqual([block("a")]);
    expect(loadPage("home", "es", root)).toBeUndefined();
    expect(loadTheme(root)).toEqual({ ...defaultTheme, radius: 0 });
    expect(readFileSync(files[0] as string, "utf8").endsWith("}\n")).toBe(true);
  });

  it("uses the default theme when the root has no fields", () => {
    const root = tempRoot();
    savePublished({ page: "home", lang: "es", data: { content: [] } }, root);
    expect(loadTheme(root)).toEqual(defaultTheme);
  });

  it.each([
    [{ page: "admin", lang: "es", data: { content: [] } }, "unknown page"],
    [{ page: "home", lang: "fr", data: { content: [] } }, "unknown language"],
    [{ page: "home", lang: 1, data: { content: [] } }, "unknown language"],
  ])("refuses %j", (input, problem) => {
    expect(() => savePublished(input, tempRoot())).toThrow(problem);
  });

  it("reports a broken JSON file", () => {
    const root = tempRoot();
    mkdirSync(join(root, "pages"));
    writeFileSync(join(root, "pages", "home.es.json"), "{nope");
    expect(() => loadPage("home", "es", root)).toThrow("is not valid JSON");
  });
});

describe("withTheme", () => {
  it("puts the theme in the root fields", () => {
    const page = withTheme({ root: { props: {} }, content: [] }, defaultTheme);
    expect(page.root.props).toEqual(defaultTheme);
  });
});
