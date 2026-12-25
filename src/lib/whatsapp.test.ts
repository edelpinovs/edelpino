import { describe, expect, it } from "vitest";
import { parseWhatsAppRequest, toWhatsAppText, validBearer, whatsappEnabled } from "./whatsapp";

const secret = "s".repeat(32);

describe("whatsappEnabled", () => {
  it("needs a secret of 32 characters or more", () => {
    expect(whatsappEnabled({ WHATSAPP_BRIDGE_SECRET: secret })).toBe(true);
    expect(whatsappEnabled({ WHATSAPP_BRIDGE_SECRET: "short" })).toBe(false);
    expect(whatsappEnabled({})).toBe(false);
  });
});

describe("validBearer", () => {
  it("accepts only the exact secret as a bearer token", () => {
    expect(validBearer(`Bearer ${secret}`, secret)).toBe(true);
    expect(validBearer(`Bearer ${secret}x`, secret)).toBe(false);
    expect(validBearer(secret, secret)).toBe(false);
    expect(validBearer(null, secret)).toBe(false);
    expect(validBearer(`Bearer ${secret}`, undefined)).toBe(false);
  });
});

describe("parseWhatsAppRequest", () => {
  it("keeps the phone digits, the trimmed text and the language", () => {
    expect(parseWhatsAppRequest({ from: "+52 33 1234 5678", text: "  hola  " })).toEqual({
      from: "523312345678",
      text: "hola",
      lang: "es",
    });
    expect(parseWhatsAppRequest({ from: "523312345678", text: "hi", lang: "en" })?.lang).toBe("en");
  });

  it("accepts a message without text (a voice note or a picture)", () => {
    expect(parseWhatsAppRequest({ from: "523312345678", text: null })?.text).toBe("");
    expect(parseWhatsAppRequest({ from: "523312345678" })?.text).toBe("");
  });

  it("rejects anything else", () => {
    expect(parseWhatsAppRequest(null)).toBeUndefined();
    expect(parseWhatsAppRequest("hola")).toBeUndefined();
    expect(parseWhatsAppRequest({ from: "123", text: "hola" })).toBeUndefined();
    expect(parseWhatsAppRequest({ from: "523312345678", text: 5 })).toBeUndefined();
  });
});

describe("toWhatsAppText", () => {
  it("uses WhatsApp bold and writes links as text and address", () => {
    expect(
      toWhatsAppText("**GT2026** 🎮 [ver](/es/proyectos/gt2026)", "https://edelpino.vercel.app"),
    ).toBe("*GT2026* 🎮 ver (https://edelpino.vercel.app/es/proyectos/gt2026)");
  });
});
