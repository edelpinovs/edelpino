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
  const info = await api("getWebhookInfo");
  console.log(info.ok ? info.result : info);
  process.exit(info.ok ? 0 : 1);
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
