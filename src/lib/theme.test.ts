import { describe, expect, it } from "vitest";
import { contrastText, defaultTheme, parseTheme, ThemeError, themeToCss } from "./theme";

describe("parseTheme", () => {
  it("fills missing keys with the default theme", () => {
    expect(parseTheme({})).toEqual(defaultTheme);
    expect(parseTheme({ accent: "#FF0000" }).accent).toBe("#ff0000");
  });

  it("rounds the radius and keeps a valid font", () => {
    expect(parseTheme({ radius: "7.6", font: "serif" })).toMatchObject({
      radius: 8,
      font: "serif",
    });
  });

  it.each([
    [null, "must be an object"],
    [[], "must be an object"],
    [{ accent: "blue" }, '"accent"'],
    [{ accentDark: "#12345" }, '"accentDark"'],
    [{ radius: 40 }, '"radius"'],
    [{ radius: "x" }, '"radius"'],
    [{ font: "comic" }, '"font"'],
  ])("rejects %j", (raw, problem) => {
    expect(() => parseTheme(raw)).toThrow(ThemeError);
    expect(() => parseTheme(raw)).toThrow(problem);
  });
});

describe("contrastText", () => {
  it("uses white on dark colors and dark text on light colors", () => {
    expect(contrastText("#1d4ed8")).toBe("#ffffff");
    expect(contrastText("#60a5fa")).toBe("#0b1120");
    expect(contrastText("#000000")).toBe("#ffffff");
    expect(contrastText("#ffffff")).toBe("#0b1120");
  });
});

describe("themeToCss", () => {
  it("writes the light and dark variables", () => {
    const css = themeToCss({ ...defaultTheme, radius: 4, font: "mono" });
    expect(css).toContain("--accent:#1d4ed8;--accent-fg:#ffffff;");
    expect(css).toContain("--radius:4px;");
    expect(css).toContain("font-family:ui-monospace");
    expect(css).toContain("@media (prefers-color-scheme: dark){:root{--accent:#60a5fa;");
  });

  it("refuses values that are not valid", () => {
    expect(() => themeToCss({ ...defaultTheme, accent: "red;}" })).toThrow(ThemeError);
  });
});
