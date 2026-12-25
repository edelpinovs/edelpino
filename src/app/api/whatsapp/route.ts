import { getDictionary } from "@/i18n/dictionaries";
import { askGemini, geminiBody, limits, RateLimiter } from "@/lib/assistant";
import { answerMessage } from "@/lib/channel";
import { assistantContext, dailyLimiter } from "@/lib/knowledge";
import { siteUrl } from "@/lib/site";
import { parseWhatsAppRequest, toWhatsAppText, validBearer, whatsappEnabled } from "@/lib/whatsapp";

// Called by the WhatsApp bridge on the Azure test machine (docs/WHATSAPP.md), never by
// browsers. The bridge already answered WhatsApp, so it can wait for the reply here.

export const maxDuration = 30;

const perPhone = new RateLimiter(limits.perVisitor, limits.windowMs);

export async function POST(request: Request) {
  if (!whatsappEnabled()) return new Response("Not found", { status: 404 });
  const secret = process.env.WHATSAPP_BRIDGE_SECRET?.trim();
  if (!validBearer(request.headers.get("authorization"), secret)) {
    return new Response("Unauthorized", { status: 401 });
  }
  const message = parseWhatsAppRequest(await request.json().catch(() => null));
  if (!message) return Response.json({ error: "invalid" }, { status: 400 });

  const { whatsapp } = await getDictionary(message.lang);
  const reply = await answerMessage({ sender: message.from, ...message }, whatsapp, {
    apiKey: process.env.GEMINI_API_KEY?.trim(),
    perSender: perPhone,
    daily: dailyLimiter,
    context: assistantContext,
    ask: ({ apiKey, prompt, question }) =>
      askGemini({
        apiKey,
        model: process.env.GEMINI_MODEL?.trim() || "gemini-3.1-flash-lite",
        body: geminiBody(prompt, [], question),
      }),
    onError: (reason) => console.error(`[whatsapp] assistant failed: ${reason}`),
    format: (answer) => toWhatsAppText(answer, siteUrl),
  });
  return Response.json({ reply });
}
