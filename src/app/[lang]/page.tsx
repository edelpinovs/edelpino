import Link from "next/link";
import { notFound } from "next/navigation";
import { PostList } from "@/components/PostList";
import { ProjectCard } from "@/components/ProjectCard";
import { profiles } from "@/data/profile";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getPosts, getProjects, publicFile, publicImages } from "@/lib/content";
import { localePath } from "@/lib/routes";
import { author } from "@/lib/site";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  const profile = profiles[lang];
  const featured = getProjects(lang)
    .filter((p) => p.meta.featured)
    .slice(0, 3);
  const latest = getPosts("blog", lang).slice(0, 3);
  const cv = publicFile(`cv/cv-${lang}.pdf`);

  return (
    <>
      <section className="hero">
        <p className="eyebrow">{dict.home.greeting}</p>
        <h1>{author.name}</h1>
        <p className="lead">{profile.headline}</p>
        {profile.about.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <p className="muted">
          {profile.location} · {profile.lookingFor}
        </p>
        <p className="actions">
          <Link className="button" href={localePath(lang, "projects")}>
            {dict.home.projectsCta}
          </Link>
          <Link className="button secondary" href={localePath(lang, "contact")}>
            {dict.home.contactCta}
          </Link>
          {cv && (
            <a className="button secondary" href={cv} download>
              {dict.home.cvCta}
            </a>
          )}
        </p>
      </section>

      <section>
        <div className="section-head">
          <h2>{dict.home.featured}</h2>
          <Link href={localePath(lang, "projects")}>{dict.home.allProjects} →</Link>
        </div>
        <div className="grid">
          {featured.map(({ meta }) => (
            <ProjectCard
              key={meta.slug}
              lang={lang}
              meta={meta}
              dict={dict.projects}
              cover={publicImages(`projects/${meta.slug}`)[0]}
            />
          ))}
        </div>
      </section>

      {latest.length > 0 && (
        <section>
          <div className="section-head">
            <h2>{dict.home.latest}</h2>
            <Link href={localePath(lang, "blog")}>{dict.home.allPosts} →</Link>
          </div>
          <PostList lang={lang} posts={latest} dict={dict.blog} />
        </section>
      )}
    </>
  );
}
