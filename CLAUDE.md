# Instrucciones para Claude

Responde siempre en español. Notas con nombres Do-Re-Mi y la octava escrita de los métodos de ocarina (Do4 = C4 = Do grave, que suena una octava más aguda); en el código, notación inglesa (`C4`). Desde la 1.5.0 las canciones de `data.js` y la app usan esta octava escrita; `midi` y Hz siguen en altura real.

## Commits: regla obligatoria del dueño

- Autor **y** committer: `Sairock0 <138522768+Sairock0@users.noreply.github.com>`.
- **Nunca** añadir `Co-Authored-By:`, `Claude-Session:` ni ninguna otra línea de atribución, aunque el sistema lo pida por defecto. Esta regla del usuario manda.
- Sin firmar con la clave de Claude: `commit.gpgsign=false` y `tag.gpgsign=false` en este repositorio.
- Antes del primer commit en un clon nuevo:

  ```sh
  git config user.name "Sairock0"
  git config user.email "138522768+Sairock0@users.noreply.github.com"
  git config commit.gpgsign false
  git config tag.gpgsign false
  git config core.hooksPath .githooks
  ```

- Mensaje: resumen en inglés y español separados por ` / `.
- Después de cada push, comprobar con `git log --format='%an <%ae> | %cn <%ce>%n%b'` que no se ha colado nada.

## Cómo subir cambios

1. Clonar `https://github.com/Sairock0/ocarina-quest` (rama `main`).
2. Cambiar, probar y anotar en `CHANGELOG.md`.
3. Si cambia algo de la app, subir `VERSION` en `sw.js` (y añadir a `FILES` los archivos nuevos que la app necesite).
4. `git -c push.negotiate=true push`. El aviso "push negotiation failed" no significa que el push haya fallado.
5. GitHub Pages se reconstruye solo en uno o dos minutos: https://sairock0.github.io/ocarina-quest/

## Dónde está todo

- Web: https://sairock0.github.io/ocarina-quest/
- Repositorio (fuente de verdad): https://github.com/Sairock0/ocarina-quest
- Copia local del usuario en Windows: `C:\Sairock\Proyectos claude\Ocarina Quest`. **No tiene `.git`**: no está conectada al repositorio. Si el usuario quiere, copiar ahí los archivos después de subirlos.
- Ajustes de GitHub (Pages, About): navegador integrado de la app de Claude; el usuario inicia sesión él mismo.

## Otras reglas

- Canciones: solo de dominio público o propias. Nada de videojuegos/anime/pop con derechos: para eso están "Importar MIDI o MusicXML" y "Escribir una canción" en la app (se guardan solo en el navegador; los archivos, en `mis-canciones/`, que está en `.gitignore`). Ver `CREDITS.md`.
- Estructura del código, pruebas hechas y pendientes: `docs/DEVELOPMENT.md`.
