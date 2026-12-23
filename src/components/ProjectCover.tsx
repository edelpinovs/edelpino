/* eslint-disable @next/next/no-img-element -- screenshots are plain files in public/ */

/** First screenshot of the project, or a generated cover with its initials. */
export function ProjectCover({ title, image }: { title: string; image?: string }) {
  if (image) {
    return <img className="cover" src={image} alt="" loading="lazy" />;
  }
  const initials = title
    .split(/\s+/)
    .filter((w) => /^[A-ZÁÉÍÓÚ0-9]/.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join("");
  return (
    <div className="cover cover-generated" aria-hidden="true">
      <span>{initials}</span>
    </div>
  );
}
