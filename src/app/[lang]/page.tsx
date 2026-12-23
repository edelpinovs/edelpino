import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { slugify } from "@/lib/slugify";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const { home } = await getDictionary(lang);
  return (
    <main>
      <h1>{home.heading}</h1>
      <p>{home.intro}</p>
      <p>
        {home.slugLabel}: <code>{slugify(home.heading)}</code>
      </p>
    </main>
  );
}
