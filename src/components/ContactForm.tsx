"use client";

import { useState, type FormEvent } from "react";
import type { Dictionary } from "@/i18n/dictionaries";

type State = "idle" | "sending" | "sent" | "failed";

/**
 * Sends the form to Formspree. The form id is public (it only receives messages),
 * so it can live in NEXT_PUBLIC_FORMSPREE_FORM_ID.
 */
export function ContactForm({ dict, formId }: { dict: Dictionary["contact"]; formId?: string }) {
  const [state, setState] = useState<State>("idle");

  if (!formId) return <p className="notice">{dict.unavailable}</p>;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setState("sending");
    try {
      const response = await fetch(`https://formspree.io/f/${formId}`, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error(String(response.status));
      form.reset();
      setState("sent");
    } catch {
      setState("failed");
    }
  }

  return (
    <form className="contact-form" onSubmit={onSubmit}>
      <label>
        {dict.name}
        <input name="name" autoComplete="name" required maxLength={100} />
      </label>
      <label>
        {dict.email}
        <input name="email" type="email" autoComplete="email" required maxLength={200} />
      </label>
      <label>
        {dict.reason}
        <select name="reason" defaultValue="job">
          <option value="job">{dict.reasons.job}</option>
          <option value="project">{dict.reasons.project}</option>
          <option value="other">{dict.reasons.other}</option>
        </select>
      </label>
      <label>
        {dict.message}
        <textarea name="message" required rows={6} maxLength={5000} />
      </label>
      {/* Hidden field: bots fill it, Formspree discards those messages. */}
      <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className="hidden" />
      <button type="submit" disabled={state === "sending"}>
        {state === "sending" ? dict.sending : dict.send}
      </button>
      <p role="status" className="muted">
        {state === "sent" && dict.sent}
        {state === "failed" && dict.failed}
      </p>
    </form>
  );
}
