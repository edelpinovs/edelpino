import { describe, expect, it } from "vitest";
import { slugify } from "@/lib/slugify";

describe("slugify", () => {
  it("removes accents and lowercases", () => {
    expect(slugify("Producción Científica 2026")).toBe("produccion-cientifica-2026");
  });

  it("joins runs of symbols and spaces with a single dash", () => {
    expect(slugify("Hola,   mundo!!  ñandú")).toBe("hola-mundo-nandu");
  });

  it("trims leading and trailing dashes", () => {
    expect(slugify("  --Gooolazo--  ")).toBe("gooolazo");
  });

  it("returns an empty string when there are no letters or digits", () => {
    expect(slugify("¡¿?!")).toBe("");
  });
});
