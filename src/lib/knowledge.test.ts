import { describe, expect, it } from "vitest";
import { profiles } from "@/data/profile";
import { assistantContext, assistantPrompt } from "./knowledge";

describe("assistantContext", () => {
  it("builds the prompt from the real profile and caches it per language", () => {
    const es = assistantPrompt("es");
    expect(es).toContain(profiles.es.headline);
    expect(es).toContain("/es/contacto");
    expect(assistantPrompt("es")).toBe(es);
    expect(assistantPrompt("en")).toContain(profiles.en.headline);
  });

  it("allows links to the site's pages and the public profiles", () => {
    const { allowed, prompt } = assistantContext("es");
    expect(prompt).toContain("Page on this site: /es/proyectos/pades");
    expect(allowed.has("/es/proyectos/pades")).toBe(true);
    expect(allowed.has("/es/contacto")).toBe(true);
    expect(allowed.has("https://github.com/edelpinovs")).toBe(true);
  });
});
