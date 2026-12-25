# Chat "Pregúntale a mi asistente"

Un botón flotante en todas las páginas abre un chat que responde sobre tu experiencia, proyectos, estudios y cómo contactarte, en el idioma del visitante. Solo usa lo que está en `src/data/profile.ts`, los proyectos de `content/projects/` y los artículos publicados del blog.

## Costo: US$0 con el nivel gratis de Gemini

- Usa **Gemini 3.1 Flash-Lite** con el nivel gratis de Google AI Studio: entrada y salida sin costo ([precios de Google](https://ai.google.dev/pricing)).
- **A cambio, en el nivel gratis Google puede usar lo que se escribe para mejorar sus productos.** Por eso el chat solo recibe tu perfil público y avisa al visitante que no escriba datos personales.
- Los límites del nivel gratis se ven en AI Studio y son por proyecto. Si se agotan, el chat responde que se llegó al límite y sugiere el formulario.
- El código pone sus propios topes: 8 preguntas por visitante cada 10 minutos, 250 al día por servidor, preguntas de 500 caracteres y respuestas cortas.

## Activarlo (te toca a ti)

1. Entra a [Google AI Studio](https://aistudio.google.com/) con tu cuenta de Google y crea una clave de API (gratis, sin tarjeta). Si ya tienes la de Jaci, mejor crea otra para el sitio, así los límites no se mezclan.
2. En Vercel → proyecto **edelpino** → Settings → Environment Variables, agrega `GEMINI_API_KEY` con la clave (entornos Production y Preview).
3. Vuelve a desplegar (Deployments → Redeploy). Sin la clave el botón no aparece y `/api/ask` responde 503.

En tu computadora: pon `GEMINI_API_KEY=...` en `.env.local` y corre `npm run dev`.

## Formato de las respuestas

Las respuestas llegan con texto enriquecido: **negritas**, listas, emojis, enlaces y capturas de tus proyectos.

- Solo se aceptan enlaces e imágenes cuyas direcciones ya están en tu contenido: páginas del sitio, demos y código de los proyectos, CV, GitHub y LinkedIn. Si el modelo inventa una dirección, se muestra como texto normal.
- Las imágenes solo pueden ser archivos de tu sitio (por ejemplo, las capturas en `public/projects/<proyecto>/`). Si un proyecto no tiene captura, no hay imagen que mostrar.
- No se usa HTML: el texto se convierte en elementos de React, así que no se puede inyectar código.
- En Telegram y WhatsApp los enlaces salen como texto con la dirección completa (en WhatsApp las negritas usan `*así*`).

## Qué responde y qué no

- Responde solo sobre ti y tu trabajo. Si le preguntan otra cosa, lo dice con amabilidad y ofrece el formulario.
- No inventa fechas, empleos, precios ni salarios. Si no sabe, lo dice.
- Si editas experiencia o proyectos en el editor visual (`/editor`), el chat sigue leyendo `profile.ts` y los MDX: actualiza también esos archivos si cambias datos de fondo.

## Dónde está el código

- `src/lib/assistant.ts`: validación, topes, conocimiento, instrucciones y llamada a Gemini (con pruebas).
- `src/app/api/ask/route.ts`: la ruta del chat.
- `src/components/AskEdel.tsx`: el botón y el panel.
- `src/lib/rich-text.ts` y `src/components/RichText.tsx`: formato seguro de las respuestas.
