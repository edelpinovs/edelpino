import type { Profile } from "@/data/profile";
import type { BlockData, PageData } from "./pages";

// Default blocks for the projects, experience and contact pages, built from the profile and
// the dictionary. Used until each page is published from the editor, so nothing changes.

interface Labels {
  projects: { title: string; intro: string; more: string };
  experience: {
    title: string;
    intro: string;
    cv: string;
    work: string;
    education: string;
    certifications: string;
    skills: string;
    languages: string;
  };
  contact: { title: string; intro: string; elsewhere: string };
}

function page(content: BlockData[]): PageData {
  return { root: { props: {} }, content };
}

export function defaultProjectsPage(profile: Profile, labels: Labels): PageData {
  return page([
    {
      type: "PageIntro",
      props: {
        id: "intro",
        title: labels.projects.title,
        lead: labels.projects.intro,
        note: "",
        cvLabel: "",
      },
    },
    { type: "ProjectsGallery", props: { id: "gallery", withFilter: "yes" } },
    {
      type: "LinkList",
      props: {
        id: "more",
        title: labels.projects.more,
        items: profile.otherProjects.map((p) => ({
          name: p.name,
          summary: p.summary,
          demo: p.demo ?? "",
          repo: p.repo ?? "",
        })),
      },
    },
  ]);
}

export function defaultExperiencePage(profile: Profile, labels: Labels): PageData {
  const e = labels.experience;
  return page([
    {
      type: "PageIntro",
      props: { id: "intro", title: e.title, lead: e.intro, note: "", cvLabel: e.cv },
    },
    {
      type: "Timeline",
      props: {
        id: "work",
        title: e.work,
        items: profile.jobs.map((j) => ({
          period: j.period,
          title: j.role,
          org: j.org,
          detail: j.detail ?? "",
        })),
      },
    },
    {
      type: "Timeline",
      props: {
        id: "education",
        title: e.education,
        items: profile.studies.map((s) => ({
          period: s.period,
          title: s.title,
          org: s.org,
          detail: s.detail ?? "",
        })),
      },
    },
    {
      type: "BulletList",
      props: {
        id: "certifications",
        title: e.certifications,
        inline: "no",
        items: profile.certifications.map((text) => ({ text })),
      },
    },
    {
      type: "SkillGroups",
      props: {
        id: "skills",
        title: e.skills,
        groups: profile.skills.map((g) => ({ name: g.name, items: g.items.join(", ") })),
      },
    },
    {
      type: "BulletList",
      props: {
        id: "languages",
        title: e.languages,
        inline: "yes",
        items: profile.languages.map((text) => ({ text })),
      },
    },
  ]);
}

export function defaultContactPage(profile: Profile, labels: Labels): PageData {
  return page([
    {
      type: "PageIntro",
      props: {
        id: "intro",
        title: labels.contact.title,
        lead: labels.contact.intro,
        note: `${profile.location} · ${profile.lookingFor}`,
        cvLabel: "",
      },
    },
    { type: "ContactBlock", props: { id: "contact", title: labels.contact.elsewhere } },
  ]);
}

/** Splits "Next.js, React , TS" into ["Next.js", "React", "TS"]. */
export function splitList(text: unknown): string[] {
  if (typeof text !== "string") return [];
  return text
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
}
