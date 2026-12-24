// Page and block names, shared by the server (validation) and the editor in the browser.
// No Node imports here.

export const editablePages = ["home", "projects", "experience", "contact"] as const;
export type EditablePage = (typeof editablePages)[number];

/** Block types the editor offers. Must match the components in src/components/editor/config.tsx. */
export const blockTypes = [
  "Hero",
  "FeaturedProjects",
  "LatestPosts",
  "TextBlock",
  "ButtonsBlock",
  "ImageBlock",
  "Spacer",
  "PageIntro",
  "ProjectsGallery",
  "LinkList",
  "Timeline",
  "BulletList",
  "SkillGroups",
  "ContactBlock",
] as const;
export type BlockType = (typeof blockTypes)[number];
