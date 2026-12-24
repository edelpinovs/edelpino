import { describe, expect, it } from "vitest";
import { profiles } from "@/data/profile";
import { getDictionary } from "@/i18n/dictionaries";
import {
  defaultContactPage,
  defaultExperiencePage,
  defaultProjectsPage,
  splitList,
} from "./page-defaults";
import { parsePageData } from "./pages";

describe("default pages", () => {
  it.each(["es", "en"] as const)(
    "rebuild the current pages in %s and pass validation",
    async (lang) => {
      const dict = await getDictionary(lang);
      const profile = profiles[lang];
      const pages = [
        defaultProjectsPage(profile, dict),
        defaultExperiencePage(profile, dict),
        defaultContactPage(profile, dict),
      ];
      for (const page of pages) {
        expect(parsePageData(page, lang)).toEqual(page);
        expect(page.content[0]?.type).toBe("PageIntro");
      }
    },
  );

  it("copies every job, study and skill group from the profile", () => {
    const profile = profiles.es;
    const labels = {
      projects: { title: "P", intro: "I", more: "M" },
      experience: {
        title: "E",
        intro: "I",
        cv: "CV",
        work: "W",
        education: "Ed",
        certifications: "C",
        skills: "S",
        languages: "L",
      },
      contact: { title: "C", intro: "I", elsewhere: "O" },
    };
    const experience = defaultExperiencePage(profile, labels).content;
    expect(experience.find((b) => b.props.id === "work")?.props.items).toHaveLength(
      profile.jobs.length,
    );
    expect(experience.find((b) => b.props.id === "education")?.props.items).toHaveLength(
      profile.studies.length,
    );
    expect(experience.find((b) => b.type === "SkillGroups")?.props.groups).toHaveLength(
      profile.skills.length,
    );
    const more = defaultProjectsPage(profile, labels).content.find((b) => b.type === "LinkList");
    expect(more?.props.items).toHaveLength(profile.otherProjects.length);
    const contact = defaultContactPage(profile, labels).content[0];
    expect(contact?.props.note).toBe(`${profile.location} · ${profile.lookingFor}`);
  });
});

describe("splitList", () => {
  it("splits on commas and drops empty items", () => {
    expect(splitList("Next.js, React , ,TS")).toEqual(["Next.js", "React", "TS"]);
    expect(splitList(undefined)).toEqual([]);
  });
});
