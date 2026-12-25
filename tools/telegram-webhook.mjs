// Conecta el bot de Telegram con el sitio (una sola vez, o al cambiar el secreto).
// Uso: npm run telegram:webhook        (lee TELEGRAM_BOT_TOKEN y TELEGRAM_WEBHOOK_SECRET de .env.local)
//      npm run telegram:webhook -- info (muestra el estado del webhook)
const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
const secret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();
const site = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://edelpino.vercel.app").replace(/\/$/, "");

if (!token || !secret) {
  console.error(
    "Faltan TELEGRAM_BOT_TOKEN o TELEGRAM_WEBHOOK_SECRET en .env.local (ver docs/TELEGRAM.md).",
  );
  process.exit(1);
}
if (!/^[A-Za-z0-9_-]{16,256}$/.test(secret)) {
  console.error("TELEGRAM_WEBHOOK_SECRET debe tener de 16 a 256 letras, números, _ o -.");
  process.exit(1);
}

const api = (method, body) =>
  fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body ?? {}),
  }).then((r) => r.json());

if (process.argv.includes("info")) {
  const me = await api("getMe");
  if (!me.ok) {
    console.error(
      `Telegram no acepta el token (${me.description}). Cópialo otra vez de @BotFather.`,
    );
    process.exit(1);
  }
  const info = await api("getWebhookInfo");
  if (!info.ok) {
    console.error(info);
    process.exit(1);
  }
  const w = info.result;
  console.log(`Bot: @${me.result.username}`);
  console.log(`Webhook: ${w.url || "(ninguno)"}`);
  console.log(`Mensajes en espera: ${w.pending_update_count}`);
  if (w.last_error_message) {
    const when = new Date(w.last_error_date * 1000).toISOString();
    console.log(`Último error (${when}): ${w.last_error_message}`);
  }
  console.log(`\n${diagnose(w)}`);
  process.exit(0);
}

function diagnose(w) {
  const expected = `${site}/api/telegram`;
  if (!w.url) return "No hay webhook: corre npm run telegram:webhook.";
  if (w.url !== expected) {
    return `El webhook apunta a ${w.url} y debería ser ${expected}. Revisa NEXT_PUBLIC_SITE_URL en .env.local y corre npm run telegram:webhook.`;
  }
  const error = w.last_error_message ?? "";
  if (/404/.test(error)) {
    return "El sitio responde 404: faltan TELEGRAM_BOT_TOKEN o TELEGRAM_WEBHOOK_SECRET en Vercel (Production), o no volviste a desplegar.";
  }
  if (/403/.test(error)) {
    return "El sitio responde 403: el TELEGRAM_WEBHOOK_SECRET de Vercel no es igual al de .env.local. Ponlos iguales, vuelve a desplegar y corre npm run telegram:webhook.";
  }
  if (/401/.test(error)) {
    return "El sitio responde 401: Vercel tiene protección de despliegues en esta dirección. Usa la dirección de producción o quita la protección.";
  }
  if (error)
    return "Telegram no puede entregar los mensajes; revisa el error de arriba y los logs de Vercel.";
  return "Telegram entrega bien los mensajes. Si el bot no contesta, revisa en Vercel → Logs las líneas [telegram] (por ejemplo, un TELEGRAM_BOT_TOKEN distinto en Vercel).";
}

const url = `${site}/api/telegram`;
const result = await api("setWebhook", {
  url,
  secret_token: secret,
  allowed_updates: ["message"],
  drop_pending_updates: true,
});
if (!result.ok) {
  console.error("Telegram rechazó el webhook:", result.description);
  process.exit(1);
}
console.log(`Listo: el bot ahora recibe mensajes en ${url}`);
