/* eslint-disable @next/next/no-img-element -- answer images are screenshots in public/ */
import type { ReactNode } from "react";
import { safeHref } from "@/lib/links";
import { parseRich, type Inline } from "@/lib/rich-text";

// Renders the assistant's Markdown subset as React elements: no HTML is ever injected.

function inline(token: Inline, key: number): ReactNode {
  switch (token.kind) {
    case "bold":
      return <strong key={key}>{token.text}</strong>;
    case "italic":
      return <em key={key}>{token.text}</em>;
    case "code":
      return <code key={key}>{token.text}</code>;
    case "link": {
      const href = safeHref(token.href);
      if (!href) return token.text;
      const external = !href.startsWith("/");
      return (
        <a
          key={key}
          href={href}
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {token.text}
        </a>
      );
    }
    case "image": {
      const src = safeHref(token.src);
      if (!src?.startsWith("/")) return token.alt;
      return <img key={key} className="rich-image" src={src} alt={token.alt} loading="lazy" />;
    }
    default:
      return token.text;
  }
}

export function RichText({ text }: { text: string }) {
  return (
    <div className="rich">
      {parseRich(text).map((block, i) =>
        block.kind === "list" ? (
          <ul key={i}>
            {block.items.map((item, j) => (
              <li key={j}>{item.map(inline)}</li>
            ))}
          </ul>
        ) : (
          <p key={i}>{block.inlines.map(inline)}</p>
        ),
      )}
    </div>
  );
}
