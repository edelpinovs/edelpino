import { after } from "next/server";
import { getDictionary } from "@/i18n/dictionaries";
import { askGemini, geminiBody, limits, RateLimiter } from "@/lib/assistant";
import { answerMessage } from "@/lib/channel";
import { assistantContext, dailyLimiter } from "@/lib/knowledge";
import { toPlainText } from "@/lib/rich-text";
import { siteUrl } from "@/lib/site";
import { parseUpdate, sendTelegram, telegramEnabled, validSecret } from "@/lib/telegram";

// Webhook of the site's public Telegram bot. Telegram sends each message here (see
// docs/TELEGRAM.md); we answer 200 at once and reply with the same assistant as the web chat.

const perChat = new RateLimiter(limits.perVisitor, limits.windowMs);

export async function POST(request: Request) {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  if (!telegramEnabled() || !token) return new Response("Not found", { status: 404 });
  if (
    !validSecret(
      request.headers.get("x-telegram-bot-api-secret-token"),
      process.env.TELEGRAM_WEBHOOK_SECRET?.trim(),
    )
  ) {
    return new Response("Forbidden", { status: 403 });
  }

  const message = parseUpdate(await request.json().catch(() => null));
  if (!message) return new Response("ok");

  // Telegram retries slow webhooks, so the reply happens after the response.
  after(async () => {
    const { telegram: t } = await getDictionary(message.lang);
    const text = message.isStart
      ? t.start
      : await answerMessage({ sender: String(message.chatId), ...message }, t, {
          apiKey: process.env.GEMINI_API_KEY?.trim(),
          perSender: perChat,
          daily: dailyLimiter,
          context: assistantContext,
          ask: ({ apiKey, prompt, question }) =>
            askGemini({
              apiKey,
              model: process.env.GEMINI_MODEL?.trim() || "gemini-3.1-flash-lite",
              body: geminiBody(prompt, [], question),
            }),
          format: (answer) => toPlainText(answer, siteUrl),
        });
    await sendTelegram({ token, chatId: message.chatId, text }).catch(() => undefined);
  });
  return new Response("ok");
}
