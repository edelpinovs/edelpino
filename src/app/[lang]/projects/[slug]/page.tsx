/* eslint-disable @next/next/no-img-element -- screenshots are plain files in public/ */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Mdx } from "@/components/Mdx";
import { LoopVideo } from "@/components/LoopVideo";
import { ProjectCover } from "@/components/ProjectCover";
import { ProjectVideo } from "@/components/ProjectVideo";
import { scenes } from "@/components/scenes/registry";
import { isLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getEntry, getProjects, publicFile, publicImages, type ProjectMeta } from "@/lib/content";
import { localePath } from "@/lib/routes";
import { pageMetadata } from "@/lib/seo";
import { loopPath } from "@/lib/video";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((lang) =>
    getProjects(lang).map(({ meta }) => ({ lang, slug: meta.slug })),
  );
}

function load(lang: string, slug: string) {
  if (!isLocale(lang)) return undefined;
  const entry = getEntry("projects", lang, slug);
  return entry ? { lang, meta: entry.meta as ProjectMeta, body: entry.body } : undefined;
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/projects/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const found = load(lang, slug);
  if (!found) return {};
  return pageMetadata({
    lang: found.lang,
    title: found.meta.title,
    description: found.meta.summary,
    section: "projects",
    slug,
  });
}

export default async function Project({ params }: PageProps<"/[lang]/projects/[slug]">) {
  const { lang, slug } = await params;
  const found = load(lang, slug);
  if (!found) notFound();
  const { meta, body } = found;
  const { projects: dict } = await getDictionary(found.lang);
  const images = publicImages(`projects/${slug}`);
  const Scene = scenes[slug];
  const loop = publicFile(loopPath(slug));

  return (
    <article className="case">
      <p>
        <Link href={localePath(found.lang, "projects")}>← {dict.back}</Link>
      </p>
      <p className="eyebrow">{dict.kinds[meta.kind]}</p>
      <h1>{meta.title}</h1>
      <p className="lead">{meta.summary}</p>
      <p className="actions">
        {meta.demo && (
          <a className="button" href={meta.demo}>
            {dict.demo} ↗
          </a>
        )}
        {meta.repo ? (
          <a className="button secondary" href={meta.repo}>
            {dict.code} ↗
          </a>
        ) : (
          <span className="muted">{dict.privateCode}</span>
        )}
      </p>
      {meta.video ? (
        <ProjectVideo url={meta.video} title={`${dict.video}: ${meta.title}`} />
      ) : Scene ? (
        <Scene />
      ) : loop ? (
        <LoopVideo src={loop} poster={images[0]} />
      ) : (
        <ProjectCover title={meta.title} image={images[0]} />
      )}
      <dl className="facts">
        <div>
          <dt>{dict.role}</dt>
          <dd>{meta.role}</dd>
        </div>
        <div>
          <dt>{dict.status}</dt>
          <dd>{meta.status}</dd>
        </div>
        <div>
          <dt>{dict.stack}</dt>
          <dd>
            <ul className="chips">
              {meta.stack.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </dd>
        </div>
      </dl>
      <Mdx source={body} />
      {images.length > 1 && (
        <section>
          <h2>{dict.screenshots}</h2>
          <div className="gallery">
            {images.slice(1).map((src) => (
              <a key={src} href={src}>
                <img src={src} alt="" loading="lazy" />
              </a>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
