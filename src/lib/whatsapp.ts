import { timingSafeEqual } from "node:crypto";
import type { Locale } from "@/i18n/config";
import { toPlainText } from "./rich-text";

/**
 * Public WhatsApp assistant of the site. WhatsApp itself is handled by a small bridge on Edel's
 * Azure test machine (OpenWA, repo asistente-whatsapp); the bridge posts each message to
 * /api/whatsapp with a shared secret and sends back the reply. Separate from Mike: no access to
 * mail, calendar or finances. Pure helpers here; the route is src/app/api/whatsapp/route.ts.
 */

export const whatsappLimits = {
  /** The shared secret must be long, because the route is on the public internet. */
  secretChars: 32,
} as const;

export interface WhatsAppRequest {
  /** Sender's phone, digits only (52XXXXXXXXXX). Used only for the per-sender limit. */
  from: string;
  text: string;
  lang: Locale;
}

export function whatsappEnabled(env: Record<string, string | undefined> = process.env): boolean {
  return (env.WHATSAPP_BRIDGE_SECRET?.trim().length ?? 0) >= whatsappLimits.secretChars;
}

/** Checks "Authorization: Bearer <secret>" in constant time. */
export function validBearer(header: string | null, secret: string | undefined): boolean {
  if (!header || !secret) return false;
  const token = /^Bearer (.+)$/.exec(header.trim())?.[1];
  if (!token) return false;
  const a = Buffer.from(token);
  const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** What the bridge sends: { from, text, lang? }. Undefined when it isn't valid. */
export function parseWhatsAppRequest(raw: unknown): WhatsAppRequest | undefined {
  if (typeof raw !== "object" || raw === null) return undefined;
  const body = raw as { from?: unknown; text?: unknown; lang?: unknown };
  const from = typeof body.from === "string" ? body.from.replace(/\D/g, "") : "";
  if (!/^\d{10,15}$/.test(from)) return undefined;
  if (body.text !== undefined && body.text !== null && typeof body.text !== "string") {
    return undefined;
  }
  const text = typeof body.text === "string" ? body.text.trim() : "";
  return { from, text, lang: body.lang === "en" ? "en" : "es" };
}

/** WhatsApp shows *bold* with one asterisk; links become "text (address)". */
export function toWhatsAppText(text: string, siteUrl: string): string {
  return toPlainText(text.replace(/\*\*([^*\n]+)\*\*/g, "*$1*"), siteUrl);
}
