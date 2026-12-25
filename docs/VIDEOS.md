# Videos demo de los proyectos

Cada proyecto puede tener dos piezas:

| Pieza                               | Dónde vive                          | Cómo se activa                                              |
| ----------------------------------- | ----------------------------------- | ----------------------------------------------------------- |
| Clip en bucle (10–15 s, sin sonido) | `public/videos/<proyecto>/loop.mp4` | Basta con que el archivo exista                             |
| Video completo (60–90 s)            | YouTube, como no listado            | Campo `video` en `content/projects/<idioma>/<proyecto>.mdx` |

## Subir el video completo

1. Sube el MP4 de cada idioma a YouTube como **no listado**.
2. Copia el enlace para compartir (por ejemplo `https://youtu.be/XXXXXXXXXXX`).
3. Agrégalo a la ficha de ese idioma:

   ```yaml
   video: https://youtu.be/XXXXXXXXXXX
   ```

4. Abre un PR. La página del proyecto muestra el video en lugar de la portada. Solo se aceptan enlaces de YouTube; cualquier otro hace fallar la validación del contenido.

## Orden en la cabecera del proyecto

Video de YouTube → escena 3D → clip en bucle → primera captura → portada con iniciales.

## Piloto: GooolHub

Los MP4 de GooolHub (español e inglés) y sus subtítulos `.vtt` se hicieron con capturas reales de la demo pública, animadas con ffmpeg. No están en el repositorio para no inflarlo.

## GT2026

Los MP4 de GT2026 (horizontal 16:9 y vertical 9:16, en español e inglés) se hicieron igual, con capturas de las páginas públicas de la demo. Los nombres de los jugadores y campeones están difuminados en el video, en el clip en bucle y en la galería, porque son alumnos reales. El panel de administración no aparece porque necesita sesión.

Los dos horizontales están en YouTube como no listados, con subtítulos y música original compuesta para estos videos (sin samples de terceros, sin Content ID):

- Español: https://youtu.be/5lD7tCTXCQg
- Inglés: https://youtu.be/tQXfOuXbUv0

## Plataforma de Gestión de la Producción Científica (SIGeC)

La demo pública solo muestra el inicio de sesión, así que los MP4 (horizontal 16:9 y vertical 9:16, en español e inglés) se grabaron con la aplicación corriendo en local, con los datos de demostración del propio repo (`npm run db:demo`) y nombres, títulos y departamentos ficticios. No aparece ningún profesor real. Cada escena lleva la nota «Datos ficticios de demostración». La música es una pista original compuesta para estos videos, sin samples de terceros.

Los dos horizontales están en YouTube como no listados, con subtítulos:

- Español: https://youtu.be/nTtUkY559g0
- Inglés: https://youtu.be/RDnvNbgvwIk

## GorgoyHomes

Los MP4 (horizontal 16:9 y vertical 9:16, en español e inglés) usan capturas de lo que hoy muestra gorgoy-homes.vercel.app: portada, catálogo, testimonios, portal de acceso y la versión en español. Las secciones de proceso y contacto no aparecen porque sus animaciones no se activaron en el navegador de captura. La música es una pista original compuesta para estos videos.

Los dos horizontales están en YouTube como no listados, con subtítulos:

- Español: https://youtu.be/0Q_8giEbMZU
- Inglés: https://youtu.be/-WdxQS8ZuAI
