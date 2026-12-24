# Editor visual

El inicio del sitio se arma con bloques que arrastras y sueltas, y los colores, las esquinas y la tipografía se cambian para todo el sitio. Es gratis: no usa cuentas, base de datos ni servicios externos.

## Cómo editar

1. En tu computadora: `npm run dev` y abre <http://localhost:3000/editor>.
2. Arriba a la derecha eliges el idioma (**ES** o **EN**). Cada idioma tiene su propio texto.
3. Arrastra bloques desde la izquierda, cámbialos de orden y edita sus campos a la derecha.
4. Haz clic en el fondo de la página (fuera de los bloques) para ver **colores, esquinas y tipografía**. Se aplican a todo el sitio.
5. **Publicar** guarda dos archivos en el repositorio:
   - `content/pages/home.<es|en>.json`: los bloques del inicio en ese idioma.
   - `content/site/theme.json`: el tema de todo el sitio.
6. Crea una rama, haz commit de esos archivos y abre un PR. Al fusionarlo, Vercel publica el cambio.

Mientras no exista `content/pages/home.<idioma>.json`, el inicio usa los bloques por defecto, armados con `src/data/profile.ts`, y se ve igual que antes. Sin `content/site/theme.json` se usan los colores de `globals.css`.

## Bloques

| Bloque        | Para qué                                                                                                           |
| ------------- | ------------------------------------------------------------------------------------------------------------------ |
| Portada       | Antetítulo, nombre, subtítulo, párrafos y botones de proyectos, contacto y CV. Deja un botón vacío para ocultarlo. |
| Proyectos     | Tarjetas de proyectos (solo destacados o todos) y cuántos.                                                         |
| Blog reciente | Últimos artículos del blog.                                                                                        |
| Texto         | Título y párrafos, a la izquierda o centrados.                                                                     |
| Botones       | Lista de botones con enlace (`/es/...`, `https://` o `mailto:`).                                                   |
| Imagen        | Imagen de `public/` (`/projects/...`) o `https://`, con pie.                                                       |
| Espacio       | Separación chica, mediana o grande.                                                                                |

Los enlaces que no empiezan con `/`, `https://` o `mailto:` no se muestran, para que nadie pueda meter un `javascript:`.

## Seguridad

La página `/editor` y la ruta `/api/editor` solo existen con `npm run dev`. En Vercel responden 404 y nunca escriben archivos. Todo lo que se guarda pasa por validación (`src/lib/pages.ts` y `src/lib/theme.ts`) y la prueba falla si un JSON está roto.

## Agregar un bloque

1. Agrega el componente en `src/components/editor/config.tsx`.
2. Agrega su nombre en `blockTypes` de `src/lib/pages.ts` (TypeScript avisa si no coinciden).
3. Agrega su etiqueta en `editor.blocks` de los diccionarios `es.json` y `en.json`.
