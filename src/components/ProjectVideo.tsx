import { youtubeEmbedUrl, youtubeId } from "@/lib/video";

/** Full demo video from YouTube, embedded without cookies until it plays. */
export function ProjectVideo({ url, title }: { url: string; title: string }) {
  const id = youtubeId(url);
  if (!id) return null;
  return (
    <div className="video-embed">
      <iframe
        src={youtubeEmbedUrl(id)}
        title={title}
        loading="lazy"
        allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    </div>
  );
}
