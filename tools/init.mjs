// One-time setup for a project created from the template.
//
//   npm run init -- --lang es|en [--locales es,en] [--name my-project]
//
// --lang     Project language: docs, issue/PR templates, labels, board and
//            commit descriptions. Also the app's default locale.
// --locales  App locales, comma-separated (default: both). --lang goes first.
// --name     package.json name and app title.
//
// Keeps only the chosen language, deletes i18n/ and then deletes itself.
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const SUPPORTED = ["es", "en"];
const root = fileURLToPath(new URL("..", import.meta.url));
const at = (...p) => join(root, ...p);
const read = (p) => readFileSync(at(p), "utf8");
const write = (p, text) => writeFileSync(at(p), text);

function fail(message) {
  console.error(`init: ${message}`);
  process.exit(1);
}

const { values } = parseArgs({
  options: {
    lang: { type: "string" },
    locales: { type: "string" },
    name: { type: "string" },
  },
});

const lang = values.lang;
if (!lang || !SUPPORTED.includes(lang)) fail(`--lang must be one of: ${SUPPORTED.join(", ")}`);
const requested = (values.locales ?? SUPPORTED.join(","))
  .split(",")
  .map((l) => l.trim())
  .filter(Boolean);
const unknown = requested.filter((l) => !SUPPORTED.includes(l));
if (unknown.length) fail(`unknown locale(s): ${unknown.join(", ")}`);
const locales = [lang, ...requested.filter((l) => l !== lang)];
const name = values.name?.trim();
if (name !== undefined && !/^[a-z0-9][a-z0-9._-]*$/.test(name)) {
  fail("--name must be a valid npm package name (lowercase letters, digits, . _ -)");
}
if (!existsSync(at("i18n"))) fail("this project was already initialized (i18n/ is missing)");

// 1. Project language: copy the translated files over the Spanish defaults.
if (lang !== "es") cpSync(at("i18n", lang), root, { recursive: true });
rmSync(at("i18n"), { recursive: true, force: true });

// 2. App locales.
write(
  "src/i18n/config.ts",
  `// Languages the app is served in. The first URL segment is always the locale.
export const locales = [${locales.map((l) => `"${l}"`).join(", ")}] as const;
export const defaultLocale: Locale = "${lang}";

export type Locale = (typeof locales)[number];

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}
`,
);
write(
  "src/i18n/dictionaries.ts",
  `import type { Locale } from "./config";
import type reference from "./dictionaries/${lang}.json";

// Every language file must have the same keys as the default one (checked in dictionaries.test.ts).
export type Dictionary = typeof reference;

const dictionaries: Record<Locale, () => Promise<Dictionary>> = {
${locales.map((l) => `  ${l}: () => import("./dictionaries/${l}.json").then((m) => m.default),`).join("\n")}
};

export function getDictionary(locale: Locale): Promise<Dictionary> {
  return dictionaries[locale]();
}
`,
);
for (const file of readdirSync(at("src/i18n/dictionaries"))) {
  const locale = file.replace(/\.json$/, "");
  const path = `src/i18n/dictionaries/${file}`;
  if (!locales.includes(locale)) {
    rmSync(at(path));
  } else if (name) {
    const dict = JSON.parse(read(path));
    dict.meta.title = name;
    dict.home.heading = name;
    write(path, `${JSON.stringify(dict, null, 2)}\n`);
  }
}

// 3. Docs: drop the template-only section, set the title and today's date.
let readme = read("README.md").replace(
  /<!-- template:start -->[\s\S]*?<!-- template:end -->\n*/,
  "",
);
if (name) readme = readme.replace(/^# .*$/m, `# ${name}`);
write("README.md", readme);
const today = new Date().toISOString().slice(0, 10);
for (const path of ["docs/DECISIONS.md", "docs/adr/0001-stack.md"]) {
  write(path, read(path).replace(/AAAA-MM-DD|YYYY-MM-DD/g, today));
}

// 4. CI: the job that tests this script is no longer needed.
write(
  ".github/workflows/ci.yml",
  read(".github/workflows/ci.yml").replace(/\n  # >>> template[\s\S]*?# <<< template\n/, "\n"),
);

// 5. package.json and lockfile.
const pkg = JSON.parse(read("package.json"));
delete pkg.scripts.init;
if (name) pkg.name = name;
pkg.description =
  lang === "es"
    ? "Proyecto creado desde la plantilla profesional."
    : "Project created from the professional template.";
write("package.json", `${JSON.stringify(pkg, null, 2)}\n`);
if (name) {
  const lock = JSON.parse(read("package-lock.json"));
  lock.name = name;
  if (lock.packages?.[""]) lock.packages[""].name = name;
  write("package-lock.json", `${JSON.stringify(lock, null, 2)}\n`);
}

// 6. Remove this script and format what changed.
rmSync(fileURLToPath(import.meta.url));
execFileSync(
  process.execPath,
  [at("node_modules/prettier/bin/prettier.cjs"), "--write", "--log-level", "warn", "."],
  {
    cwd: root,
    stdio: "inherit",
  },
);

const next =
  lang === "es"
    ? [
        "Listo.",
        `Idioma del proyecto: ${lang} · idiomas de la app: ${locales.join(", ")}`,
        'Siguiente: npm run check y git commit -m "chore: inicia el proyecto"',
      ]
    : [
        "Done.",
        `Project language: ${lang} · app locales: ${locales.join(", ")}`,
        'Next: npm run check and git commit -m "chore: initialize the project"',
      ];
console.log(next.join("\n"));
