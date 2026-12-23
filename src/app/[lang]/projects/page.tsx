import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectGrid } from "@/components/ProjectGrid";
import { profiles } from "@/data/profile";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getProjects, publicImages } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/projects">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { projects } = await getDictionary(lang);
  return pageMetadata({
    lang,
    title: projects.title,
    description: projects.intro,
    section: "projects",
  });
}

export default async function Projects({ params }: PageProps<"/[lang]/projects">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const { projects: dict } = await getDictionary(lang);
  const items = getProjects(lang).map(({ meta }) => ({
    meta,
    cover: publicImages(`projects/${meta.slug}`)[0],
  }));
  const others = profiles[lang].otherProjects;
  return (
    <>
      <h1>{dict.title}</h1>
      <p className="lead">{dict.intro}</p>
      <ProjectGrid lang={lang} items={items} dict={dict} />
      <section>
        <h2>{dict.more}</h2>
        <ul className="other-projects">
          {others.map((p) => (
            <li key={p.name}>
              <strong>{p.name}:</strong> {p.summary} {p.demo && <a href={p.demo}>{dict.demo} ↗</a>}{" "}
              {p.repo && <a href={p.repo}>{dict.code} ↗</a>}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
