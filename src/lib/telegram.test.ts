import { describe, expect, it, vi } from "vitest";
import {
  chunks,
  parseUpdate,
  sendTelegram,
  telegramEnabled,
  telegramLang,
  validSecret,
} from "./telegram";

const update = (message: Record<string, unknown>) => ({ update_id: 1, message });

describe("telegramEnabled", () => {
  it("needs the bot token and the webhook secret", () => {
    expect(telegramEnabled({ TELEGRAM_BOT_TOKEN: "t", TELEGRAM_WEBHOOK_SECRET: "s" })).toBe(true);
    expect(telegramEnabled({ TELEGRAM_BOT_TOKEN: "t" })).toBe(false);
    expect(telegramEnabled({})).toBe(false);
  });
});

describe("validSecret", () => {
  it("accepts only the exact secret", () => {
    expect(validSecret("abc", "abc")).toBe(true);
    expect(validSecret("abd", "abc")).toBe(false);
    expect(validSecret("ab", "abc")).toBe(false);
    expect(validSecret(null, "abc")).toBe(false);
    expect(validSecret("abc", undefined)).toBe(false);
  });
});

describe("telegramLang", () => {
  it("uses English only for English Telegram users", () => {
    expect(telegramLang("en")).toBe("en");
    expect(telegramLang("en-US")).toBe("en");
    expect(telegramLang("es")).toBe("es");
    expect(telegramLang(undefined)).toBe("es");
  });
});

describe("parseUpdate", () => {
  it("reads a private text message", () => {
    const parsed = parseUpdate(
      update({
        chat: { id: 7, type: "private" },
        from: { language_code: "en" },
        text: "  Hi there ",
      }),
    );
    expect(parsed).toEqual({ chatId: 7, text: "Hi there", lang: "en", isStart: false });
  });

  it("detects /start and messages without text", () => {
    expect(parseUpdate(update({ chat: { id: 7, type: "private" }, text: "/start" }))?.isStart).toBe(
      true,
    );
    expect(parseUpdate(update({ chat: { id: 7, type: "private" } }))?.text).toBe("");
  });

  it.each([
    null,
    {},
    { edited_message: {} },
    update({ chat: { id: 7, type: "group" }, text: "hola" }),
    update({ chat: { id: "7", type: "private" }, text: "hola" }),
    update({ chat: { id: 7, type: "private" }, from: { is_bot: true }, text: "hola" }),
  ])("ignores %j", (raw) => {
    expect(parseUpdate(raw)).toBeUndefined();
  });
});

describe("chunks", () => {
  it("splits long text and keeps short text whole", () => {
    expect(chunks("abcdef", 4)).toEqual(["abcd", "ef"]);
    expect(chunks("hola")).toEqual(["hola"]);
    expect(chunks("")).toEqual([""]);
  });
});

describe("sendTelegram", () => {
  it("sends each part as plain text to the chat", async () => {
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(new Response("{}", { status: 200 }));
    await sendTelegram({ token: "T", chatId: 9, text: "x".repeat(4500), fetchFn });
    expect(fetchFn).toHaveBeenCalledTimes(2);
    const [url, init] = fetchFn.mock.calls[0] ?? [];
    expect(url).toBe("https://api.telegram.org/botT/sendMessage");
    expect(JSON.parse(String(init?.body))).toMatchObject({ chat_id: 9 });
    expect(JSON.parse(String(init?.body))).not.toHaveProperty("parse_mode");
  });

  it("fails when Telegram refuses", async () => {
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(new Response("{}", { status: 403 }));
    await expect(sendTelegram({ token: "T", chatId: 9, text: "hola", fetchFn })).rejects.toThrow(
      "403",
    );
  });
});
