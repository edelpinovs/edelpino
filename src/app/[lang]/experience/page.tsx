import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { profiles } from "@/data/profile";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { publicFile } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/experience">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { experience } = await getDictionary(lang);
  return pageMetadata({
    lang,
    title: experience.title,
    description: experience.intro,
    section: "experience",
  });
}

export default async function Experience({ params }: PageProps<"/[lang]/experience">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const { experience: dict } = await getDictionary(lang);
  const profile = profiles[lang];
  const cv = publicFile(`cv/cv-${lang}.pdf`);
  return (
    <>
      <h1>{dict.title}</h1>
      <p className="lead">{dict.intro}</p>
      {cv && (
        <p>
          <a className="button" href={cv} download>
            {dict.cv}
          </a>
        </p>
      )}

      <section>
        <h2>{dict.work}</h2>
        <ol className="timeline">
          {profile.jobs.map((job) => (
            <li key={`${job.period}-${job.role}`}>
              <p className="muted">{job.period}</p>
              <h3>{job.role}</h3>
              <p>{job.org}</p>
              {job.detail && <p className="muted">{job.detail}</p>}
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2>{dict.education}</h2>
        <ol className="timeline">
          {profile.studies.map((s) => (
            <li key={s.title}>
              <p className="muted">{s.period}</p>
              <h3>{s.title}</h3>
              <p>{s.org}</p>
              {s.detail && <p className="muted">{s.detail}</p>}
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2>{dict.certifications}</h2>
        <ul>
          {profile.certifications.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </section>

      <section>
        <h2>{dict.skills}</h2>
        <dl className="skills">
          {profile.skills.map((group) => (
            <div key={group.name}>
              <dt>{group.name}</dt>
              <dd>
                <ul className="chips">
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section>
        <h2>{dict.languages}</h2>
        <p>{profile.languages.join(" · ")}</p>
      </section>
    </>
  );
}
