import { describe, expect, it, vi } from "vitest";
import { profiles } from "@/data/profile";
import {
  askGemini,
  AskError,
  assistantEnabled,
  buildKnowledge,
  geminiBody,
  geminiText,
  limits,
  parseAskRequest,
  RateLimiter,
  systemPrompt,
} from "./assistant";
import type { Entry, PostMeta, ProjectMeta } from "./content-types";

const project = (draft = false): Entry<ProjectMeta> => ({
  meta: {
    collection: "projects",
    slug: "pades",
    lang: "es",
    title: "PADES",
    summary: "Tesis.",
    date: "",
    tags: [],
    draft,
    order: 1,
    featured: true,
    kind: "university",
    role: "Autor",
    status: "Prototipo",
    stack: ["Next.js"],
    demo: "https://pades.example",
  },
  body: "Cuerpo   del\n\ncaso",
});

const post = (draft: boolean): Entry<PostMeta> => ({
  meta: {
    collection: "blog",
    slug: draft ? "borrador" : "listo",
    lang: "es",
    title: draft ? "Borrador" : "Listo",
    summary: "Resumen",
    date: "2026-12-24",
    tags: [],
    draft,
  },
  body: "",
});

describe("assistantEnabled", () => {
  it("needs a Gemini key", () => {
    expect(assistantEnabled({ GEMINI_API_KEY: "k" })).toBe(true);
    expect(assistantEnabled({ GEMINI_API_KEY: " " })).toBe(false);
    expect(assistantEnabled({})).toBe(false);
  });
});

describe("parseAskRequest", () => {
  it("trims the question and keeps the last turns of the history", () => {
    const history = Array.from({ length: 10 }, (_, i) => ({
      role: i % 2 ? "assistant" : "user",
      text: ` t${i} `,
    }));
    const req = parseAskRequest({ lang: "en", question: "  ¿Hola? ", history });
    expect(req.lang).toBe("en");
    expect(req.question).toBe("¿Hola?");
    expect(req.history).toHaveLength(limits.historyTurns);
    expect(req.history.at(-1)).toEqual({ role: "assistant", text: "t9" });
  });

  it("drops malformed turns and defaults to Spanish", () => {
    const req = parseAskRequest({
      question: "q",
      history: [{ role: "system", text: "x" }, { role: "user", text: "" }, "x", null],
    });
    expect(req).toEqual({ lang: "es", question: "q", history: [] });
  });

  it.each([null, {}, { question: "  " }, { question: "x".repeat(limits.questionChars + 1) }])(
    "rejects %j",
    (raw) => {
      expect(() => parseAskRequest(raw)).toThrow(AskError);
    },
  );
});

describe("RateLimiter", () => {
  it("allows up to the limit in the window, then again after it", () => {
    const limiter = new RateLimiter(2, 1000);
    expect(limiter.take("a", 0)).toBe(true);
    expect(limiter.take("a", 10)).toBe(true);
    expect(limiter.take("a", 20)).toBe(false);
    expect(limiter.take("b", 20)).toBe(true);
    expect(limiter.take("a", 1015)).toBe(true);
  });

  it("forgets old keys when it grows", () => {
    const limiter = new RateLimiter(1, 10);
    for (let i = 0; i < 5001; i++) limiter.take(`k${i}`, 0);
    expect(limiter.take("new", 100)).toBe(true);
    expect(limiter.take("k0", 100)).toBe(true);
  });
});

describe("buildKnowledge and systemPrompt", () => {
  const knowledge = buildKnowledge({
    lang: "es",
    name: "Edel Pino González",
    contactUrl: "https://edelpino.vercel.app/es/contacto",
    profile: profiles.es,
    projects: [project(), { ...project(true), meta: { ...project(true).meta, title: "Oculto" } }],
    posts: [post(false), post(true)],
  });

  it("includes the profile, published projects and posts, and the contact form", () => {
    expect(knowledge).toContain(profiles.es.headline);
    expect(knowledge).toContain(profiles.es.jobs[0]?.role ?? "");
    expect(knowledge).toContain("### PADES");
    expect(knowledge).toContain("Cuerpo del caso");
    expect(knowledge).toContain("- Listo: Resumen");
    expect(knowledge).toContain("Contact form: https://edelpino.vercel.app/es/contacto");
  });

  it("leaves drafts out", () => {
    expect(knowledge).not.toContain("Oculto");
    expect(knowledge).not.toContain("Borrador");
  });

  it("puts the rules before the profile and names the fallback language", () => {
    const prompt = systemPrompt("en", knowledge);
    expect(prompt.indexOf("Use only the facts")).toBeLessThan(prompt.indexOf("PROFILE"));
    expect(prompt).toContain("use English");
    expect(systemPrompt("es", "x")).toContain("use Spanish");
  });

  it("clips long project texts", () => {
    const long = buildKnowledge({
      lang: "es",
      name: "E",
      contactUrl: "u",
      profile: profiles.es,
      projects: [{ ...project(), body: "a".repeat(2000) }],
      posts: [],
    });
    expect(long).toContain(`${"a".repeat(1200)}…`);
  });
});

describe("geminiBody and geminiText", () => {
  it("maps the history to Gemini roles and ends with the question", () => {
    const body = geminiBody("sys", [{ role: "assistant", text: "hola" }], "¿qué haces?") as {
      contents: { role: string; parts: { text: string }[] }[];
      systemInstruction: { parts: { text: string }[] };
    };
    expect(body.systemInstruction.parts[0]?.text).toBe("sys");
    expect(body.contents.map((c) => c.role)).toEqual(["model", "user"]);
    expect(body.contents.at(-1)?.parts[0]?.text).toBe("¿qué haces?");
  });

  it("joins the text parts and skips thoughts", () => {
    const data = {
      candidates: [
        {
          content: { parts: [{ text: "pienso", thought: true }, { text: "Hola " }, { text: "!" }] },
        },
      ],
    };
    expect(geminiText(data)).toBe("Hola !");
  });

  it("returns undefined when blocked or empty", () => {
    expect(geminiText({ promptFeedback: { blockReason: "SAFETY" } })).toBeUndefined();
    expect(geminiText({ candidates: [] })).toBeUndefined();
    expect(geminiText(null)).toBeUndefined();
  });
});

describe("askGemini", () => {
  const reply = (status: number, body: unknown) =>
    vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify(body), { status }));

  it("sends the key in a header and returns the text", async () => {
    const fetchFn = reply(200, { candidates: [{ content: { parts: [{ text: "Sí" }] } }] });
    const text = await askGemini({ apiKey: "k", model: "m 1", body: { a: 1 }, fetchFn });
    expect(text).toBe("Sí");
    const [url, init] = fetchFn.mock.calls[0] ?? [];
    expect(url).toContain("/models/m%201:generateContent");
    expect((init?.headers as Record<string, string>)["x-goog-api-key"]).toBe("k");
  });

  it.each([
    [429, {}, "limit"],
    [500, {}, "failed"],
    [200, { candidates: [] }, "failed"],
  ])("maps status %i to %s", async (status, body, code) => {
    await expect(
      askGemini({ apiKey: "k", model: "m", body: {}, fetchFn: reply(status, body) }),
    ).rejects.toMatchObject({ code });
  });
});
