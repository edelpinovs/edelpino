# edelpino

Plantilla profesional: Next.js + TypeScript con lint, formato, pruebas, CI y Conventional Commits listos desde el primer commit. **Bilingüe:** cada proyecto nace en español o en inglés según el cliente y el mercado.

## Primeros pasos

1. `npm install`, luego `npm run dev`.
2. Ajusta los módulos en `tools/github/labels.json` (etiquetas `módulo:...`).
3. Configura el repo en GitHub (etiquetas, fusión solo con _squash_, borrar ramas al fusionar):
   ```bash
   python tools/github/configure_repo.py          # muestra qué cambiaría
   python tools/github/configure_repo.py --apply
   ```
4. Crea el tablero kanban (una vez: `gh auth refresh -s project`):
   ```bash
   python tools/github/board.py --apply
   ```
5. Si se despliega en Vercel, importa el repo y copia las variables de `.env.example` en la configuración del proyecto.

> Proteger la rama `main` (exigir PR y CI en verde) solo está disponible en repos públicos o con GitHub Pro. Si aplica, actívalo en **Settings → Rules → Rulesets** y marca como obligatorios los checks de la CI.

## Qué trae

| Área         | Herramienta                                                                                    | Comando                             |
| ------------ | ---------------------------------------------------------------------------------------------- | ----------------------------------- |
| App          | Next.js 16 (App Router) + React 19 + TypeScript estricto                                       | `npm run dev`                       |
| Idiomas      | Rutas `/es/...` y `/en/...`, idioma detectado del navegador, textos en `src/i18n/dictionaries` | —                                   |
| Lint         | ESLint 9 con las reglas de Next.js (Core Web Vitals y TypeScript)                              | `npm run lint`                      |
| Formato      | Prettier + `.editorconfig`                                                                     | `npm run format`                    |
| Tipos        | `tsc --noEmit` con los tipos de rutas de Next                                                  | `npm run typecheck`                 |
| Pruebas      | Vitest, con cobertura mínima del 80 % en `src/lib` y `src/i18n`                                | `npm test`, `npm run test:coverage` |
| Todo junto   | Lo mismo que corre la CI                                                                       | `npm run check`                     |
| Commits      | Husky + commitlint (Conventional Commits) y lint-staged antes de cada commit                   | automático                          |
| CI           | GitHub Actions: calidad en cada PR y en `main`; título y commits del PR validados              | automático                          |
| Dependencias | Dependabot mensual (npm y Actions), menores agrupadas, mayores a mano                          | automático                          |
| Gestión      | Plantillas de issue (historia, tarea, defecto) y de PR, CODEOWNERS, etiquetas y tablero kanban | `tools/github/`                     |
| Agentes      | `AGENTS.md` con las reglas para Claude Code, Codex, Copilot o Cursor                           | —                                   |

Requiere Node 24 (ver `.nvmrc`; funciona desde 22.12), Python 3 y [GitHub CLI](https://cli.github.com/) para los scripts de `tools/github/`.

## Estructura

```
src/app/[lang]/   Páginas, con el idioma como primer segmento de la URL
src/app/api/      Rutas de API (incluye GET /api/health para monitoreo)
src/i18n/         Idiomas de la app, detección del idioma y diccionarios
src/lib/          Lógica reutilizable, con sus pruebas *.test.ts al lado
src/proxy.ts      Redirige / al idioma del navegador
tools/github/     Scripts de configuración del repo y del tablero
docs/             Decisiones y ADR
.github/          CI, Dependabot, plantillas de issue y PR, CODEOWNERS
```

## Cómo se trabaja

Issue → rama corta → Conventional Commits → PR con `Closes #n` → CI en verde → fusión con _squash_. El detalle, incluido qué va en cada idioma, está en [CONTRIBUTING.md](CONTRIBUTING.md).
