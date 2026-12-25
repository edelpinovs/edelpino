import { describe, expect, it, vi } from "vitest";
import { AskError, limits, RateLimiter } from "./assistant";
import { answerMessage, type ChannelDeps, type ChannelTexts } from "./channel";

const texts: ChannelTexts = {
  onlyText: "only text",
  tooLong: "too long",
  unavailable: "unavailable",
  limit: "limit",
  error: "error",
};

function deps(over: Partial<ChannelDeps> = {}): ChannelDeps {
  return {
    apiKey: "key",
    perSender: new RateLimiter(2, 60_000),
    daily: new RateLimiter(10, 60_000),
    context: () => ({ prompt: "prompt", allowed: new Set(["/es/proyectos"]) }),
    ask: async () => "See [projects](/es/proyectos) and [bad](https://evil.example)",
    format: (answer) => `<${answer}>`,
    ...over,
  };
}

const msg = (text: string) => ({ sender: "523312345678", text, lang: "es" as const });

describe("answerMessage", () => {
  it("answers with the sanitized and formatted reply", async () => {
    const ask = vi.fn(async () => "See [projects](/es/proyectos) and [bad](https://evil.example)");
    const reply = await answerMessage(msg("hola"), texts, deps({ ask }));
    expect(reply).toBe("<See [projects](/es/proyectos) and bad>");
    expect(ask).toHaveBeenCalledWith({ apiKey: "key", prompt: "prompt", question: "hola" });
  });

  it("explains when there is no text, it is too long or there is no key", async () => {
    expect(await answerMessage(msg(""), texts, deps())).toBe("only text");
    const long = "a".repeat(limits.questionChars + 1);
    expect(await answerMessage(msg(long), texts, deps())).toBe("too long");
    expect(await answerMessage(msg("hola"), texts, deps({ apiKey: undefined }))).toBe(
      "unavailable",
    );
  });

  it("stops each sender at the limit and respects the daily ceiling", async () => {
    const d = deps();
    expect(await answerMessage(msg("1"), texts, d)).not.toBe("limit");
    expect(await answerMessage(msg("2"), texts, d)).not.toBe("limit");
    expect(await answerMessage(msg("3"), texts, d)).toBe("limit");
    const daily = new RateLimiter(0, 60_000);
    expect(await answerMessage(msg("1"), texts, deps({ daily }))).toBe("limit");
  });

  it("turns failures into the error or limit text and reports them", async () => {
    const onError = vi.fn();
    const failing = deps({
      ask: async () => {
        throw new Error("boom");
      },
      onError,
    });
    expect(await answerMessage(msg("hola"), texts, failing)).toBe("error");
    expect(onError).toHaveBeenCalledWith("boom");
    const quota = deps({
      ask: async () => {
        throw new AskError("limit", "quota");
      },
    });
    expect(await answerMessage(msg("hola"), texts, quota)).toBe("limit");
  });
});
