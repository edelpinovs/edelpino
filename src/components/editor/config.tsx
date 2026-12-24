/* eslint-disable @next/next/no-img-element -- editor images are plain files in public/ or https URLs */
import type { Config, Data, PuckContext } from "@puckeditor/core";
import Link from "next/link";
import { PostList } from "@/components/PostList";
import { ProjectCard } from "@/components/ProjectCard";
import labels from "@/i18n/dictionaries/es.json";
import { paragraphs, safeHref } from "@/lib/links";
import type { BlockType, PageData } from "@/lib/pages";
import { localePath } from "@/lib/routes";
import { themeFonts, type ThemeFont } from "@/lib/theme";
import type { SiteMetadata } from "./types";

// Blocks of the visual editor. The editor is in Spanish (it is for the site owner), so field
// labels come from the Spanish dictionary; the text that visitors read is stored per language.

const f = labels.editor.fields;
const o = labels.editor.options;

type HeroProps = {
  eyebrow: string;
  title: string;
  lead: string;
  body: string;
  note: string;
  projectsLabel: string;
  contactLabel: string;
  cvLabel: string;
};
type ListProps = { title: string; linkLabel: string; count: number };
type FeaturedProps = ListProps & { onlyFeatured: "yes" | "no" };
type TextProps = { title: string; body: string; align: "left" | "center" };
type ButtonsProps = {
  items: { label: string; href: string; style: "primary" | "secondary" }[];
};
type ImageProps = { src: string; alt: string; caption: string };
type SpacerProps = { size: "small" | "medium" | "large" };

export type SiteComponents = {
  Hero: HeroProps;
  FeaturedProjects: FeaturedProps;
  LatestPosts: ListProps;
  TextBlock: TextProps;
  ButtonsBlock: ButtonsProps;
  ImageBlock: ImageProps;
  Spacer: SpacerProps;
};

// Compile-time check that the blocks here and the list validated in src/lib/pages.ts match.
type SameKeys<A, B> = [Exclude<A, B> | Exclude<B, A>] extends [never] ? true : false;
export const blocksMatchPages: SameKeys<keyof SiteComponents, BlockType> = true;

// Root fields hold the site theme (see src/lib/theme.ts); a type alias, as Puck requires.
type ThemeProps = { accent: string; accentDark: string; radius: number; font: ThemeFont };

export type SiteConfig = Config<SiteComponents, ThemeProps>;
export type SiteData = Data<SiteComponents, ThemeProps>;

/** Page data already checked by parsePageData (src/lib/pages.ts), typed for Puck. */
export function toSiteData(page: PageData): SiteData {
  return page as unknown as SiteData;
}

function site(puck: PuckContext): SiteMetadata {
  return puck.metadata as SiteMetadata;
}

function clampCount(value: unknown): number {
  const n = Math.round(Number(value));
  return Number.isFinite(n) ? Math.min(Math.max(n, 1), 12) : 3;
}

const spacing = { small: "1rem", medium: "3rem", large: "6rem" } as const;

