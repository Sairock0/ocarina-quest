# Contributing · Contribuir

**English** · [Español](#español)

Ocarina Quest is a personal project maintained by [Sairock0](https://github.com/Sairock0). Bug reports and ideas are welcome as [issues](https://github.com/Sairock0/ocarina-quest/issues).

## Commit rules

- **Author and committer:** `Sairock0 <138522768+Sairock0@users.noreply.github.com>`. Nobody else appears as author.
- **No co-author trailers:** no `Co-Authored-By:`, `Claude-Session:` or similar lines. The hook in `.githooks/` rejects them (see below).
- **Message:** a short summary in English and Spanish separated by ` / `, for example `Add tuner graph / Añade gráfica al afinador`. A body is optional.
- **Branch:** `main` (it is what GitHub Pages publishes).

### Turn on the safety hook

Once per clone:

```sh
git config user.name "Sairock0"
git config user.email "138522768+Sairock0@users.noreply.github.com"
git config core.hooksPath .githooks
```

From then on, `git commit` refuses a commit whose author or committer is not Sairock0, or whose message has a co-author line.

## Before each release

1. Bump `VERSION` in `sw.js`.
2. Add the change to `CHANGELOG.md`.
3. Details in [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).

## Songs

Only public-domain or original melodies. No video-game, anime, film or recent pop melodies, even transcribed by ear. See [CREDITS.md](CREDITS.md#song-policy).

## Style

- Plain HTML, CSS and JavaScript, no dependencies and no build step.
- UTF-8, LF line endings, 2-space indentation (see `.editorconfig`).
- App texts in Spanish; note names in code in English notation with the written octave of ocarina methods (`C4` = Do4 = the low C, which sounds as C5).

---

## Español

Ocarina Quest es un proyecto personal mantenido por [Sairock0](https://github.com/Sairock0). Los errores y las ideas son bienvenidos como [issues](https://github.com/Sairock0/ocarina-quest/issues).

## Reglas de los commits

- **Autor y committer:** `Sairock0 <138522768+Sairock0@users.noreply.github.com>`. Nadie más aparece como autor.
- **Sin coautores:** nada de líneas `Co-Authored-By:`, `Claude-Session:` o parecidas. El hook de `.githooks/` las rechaza (ver abajo).
- **Mensaje:** un resumen corto en inglés y español separados por ` / `, por ejemplo `Add tuner graph / Añade gráfica al afinador`. El cuerpo es opcional.
- **Rama:** `main` (es la que publica GitHub Pages).

### Activar el hook de seguridad

Una vez por cada clon:

```sh
git config user.name "Sairock0"
git config user.email "138522768+Sairock0@users.noreply.github.com"
git config core.hooksPath .githooks
```

A partir de ahí, `git commit` rechaza un commit cuyo autor o committer no sea Sairock0, o cuyo mensaje tenga una línea de coautor.

## Antes de cada publicación

1. Sube `VERSION` en `sw.js`.
2. Anota el cambio en `CHANGELOG.md`.
3. Detalles en [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).

## Canciones

Solo melodías de dominio público o propias. Nada de videojuegos, anime, películas ni pop reciente, aunque se saquen de oído. Ver [CREDITS.md](CREDITS.md#normas-para-las-canciones).

## Estilo

- HTML, CSS y JavaScript normales, sin dependencias ni compilación.
- UTF-8, saltos de línea LF y sangría de 2 espacios (ver `.editorconfig`).
- Textos de la app en español; nombres de notas en el código en notación inglesa con la octava escrita de los métodos de ocarina (`C4` = Do4 = el Do grave, que suena como C5).
