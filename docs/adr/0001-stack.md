# ADR-0001 · Stack base

- Estado: aceptada
- Fecha: 2026-12-23
- Issue:

## Contexto

Los proyectos comparten Next.js, TypeScript y despliegue en Vercel, a veces con Supabase. Arrancar cada uno desde cero repite la misma configuración y deja huecos (sin pruebas, sin formato, sin validar commits).

## Alternativas

- Arrancar con `create-next-app` y agregar lo demás a mano en cada proyecto.
- Plantilla propia con el flujo ya configurado.

## Decisión

Plantilla propia: Next.js (App Router) con TypeScript estricto, ESLint de Next + Prettier, Vitest con cobertura mínima en `src/lib`, Conventional Commits validados con commitlint (hook local y CI), CI en GitHub Actions y Dependabot mensual.

La app es multilingüe desde el inicio, sin librerías: rutas `/[lang]`, diccionarios JSON y detección del idioma del navegador, como recomienda la guía oficial de Next.js. Si un proyecto necesita plurales o formatos complejos, se cambia a `next-intl` con su propio ADR. El código se escribe en inglés; la documentación, en el idioma del proyecto.

Supabase no viene instalado: se agrega cuando el proyecto lo necesite (ver `.env.example`).

## Consecuencias

- Todo proyecto nuevo nace con los mismos chequeos y la misma forma de trabajar.
- Las versiones mayores de Next, React o TypeScript se actualizan a mano, con su propio issue.
