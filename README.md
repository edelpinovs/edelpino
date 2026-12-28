# edelpino

Sitio personal de Edel Pino González: perfil, experiencia, proyectos con demos, blog, notas y contacto, en español e inglés.

En línea: <https://edelpino.vercel.app> (`/es` y `/en`).

Hecho con [MyProfessionalTemplate](https://github.com/edelpinovs/MyProfessionalTemplate): Next.js 16, React 19, TypeScript estricto, Vitest, ESLint, Prettier, Conventional Commits y CI en GitHub Actions.

## Editar el inicio y el tema

Con `npm run dev`, abre <http://localhost:3000/editor>: arrastras bloques, cambias colores y tipografía, y al publicar se guardan archivos JSON en `content/` que subes con un PR. Guía: [docs/EDITOR.md](docs/EDITOR.md).

## Chat con IA

Un chat flotante responde sobre tu perfil y proyectos con Gemini (nivel gratis). Se activa con `GEMINI_API_KEY` en Vercel. Guía: [docs/CHAT.md](docs/CHAT.md).

## Bot de Telegram

El mismo asistente responde en Telegram. Se activa con `TELEGRAM_BOT_TOKEN` y `TELEGRAM_WEBHOOK_SECRET`. Guía: [docs/TELEGRAM.md](docs/TELEGRAM.md).

## Asistente de WhatsApp

El mismo asistente responde en el número 2 por un puente en la máquina de Azure (OpenWA, no oficial). Se activa con `WHATSAPP_BRIDGE_SECRET`. Guía: [docs/WHATSAPP.md](docs/WHATSAPP.md).

## Escribir contenido

Todo el contenido son archivos MDX en `content/`. Escribes, haces push en una rama, abres un PR y Vercel publica al fusionar.

| Qué              | Dónde                                                    | Campos obligatorios                                   |
| ---------------- | -------------------------------------------------------- | ----------------------------------------------------- |
| Artículo de blog | `content/blog/<es\|en>/<slug>.mdx`                       | `title`, `summary`, `date` (AAAA-MM-DD)               |
| Nota corta       | `content/notes/<es\|en>/<slug>.mdx`                      | `title`, `summary`, `date`                            |
| Proyecto         | `content/projects/<es\|en>/<slug>.mdx`, en ambos idiomas | `title`, `summary`, `kind`, `order`, `role`, `status` |

Campos opcionales: `tags`, `draft: true` (se ve en local, no en producción), y en proyectos `featured`, `stack`, `demo` y `repo`. `kind` es `university`, `product`, `client` o `hobby`.

El nombre del archivo es la dirección: `content/blog/es/mi-articulo.mdx` → `/es/blog/mi-articulo`. Si un artículo existe en los dos idiomas con el mismo nombre de archivo, el selector de idioma lleva de uno al otro.

```mdx
---
title: Cómo protegí main
summary: Ruleset con PR y CI obligatorios.
date: 2026-12-24
tags: [github, ci]
---

Texto en Markdown, con bloques de código resaltados.
```

Si falta un campo o tiene un formato inválido, `npm test` falla y dice en qué archivo.

### Imágenes

- **Capturas de proyectos:** `public/projects/<slug>/`. La primera en orden alfabético es la portada; el resto va a la galería. Ver [public/projects/README.md](public/projects/README.md).
- **CV:** `public/cv/cv-es.pdf` y `public/cv/cv-en.pdf`. El botón de descarga aparece solo cuando el archivo existe.

### Perfil y experiencia

Los textos de Inicio y Experiencia (trayectoria, formación, habilidades) están en `src/data/profile.ts`, uno por idioma. Los textos de la interfaz están en `src/i18n/dictionaries/`.

## Contacto

El formulario envía a [Formspree](https://formspree.io), sin servidor propio. Para activarlo:

1. Crea un formulario en Formspree con el correo donde quieres recibir los mensajes.
2. En Vercel → Settings → Environment Variables, agrega `NEXT_PUBLIC_FORMSPREE_FORM_ID` con el id del formulario (la parte final de `https://formspree.io/f/<id>`).
3. Vuelve a desplegar.

Sin esa variable, Contacto muestra un aviso y los enlaces a LinkedIn y GitHub. Tu correo nunca aparece en la página.

## Variables de entorno

Ver [.env.example](.env.example).

| Variable                        | Para qué                                    | Por defecto                   |
| ------------------------------- | ------------------------------------------- | ----------------------------- |
| `NEXT_PUBLIC_SITE_URL`          | Dirección canónica, sitemap, RSS e imágenes | `https://edelpino.vercel.app` |
| `NEXT_PUBLIC_FORMSPREE_FORM_ID` | Activa el formulario de contacto            | sin formulario                |

## Rutas

| Página      | Español                    | Inglés                |
| ----------- | -------------------------- | --------------------- |
| Inicio      | `/es`                      | `/en`                 |
| Proyectos   | `/es/proyectos/[slug]`     | `/en/projects/[slug]` |
| Experiencia | `/es/experiencia`          | `/en/experience`      |
| Blog        | `/es/blog/[slug]`, `/tag/` | `/en/blog/[slug]`     |
| Notas       | `/es/notas`                | `/en/notes`           |
| Contacto    | `/es/contacto`             | `/en/contact`         |
| RSS         | `/es/rss.xml`              | `/en/rss.xml`         |

Las URL en español se sirven desde las carpetas en inglés de `src/app/[lang]/` con _rewrites_ (`src/lib/routes.ts`). Además: `/sitemap.xml`, `/robots.txt` y una imagen de vista previa por idioma.

## Escenas 3D (para después)

Cada caso de estudio puede mostrar una escena 3D en lugar de la portada. El espacio está en `src/components/scenes/registry.ts`, vacío por ahora y sin dependencias instaladas; el archivo explica cómo agregar una con React Three Fiber.

## Comandos

| Comando         | Qué hace                                          |
| --------------- | ------------------------------------------------- |
| `npm run dev`   | Servidor local en http://localhost:3000           |
| `npm test`      | Pruebas (incluye la validación del contenido)     |
| `npm run check` | Formato, lint, tipos, pruebas y build, como la CI |

Requiere Node 24 (ver `.nvmrc`; funciona desde 22.12).

## Cómo se trabaja

Rama corta → Conventional Commits en español → PR → CI en verde y vista previa de Vercel → fusión con _squash_. Detalle en [CONTRIBUTING.md](CONTRIBUTING.md) y reglas para agentes en [AGENTS.md](AGENTS.md).

## Licencia

Todos los derechos reservados: el código y el contenido (textos, CV, imágenes y videos) no se pueden copiar ni reutilizar sin permiso. Ver [LICENSE](LICENSE).
