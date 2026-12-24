import { describe, expect, it } from "vitest";
import { addressesIn, parseInline, parseRich, sanitizeAnswer, toPlainText } from "./rich-text";

describe("parseInline", () => {
  it("reads bold, italics, code, links and images", () => {
    expect(
      parseInline("Hola **Edel** y *IA* con `npm` en [PADES](/es/proyectos/pades) ![cap](/p.png)"),
    ).toEqual([
      { kind: "text", text: "Hola " },
      { kind: "bold", text: "Edel" },
      { kind: "text", text: " y " },
      { kind: "italic", text: "IA" },
      { kind: "text", text: " con " },
      { kind: "code", text: "npm" },
      { kind: "text", text: " en " },
      { kind: "link", text: "PADES", href: "/es/proyectos/pades" },
      { kind: "text", text: " " },
      { kind: "image", alt: "cap", src: "/p.png" },
    ]);
  });

  it("keeps HTML as plain text and reads _italics_", () => {
    expect(parseInline("<b>hola</b> _sí_")).toEqual([
      { kind: "text", text: "<b>hola</b> " },
      { kind: "italic", text: "sí" },
    ]);
  });
});

describe("parseRich", () => {
  it("splits paragraphs and lists, and drops heading marks", () => {
    const blocks = parseRich("## Hola 👋\nTexto\n- uno\n- **dos**\n\n1. tres\nfin");
    expect(blocks.map((b) => b.kind)).toEqual(["paragraph", "list", "list", "paragraph"]);
    expect(blocks[0]).toEqual({
      kind: "paragraph",
      inlines: [{ kind: "text", text: "Hola 👋\nTexto" }],
    });
    expect(blocks[1]).toMatchObject({
      kind: "list",
      items: [[{ text: "uno" }], [{ kind: "bold" }]],
    });
  });

  it("ignores empty text", () => {
    expect(parseRich("\n\n  \n")).toEqual([]);
  });
});

describe("addressesIn", () => {
  it("collects https URLs and site paths", () => {
    const found = addressesIn(
      "Demo: https://pades.example.\nPage on this site: /es/proyectos/pades\nCV (PDF): /cv/cv-es.pdf (also /x)",
    );
    expect([...found].sort()).toEqual(
      ["/cv/cv-es.pdf", "/es/proyectos/pades", "/x", "https://pades.example"].sort(),
    );
  });
});

describe("sanitizeAnswer", () => {
  const allowed = new Set([
    "/es/proyectos/pades",
    "/projects/pades/1.png",
    "https://pades.example",
  ]);

  it("keeps links and site images from the allowed list", () => {
    const text =
      "[PADES](/es/proyectos/pades) [demo](https://pades.example) ![c](/projects/pades/1.png)";
    expect(sanitizeAnswer(text, allowed)).toBe(text);
  });

  it("turns made-up links, unsafe links and outside images into plain text", () => {
    expect(sanitizeAnswer("[x](https://evil.example) [y](javascript:alert(1))", allowed)).toBe(
      "x y)",
    );
    expect(sanitizeAnswer("![demo](https://pades.example)", allowed)).toBe("demo");
  });
});

describe("toPlainText", () => {
  it("writes links and images as text with full addresses", () => {
    expect(
      toPlainText(
        "**PADES**: [su página](/es/proyectos/pades), [https://a.example](https://a.example) ![cap](/c.png) ![](/d.png) `npm`",
        "https://edelpino.vercel.app",
      ),
    ).toBe(
      "PADES: su página (https://edelpino.vercel.app/es/proyectos/pades), https://a.example cap: https://edelpino.vercel.app/c.png https://edelpino.vercel.app/d.png npm",
    );
  });
});
