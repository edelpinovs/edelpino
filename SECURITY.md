# Seguridad

## Reportar una vulnerabilidad

No abras un issue público. Usa **Security → Report a vulnerability** en este repositorio (repos públicos) o escribe directamente al responsable.

## Reglas

- Sin secretos en el repositorio: variables en `.env.local` (ver `.env.example`) y en la configuración del despliegue.
- Las claves de servidor (por ejemplo `SUPABASE_SERVICE_ROLE_KEY` o tokens de API) nunca llegan al navegador ni a variables `NEXT_PUBLIC_*`.
- Las pruebas, capturas, issues y PR usan solo datos ficticios.
- Si una credencial se sube por error, se rota de inmediato; borrarla del historial no basta.
