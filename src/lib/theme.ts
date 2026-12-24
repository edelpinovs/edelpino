// Site-wide look (colors, corners, font) that the visual editor can change.
// Values are validated before they reach CSS, so the generated style tag is safe.

export const themeFonts = ["system", "serif", "mono"] as const;
export type ThemeFont = (typeof themeFonts)[number];

export interface Theme {
  /** Accent color in light mode, #rrggbb. */
  accent: string;
  /** Accent color in dark mode, #rrggbb. */
  accentDark: string;
  /** Corner radius of cards and images, in px (0 to 32). */
  radius: number;
  font: ThemeFont;
}

/** Same values as globals.css, so a site without theme.json looks exactly as before. */
export const defaultTheme: Theme = {
  accent: "#1d4ed8",
  accentDark: "#60a5fa",
  radius: 12,
  font: "system",
};

const fontStacks: Record<ThemeFont, string> = {
  system: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  serif: 'Georgia, Cambria, "Times New Roman", serif',
  mono: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
};

const hexColor = /^#[0-9a-f]{6}$/i;

export class ThemeError extends Error {
  constructor(problem: string) {
    super(`theme: ${problem}`);
    this.name = "ThemeError";
  }
}

function color(value: unknown, key: string): string {
  if (typeof value !== "string" || !hexColor.test(value.trim())) {
    throw new ThemeError(`"${key}" must be a color like #1d4ed8`);
  }
  return value.trim().toLowerCase();
}

/** Validates a theme read from JSON or sent by the editor. Missing keys take the default. */
export function parseTheme(raw: unknown): Theme {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    throw new ThemeError("must be an object");
  }
  const data = { ...defaultTheme, ...(raw as Partial<Record<keyof Theme, unknown>>) };
  const radius = Number(data.radius);
  if (!Number.isFinite(radius) || radius < 0 || radius > 32) {
    throw new ThemeError('"radius" must be a number from 0 to 32');
  }
  if (!themeFonts.includes(data.font as ThemeFont)) {
    throw new ThemeError(`"font" must be one of ${themeFonts.join(", ")}`);
  }
  return {
    accent: color(data.accent, "accent"),
    accentDark: color(data.accentDark, "accentDark"),
    radius: Math.round(radius),
    font: data.font as ThemeFont,
  };
}

function luminance(hex: string): number {
  const value = color(hex, "background").slice(1);
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(value.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

const darkText = "#0b1120";
const lightText = "#ffffff";

/** Dark or light text, whichever has the higher WCAG contrast on the given background. */
export function contrastText(background: string): string {
  const bg = luminance(background);
  const withLight = (luminance(lightText) + 0.05) / (bg + 0.05);
  const withDark = (bg + 0.05) / (luminance(darkText) + 0.05);
  return withDark > withLight ? darkText : lightText;
}

/** CSS that overrides the variables in globals.css with the theme's values. */
export function themeToCss(theme: Theme): string {
  const t = parseTheme(theme);
  return [
    `:root{--accent:${t.accent};--accent-fg:${contrastText(t.accent)};`,
    `--radius:${t.radius}px;font-family:${fontStacks[t.font]};}`,
    `@media (prefers-color-scheme: dark){:root{--accent:${t.accentDark};`,
    `--accent-fg:${contrastText(t.accentDark)};}}`,
  ].join("");
}
