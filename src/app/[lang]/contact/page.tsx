import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContactForm } from "@/components/ContactForm";
import { profiles } from "@/data/profile";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/seo";
import { author } from "@/lib/site";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { contact } = await getDictionary(lang);
  return pageMetadata({
    lang,
    title: contact.title,
    description: contact.intro,
    section: "contact",
  });
}

export default async function Contact({ params }: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const { contact: dict } = await getDictionary(lang);
  const profile = profiles[lang];
  return (
    <>
      <h1>{dict.title}</h1>
      <p className="lead">{dict.intro}</p>
      <p className="muted">
        {profile.location} · {profile.lookingFor}
      </p>
      <div className="contact">
        <ContactForm dict={dict} formId={process.env.NEXT_PUBLIC_FORMSPREE_FORM_ID} />
        <aside>
          <h2>{dict.elsewhere}</h2>
          <ul>
            <li>
              <a href={author.linkedinMexico}>{dict.linkedinMexico}</a>
            </li>
            <li>
              <a href={author.github}>{dict.github}</a>
            </li>
            <li>
              <a href={author.linkedinCuba}>{dict.linkedinCuba}</a>
            </li>
          </ul>
        </aside>
      </div>
    </>
  );
}
