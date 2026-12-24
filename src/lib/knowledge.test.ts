import { describe, expect, it } from "vitest";
import { profiles } from "@/data/profile";
import { assistantPrompt } from "./knowledge";

describe("assistantPrompt", () => {
  it("builds the prompt from the real profile and caches it per language", () => {
    const es = assistantPrompt("es");
    expect(es).toContain(profiles.es.headline);
    expect(es).toContain("/es/contacto");
    expect(assistantPrompt("es")).toBe(es);
    expect(assistantPrompt("en")).toContain(profiles.en.headline);
  });
});
