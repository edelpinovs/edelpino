# Guía de trabajo

## Flujo

1. Todo trabajo parte de un **issue** con criterios de aceptación (plantillas: historia, tarea o defecto).
2. **Rama corta** desde `main` actualizado, con el número del issue: `feat/12-registro`, `fix/45-hora-local`, `docs/30-adr-despliegue`, `chore/8-dependencias`.
3. **Commits** con [Conventional Commits](https://www.conventionalcommits.org/es/): `feat(módulo): qué hace`, `fix(módulo): qué corrige`. En español, en presente y en minúscula. El hook `commit-msg` rechaza los mensajes que no cumplen.
4. **Pull request** con la plantilla completa y `Closes #n` (una línea por issue; GitHub solo reconoce la palabra clave en inglés). El **título del PR** también sigue Conventional Commits, porque al fusionar con _squash_ se vuelve el commit en `main`.
5. **CI en verde** y fusión con _squash_. Nadie empuja directo a `main` ni usa `push --force` sobre ramas compartidas.

### Tipos de commit

| Tipo       | Cuándo                                       |
| ---------- | -------------------------------------------- |
| `feat`     | Funcionalidad nueva                          |
| `fix`      | Corrección de un defecto                     |
| `docs`     | Solo documentación                           |
| `test`     | Pruebas nuevas o corregidas                  |
| `refactor` | Cambio interno sin cambiar comportamiento    |
| `perf`     | Mejora de rendimiento                        |
| `style`    | Formato, sin cambio de lógica                |
| `build`    | Dependencias o empaquetado                   |
| `ci`       | Flujos de GitHub Actions                     |
| `chore`    | Mantenimiento que no entra en los anteriores |
| `revert`   | Revierte un commit                           |

Un cambio que rompe compatibilidad lleva `!` (`feat(api)!: ...`) o un pie `BREAKING CHANGE:`.

## Idioma

- **Documentación, issues, PR y descripción de los commits:** en español (idioma elegido al crear el proyecto con `npm run init`).
- **Código:** nombres y comentarios en inglés, para que cualquier equipo pueda mantenerlo.
- **Textos de la app:** en `src/i18n/dictionaries/`, un archivo por idioma (`es.json`, `en.json`). Las URL llevan el idioma al inicio (`/es/...`, `/en/...`) y el navegador elige el idioma según su configuración. Para agregar un idioma: su JSON, su código en `src/i18n/config.ts` y su carga en `src/i18n/dictionaries.ts`.

## Cambio de sombrero: QA

Antes de fusionar, el PR se revisa como QA y no como autor: se recorre cada criterio de aceptación, se prueba el caso que debe fallar (sin sesión, con otro rol, dato inválido) y lo que falle se registra como defecto.

## Tablero

`Backlog → Listo → En progreso → En revisión → Hecho` (más `Bloqueado`). Máximo dos elementos en progreso. Se crea y se carga con `python tools/github/board.py --apply`.

## Definición de Listo

- Criterios de aceptación verificables.
- Prioridad (`prioridad:must`, `should` o `could`) y módulo asignados.
- Sin dependencias externas pendientes (si las hay, etiqueta `dependencia-externa`).

## Definición de Terminado

- Criterios de aceptación cumplidos y revisados como QA.
- `npm run check` en verde: formato, lint, tipos, pruebas con cobertura y build (lo mismo que la CI).
- Pruebas para la lógica nueva en `src/lib` (archivo `*.test.ts` junto al código).
- Textos nuevos de la app en todos los idiomas del proyecto.
- Pantallas revisadas en escritorio y celular si el cambio es visual.
- Migración incluida si cambia el esquema de la base de datos.
- Decisiones relevantes en [`docs/DECISIONS.md`](docs/DECISIONS.md) o en un [ADR](docs/adr/README.md).
- Entrada en [`CHANGELOG.md`](CHANGELOG.md) si el cambio lo nota quien usa el sistema.

## Etiquetas

Definidas en [`tools/github/labels.json`](tools/github/labels.json) y creadas con `python tools/github/configure_repo.py --apply`.

| Grupo                | Etiquetas                                                                         |
| -------------------- | --------------------------------------------------------------------------------- |
| Tipo                 | `tipo:épica`, `tipo:historia`, `tipo:tarea`, `tipo:defecto`, `tipo:documentación` |
| Prioridad (MoSCoW)   | `prioridad:must`, `prioridad:should`, `prioridad:could`                           |
| Módulo               | `módulo:plataforma` y los que defina cada proyecto                                |
| Severidad (defectos) | `severidad:crítica`, `severidad:mayor`, `severidad:menor`                         |
| Estado               | `bloqueado`, `dependencia-externa`                                                |
| Automáticas          | `dependencias` (Dependabot)                                                       |

## Versiones

Versionado semántico con etiquetas `vMAYOR.MENOR.PARCHE`. Cada versión publicada cierra su sección en el [CHANGELOG](CHANGELOG.md) (formato _Keep a Changelog_).

## Secretos y datos

- Nunca se suben `.env` ni credenciales: las variables van en `.env.local` (ver `.env.example`) y en la configuración del despliegue.
- No se suben datos personales reales a issues, PR, capturas ni pruebas: se usan datos ficticios.
- Las vulnerabilidades se reportan como dice [`SECURITY.md`](SECURITY.md).
