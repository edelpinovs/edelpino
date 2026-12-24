import {
  askGemini,
  AskError,
  assistantEnabled,
  geminiBody,
  limits,
  parseAskRequest,
  RateLimiter,
} from "@/lib/assistant";
import { assistantPrompt, dailyLimiter } from "@/lib/knowledge";

// "Ask Edel" chat: POST { lang, question, history } → { answer }.
// Needs GEMINI_API_KEY on the server; without it this route answers 503 and the chat is hidden.

const perVisitor = new RateLimiter(limits.perVisitor, limits.windowMs);

function error(code: AskError["code"], status: number) {
  return Response.json({ error: code }, { status });
}

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!assistantEnabled() || !apiKey) return error("unavailable", 503);

  let ask;
  try {
    ask = parseAskRequest(await request.json());
  } catch {
    return error("invalid", 400);
  }

  const visitor = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!perVisitor.take(visitor) || !dailyLimiter.take("all")) return error("limit", 429);

  try {
    const answer = await askGemini({
      apiKey,
      model: process.env.GEMINI_MODEL?.trim() || "gemini-3.1-flash-lite",
      body: geminiBody(assistantPrompt(ask.lang), ask.history, ask.question),
    });
    return Response.json({ answer });
  } catch (e) {
    if (e instanceof AskError && e.code === "limit") return error("limit", 429);
    return error("failed", 502);
  }
}
