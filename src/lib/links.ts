/**
 * A link typed in the visual editor, or undefined when it is not safe to render.
 * Allows site paths (/es/proyectos), https:// addresses and mailto: links.
 */
export function safeHref(href: unknown): string | undefined {
  if (typeof href !== "string") return undefined;
  const value = href.trim();
  if (/^\/(?!\/)/.test(value)) return value;
  if (/^https:\/\/[^\s]+$/i.test(value)) return value;
  if (/^mailto:[^\s@]+@[^\s@]+$/i.test(value)) return value;
  return undefined;
}

/** Splits a text area into paragraphs on blank lines. */
export function paragraphs(text: unknown): string[] {
  if (typeof text !== "string") return [];
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}
