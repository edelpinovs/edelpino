# Asistente de WhatsApp del sitio

Tu número de WhatsApp 2 contesta lo mismo que el chat del sitio y el bot de Telegram: tu experiencia, proyectos, estudios y cómo contactarte. Usa el mismo asistente (`src/lib/assistant.ts`, `src/lib/knowledge.ts` y `src/lib/channel.ts`) y la misma clave de Gemini.

Es aparte de Mike: no tiene acceso a tu correo, agenda ni finanzas, y cualquiera puede escribirle.

## Cómo está armado

```
WhatsApp (número 2) → OpenWA (máquina de Azure) → puente-sitio (máquina de Azure)
   → POST https://edelpino.vercel.app/api/whatsapp → Gemini → respuesta → puente-sitio → WhatsApp
```

- **OpenWA** es la misma API de WhatsApp no oficial que ya corre en la máquina de prueba de Jaci (repo `asistente-whatsapp`). El número 2 queda vinculado a una sesión propia, `sitio`, aparte de la de Jaci.
- **puente-sitio** es un servicio pequeño del repo `asistente-whatsapp` (`docs/SITIO.md` allá): recibe el mensaje de OpenWA y le pregunta a esta ruta. No guarda conversaciones.
- **`/api/whatsapp`** solo acepta peticiones con `Authorization: Bearer <WHATSAPP_BRIDGE_SECRET>`. Sin el secreto configurado responde 404; con un secreto equivocado, 401.
- Jaci sigue contestando por Zernio con el número de prueba de Zernio; no cambia.

## Costo y riesgo

US$0: OpenWA es gratis, la máquina de Azure ya existe y las respuestas usan el nivel gratis de Gemini (ver [CHAT.md](CHAT.md)). Cada número puede hacer 8 preguntas cada 10 minutos, y el chat, Telegram y WhatsApp comparten un tope de 250 preguntas al día por servidor.

**Riesgo:** OpenWA no es la API oficial de WhatsApp. WhatsApp puede bloquear el número 2 si detecta un bot. Por eso conviene que el número 2 no sea uno que necesites para otra cosa.

## Activarlo (te toca a ti)

1. Genera un secreto: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
2. En Vercel → proyecto **edelpino** → Settings → Environment Variables, agrega en Production `WHATSAPP_BRIDGE_SECRET` con ese secreto, y vuelve a desplegar (Deployments → Redeploy).
3. Revisa que la ruta ya existe: `curl -i -X POST https://edelpino.vercel.app/api/whatsapp` debe responder **401** (no 404).
4. En la máquina de Azure, sigue `docs/SITIO.md` del repo `asistente-whatsapp`: te pide la dirección `https://edelpino.vercel.app/api/whatsapp` y el mismo secreto, y te da el QR para vincular el número 2.
5. Escríbele "hola" al número 2 desde otro teléfono.

## Cómo funciona

- Responde solo mensajes de texto en chats individuales; a una nota de voz o una foto contesta que por ahora solo entiende texto.
- Contesta en el idioma en que le escriben (español si no está claro).
- Las negritas salen con el formato de WhatsApp (`*así*`) y los enlaces como "texto (dirección)"; solo enlaza a páginas y archivos de tu sitio y a tus perfiles.
- Cada mensaje se responde por separado: no recuerda la conversación.
