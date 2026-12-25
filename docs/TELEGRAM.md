# Bot de Telegram del sitio

Un bot público de Telegram que responde lo mismo que el chat del sitio: tu experiencia, proyectos, estudios y cómo contactarte. Usa el mismo asistente (`src/lib/assistant.ts` y `src/lib/knowledge.ts`) y la misma clave de Gemini.

Es un bot **aparte de Mike**: no tiene acceso a tu correo, agenda ni finanzas, y cualquiera puede escribirle.

## Costo

US$0: la API de bots de Telegram es gratis y las respuestas usan el nivel gratis de Gemini (ver [CHAT.md](CHAT.md), incluido que en ese nivel Google puede usar lo que se escribe para mejorar sus productos). Cada chat puede hacer 8 preguntas cada 10 minutos, y el chat del sitio y el bot comparten un tope de 250 preguntas al día por servidor.

## Activarlo (te toca a ti)

1. En Telegram, abre **@BotFather**, manda `/newbot`, elige un nombre (por ejemplo "Asistente de Edel Pino") y un usuario que termine en `bot`. BotFather te da un **token**. No lo compartas.
2. Inventa un secreto de 16 a 256 caracteres (letras, números, `_` o `-`). Por ejemplo, genera uno con `node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"`.
3. En Vercel → proyecto **edelpino** → Settings → Environment Variables, agrega en Production:
   - `TELEGRAM_BOT_TOKEN`: el token de BotFather.
   - `TELEGRAM_WEBHOOK_SECRET`: el secreto del paso 2.
   - `GEMINI_API_KEY`, si aún no la pusiste para el chat.
4. Vuelve a desplegar (Deployments → Redeploy).
5. En tu computadora, pon las mismas dos variables de Telegram en `.env.local` y corre `npm run telegram:webhook`. Debe decir "Listo". Con `npm run telegram:webhook -- info` ves el estado.
6. Escríbele `/start` a tu bot.

Opcional: con BotFather (`/setdescription`, `/setuserpic`) le pones descripción y foto, y puedes poner el enlace `t.me/<tu_bot>` en el sitio desde el editor (bloque Botones).

## Cómo funciona

- Telegram manda cada mensaje a `https://edelpino.vercel.app/api/telegram` con el secreto en una cabecera. Sin el secreto correcto la ruta responde 403; sin token responde 404.
- Responde solo chats privados y mensajes de texto, en inglés si el Telegram del usuario está en inglés y en español si no.
- Cada mensaje se responde por separado: el bot no recuerda la conversación.

## Si el bot no contesta

Corre `npm run telegram:webhook -- info`. Te dice a qué dirección apunta el webhook, el último error de Telegram y qué revisar:

- **404:** faltan las variables en Vercel (Production) o no volviste a desplegar.
- **403:** el `TELEGRAM_WEBHOOK_SECRET` de Vercel y el de `.env.local` no son iguales. Ponlos iguales, vuelve a desplegar y corre `npm run telegram:webhook`.
- **Sin error pero sin respuesta:** en Vercel → proyecto → Logs, busca líneas `[telegram]`. `sendMessage failed: ... 401` o `404` significa que el `TELEGRAM_BOT_TOKEN` de Vercel no es el del bot. `assistant failed` es un problema con Gemini.
