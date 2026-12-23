import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Entry, PostMeta } from "@/lib/content-types";
import { readingTime } from "@/lib/markdown";
import { localePath } from "@/lib/routes";
import { formatDate } from "@/lib/site";

export function PostList({
  lang,
  posts,
  dict,
}: {
  lang: Locale;
  posts: Entry<PostMeta>[];
  dict: Dictionary["blog"];
}) {
  return (
    <ul className="post-list">
      {posts.map(({ meta, body }) => (
        <li key={meta.slug}>
          <Link href={localePath(lang, "blog", meta.slug)}>
            <h3>{meta.title}</h3>
          </Link>
          <p className="muted">
            <time dateTime={meta.date}>{formatDate(meta.date, lang)}</time> · {readingTime(body)}{" "}
            {dict.minutes}
            {meta.draft && <span className="badge"> {dict.draft}</span>}
          </p>
          <p>{meta.summary}</p>
        </li>
      ))}
    </ul>
  );
}
