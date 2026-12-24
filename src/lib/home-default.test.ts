import { describe, expect, it } from "vitest";
import { defaultHomePage } from "./home-default";
import { parsePageData } from "./pages";

const defaults = {
  name: "Edel",
  headline: "Ingeniero",
  about: ["Uno", "Dos"],
  location: "GDL",
  lookingFor: "Remoto",
  labels: {
    greeting: "Hola",
    projectsCta: "Proyectos",
    contactCta: "Contacto",
    cvCta: "CV",
    featured: "Destacados",
    allProjects: "Todos",
    latest: "Blog",
    allPosts: "Todo el blog",
  },
};

describe("defaultHomePage", () => {
  it("rebuilds the current home as hero, featured projects and latest posts", () => {
    const page = defaultHomePage(defaults);
    expect(page.content.map((b) => b.type)).toEqual(["Hero", "FeaturedProjects", "LatestPosts"]);
    expect(page.content[0]?.props).toMatchObject({
      title: "Edel",
      body: "Uno\n\nDos",
      note: "GDL · Remoto",
    });
  });

  it("passes the page validation", () => {
    const page = defaultHomePage(defaults);
    expect(parsePageData(page, "home")).toEqual(page);
  });
});
