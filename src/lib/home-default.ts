import type { PageData } from "./pages";

export interface HomeDefaults {
  name: string;
  headline: string;
  about: string[];
  location: string;
  lookingFor: string;
  labels: {
    greeting: string;
    projectsCta: string;
    contactCta: string;
    cvCta: string;
    featured: string;
    allProjects: string;
    latest: string;
    allPosts: string;
  };
}

/**
 * The home page as blocks, built from the profile and the dictionary.
 * Used until the page is published from the editor, so the site looks the same as before.
 */
export function defaultHomePage(d: HomeDefaults): PageData {
  return {
    root: { props: {} },
    content: [
      {
        type: "Hero",
        props: {
          id: "hero",
          eyebrow: d.labels.greeting,
          title: d.name,
          lead: d.headline,
          body: d.about.join("\n\n"),
          note: `${d.location} · ${d.lookingFor}`,
          projectsLabel: d.labels.projectsCta,
          contactLabel: d.labels.contactCta,
          cvLabel: d.labels.cvCta,
        },
      },
      {
        type: "FeaturedProjects",
        props: {
          id: "featured",
          title: d.labels.featured,
          linkLabel: d.labels.allProjects,
          count: 3,
          onlyFeatured: "yes",
        },
      },
      {
        type: "LatestPosts",
        props: { id: "latest", title: d.labels.latest, linkLabel: d.labels.allPosts, count: 3 },
      },
    ],
  };
}
