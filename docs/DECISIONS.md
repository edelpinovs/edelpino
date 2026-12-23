# Decisiones

Registro de lo que ya se acordó, para no volver a discutirlo. Una fila por decisión, la más reciente abajo. **Una decisión no se edita:** si cambia, se agrega otra fila que diga `reemplaza a D-0xx` y la anterior pasa a `reemplazada`.

Estados: `vigente`, `reemplazada`, `pendiente` (propuesta sin acordar).

| ID    | Fecha      | Tema             | Decisión                                                                                | Por qué                                       | Origen                | Estado  |
| ----- | ---------- | ---------------- | --------------------------------------------------------------------------------------- | --------------------------------------------- | --------------------- | ------- |
| D-001 | AAAA-MM-DD | Flujo de trabajo | Issue → rama corta → Conventional Commits → PR con `Closes #n` → CI en verde → _squash_ | Trazabilidad entre requisito, código y prueba | Plantilla profesional | vigente |
| D-002 | AAAA-MM-DD | Ramas            | Nadie empuja directo a `main`; todo entra por pull request                              | Que cada cambio pase por CI y revisión        | Plantilla profesional | vigente |
