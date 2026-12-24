import { timingSafeEqual } from "node:crypto";
import type { Locale } from "@/i18n/config";

/**
 * Public Telegram bot of the site: anyone can ask about Edel and gets the same answers as the
 * web chat. It is a separate bot from Mike (Edel's private assistant) and has no access to mail,
 * calendar or finances. Pure helpers here; the webhook is src/app/api/telegram/route.ts.
 */

export const telegramLimits = {
  /** Telegram allows 4096 characters per message. */
  messageChars: 4000,
} as const;

export interface IncomingMessage {
  chatId: number;
  text: string;
  lang: Locale;
  isStart: boolean;
}

export function telegramEnabled(env: Record<string, string | undefined> = process.env): boolean {
  return Boolean(env.TELEGRAM_BOT_TOKEN?.trim() && env.TELEGRAM_WEBHOOK_SECRET?.trim());
}

/** Compares the secret Telegram sends in X-Telegram-Bot-Api-Secret-Token, in constant time. */
export function validSecret(header: string | null, secret: string | undefined): boolean {
  if (!header || !secret) return false;
  const a = Buffer.from(header);
  const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** English for users whose Telegram is in English; Spanish for everyone else. */
export function telegramLang(code: unknown): Locale {
  return typeof code === "string" && code.toLowerCase().startsWith("en") ? "en" : "es";
}

/** The private text message in an update, or undefined for anything else (groups, media, edits). */
export function parseUpdate(raw: unknown): IncomingMessage | undefined {
  const message = (raw as { message?: Record<string, unknown> } | null)?.message;
  if (!message) return undefined;
  const chat = message.chat as { id?: unknown; type?: unknown } | undefined;
  if (typeof chat?.id !== "number" || chat.type !== "private") return undefined;
  const from = message.from as { language_code?: unknown; is_bot?: unknown } | undefined;
  if (from?.is_bot === true) return undefined;
  const text = typeof message.text === "string" ? message.text.trim() : "";
  return {
    chatId: chat.id,
    text,
    lang: telegramLang(from?.language_code),
    isStart: /^\/start\b/.test(text),
  };
}

/** Splits a long answer into Telegram-sized messages. */
export function chunks(text: string, size: number = telegramLimits.messageChars): string[] {
  const parts: string[] = [];
  for (let i = 0; i < text.length; i += size) parts.push(text.slice(i, i + size));
  return parts.length ? parts : [""];
}

/** Sends plain text (no parse mode, so the model's text can't break the markup). */
export async function sendTelegram(opts: {
  token: string;
  chatId: number;
  text: string;
  fetchFn?: typeof fetch;
}): Promise<void> {
  const fetchFn = opts.fetchFn ?? fetch;
  for (const part of chunks(opts.text)) {
    const response = await fetchFn(`https://api.telegram.org/bot${opts.token}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        chat_id: opts.chatId,
        text: part,
        link_preview_options: { is_disabled: true },
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`Telegram sendMessage answered ${response.status}`);
  }
}
