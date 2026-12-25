// Demo videos of the projects: the full one on YouTube, a short muted loop in public/.

const youtubeHosts = new Set(["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be"]);
const idPattern = /^[A-Za-z0-9_-]{11}$/;

/** The 11-character YouTube id of a watch, share, shorts or embed link; undefined otherwise. */
export function youtubeId(url: string): string | undefined {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return undefined;
  }
  if (parsed.protocol !== "https:" || !youtubeHosts.has(parsed.hostname)) return undefined;
  const [first, second] = parsed.pathname.split("/").filter(Boolean);
  const id =
    parsed.hostname === "youtu.be"
      ? first
      : first === "watch"
        ? parsed.searchParams.get("v")
        : first === "shorts" || first === "embed" || first === "live"
          ? second
          : undefined;
  return id && idPattern.test(id) ? id : undefined;
}

/** Privacy-friendly embed address (no cookies until the visitor plays it). */
export function youtubeEmbedUrl(id: string): string {
  return `https://www.youtube-nocookie.com/embed/${id}?rel=0`;
}

/** Path in public/ of the muted loop of a project, by convention. */
export function loopPath(slug: string): string {
  return `videos/${slug}/loop.mp4`;
}
