import { describe, expect, it } from "vitest";
import { locales } from "./config";
import { getDictionary } from "./dictionaries";

function keys(value: unknown, prefix = ""): string[] {
  if (typeof value !== "object" || value === null) return [prefix];
  return Object.entries(value).flatMap(([k, v]) => keys(v, prefix ? `${prefix}.${k}` : k));
}

describe("dictionaries", () => {
  it("every language has the same keys and no empty strings", async () => {
    const [reference, ...rest] = await Promise.all(locales.map((l) => getDictionary(l)));
    const expected = keys(reference).sort();
    for (const dict of rest) {
      expect(keys(dict).sort()).toEqual(expected);
    }
    for (const dict of [reference, ...rest]) {
      for (const path of keys(dict)) {
        const text = path
          .split(".")
          .reduce<unknown>((o, k) => (o as Record<string, unknown>)[k], dict);
        expect(text, path).not.toBe("");
      }
    }
  });
});