export const siteConfig: SiteConfig = {
  root: {
    fields: {
      accent: { type: "text", label: f.accent, placeholder: "#1d4ed8" },
      accentDark: { type: "text", label: f.accentDark, placeholder: "#60a5fa" },
      radius: { type: "number", label: f.radius, min: 0, max: 32 },
      font: {
        type: "radio",
        label: f.font,
        options: themeFonts.map((value) => ({ value, label: o[value] })),
      },
    },
    render: ({ children }) => <>{children}</>,
  },
  components: {
    Hero: {
      label: labels.editor.blocks.Hero,
      fields: {
        eyebrow: { type: "text", label: f.eyebrow },
        title: { type: "text", label: f.title },
        lead: { type: "text", label: f.lead },
        body: { type: "textarea", label: f.body },
        note: { type: "text", label: f.note },
        projectsLabel: { type: "text", label: f.projectsLabel },
        contactLabel: { type: "text", label: f.contactLabel },
        cvLabel: { type: "text", label: f.cvLabel },
      },
      render: ({
        puck,
        eyebrow,
        title,
        lead,
        body,
        note,
        projectsLabel,
        contactLabel,
        cvLabel,
      }) => {
        const { lang, cv } = site(puck);
        return (
          <section className="hero">
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            <h1>{title}</h1>
            {lead && <p className="lead">{lead}</p>}
            {paragraphs(body).map((p) => (
              <p key={p}>{p}</p>
            ))}
            {note && <p className="muted">{note}</p>}
            <p className="actions">
              {projectsLabel && (
                <Link className="button" href={localePath(lang, "projects")}>
                  {projectsLabel}
                </Link>
              )}
              {contactLabel && (
                <Link className="button secondary" href={localePath(lang, "contact")}>
                  {contactLabel}
                </Link>
              )}
              {cv && cvLabel && (
                <a className="button secondary" href={cv} download>
                  {cvLabel}
                </a>
              )}
            </p>
          </section>
        );
      },
    },
    FeaturedProjects: {
      label: labels.editor.blocks.FeaturedProjects,
      fields: {
        title: { type: "text", label: f.title },
        linkLabel: { type: "text", label: f.linkLabel },
        count: { type: "number", label: f.count, min: 1, max: 12 },
        onlyFeatured: {
          type: "radio",
          label: f.onlyFeatured,
          options: [
            { value: "yes", label: o.yes },
            { value: "no", label: o.no },
          ],
        },
      },
      defaultProps: { title: "", linkLabel: "", count: 3, onlyFeatured: "yes" },
      render: ({ puck, title, linkLabel, count, onlyFeatured }) => {
        const { lang, dict, projects } = site(puck);
        const shown = projects
          .filter((p) => onlyFeatured === "no" || p.meta.featured)
          .slice(0, clampCount(count));
        return (
          <section>
            <div className="section-head">
              {title && <h2>{title}</h2>}
              {linkLabel && <Link href={localePath(lang, "projects")}>{linkLabel} →</Link>}
            </div>
            <div className="grid">
              {shown.map(({ meta, cover }) => (
                <ProjectCard
                  key={meta.slug}
                  lang={lang}
                  meta={meta}
                  dict={dict.projects}
                  cover={cover}
                />
              ))}
            </div>
          </section>
        );
      },
    },
    LatestPosts: {
      label: labels.editor.blocks.LatestPosts,
      fields: {
        title: { type: "text", label: f.title },
        linkLabel: { type: "text", label: f.linkLabel },
        count: { type: "number", label: f.count, min: 1, max: 12 },
      },
      defaultProps: { title: "", linkLabel: "", count: 3 },
      render: ({ puck, title, linkLabel, count }) => {
        const { lang, dict, posts } = site(puck);
        const shown = posts.slice(0, clampCount(count));
        if (shown.length === 0) return <></>;
        return (
          <section>
            <div className="section-head">
              {title && <h2>{title}</h2>}
              {linkLabel && <Link href={localePath(lang, "blog")}>{linkLabel} →</Link>}
            </div>
            <PostList lang={lang} posts={shown} dict={dict.blog} />
          </section>
        );
      },
    },
    TextBlock: {
      label: labels.editor.blocks.TextBlock,
      fields: {
        title: { type: "text", label: f.title },
        body: { type: "textarea", label: f.body },
        align: {
          type: "radio",
          label: f.align,
          options: [
            { value: "left", label: o.left },
            { value: "center", label: o.center },
          ],
        },
      },
      defaultProps: { title: "", body: "", align: "left" },
      render: ({ title, body, align }) => (
        <section className={align === "center" ? "block-text center" : "block-text"}>
          {title && <h2>{title}</h2>}
          {paragraphs(body).map((p) => (
            <p key={p}>{p}</p>
          ))}
        </section>
      ),
    },
    ButtonsBlock: {
      label: labels.editor.blocks.ButtonsBlock,
      fields: {
        items: {
          type: "array",
          label: f.items,
          arrayFields: {
            label: { type: "text", label: f.label },
            href: { type: "text", label: f.href },
            style: {
              type: "radio",
              label: f.style,
              options: [
                { value: "primary", label: o.primary },
                { value: "secondary", label: o.secondary },
              ],
            },
          },
          defaultItemProps: { label: "", href: "/", style: "primary" },
          getItemSummary: (item) => item.label || "—",
        },
      },
      defaultProps: { items: [] },
      render: ({ items }) => (
        <p className="actions">
          {items.map((item, i) => {
            const href = safeHref(item.href);
            if (!href || !item.label) return null;
            const className = item.style === "secondary" ? "button secondary" : "button";
            return (
              <a key={`${href}-${i}`} className={className} href={href}>
                {item.label}
              </a>
            );
          })}
        </p>
      ),
    },
    ImageBlock: {
      label: labels.editor.blocks.ImageBlock,
      fields: {
        src: { type: "text", label: f.src },
        alt: { type: "text", label: f.alt },
        caption: { type: "text", label: f.caption },
      },
      defaultProps: { src: "", alt: "", caption: "" },
      render: ({ src, alt, caption }) => {
        const href = safeHref(src);
        if (!href || href.startsWith("mailto:")) return <></>;
        return (
          <figure className="block-image">
            <img src={href} alt={alt} loading="lazy" />
            {caption && <figcaption className="muted">{caption}</figcaption>}
          </figure>
        );
      },
    },
    Spacer: {
      label: labels.editor.blocks.Spacer,
      fields: {
        size: {
          type: "radio",
          label: f.size,
          options: [
            { value: "small", label: o.small },
            { value: "medium", label: o.medium },
            { value: "large", label: o.large },
          ],
        },
      },
      defaultProps: { size: "medium" },
      render: ({ size }) => <div aria-hidden="true" style={{ height: spacing[size] }} />,
    },
  },
};
