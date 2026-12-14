# Development · Desarrollo

**English** · [Español](#español)

## Where everything is

- **Live app:** <https://sairock0.github.io/ocarina-quest/> — GitHub Pages, branch `main`, root folder.
- **Repository:** <https://github.com/Sairock0/ocarina-quest> — the source of truth.

## Code structure

No build step and no dependencies. Every file is served as is.

| File | What it does |
|---|---|
| `index.html` | Layout, navigation bar (Practicar · Camino · Canciones · Synthrina · Afinador; Digitaciones and Ajustes at the top) and the full-screen guided session. |
| `app.css` | Styles. Dark mode with `light-dark()`. Uses the fonts in `fonts/`. |
| `data.js` | Course content: `ETAPAS`, `LESSONS` (36 lessons and their steps) and `SONGS`. The step types are documented at the top of the file. |
| `app.js` | Everything else (see below). |
| `sw.js` | Service worker: offline cache. **Bump `VERSION` on every release.** |
| `manifest.webmanifest`, `icons/` | Makes it an installable PWA. |
| `fonts/` | Figtree and Noto Music (SIL OFL), with their license files. |

Inside `app.js`:

- state in `localStorage` under the key `ocarina-app-v1`, validated by `sanitize()`;
- notes and fingerings (`FING`: standard 12-hole Alto C, A4–F6), sound and metronome;
- drawing of the ocarina and the staff (`renderScore`; accidentals last until the end of the bar);
- microphone: pitch detection with YIN, `listen()`, `follower()` and `vibNow()` for vibrato;
- views (`RENDER`), guided session (`STEP`) and recording analyser;
- **game**, shown as "Synthrina" (since 1.2.0; internal id `juego`): `startGame()`, `gBuild()` (scrolling SVG strip moved with `translate3d`: staff with `noteSVG()` plus `miniOca()` tablature, or pitch-lane bars), `gSchedule()` (count-in, unpitched `noiseClick()` metronome and optional melody, all on the AudioContext clock), `makeOnsets()` (note attacks: pitch change or same pitch re-tongued, detected from an RMS dip), `gOnset()`/`gFrame()` (judging with the `WIN` windows; the clock is `currentTime − outputLatency − t0`, onsets are shifted by the user's delay setting `st.jg.lat`), `gEnd()` (stars, records in `st.rec`, delay suggestion from the mean offset of hits and near misses). Settings live in `st.jg`.

**Step types:** `micro`, `explica`, `toca`, `larga`, `sec`, `leer`, `quiz`, `cancion`, `vib`, `trino`, `met`, `fin`.

**Song notation:** `note:duration` separated by spaces, bars with `|`, e.g. `C5:q D5:e E5:e | G5:h`. Durations: `w`, `hd`, `h`, `qd`, `q`, `ed`, `e`, `s`. Rest: `r:q`. Accidentals: `C#5`, `Bb5`.

## Run it locally

The microphone only works on `https://` or `localhost`, so open it through a local server, not by double-clicking `index.html`:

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
| `index.html` | Estructura, barra de navegación (Practicar · Camino · Canciones · Synthrina · Afinador; arriba Digitaciones y Ajustes) y la sesión guiada a pantalla completa. |
| `app.css` | Estilos. Modo oscuro con `light-dark()`. Usa las fuentes de `fonts/`. |
| `data.js` | Contenido del curso: `ETAPAS`, `LESSONS` (36 lecciones con sus pasos) y `SONGS`. Los tipos de paso están explicados al principio del archivo. |
| `app.js` | Todo lo demás (ver abajo). |
| `sw.js` | Service worker: caché para usarla sin internet. **Sube `VERSION` en cada publicación.** |
| `manifest.webmanifest`, `icons/` | Lo que la hace instalable (PWA). |
| `fonts/` | Figtree y Noto Music (SIL OFL), con sus archivos de licencia. |

Dentro de `app.js`:

- estado en `localStorage` con la clave `ocarina-app-v1`, validado por `sanitize()`;
- notas y digitaciones (`FING`: 12 agujeros Alto C estándar, La4–Fa6), sonido y metrónomo;
- dibujo de la ocarina y del pentagrama (`renderScore`; las alteraciones valen hasta el final del compás);
- micrófono: detección de tono con YIN, `listen()`, `follower()` y `vibNow()` para el vibrato;
- vistas (`RENDER`), sesión guiada (`STEP`) y analizador de grabaciones;
- **juego**, que se llama "Synthrina" en la app (desde la 1.2.0):
  - `startGame()` prepara la partida.
  - `gBuild()` dibuja una tira SVG que se desplaza con `translate3d`: pentagrama con `noteSVG()` y tablatura `miniOca()`, o barras por altura.
  - `gSchedule()` programa la cuenta atrás, el metrónomo sin nota (`noiseClick()`) y la melodía opcional, todo con el reloj del AudioContext.
  - `makeOnsets()` detecta los ataques: cambio de nota o la misma nota rearticulada con la lengua, por la bajada de volumen.
  - `gOnset()` y `gFrame()` puntúan con las ventanas `WIN`. El reloj es `currentTime − outputLatency − t0`, y los ataques se corrigen con el ajuste de retraso `st.jg.lat`.
  - `gEnd()` calcula estrellas y récords (`st.rec`) y sugiere el retraso según el desfase medio de aciertos y casi-aciertos.
  - Los ajustes del juego están en `st.jg`.

**Tipos de paso:** `micro`, `explica`, `toca`, `larga`, `sec`, `leer`, `quiz`, `cancion`, `vib`, `trino`, `met`, `fin`.

**Notación de canciones:** `nota:duración` separadas por espacios y compases con `|`, por ejemplo `C5:q D5:e E5:e | G5:h`. Duraciones: `w`, `hd`, `h`, `qd`, `q`, `ed`, `e`, `s`. Silencio: `r:q`. Alteraciones: `C#5`, `Bb5`.

## Abrirla en local

El micrófono solo funciona con `https://` o `localhost`, así que ábrela con un servidor local y no con doble clic en `index.html`:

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
- en la web publicada: el service worker queda registrado y no hay errores de consola.

## Pendiente

- [ ] Probarla con la ocarina real (Night by Noble Alto C) y ajustar la detección si falla alguna nota.
- [ ] Interfaz en inglés con botón para cambiar de idioma.
- [x] Añadir la web en el recuadro *About* del repositorio.
