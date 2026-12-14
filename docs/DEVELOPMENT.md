# Development · Desarrollo

**English** · [Español](#español)

## Where everything is

- **Live app:** <https://sairock0.github.io/ocarina-quest/> — GitHub Pages, branch `main`, root folder.
- **Repository:** <https://github.com/Sairock0/ocarina-quest> — the source of truth.

## Code structure

No build step and no dependencies. Every file is served as is.

| File | What it does |
|---|---|
| `index.html` | Layout, navigation (Practicar · Camino · Canciones · Synthrina · Afinador, plus Digitaciones and Ajustes): a bottom bar on phones and a left sidebar from 900 px, from the same `<nav>`. Also the full-screen guided session and the game layer. |
| `app.css` | Styles: the "dark cyan" design (tokens `--bg`, `--surface`, `--cyan`… defined with `light-dark()`; dark by default, light or system through `data-tema` on `<html>`). The Synthrina stage is always dark. Uses the fonts in `fonts/`. |
| `data.js` | Course content: `ETAPAS`, `LESSONS` (36 lessons and their steps) and `SONGS`. The step types are documented at the top of the file. |
| `app.js` | Everything else (see below). |
| `import.js` | `OQImport`: reads MIDI and MusicXML (`.musicxml`, `.xml`, compressed `.mxl`) and turns one part into the app's song notation (see below). No dependencies. |
| `sw.js` | Service worker: offline cache. **Bump `VERSION` on every release.** |
| `manifest.webmanifest`, `icons/` | Makes it an installable PWA. |
| `fonts/` | Figtree and Noto Music (SIL OFL), with their license files. |

Inside `app.js`:

- state in `localStorage` under the key `ocarina-app-v1`, validated by `sanitize()`; the theme is `st.tema` (`oscuro`, `claro`, `sistema`), applied by `applyTema()` and by a small script in `index.html` before the first paint;
- notes and fingerings (`FING`: standard 12-hole Alto C, A4–F6), sound and metronome;
- drawing of the ocarina (flat, the same drawing everywhere) and the staff (`renderScore`; accidentals last until the end of the bar; key signatures of up to 7 sharps or flats; ties drawn with `tieArc()`, also across line breaks);
- ties: `parseSong()` marks the second note as `cont`, and `plays()` gives the notes that are actually attacked, with their total length. Following, playback and the game use it, so a tied note is played once;
- microphone: pitch detection with YIN, `listen()` (passes note, time and RMS), `follower()` and `vibNow()` for vibrato. Since 1.3.0 `follower()` also accepts a repeated note when the volume dips below 30 % of the note's peak and comes back above 65 % (a "tu" with the tongue), not only after a silence;
- views (`RENDER`), guided session (`STEP`) and recording analyser;
- **game**, shown as "Synthrina" (since 1.2.0; internal id `juego`): `startGame()` (tied notes are merged into one target), `gBuild()` ("notes that fall": one lane per pitch of the song, capsules in a layer moved with `translate3d` onto a row of keys; or the scrolling staff with `noteSVG()` plus `miniOca()` tablature), `gFx()`/`gFxDraw()` (sparks and a beam of light on a canvas when you hit a note, skipped with reduced motion), `gKey()` (lights the key of the note you are playing), `audNow()` (the AudioContext time being heard right now, from `getOutputTimestamp()` with a fallback to `currentTime − outputLatency`; the game clock is `audNow() − t0 − st.jg.av`), `startCal()` (one-time calibration: taps on clicks give `st.jg.av`, short notes on clicks give `st.jg.lat`), `gSchedule()` (count-in, unpitched `noiseClick()` metronome and optional melody, all on the AudioContext clock), `makeOnsets()` (note attacks: pitch change, or the same pitch re-tongued, detected from an RMS dip and confirmed one frame later), `gOnset()`/`gFrame()` (judging with the `WIN` windows: an onset counts at `audNow(onset) − t0 − av − lat`), `gEnd()` (stars, records in `st.rec`; if the median offset of hits and near misses is steady, `lat` is corrected by up to 60 ms per game). Settings live in `st.jg`.

**Step types:** `micro`, `explica`, `toca`, `larga`, `sec`, `leer`, `quiz`, `cancion`, `vib`, `trino`, `met`, `fin`.

**Song notation:** `note:duration` separated by spaces, bars with `|`, e.g. `C5:q D5:e E5:e | G5:h`. Durations: `w`, `hd`, `h`, `qd`, `q`, `ed`, `e`, `s`. Rest: `r:q`. Accidentals: `C#5`, `Bb5`. A `~` at the end ties the note to the next one of the same pitch: `G5:h~ | G5:q`.

**Importing (`import.js`):** `read(file)` returns the parts with their notes in quarter notes (`on`, `dur`, `midi`), plus title, tempo, time signature and key; `build(src, {part, shift, from, to, tempo})` takes the highest note at each moment (skyline), rounds to sixteenths (MIDI notes a little short are completed, small gaps closed), cuts into bars (MusicXML keeps its own bars, pickup included; MIDI uses the time signature), transposes into A4–F6 (automatic: fewest black-key notes, preferring octaves; notes that still do not fit move by octaves) and spells the notes in the best key with up to 5 accidentals. Triplets are approximated and repeats are not expanded; both are reported as warnings. Imported songs are saved in `st.propias` with `src`.

## Run it locally

In Chrome and Edge you can open `index.html` straight from disk: `file://` counts as a secure context, so the microphone works, but the browser never remembers the permission and does not let the app list microphones. A local server avoids that:

```sh
python -m http.server 8000
# then open http://localhost:8000
```

## Publishing a change

1. Make the change and test it locally.
2. Bump `VERSION` in `sw.js` (`ocarina-quest-v1` → `ocarina-quest-v2` …). If you add a file the app needs, add it to `FILES` too. Without this, installed copies keep showing the cached version.
3. Add a line to `CHANGELOG.md`.
4. Commit and push to `main` (see [CONTRIBUTING.md](../CONTRIBUTING.md)). Pages rebuilds in one or two minutes.
5. Installed apps get the update the next time they are opened: since 1.1.1 the service worker asks the network first (4 s limit) and only uses the cache offline, and the page reloads itself when a new service worker takes over (after the lesson, if one is open). The version number is shown on the home screen and in Settings. Also bump `APP_VERSION` in `app.js`.

## What has been tested (Nov 2026)

Headless Chrome with Playwright and a fake microphone (`--use-fake-ui-for-media-stream --use-fake-device-for-media-stream --use-file-for-fake-audio-capture=file.wav`), with WAV files generated with numpy (notes at A = 442 Hz, synthetic vibrato).

Working:

- lesson 1.1 from start to end;
- sequences and following a song;
- vibrato (3 Hz measured as 3 Hz);
- tuner (+10 cents and 5 Hz ±15 detected exactly);
- full walkthrough without a microphone;
- microphone settings (1.1.0): device picker with fallback when the saved device is gone, a very quiet input (RMS ≈ 0.003) heard at sensitivity 6 but not at 2, automatic gain restart, settings saved;
- dark mode and a 360 px phone screen;
- game (1.2.0): a simulated on-time performance of "Mary had a little lamb" scores 26/26 Perfect in both views, including repeated notes; 300 ms late gives 26 misses and a delay suggestion, and with the delay set the same take scores again; practice mode with one wrong note gives 25/26 first time; demo runs without a microphone; pause/resume, phone layout and dark mode; also works opening `index.html` from disk (`file://` is a secure context, microphone allowed, no service worker);
- design and Synthrina (1.3.0), with a synthetic microphone fed from the page's own AudioContext (sine notes at A = 442 Hz, scheduled from the first count-in click):
  - "Mary had a little lamb" 26/26 Perfect in the falling-notes view and in the sheet view; Korobeiniki 37/37; a song with ties 10/10 (tied notes count once); practice mode 26/26 first time with no wrong notes; 300 ms late gives misses and the delay suggestion;
  - the same test showed false re-articulations at quick note changes and missed repeated notes in follow mode (both already in 1.2.0): fixed, and a long note fading with 35 % breath vibrato is not counted twice;
  - every step of the 36 lessons opens and closes without errors; tuner (A5 in tune, E5 +25 cents in amber), mini tuner, themes, backup;
  - importing: a type 1 MIDI (melody, piano chords and drums; key, tempo, pickup), a MusicXML in 3/4 with pickup, ties, chord, second voice, triplet and a B♭ clarinet part, the same as `.mxl`, a damaged MIDI and a text file (clear messages);
  - a 100-bar song (800 notes) in both views runs at 60 fps in headless Chrome;
  - sync: with headphones simulated 150 ms late, the calibration measured 158 ms (sound) and 65 ms (microphone); after it, a challenge played as heard scores Perfect, and the picture lags the browser's audio clock by the calibrated amount; without calibration the same take is 150 ms late and the microphone delay is corrected automatically;
  - screens at 320, 375, 390, 768, 1280 and 1920 px, dark and light, with no horizontal overflow;
- on the live site: the service worker registers and there are no console errors.

## Pending

- [ ] Test with the real ocarina (Night by Noble Alto C) and adjust detection if a note fails.
- [ ] English interface with a language switch.
- [x] Add the website to the repository's *About* box.

---

## Español

## Dónde está todo

- **App publicada:** <https://sairock0.github.io/ocarina-quest/> — GitHub Pages, rama `main`, carpeta raíz.
- **Repositorio:** <https://github.com/Sairock0/ocarina-quest> — la fuente de verdad.

## Estructura del código

Sin compilación ni dependencias. Cada archivo se sirve tal cual.

| Archivo | Qué hace |
|---|---|
| `index.html` | Estructura y navegación (Practicar · Camino · Canciones · Synthrina · Afinador, más Digitaciones y Ajustes): barra inferior en el móvil y barra lateral desde 900 px, con el mismo `<nav>`. También la sesión guiada a pantalla completa y la capa del juego. |
| `app.css` | Estilos: el diseño "oscuro cyan" (variables `--bg`, `--surface`, `--cyan`… definidas con `light-dark()`; oscuro por defecto, claro o del sistema con `data-tema` en `<html>`). El escenario de Synthrina es siempre oscuro. Usa las fuentes de `fonts/`. |
| `data.js` | Contenido del curso: `ETAPAS`, `LESSONS` (36 lecciones con sus pasos) y `SONGS`. Los tipos de paso están explicados al principio del archivo. |
| `app.js` | Todo lo demás (ver abajo). |
| `import.js` | `OQImport`: lee MIDI y MusicXML (`.musicxml`, `.xml` y `.mxl` comprimido) y convierte una pista a la notación de canciones de la app (ver abajo). Sin dependencias. |
| `sw.js` | Service worker: caché para usarla sin internet. **Sube `VERSION` en cada publicación.** |
| `manifest.webmanifest`, `icons/` | Lo que la hace instalable (PWA). |
| `fonts/` | Figtree y Noto Music (SIL OFL), con sus archivos de licencia. |

Dentro de `app.js`:

- estado en `localStorage` con la clave `ocarina-app-v1`, validado por `sanitize()`; el tema es `st.tema` (`oscuro`, `claro`, `sistema`) y lo aplican `applyTema()` y un pequeño script de `index.html` antes de pintar la página;
- notas y digitaciones (`FING`: 12 agujeros Alto C estándar, La4–Fa6), sonido y metrónomo;
- dibujo de la ocarina (plano, el mismo en toda la app) y del pentagrama (`renderScore`; las alteraciones valen hasta el final del compás; armaduras de hasta 7 sostenidos o bemoles; ligaduras con `tieArc()`, también al cambiar de línea);
- ligaduras: `parseSong()` marca la segunda nota como `cont` y `plays()` da las notas que de verdad se atacan, con su duración total. Lo usan el seguimiento, la reproducción y el juego, así que una nota ligada se toca una sola vez;
- micrófono: detección de tono con YIN, `listen()` (pasa nota, tiempo y RMS), `follower()` y `vibNow()` para el vibrato. Desde la 1.3.0 `follower()` también acepta una nota repetida cuando el volumen baja del 30 % del pico de la nota y vuelve a pasar del 65 % (un "tu" con la lengua), no solo tras un silencio;
- vistas (`RENDER`), sesión guiada (`STEP`) y analizador de grabaciones;
- **juego**, que se llama "Synthrina" en la app (desde la 1.2.0):
  - `startGame()` prepara la partida; las notas ligadas se juntan en una sola.
  - `gBuild()` dibuja la vista "notas que caen" (un carril por cada altura de la canción, cápsulas en una capa que baja con `translate3d` hasta una fila de teclas) o la partitura que se desplaza, con `noteSVG()` y la tablatura `miniOca()`.
  - `gFx()` y `gFxDraw()` dibujan en un canvas las chispas y el haz de luz al acertar (no salen con movimiento reducido); `gKey()` ilumina la tecla de la nota que suena.
  - `audNow()` da el tiempo del AudioContext que se está oyendo ahora (con `getOutputTimestamp()`, o `currentTime − outputLatency` si no hay). El reloj del juego es `audNow() − t0 − st.jg.av`, así que la imagen va con el sonido.
  - `startCal()` es la calibración de una vez: las pulsaciones al oír unos clics dan `st.jg.av` (lo que tardan de más los auriculares o el mezclador) y las notas cortas en cada clic dan `st.jg.lat` (micrófono y detección).
  - `gSchedule()` programa la cuenta atrás, el metrónomo sin nota (`noiseClick()`) y la melodía opcional, todo con el reloj del AudioContext.
  - `makeOnsets()` detecta los ataques: cambio de nota, o la misma nota rearticulada con la lengua por la bajada de volumen, confirmada un fotograma después.
  - `gOnset()` y `gFrame()` puntúan con las ventanas `WIN`: un ataque cuenta en `audNow(ataque) − t0 − av − lat`.
  - `gEnd()` calcula estrellas y récords (`st.rec`). Si los aciertos y casi-aciertos llegan siempre con el mismo desfase, corrige `lat` solo (como mucho 60 ms por partida).
  - Los ajustes del juego están en `st.jg`.

**Tipos de paso:** `micro`, `explica`, `toca`, `larga`, `sec`, `leer`, `quiz`, `cancion`, `vib`, `trino`, `met`, `fin`.

**Notación de canciones:** `nota:duración` separadas por espacios y compases con `|`, por ejemplo `C5:q D5:e E5:e | G5:h`. Duraciones: `w`, `hd`, `h`, `qd`, `q`, `ed`, `e`, `s`. Silencio: `r:q`. Alteraciones: `C#5`, `Bb5`. Un `~` al final liga la nota con la siguiente de la misma altura: `G5:h~ | G5:q`.

**Importar (`import.js`):** `read(archivo)` devuelve las pistas con sus notas en negras (`on`, `dur`, `midi`), el título, el tempo, el compás y la armadura. `build(src, {part, shift, from, to, tempo})`:
- toma la nota más aguda de cada momento;
- redondea a semicorcheas (en los MIDI completa las notas que suenan algo cortas y cierra huecos pequeños);
- reparte en compases (el MusicXML conserva los suyos, anacrusa incluida; el MIDI usa el compás del archivo);
- transporta a La4–Fa6 (en automático, con las menos notas negras posibles y prefiriendo octavas; las que aún no caben se mueven de octava);
- y escribe las notas en la armadura que mejor encaja, con 5 alteraciones como máximo.

Los tresillos se aproximan y las repeticiones no se desarrollan; las dos cosas salen como avisos. Las canciones importadas se guardan en `st.propias` con `src`.

## Abrirla en local

En Chrome y Edge puedes abrir `index.html` directamente desde el disco: `file://` cuenta como contexto seguro y el micrófono funciona, pero el navegador no recuerda nunca el permiso y no deja listar los micrófonos. Con un servidor local no pasa:

```sh
python -m http.server 8000
# y abre http://localhost:8000
```

## Publicar un cambio

1. Haz el cambio y pruébalo en local.
2. Sube `VERSION` en `sw.js` (`ocarina-quest-v1` → `ocarina-quest-v2` …). Si añades un archivo que la app necesita, añádelo también a `FILES`. Si no, la app instalada sigue mostrando la versión guardada en caché.
3. Añade una línea a `CHANGELOG.md`.
4. Haz el commit y súbelo a `main` (ver [CONTRIBUTING.md](../CONTRIBUTING.md)). Pages se reconstruye en uno o dos minutos.
5. La app instalada recibe la actualización la siguiente vez que se abre: desde la 1.1.1 el service worker pide primero a la red (máximo 4 s) y solo usa la caché sin internet, y la página se recarga sola cuando entra un service worker nuevo (al acabar la lección, si hay una abierta). El número de versión se ve en Inicio y en Ajustes. Sube también `APP_VERSION` en `app.js`.

## Qué se ha probado (nov. 2026)

Chrome sin ventana con Playwright y micrófono falso (`--use-fake-ui-for-media-stream --use-fake-device-for-media-stream --use-file-for-fake-audio-capture=archivo.wav`), con WAV generados con numpy (notas a La = 442 Hz, vibrato sintético).

Funciona:

- la lección 1.1 entera;
- secuencias y seguir una canción;
- vibrato (3 Hz medido como 3 Hz);
- afinador (+10 cents y 5 Hz ±15 detectados exactos);
- recorrido completo sin micrófono;
- ajustes del micrófono (1.1.0): selector de dispositivo que vuelve al predeterminado si el guardado ya no existe, una entrada muy floja (RMS ≈ 0,003) que se oye con sensibilidad 6 y no con 2, reinicio con ganancia automática y ajustes guardados;
- modo oscuro y pantalla de móvil de 360 px;
- juego (1.2.0):
  - Una interpretación simulada a tiempo de "Mary tenía un corderito" saca 26/26 Perfectas en las dos vistas, notas repetidas incluidas.
  - Tocando 300 ms tarde da 26 fallos y una sugerencia de retraso; con el retraso ajustado, la misma toma vuelve a puntuar.
  - En práctica, con una nota equivocada, da 25/26 a la primera.
  - La demostración funciona sin micrófono; también la pausa, el móvil y el modo oscuro.
  - Funciona abriendo `index.html` desde el disco: `file://` es contexto seguro, permite el micrófono y no usa el service worker;
- diseño y Synthrina (1.3.0), con un micrófono sintético alimentado desde el AudioContext de la propia página (notas senoidales a La = 442 Hz, programadas a partir del primer clic de la cuenta atrás):
  - "Mary tenía un corderito" saca 26/26 Perfectas en la vista de notas que caen y en la de partitura; Korobeiniki, 37/37; una canción con ligaduras, 10/10 (la nota ligada cuenta una vez); en práctica, 26/26 a la primera y sin notas equivocadas; tocando 300 ms tarde salen los fallos y la sugerencia de retraso.
  - La misma prueba encontró rearticulaciones falsas al cambiar rápido de nota y notas repetidas perdidas en el modo de seguir (las dos ya estaban en la 1.2.0). Están corregidas, y una nota larga que se apaga con un 35 % de vibrato de aire no cuenta dos veces.
  - Todos los pasos de las 36 lecciones se abren y se cierran sin errores; también el afinador (La5 afinado en cyan, Mi5 +25 cents en ámbar), el afinador pequeño, los temas y la copia de seguridad.
  - Importar: un MIDI de tipo 1 (melodía, acordes de piano y batería; armadura, tempo y anacrusa), un MusicXML en 3/4 con anacrusa, ligaduras, acorde, segunda voz, tresillo y una parte de clarinete en Si♭, el mismo como `.mxl`, un MIDI dañado y un archivo de texto (con mensajes claros).
  - Una canción de 100 compases (800 notas) va a 60 fps en las dos vistas en Chrome sin ventana.
  - Sincronía: con unos auriculares simulados que suenan 150 ms tarde, la calibración midió 158 ms (sonido) y 65 ms (micrófono). Después, un reto tocado según se oye sale con Perfectas, y la imagen va retrasada justo lo calibrado respecto al reloj de audio del navegador. Sin calibrar, la misma toma llega 150 ms tarde y el retraso del micrófono se corrige solo.
  - Pantallas de 320, 375, 390, 768, 1280 y 1920 px, en oscuro y en claro, sin desbordar a lo ancho.
- en la web publicada: el service worker queda registrado y no hay errores de consola.

## Pendiente

- [ ] Probarla con la ocarina real (Night by Noble Alto C) y ajustar la detección si falla alguna nota.
- [ ] Interfaz en inglés con botón para cambiar de idioma.
- [x] Añadir la web en el recuadro *About* del repositorio.
