import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Entry, PostMeta, ProjectMeta } from "@/lib/content-types";

/** Site data the blocks read at render time, passed as Puck metadata (serializable). */
export interface SiteMetadata {
  lang: Locale;
  dict: Dictionary;
  projects: { meta: ProjectMeta; cover?: string; loop?: string }[];
  posts: Entry<PostMeta>[];
  cv?: string;
  /** Formspree form id (public), or undefined while the form is not active. */
  formId?: string;
}
