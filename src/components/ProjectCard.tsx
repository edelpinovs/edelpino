import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { ProjectMeta } from "@/lib/content-types";
import { localePath } from "@/lib/routes";
import { ProjectCover } from "./ProjectCover";

export function ProjectCard({
  lang,
  meta,
  dict,
  cover,
}: {
  lang: Locale;
  meta: ProjectMeta;
  dict: Dictionary["projects"];
  cover?: string;
}) {
  return (
    <article className="card project-card">
      <Link href={localePath(lang, "projects", meta.slug)} className="card-link">
        <ProjectCover title={meta.title} image={cover} />
        <div className="card-body">
          <p className="eyebrow">{dict.kinds[meta.kind]}</p>
          <h3>{meta.title}</h3>
          <p>{meta.summary}</p>
          <ul className="chips" aria-label={dict.stack}>
            {meta.stack.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
      </Link>
      {meta.demo && (
        <p className="card-actions">
          <a href={meta.demo}>{dict.demo} ↗</a>
        </p>
      )}
    </article>
  );
}
