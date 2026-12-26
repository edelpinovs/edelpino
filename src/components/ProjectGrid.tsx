"use client";

import { useState } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { projectKinds, type ProjectKind, type ProjectMeta } from "@/lib/content-types";
import { ProjectCard } from "./ProjectCard";

export interface GridItem {
  meta: ProjectMeta;
  cover?: string;
  loop?: string;
}

/** Project cards with a filter by kind (university, work, product, client, hobby). */
export function ProjectGrid({
  lang,
  items,
  dict,
}: {
  lang: Locale;
  items: GridItem[];
  dict: Dictionary["projects"];
}) {
  const [kind, setKind] = useState<ProjectKind | "all">("all");
  const present = projectKinds.filter((k) => items.some((i) => i.meta.kind === k));
  const shown = kind === "all" ? items : items.filter((i) => i.meta.kind === kind);
  return (
    <>
      <div className="filters" role="group" aria-label={dict.filter}>
        {(["all", ...present] as const).map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={kind === k}
            onClick={() => setKind(k)}
            className="filter"
          >
            {k === "all" ? dict.all : dict.kinds[k]}
          </button>
        ))}
      </div>
      <div className="grid">
        {shown.map(({ meta, cover, loop }) => (
          <ProjectCard
            key={meta.slug}
            lang={lang}
            meta={meta}
            cover={cover}
            loop={loop}
            dict={dict}
          />
        ))}
      </div>
    </>
  );
}
