"use client";

import { Puck } from "@puckeditor/core";
import "@puckeditor/core/puck.css";
import { useState } from "react";
import labels from "@/i18n/dictionaries/es.json";
import { locales, type Locale } from "@/i18n/config";
import { editablePages, type EditablePage } from "@/lib/page-types";
import { siteConfig, type SiteData } from "./config";
import type { SiteMetadata } from "./types";

const t = labels.editor;

/** Drag-and-drop editor. Publishing writes JSON files through /api/editor (dev only). */
export function Editor({
  page,
  lang,
  data,
  metadata,
}: {
  page: EditablePage;
  lang: Locale;
  data: SiteData;
  metadata: SiteMetadata;
}) {
  const [status, setStatus] = useState("");

  async function publish(next: SiteData) {
    setStatus("");
    const response = await fetch("/api/editor", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ page, lang, data: next }),
    });
    const result = (await response.json().catch(() => ({}))) as { error?: string };
    setStatus(response.ok ? t.saved : `${t.failed}: ${result.error ?? response.status}`);
  }

  return (
    <Puck
      config={siteConfig}
      data={data}
      metadata={metadata}
      onPublish={publish}
      headerTitle={`${t.title} · ${t.pages[page]} (${lang})`}
      overrides={{
        headerActions: ({ children }) => (
          <>
            {status && (
              <span role="status" className="editor-status">
                {status}
              </span>
            )}
            <nav aria-label={t.pageLabel} className="editor-nav">
              {editablePages.map((p) => (
                <a
                  key={p}
                  className="editor-lang"
                  href={`/editor?page=${p}&lang=${lang}`}
                  aria-current={p === page}
                >
                  {t.pages[p]}
                </a>
              ))}
            </nav>
            {locales.map((l) => (
              <a
                key={l}
                className="editor-lang"
                href={`/editor?page=${page}&lang=${l}`}
                aria-current={l === lang}
              >
                {l.toUpperCase()}
              </a>
            ))}
            {children}
          </>
        ),
      }}
    />
  );
}
