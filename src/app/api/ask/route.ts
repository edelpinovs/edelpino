import { profiles } from "@/data/profile";
import {
  askGemini,
  AskError,
  assistantEnabled,
  buildKnowledge,
  geminiBody,
  limits,
  parseAskRequest,
  RateLimiter,
  systemPrompt,
} from "@/lib/assistant";
import { getPosts, getProjects } from "@/lib/content";
import { localePath } from "@/lib/routes";
import { absoluteUrl, author } from "@/lib/site";
import type { Locale } from "@/i18n/config";

// "Ask Edel" chat: POST { lang, question, history } → { answer }.
// Needs GEMINI_API_KEY on the server; without it this route answers 503 and the chat is hidden.

const perVisitor = new RateLimiter(limits.perVisitor, limits.windowMs);
const perDay = new RateLimiter(limits.perDay, 24 * 60 * 60 * 1000);
const prompts = new Map<Locale, string>();

function promptFor(lang: Locale): string {
  const cached = prompts.get(lang);
  if (cached) return cached;
  const prompt = systemPrompt(
    lang,
    buildKnowledge({
      lang,
      name: author.name,
      contactUrl: absoluteUrl(localePath(lang, "contact")),
      profile: profiles[lang],
      projects: getProjects(lang),
      posts: getPosts("blog", lang),
    }),
  );
  prompts.set(lang, prompt);
  return prompt;
}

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
  if (!perVisitor.take(visitor) || !perDay.take("all")) return error("limit", 429);

  try {
    const answer = await askGemini({
      apiKey,
      model: process.env.GEMINI_MODEL?.trim() || "gemini-3.1-flash-lite",
      body: geminiBody(promptFor(ask.lang), ask.history, ask.question),
    });
    return Response.json({ answer });
  } catch (e) {
    if (e instanceof AskError && e.code === "limit") return error("limit", 429);
    return error("failed", 502);
  }
}
