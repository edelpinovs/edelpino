// Ejecuta Vitest con la ruta tal como la reporta el sistema de archivos.
// En Windows, partir de "c:\" (minúscula) carga Vitest dos veces y falla.
// Sin --watch corre una sola vez (modo CI).
import { spawnSync } from "node:child_process";
import { realpathSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = realpathSync.native(fileURLToPath(new URL("..", import.meta.url)));
const args = process.argv.slice(2);
const modo = args.includes("--watch") ? args.filter((a) => a !== "--watch") : ["run", ...args];
const { status } = spawnSync(
  process.execPath,
  [join(raiz, "node_modules", "vitest", "vitest.mjs"), ...modo],
  { cwd: raiz, stdio: "inherit" },
);
process.exit(status ?? 1);
