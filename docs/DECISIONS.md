# Decisiones

Registro de lo que ya se acordó, para no volver a discutirlo. Una fila por decisión, la más reciente abajo. **Una decisión no se edita:** si cambia, se agrega otra fila que diga `reemplaza a D-0xx` y la anterior pasa a `reemplazada`.

Estados: `vigente`, `reemplazada`, `pendiente` (propuesta sin acordar).

| ID    | Fecha      | Tema             | Decisión                                                                                | Por qué                                                       | Origen                | Estado    |
| ----- | ---------- | ---------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------- | --------------------- | --------- |
| D-001 | 2026-12-23 | Flujo de trabajo | Issue → rama corta → Conventional Commits → PR con `Closes #n` → CI en verde → _squash_ | Trazabilidad entre requisito, código y prueba                 | Plantilla profesional | vigente   |
| D-002 | 2026-12-23 | Ramas            | Nadie empuja directo a `main`; todo entra por pull request                              | Que cada cambio pase por CI y revisión                        | Plantilla profesional | vigente   |
| D-003 | 2026-12-23 | Despliegue       | Vercel con la dirección gratis edelpino.vercel.app; dominio propio más adelante         | Sin costo por ahora; el dominio se agrega sin tocar el código | Edel                  | vigente   |
| D-004 | 2026-12-23 | Contenido        | Blog, notas y proyectos como MDX en `content/`, validados por una prueba                | Escribir en Markdown y publicar con push, sin base de datos   | Propuesta aprobada    | vigente   |
| D-005 | 2026-12-23 | Contacto         | Formulario con Formspree y sin correo visible en la página                              | Sin servidor propio y menos spam                              | Edel                  | vigente   |
| D-006 | 2026-12-23 | URL              | Rutas localizadas (`/es/proyectos`, `/en/projects`) servidas con _rewrites_             | URL naturales en cada idioma con una sola carpeta de rutas    | Propuesta aprobada    | vigente   |
| D-007 | 2026-12-23 | 3D               | Sin escenas 3D en la primera versión; queda el registro vacío para agregarlas           | Edel no eligió todavía qué proyectos tendrán 3D               | Edel                  | pendiente |
