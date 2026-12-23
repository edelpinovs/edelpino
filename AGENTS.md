# Reglas para agentes de código

Política para todo agente de código (Claude Code, Codex, Copilot, Cursor u otro) que trabaje en este repositorio. La persona que lo usa responde por lo que entrega. El detalle está en [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Git y pull requests

- Trabaja sobre un issue y cumple su lista _Terminado cuando_ o sus criterios de aceptación.
- Rama por issue desde `main` actualizado: `feat/<n>-<tema>`, `fix/<n>-<tema>`, `docs/<n>-<tema>`.
- Commits y título del PR con Conventional Commits en español: `feat(módulo): qué hace`.
- **Nunca** hagas push a `main`, `push --force`, ni fusiones un PR: eso lo decide una persona.
- La descripción del PR usa la plantilla y lleva `Closes #<n>` en inglés, una línea por issue.
- No incluyas en el commit archivos ajenos a la tarea (`.vscode/`, `.claude/settings.local.json`, archivos generados, `.env*`).
- No saltes los hooks (`--no-verify`).

## Antes de decir "terminado"

Ejecuta `npm run check` y muestra el resultado: son los mismos chequeos de la CI. Si algo falla, dilo con la salida; no desactives la regla, no bajes el umbral de cobertura ni saltes la prueba. Indica qué no pudiste probar (por ejemplo, la pantalla en el navegador).

## Código

- TypeScript estricto: sin `any` ni `@ts-ignore` sin una razón escrita al lado.
- La lógica va en `src/lib` con su prueba `*.test.ts`; los componentes y rutas de `src/app` solo la usan.
- Las claves de servidor nunca van en variables `NEXT_PUBLIC_*` ni en código del navegador.
- Nombres de variables, funciones, archivos y comentarios del código en inglés. La documentación, los issues, los PR y la descripción de los commits van en español.
- Ningún texto visible para el usuario va escrito en un componente: va en `src/i18n/dictionaries/*.json`, con la misma clave en cada idioma (la prueba `dictionaries.test.ts` lo revisa).

## Bitácora

Cuando se acuerde algo, agrégalo a [`docs/DECISIONS.md`](docs/DECISIONS.md) con fecha, porqué y origen. Una decisión no se edita: se reemplaza con otra fila.
