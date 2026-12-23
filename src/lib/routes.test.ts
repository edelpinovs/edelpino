import { describe, expect, it } from "vitest";
import { localePath, localizedRewrites, sectionFromSegment, switchLocalePath } from "./routes";

describe("localePath", () => {
  it("builds localized paths", () => {
    expect(localePath("es")).toBe("/es");
    expect(localePath("es", "projects", "pades")).toBe("/es/proyectos/pades");
    expect(localePath("en", "projects", "pades")).toBe("/en/projects/pades");
    expect(localePath("es", "blog", "tag", "c#")).toBe("/es/blog/tag/c%23");
  });
});

describe("sectionFromSegment", () => {
  it("accepts segments in any language", () => {
    expect(sectionFromSegment("proyectos")).toBe("projects");
    expect(sectionFromSegment("projects")).toBe("projects");
    expect(sectionFromSegment("notas")).toBe("notes");
    expect(sectionFromSegment("nada")).toBeUndefined();
  });
});

describe("localizedRewrites", () => {
  it("maps only segments that differ from the folder name", () => {
    const rewrites = localizedRewrites();
    expect(rewrites).toContainEqual({ source: "/es/proyectos", destination: "/es/projects" });
    expect(rewrites).toContainEqual({
      source: "/es/contacto/:path*",
      destination: "/es/contact/:path*",
    });
    expect(rewrites.some((r) => r.source.startsWith("/en/"))).toBe(false);
    expect(rewrites.some((r) => r.source.startsWith("/es/blog"))).toBe(false);
  });
});

describe("switchLocalePath", () => {
  it("translates the section segment", () => {
    expect(switchLocalePath("/es/proyectos", "en")).toBe("/en/projects");
    expect(switchLocalePath("/en/contact", "es")).toBe("/es/contacto");
  });

  it("keeps the slug when the other language has it", () => {
    expect(switchLocalePath("/es/proyectos/pades", "en")).toBe("/en/projects/pades");
    const available = { blog: { en: ["hello"] } };
    expect(switchLocalePath("/es/blog/hello", "en", available)).toBe("/en/blog/hello");
  });

  it("falls back to the section index when the slug is missing", () => {
    const available = { blog: { en: ["other"] } };
    expect(switchLocalePath("/es/blog/hola", "en", available)).toBe("/en/blog");
  });

  it("falls back to the home page for unknown paths", () => {
    expect(switchLocalePath("/", "en")).toBe("/en");
    expect(switchLocalePath("/es", "en")).toBe("/en");
    expect(switchLocalePath("/xx/proyectos", "en")).toBe("/en");
    expect(switchLocalePath("/es/desconocido", "en")).toBe("/en");
  });
});
