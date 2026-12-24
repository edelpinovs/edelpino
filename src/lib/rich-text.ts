import { safeHref } from "./links";

/**
 * A tiny, safe Markdown subset for the assistant's answers: paragraphs, "- " lists, **bold**,
 * *italics*, `code`, [links](url) and ![images](url). It never produces HTML: the chat renders
 * these tokens as React elements, so nothing the model writes can inject markup.
 */

export type Inline =
  | { kind: "text"; text: string }
  | { kind: "bold"; text: string }
  | { kind: "italic"; text: string }
  | { kind: "code"; text: string }
  | { kind: "link"; text: string; href: string }
  | { kind: "image"; alt: string; src: string };

export type Block = { kind: "paragraph"; inlines: Inline[] } | { kind: "list"; items: Inline[][] };

const pattern =
  /!\[([^\]\n]*)\]\(([^)\s]+)\)|\[([^\]\n]+)\]\(([^)\s]+)\)|\*\*([^*\n]+)\*\*|`([^`\n]+)`|\*([^*\n]+)\*|_([^_\n]+)_/g;

export function parseInline(text: string): Inline[] {
  const out: Inline[] = [];
  let last = 0;
  for (const m of text.matchAll(pattern)) {
    const index = m.index ?? 0;
    if (index > last) out.push({ kind: "text", text: text.slice(last, index) });
    if (m[2] !== undefined) out.push({ kind: "image", alt: m[1] ?? "", src: m[2] });
    else if (m[4] !== undefined) out.push({ kind: "link", text: m[3] ?? "", href: m[4] });
    else if (m[5] !== undefined) out.push({ kind: "bold", text: m[5] });
    else if (m[6] !== undefined) out.push({ kind: "code", text: m[6] });
    else out.push({ kind: "italic", text: m[7] ?? m[8] ?? "" });
    last = index + m[0].length;
  }
  if (last < text.length) out.push({ kind: "text", text: text.slice(last) });
  return out;
}

/** Splits an answer into paragraphs and lists. */
export function parseRich(text: string): Block[] {
  const blocks: Block[] = [];
  for (const chunk of text.replace(/\r\n/g, "\n").split(/\n\s*\n/)) {
    const lines = chunk.split("\n").filter((l) => l.trim());
    if (!lines.length) continue;
    let paragraph: string[] = [];
    let items: string[] = [];
    const flush = () => {
      if (paragraph.length)
        blocks.push({ kind: "paragraph", inlines: parseInline(paragraph.join("\n")) });
      if (items.length) blocks.push({ kind: "list", items: items.map(parseInline) });
      paragraph = [];
      items = [];
    };
    for (const line of lines) {
      const item = /^\s*(?:[-*•]|\d+[.)])\s+(.*)$/.exec(line);
      if (item) {
        if (paragraph.length) flush();
        items.push(item[1] ?? "");
      } else {
        if (items.length) flush();
        paragraph.push(line.replace(/^#{1,6}\s+/, ""));
      }
    }
    flush();
  }
  return blocks;
}

/** Every address written in a text (https URLs and site paths after ": " or "("). */
export function addressesIn(text: string): Set<string> {
  const found = new Set<string>();
  for (const m of text.matchAll(/https:\/\/[^\s)<>"']+/g)) found.add(m[0].replace(/[.,;]+$/, ""));
  for (const m of text.matchAll(/(?:^|[\s(:])(\/[A-Za-z0-9][^\s)<>"']*)/gm)) {
    found.add((m[1] ?? "").replace(/[.,;]+$/, ""));
  }
  return found;
}

/**
 * Keeps only links and images whose address is in `allowed` (the addresses of the site's own
 * content). Images must also be files of this site. Anything else becomes plain text, so the
 * model can't point visitors to an address it made up.
 */
export function sanitizeAnswer(text: string, allowed: Set<string>): string {
  return text.replace(
    /(!?)\[([^\]\n]*)\]\(([^)\s]+)\)/g,
    (_all, bang: string, label: string, address: string) => {
      const href = safeHref(address);
      const ok = href !== undefined && allowed.has(href) && (!bang || href.startsWith("/"));
      if (ok) return `${bang}[${label}](${href})`;
      return label;
    },
  );
}

/** Plain text for channels without Markdown (Telegram): links become "text (address)". */
export function toPlainText(text: string, siteUrl: string): string {
  const absolute = (address: string) =>
    address.startsWith("/") ? `${siteUrl}${address}` : address;
  return text
    .replace(/!\[([^\]\n]*)\]\(([^)\s]+)\)/g, (_a, alt: string, src: string) =>
      alt ? `${alt}: ${absolute(src)}` : absolute(src),
    )
    .replace(/\[([^\]\n]+)\]\(([^)\s]+)\)/g, (_a, label: string, href: string) =>
      label === href ? absolute(href) : `${label} (${absolute(href)})`,
    )
    .replace(/\*\*([^*\n]+)\*\*/g, "$1")
    .replace(/`([^`\n]+)`/g, "$1");
}
