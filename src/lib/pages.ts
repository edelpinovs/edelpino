import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { isLocale, type Locale } from "@/i18n/config";
import { parseTheme, type Theme } from "./theme";

/**
 * Pages built with the visual editor (/editor, only in `npm run dev`).
 * Each page is a JSON file in content/pages/<page>.<lang>.json and the site theme is
 * content/site/theme.json. Both are committed and published like the MDX content.
 */

export const editablePages = ["home"] as const;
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
] as const;
export type BlockType = (typeof blockTypes)[number];

export interface BlockData {
  type: BlockType;
  props: { id: string } & Record<string, unknown>;
}

export interface PageData {
  root: { props: Record<string, unknown> };
  content: BlockData[];
}

export const contentDir = join(process.cwd(), "content");

export class PageError extends Error {
  constructor(file: string, problem: string) {
    super(`${file}: ${problem}`);
    this.name = "PageError";
  }
}

export function isEditablePage(value: unknown): value is EditablePage {
  return (editablePages as readonly unknown[]).includes(value);
}

/** The editor and its save route only exist while developing on your computer. */
export function editorEnabled(env: string | undefined = process.env.NODE_ENV): boolean {
  return env === "development";
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Validates page data from a JSON file or from the editor. Theme values are not kept here. */
export function parsePageData(raw: unknown, file: string): PageData {
  if (!isObject(raw)) throw new PageError(file, "must be an object");
  if (!Array.isArray(raw.content)) throw new PageError(file, '"content" must be a list of blocks');
  const ids = new Set<string>();
  const content = raw.content.map((block, i): BlockData => {
    if (!isObject(block) || !blockTypes.includes(block.type as BlockType)) {
      throw new PageError(file, `block ${i + 1} has an unknown type`);
    }
    const props = block.props;
    if (!isObject(props) || typeof props.id !== "string" || !props.id) {
      throw new PageError(file, `block ${i + 1} needs props with an id`);
    }
    if (ids.has(props.id)) throw new PageError(file, `block id "${props.id}" is repeated`);
    ids.add(props.id);
    return { type: block.type as BlockType, props: { ...props, id: props.id } };
  });
  return { root: { props: {} }, content };
}

function pageFile(page: EditablePage, lang: Locale, root: string): string {
  return join(/*turbopackIgnore: true*/ root, "pages", `${page}.${lang}.json`);
}

function themeFile(root: string): string {
  return join(/*turbopackIgnore: true*/ root, "site", "theme.json");
}

function readJson(file: string): unknown {
  if (!existsSync(/*turbopackIgnore: true*/ file)) return undefined;
  try {
    return JSON.parse(readFileSync(/*turbopackIgnore: true*/ file, "utf8"));
  } catch {
    throw new PageError(file, "is not valid JSON");
  }
}

function writeJson(file: string, value: unknown): void {
  mkdirSync(/*turbopackIgnore: true*/ dirname(file), { recursive: true });
  writeFileSync(/*turbopackIgnore: true*/ file, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

/** Saved page, or undefined when the page was never published from the editor. */
export function loadPage(
  page: EditablePage,
  lang: Locale,
  root: string = contentDir,
): PageData | undefined {
  const file = pageFile(page, lang, root);
  const raw = readJson(file);
  return raw === undefined ? undefined : parsePageData(raw, file);
}

/** Saved theme, or undefined when the site still uses globals.css as is. */
export function loadTheme(root: string = contentDir): Theme | undefined {
  const raw = readJson(themeFile(root));
  return raw === undefined ? undefined : parseTheme(raw);
}

/**
 * Saves what the editor published: the blocks go to the page file and the root fields
 * (colors, corners, font) go to the site theme. Returns the paths written.
 */
export function savePublished(
  input: { page: unknown; lang: unknown; data: unknown },
  root: string = contentDir,
): string[] {
  if (!isEditablePage(input.page)) throw new PageError("editor", "unknown page");
  if (typeof input.lang !== "string" || !isLocale(input.lang)) {
    throw new PageError("editor", "unknown language");
  }
  const file = pageFile(input.page, input.lang, root);
  const data = parsePageData(input.data, file);
  const rootProps = isObject(input.data) && isObject(input.data.root) ? input.data.root.props : {};
  const theme = parseTheme(isObject(rootProps) ? rootProps : {});
  writeJson(file, data);
  writeJson(themeFile(root), theme);
  return [file, themeFile(root)];
}

/** Puts the theme in the root fields so the editor shows the current colors. */
export function withTheme(data: PageData, theme: Theme): PageData {
  return { ...data, root: { props: { ...theme } } };
}
