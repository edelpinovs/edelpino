/**
 * Turns text into a URL-safe identifier.
 * Example: "Producción Científica 2026" → "produccion-cientifica-2026".
 */
export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
