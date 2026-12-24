"use client";

import { useRef, useState, type FormEvent } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { RichText } from "./RichText";

interface Turn {
  role: "user" | "assistant";
  text: string;
}

/** Floating "Ask Edel" chat. Answers come from /api/ask (Gemini, profile and projects only). */
export function AskEdel({ lang, dict }: { lang: Locale; dict: Dictionary["assistant"] }) {
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const list = useRef<HTMLOListElement>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = question.trim();
    if (!text || busy) return;
    setBusy(true);
    setProblem("");
    setQuestion("");
    const history = turns;
    setTurns([...history, { role: "user", text }]);
    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ lang, question: text, history }),
      });
      const data = (await response.json().catch(() => ({}))) as { answer?: string };
      if (!response.ok || !data.answer) {
        setProblem(response.status === 429 ? dict.limit : dict.error);
      } else {
        setTurns([...history, { role: "user", text }, { role: "assistant", text: data.answer }]);
      }
    } catch {
      setProblem(dict.error);
    } finally {
      setBusy(false);
      requestAnimationFrame(() => list.current?.lastElementChild?.scrollIntoView());
    }
  }

  if (!open) {
    return (
      <button type="button" className="button ask-toggle" onClick={() => setOpen(true)}>
        {dict.open}
      </button>
    );
  }

  return (
    <section className="ask-panel" aria-label={dict.title}>
      <header className="ask-head">
        <strong>{dict.title}</strong>
        <button type="button" className="ask-close" onClick={() => setOpen(false)}>
          {dict.close}
        </button>
      </header>
      <ol className="ask-list" ref={list} aria-live="polite">
        <li className="ask-turn assistant">{dict.intro}</li>
        {turns.map((t, i) => (
          <li key={i} className={`ask-turn ${t.role}`}>
            {t.role === "assistant" ? <RichText text={t.text} /> : t.text}
          </li>
        ))}
        {busy && <li className="ask-turn assistant muted">{dict.thinking}</li>}
      </ol>
      {problem && (
        <p className="ask-problem" role="alert">
          {problem}
        </p>
      )}
      <form className="ask-form" onSubmit={onSubmit}>
        <label className="hidden" htmlFor="ask-question">
          {dict.placeholder}
        </label>
        <textarea
          id="ask-question"
          rows={2}
          maxLength={500}
          placeholder={dict.placeholder}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              e.currentTarget.form?.requestSubmit();
            }
          }}
        />
        <button type="submit" className="button" disabled={busy}>
          {dict.send}
        </button>
      </form>
      <p className="ask-privacy muted">{dict.privacy}</p>
    </section>
  );
}
