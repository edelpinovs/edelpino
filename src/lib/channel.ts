import type { Locale } from "@/i18n/config";
import { AskError, limits, type RateLimiter } from "./assistant";
import { sanitizeAnswer } from "./rich-text";

/**
 * One message from a chat channel (Telegram, WhatsApp) answered by the site's assistant.
 * Each message is answered on its own: channels don't keep the conversation.
 */

export interface ChannelTexts {
  onlyText: string;
  tooLong: string;
  unavailable: string;
  limit: string;
  error: string;
}

export interface ChannelDeps {
  apiKey: string | undefined;
  /** Per-sender limiter (chat id or phone). */
  perSender: RateLimiter;
  /** Daily ceiling shared with the web chat. */
  daily: RateLimiter;
  context: (lang: Locale) => { prompt: string; allowed: Set<string> };
  ask: (opts: { apiKey: string; prompt: string; question: string }) => Promise<string>;
  /** Turns the sanitized Markdown into what the channel shows. */
  format: (answer: string) => string;
  /** Where failures are reported (the server log). Never receives the message text. */
  onError?: (reason: string) => void;
}

/** The reply text for one incoming message; never throws. */
export async function answerMessage(
  message: { sender: string; text: string; lang: Locale },
  texts: ChannelTexts,
  deps: ChannelDeps,
): Promise<string> {
  if (!message.text) return texts.onlyText;
  if (message.text.length > limits.questionChars) return texts.tooLong;
  if (!deps.apiKey) return texts.unavailable;
  if (!deps.perSender.take(message.sender) || !deps.daily.take("all")) return texts.limit;
  try {
    const { prompt, allowed } = deps.context(message.lang);
    const answer = await deps.ask({ apiKey: deps.apiKey, prompt, question: message.text });
    return deps.format(sanitizeAnswer(answer, allowed));
  } catch (e) {
    deps.onError?.(e instanceof Error ? e.message : String(e));
    return e instanceof AskError && e.code === "limit" ? texts.limit : texts.error;
  }
}
