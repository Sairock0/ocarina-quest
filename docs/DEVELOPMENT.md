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
| `audio.js` | `OQAudio`: recordings to notes for "Sacar de oído" (see below). Uses `vendor/` only for Basic Pitch. |
| `vendor/` | TensorFlow.js 3.21.0 (`tf.min.js`) and Basic Pitch 1.0.1 (`basic-pitch.js`, bundled with esbuild, and `basic-pitch-model/`), Apache 2.0. Loaded only when a recording with accompaniment is transcribed; not in the service worker's install list (about 2 MB), cached on first use. |
| `sw.js` | Service worker: offline cache. **Bump `VERSION` on every release.** |
| `manifest.webmanifest`, `icons/` | Makes it an installable PWA. |
| `fonts/` | Figtree and Noto Music (SIL OFL), with their license files. |
| `docs/images/` | README screenshots and the Synthrina GIF (1.6.1, headless Chrome). Not part of the app: not in `FILES` in `sw.js`. Retake them when the look changes. |

Inside `app.js`:

- state in `localStorage` under the key `ocarina-app-v1`, validated by `sanitize()`; the theme is `st.tema` (`oscuro`, `claro`, `sistema`), applied by `applyTema()` and by a small script in `index.html` before the first paint;
- notes and fingerings (`FING`: standard 12-hole Alto C, written A3–F5, sounding A4–F6), sound and metronome;
- drawing of the ocarina (flat, the same drawing everywhere) and the staff (`renderScore`; accidentals last until the end of the bar; key signatures of up to 7 sharps or flats; ties drawn with `tieArc()`, also across line breaks);
- ties: `parseSong()` marks the second note as `cont`, and `plays()` gives the notes that are actually attacked, with their total length. Following, playback and the game use it, so a tied note is played once;
- microphone: pitch detection with YIN on the newest ~30 ms of a 4096-sample buffer, `listen()` (passes note, time, RMS and `mic.ons`, the count of attacks), `follower()` and `vibNow()` for vibrato. Since 1.6.0 attacks come from a fine envelope: `micLoop()` measures every 256-sample block that arrived since the previous frame (no gaps) and `envStep()` counts an attack when the level falls fast (9 dB or more within ~30 ms, as a tongue "tu" does; breath vibrato falls more slowly) or into silence, and comes back to within 4 dB of the note's level (`mic.ons`, `mic.onsT` with ~5 ms precision). `follower()` accepts the same note again after a new attack (or after 60 ms away from it); `makeOnsets()` takes the attack's time for repeated notes and for tongued new notes, deciding only once the pitch window is entirely after the attack. `tolS()` (how far from the note still counts): relaxed 0.5, normal 0.45, strict 0.3 semitones;
- views (`RENDER`), guided session (`STEP`) and recording analyser;
- **game**, shown as "Synthrina" (since 1.2.0; internal id `juego`): `startGame()` (tied notes are merged into one target), `gBuild()` ("notes that fall": one lane per pitch of the song, capsules in a layer moved with `translate3d` onto a row of keys; or the scrolling staff with `noteSVG()` plus `miniOca()` tablature), `gFx()`/`gFxDraw()` (sparks and a beam of light on a canvas when you hit a note, skipped with reduced motion), `gKey()` (lights the key of the note you are playing), `audNow()` (the AudioContext time being heard right now, from `getOutputTimestamp()` with a fallback to `currentTime − outputLatency`; the game clock is `audNow() − t0 − st.jg.av`), `startCal()` (one-time calibration: taps on clicks give `st.jg.av`, short notes on clicks give `st.jg.lat`), `gSchedule()` (count-in, unpitched `noiseClick()` metronome and optional melody, all on the AudioContext clock), `makeOnsets()` (note attacks: pitch change, or the same pitch re-tongued, from the envelope attacks described above), `gOnset()`/`gFrame()` (judging with the `WIN` windows: an onset counts at `audNow(onset) − t0 − av − lat`), `gEnd()` (stars, records in `st.rec`; if the median offset of hits and near misses is steady, `lat` is corrected by up to 60 ms per game). Settings live in `st.jg`.

**Step types:** `micro`, `explica`, `toca`, `larga`, `sec`, `leer`, `quiz`, `cancion`, `vib`, `trino`, `met`, `fin`.

**Written octave (method notation, since 1.5.0):** like ocarina methods and tab sites, the Alto C is written an octave below how it sounds: the low C is **C4** (Do4), on the ledger line below the staff, and the range is written A3–F5. Song texts, note names and the staff all use the written octave; `midi` values, `FING` keys and Hz stay at sounding pitch (low C = midi 72). In `app.js`, `WR = 12` is the gap, `P()`/`midiOf()` add it when reading a name and `spell()` takes it away; `import.js` does the same in `spellM()`. Ajustes → "Mostrar la altura real" (`st.altReal`) raises the displayed names and staff by an octave (`DSH()`, and `NT()` for lesson texts) but song texts stay written. Saved songs from before 1.5.0 (sounding pitch) are converted once by `sanitize()` (`octDown()`, flag `st.nota = 2`), also when restoring an old backup; "Escribir una canción" converts text still at sounding pitch if it fits an octave lower.

**Song notation:** `note:duration` separated by spaces, bars with `|`, e.g. `C4:q D4:e E4:e | G4:h`. Durations: `w`, `hd`, `h`, `qd`, `q`, `ed`, `e`, `s`. Rest: `r:q`. Accidentals: `C#4`, `Bb4`. A `~` at the end ties the note to the next one of the same pitch: `G4:h~ | G4:q`.

**Importing (`import.js`):** `read(file)` returns the parts with their notes in quarter notes (`on`, `dur`, `midi`), plus title, tempo, time signature and key. A MIDI part that looks like a piano with both hands (`twoHands()`: wide range and many overlapping notes, or a piano/keyboard name) gets two extra parts from `splitHands()` (in each chord the top note is the right hand and the bottom the left; the rest go to the nearer hand); a MusicXML part with several staves gets one part per staff. `build(src, {part, mode, clean, ts, shift, from, to, tempo})` takes the melody with `lineDP()` (default, `mode: 'linea'`: a dynamic-programming path through the onsets that maximises the time spent "on top", weighted by how many notes sound above, minus leap costs, so it does not drop into the accompaniment under a long note) or `skyline()` (`mode: 'aguda'`); `cleanLine()` (unless `clean: false`) merges tremolos and very fast repeated notes (32nds or faster) into one note and removes short ornaments; then it rounds to sixteenths (MIDI notes a little short are completed, small gaps closed), cuts into bars (MusicXML keeps its own bars, pickup included; MIDI uses the time signature), transposes into the ocarina's range (written A3–F5) (automatic: fewest black-key notes, preferring octaves; what still does not fit is moved by `foldPhrases()`: whole phrases, split by rests of a beat or more, move an octave if they then fit; otherwise the phrase is split at its largest leap and tried again, down to single notes) and spells the notes in the best key with up to 5 accidentals. Triplets are approximated and repeats are not expanded; both are reported as warnings. Imported songs are saved in `st.propias` with `src`. `OQImport` also exposes `spell`, `pieces`, `bestKey` and `keyObj`, used by the note editor.

**Recordings (`audio.js`):** `decode(ctx, file)` (up to 60 MB and 15 min), `analyze(buffer)` (mono at 11 025 Hz through an `OfflineAudioContext`, YIN with its aperiodicity on 46 ms windows every 11.6 ms, 60–1600 Hz, in slices with a progress callback), `notes(analysis)` (voicing by level and aperiodicity, the recording's overall tuning estimated and removed, a 5-frame median, a new note when the pitch moves half a tone for about 50 ms or the level dips 6 dB and comes back; notes shorter than about 45 ms dropped), `tempo(notes)` (circular strength of the onsets at the beat, the half and the quarter beat, with a preference for 70–140), `toBeats(notes, bpm)` and `source()` (a one-part source for the importer, with `audio.notes` in seconds so the importer can redo the beats when the tempo changes). `polyphonic(buffer, onProgress, analysis)` loads `vendor/` and runs Basic Pitch at 22 050 Hz; same-pitch fragments are joined unless the level dips there (a repeated note). Not available from `file://`.

**Note editor (`noteEditor()` in `app.js`):** `toEvents()` turns the notation into a list of notes and rests with their length in sixteenths (tied notes joined) and `fromEvents()` writes it back into bars (keeping the pickup) with ties, returning which event each symbol comes from; the editor works on the list, so any change re-bars the song. Used by the importer, by your songs and, for the app's songs, on a copy saved in `st.propias` with `src: 'copia'`.

**Paste notes (`pasteView()` in `app.js`):** `parseNoteText()` reads each line with notes as a phrase (skipping line numbers, bullets, dashes and unknown words, which are listed); `placeNotes()` puts each note at the octave nearest the previous one (a tritone goes to the side of the last four notes; a written octave is kept; ' or ^ goes up from the previous note; manual octave changes move that note and, with it, the following ones), picks the overall octave that leaves most notes in the written range A3–F5 (sounding A4–F6) plus the user's ±octave, fits lines that still stick out by moving them whole (or split at their largest leap), and marks leaps of a tritone or more. The result goes to `importView()` as a source with `kind: 'Texto'` and `keep: true` (automatic transposition only by octaves) and each note's `sp` (sharp or flat as written, used by `spellM()`): all quarter notes, or the tapped onsets (space bar, the button, or `makeOnsets()` on the microphone, timed on the Sacar de oído recording if one is open) through `OQAudio.source()`, so tempo changes re-quantize them. State in `PASTE`.

**Tablature (`renderTab()` in `app.js`):** one card per attacked note (ties merged, `data-i`/`data-last` cover the tied notes so `mark()` highlights it the whole time), drawn with `tabOca()` (the same hole layout as `oca()`, larger holes, no labels), note name and duration glyph; rests as dashed cards of the same size, so bars line up; bars separated by a line. In the song view the right-hand column narrows (`.pair.tabmode`) so two 4/4 bars fit per row on a computer. The song view switches between `renderScore` and `renderTab`, saved per song in `st.vistas` (pasted songs default to tablature); the note editor always uses the staff.

**Learn by ear (`earView()` in `app.js`):** an `<audio>` element with `preservesPitch` for slow playback, an A–B loop checked every frame, a canvas piano roll (10 s window that follows playback, pitch curve, notes transposed to the ocarina with out-of-range notes in amber) and an overview strip; the note sounding now comes from the analysed notes. Recording uses `MediaRecorder` on the microphone stream (up to 3 min). The state lives in `EAR` while the app is open.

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
- on the live site: the service worker registers and there are no console errors;
- 1.4.0 (Dec 2026):
  - importer: a piano MIDI with both hands in one track (a game soundtrack the user keeps locally, not in the repository): "follow the line" keeps the melody where "highest note" dropped into the accompaniment, the right/left-hand split puts the ostinato in the left hand, and the out-of-range notes are moved as whole phrases; synthetic cases: a melody with octave leaps keeps every note, a 32nd-note tremolo and fast repeated notes become one note, sixteenth-note alternations (as in *Für Elise*) are kept, a grace note is removed, an accompaniment under long notes (below or close to the melody) is left out; a two-staff piano MusicXML gives one part per hand;
  - recordings (WAV generated with numpy, harmonics, vibrato, noise): "Mary had a little lamb" 30 cents sharp, a darker and noisier version and the same an octave lower are transcribed note for note at 96 bpm (tuning corrected, repeated notes split, tempo found); eighth notes and rests at 120 bpm too; with piano chords underneath, Basic Pitch (headless Chrome, CPU, about 26 s for 21 s of audio) gives the melody with a couple of split notes, while the one-instrument mode gets confused by the chords, as expected; a 3-second recording from the synthetic microphone gives its 5 notes;
  - learn by ear: playback at 50 % advances at half speed, the A–B loop by dragging repeats, transposition and the note sounding now with its fingering, converting a fragment and the whole song, half/double tempo, back and forth between the screens keeping the recording; Basic Pitch from `file://` shows a clear message;
  - paste notes: letters and Do-Re-Mi, ♯/♭, line numbers, an unknown word skipped, written octaves, ' marks, tritone choice and amber leaps, octave changes, lines moved to fit; all quarters (B♭ kept as B♭), rhythm tapped with the space bar (q q q q | q q h… comes out exact at 120 bpm) and with the synthetic microphone while the recording plays (tempo 97 for 96, one note a sixteenth late);
  - tablature: pasted songs open in it, toggle to the staff and back (remembered), playback and play-along light the current card, tapping a card plays and shows it, editing switches to the staff; *Für Elise* in tablature; 1280 px dark and 390 px light;
  - note editor: select, semitone and octave, length, rest, duplicate, delete, undo, keyboard; asks before an option change discards edits; an app song edited as a copy leaves the original unchanged;
  - all earlier tests still pass (36 lessons, tuner, themes, importer, Synthrina: Mary 26/26, Korobeiniki 37/37, ties 10/10); 390 px in light theme and 1280 px in dark.
- 1.6.1 (Dec 2026), phone: emulated Pixel 7 (touch, 412 px): home, lesson with microphone (3/3 taps of the note), songs, tuner, settings and Synthrina without horizontal overflow or errors; the screen wake lock is requested when the microphone starts and released when it stops (`wakeSync()`).
- 1.6.0 (Dec 2026), detection, with the synthetic microphone (a sine plus its octave, gain automated):
  - "play this note 3 times": silences of 150, 30 and 20 ms between the notes, dips of 20 dB for 40 ms and of 10 dB for 60–100 ms all give 3/3 (1.5.0: 3/3 only with the 150 ms silence, 1/3 for the rest); a 4 dB swell is not an attack (1/3, as it should); notes 38 cents sharp and 42 cents flat give 3/3 (1.5.0: 0/3) and 48 cents gives the message "48 cents alta: sopla un poco más suave"; with noise, 3/3;
  - no false attacks on a 4 s note: steady, with 25–40 cents of pitch vibrato and ±3, ±6 dB (6 Hz) or ±8 dB (3 Hz) of breath tremolo, the note counts once (1.5.0 counted ±8 dB at 3 Hz three times); an extreme ±9 dB at 7 Hz still counts as attacks;
  - attack times: tongued notes come 20–32 ms after the true onset, steadily (1.5.0: 20–105 ms depending on the frame); Synthrina with the microphone latency at 30 ms: Mary 26/26 Perfect in both views, Korobeiniki 37/37, ties 10/10 and 10/10 at first try;
  - settings: an uncalibrated latency of 60 ms becomes 30 ms once and is saved; a calibrated one keeps its value and the button shows "Calibrar (30 s)" again;
  - microphone panel: the attack counter shows 4 for 4 tongued notes, "Oigo Do4 (+20 cents)", and "Grabar 15 s de prueba" downloads a .webm;
  - all earlier tests still pass (lessons, tuner, themes, importer, editor, paste notes, tablature, tapping the rhythm with the microphone, calibration).

## Pending

- [ ] Test with the real ocarina (Night by Noble Alto C) and adjust detection if a note fails.
- [ ] Try "Sacar de oído" with real recordings (voice, flute, songs with accompaniment) and tune `notes()`/Basic Pitch thresholds if needed.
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
| `audio.js` | `OQAudio`: de una grabación a notas, para «Sacar de oído» (ver abajo). Solo usa `vendor/` para Basic Pitch. |
| `vendor/` | TensorFlow.js 3.21.0 (`tf.min.js`) y Basic Pitch 1.0.1 (`basic-pitch.js`, empaquetado con esbuild, y `basic-pitch-model/`), Apache 2.0. Solo se cargan al transcribir una grabación con acompañamiento; no están en la lista de instalación del service worker (unos 2 MB) y se guardan la primera vez que se usan. |
| `sw.js` | Service worker: caché para usarla sin internet. **Sube `VERSION` en cada publicación.** |
| `manifest.webmanifest`, `icons/` | Lo que la hace instalable (PWA). |
| `fonts/` | Figtree y Noto Music (SIL OFL), con sus archivos de licencia. |
| `docs/images/` | Capturas del README y el GIF de Synthrina (1.6.1, Chrome sin ventana). No son parte de la app: no van en `FILES` de `sw.js`. Rehacerlas cuando cambie el aspecto. |

Dentro de `app.js`:

- estado en `localStorage` con la clave `ocarina-app-v1`, validado por `sanitize()`; el tema es `st.tema` (`oscuro`, `claro`, `sistema`) y lo aplican `applyTema()` y un pequeño script de `index.html` antes de pintar la página;
- notas y digitaciones (`FING`: 12 agujeros Alto C estándar, escrito La3–Fa5, suena La4–Fa6), sonido y metrónomo;
- dibujo de la ocarina (plano, el mismo en toda la app) y del pentagrama (`renderScore`; las alteraciones valen hasta el final del compás; armaduras de hasta 7 sostenidos o bemoles; ligaduras con `tieArc()`, también al cambiar de línea);
- ligaduras: `parseSong()` marca la segunda nota como `cont` y `plays()` da las notas que de verdad se atacan, con su duración total. Lo usan el seguimiento, la reproducción y el juego, así que una nota ligada se toca una sola vez;
- micrófono: detección de tono con YIN sobre los ~30 ms más recientes de un búfer de 4096 muestras, `listen()` (pasa nota, tiempo, RMS y `mic.ons`, el número de ataques), `follower()` y `vibNow()` para el vibrato. Desde la 1.6.0 los ataques salen de una envolvente fina: `micLoop()` mide cada bloque de 256 muestras que ha llegado desde el fotograma anterior (sin huecos) y `envStep()` cuenta un ataque cuando el nivel baja deprisa (9 dB o más en unos 30 ms, como un «tu» con la lengua; el vibrato de aire baja más despacio) o hasta el silencio, y vuelve a menos de 4 dB del nivel de la nota (`mic.ons`, y `mic.onsT` con unos 5 ms de precisión). `follower()` acepta otra vez la misma nota tras un ataque nuevo (o tras 60 ms fuera de ella); `makeOnsets()` usa la hora del ataque en las notas repetidas y en las notas nuevas atacadas con la lengua, y lo decide cuando la ventana de altura ya es toda posterior al ataque. `tolS()` (cuánto puede alejarse de la nota y aún contar): relajada 0,5, normal 0,45, estricta 0,3 semitonos;
- vistas (`RENDER`), sesión guiada (`STEP`) y analizador de grabaciones;
- **juego**, que se llama "Synthrina" en la app (desde la 1.2.0):
  - `startGame()` prepara la partida; las notas ligadas se juntan en una sola.
  - `gBuild()` dibuja la vista "notas que caen" (un carril por cada altura de la canción, cápsulas en una capa que baja con `translate3d` hasta una fila de teclas) o la partitura que se desplaza, con `noteSVG()` y la tablatura `miniOca()`.
  - `gFx()` y `gFxDraw()` dibujan en un canvas las chispas y el haz de luz al acertar (no salen con movimiento reducido); `gKey()` ilumina la tecla de la nota que suena.
  - `audNow()` da el tiempo del AudioContext que se está oyendo ahora (con `getOutputTimestamp()`, o `currentTime − outputLatency` si no hay). El reloj del juego es `audNow() − t0 − st.jg.av`, así que la imagen va con el sonido.
  - `startCal()` es la calibración de una vez: las pulsaciones al oír unos clics dan `st.jg.av` (lo que tardan de más los auriculares o el mezclador) y las notas cortas en cada clic dan `st.jg.lat` (micrófono y detección).
  - `gSchedule()` programa la cuenta atrás, el metrónomo sin nota (`noiseClick()`) y la melodía opcional, todo con el reloj del AudioContext.
  - `makeOnsets()` detecta los ataques: cambio de nota, o la misma nota rearticulada con la lengua, con los ataques de la envolvente descritos arriba.
  - `gOnset()` y `gFrame()` puntúan con las ventanas `WIN`: un ataque cuenta en `audNow(ataque) − t0 − av − lat`.
  - `gEnd()` calcula estrellas y récords (`st.rec`). Si los aciertos y casi-aciertos llegan siempre con el mismo desfase, corrige `lat` solo (como mucho 60 ms por partida).
  - Los ajustes del juego están en `st.jg`.

**Tipos de paso:** `micro`, `explica`, `toca`, `larga`, `sec`, `leer`, `quiz`, `cancion`, `vib`, `trino`, `met`, `fin`.

**Octava escrita (notación de método, desde la 1.5.0):** como en los métodos y las webs de tabs, la Alto C se escribe una octava más baja de como suena: el Do grave es **C4** (Do4), en la línea adicional de debajo del pentagrama, y el rango escrito es La3–Fa5. Los textos de canciones, los nombres de nota y el pentagrama usan la octava escrita; `midi`, las claves de `FING` y los Hz siguen en altura real (Do grave = midi 72). En `app.js`, `WR = 12` es la diferencia: `P()`/`midiOf()` la suman al leer un nombre y `spell()` la resta; `import.js` hace lo mismo en `spellM()`. Ajustes → «Mostrar la altura real» (`st.altReal`) sube una octava los nombres y el pentagrama que se muestran (`DSH()`, y `NT()` en los textos de las lecciones), pero los textos de canciones siguen en octava escrita. Las canciones guardadas antes de la 1.5.0 (en altura real) se convierten una vez en `sanitize()` (`octDown()`, marca `st.nota = 2`), también al restaurar una copia antigua; «Escribir una canción» convierte un texto que aún esté en altura real si cabe una octava más abajo.

**Notación de canciones:** `nota:duración` separadas por espacios y compases con `|`, por ejemplo `C4:q D4:e E4:e | G4:h`. Duraciones: `w`, `hd`, `h`, `qd`, `q`, `ed`, `e`, `s`. Silencio: `r:q`. Alteraciones: `C#4`, `Bb4`. Un `~` al final liga la nota con la siguiente de la misma altura: `G4:h~ | G4:q`.

**Importar (`import.js`):** `read(archivo)` devuelve las pistas con sus notas en negras (`on`, `dur`, `midi`), el título, el tempo, el compás y la armadura. Una pista de MIDI que parece un piano con las dos manos (`twoHands()`: mucho registro y muchas notas a la vez, o nombre de piano o teclado) recibe dos pistas más con `splitHands()` (en cada acorde la nota más aguda es de la derecha y la más grave de la izquierda; el resto va con la mano más cercana); una parte de MusicXML con varios pentagramas, una pista por pentagrama. `build(src, {part, mode, clean, ts, shift, from, to, tempo})`:
- saca la melodía con `lineDP()` (por defecto, `mode: 'linea'`: un camino por programación dinámica entre los inicios de nota que pasa el mayor tiempo posible "por arriba", según cuántas notas suenan encima, menos el coste de los saltos, así que no se mete en el acompañamiento que suena bajo una nota larga) o con `skyline()` (`mode: 'aguda'`, la más aguda de cada momento);
- `cleanLine()` (salvo con `clean: false`) junta trémolos y notas repetidas muy rápidas (fusas o más) en una sola nota y quita adornos cortos;
- redondea a semicorcheas (en los MIDI completa las notas que suenan algo cortas y cierra huecos pequeños);
- reparte en compases (el MusicXML conserva los suyos, anacrusa incluida; el MIDI usa el compás del archivo);
- transporta al rango de la ocarina, escrito La3–Fa5 (en automático, con las menos notas negras posibles y prefiriendo octavas; lo que aún no cabe lo mueve `foldPhrases()`: frases enteras, separadas por silencios de una negra o más, suben o bajan una octava si así caben; si no, la frase se parte por su salto más grande y se vuelve a intentar, hasta llegar a notas sueltas);
- y escribe las notas en la armadura que mejor encaja, con 5 alteraciones como máximo.

Los tresillos se aproximan y las repeticiones no se desarrollan; las dos cosas salen como avisos. Las canciones importadas se guardan en `st.propias` con `src`. `OQImport` también da `spell`, `pieces`, `bestKey` y `keyObj`, que usa el editor de notas.

**Grabaciones (`audio.js`):** `decode(ctx, archivo)` (hasta 60 MB y 15 min), `analyze(buffer)` (mono a 11 025 Hz con un `OfflineAudioContext`, YIN con su aperiodicidad en ventanas de 46 ms cada 11,6 ms, de 60 a 1600 Hz, por trozos y con progreso), `notes(análisis)` (sonido por nivel y aperiodicidad, corrige la afinación general de la grabación, mediana de 5 fotogramas, nota nueva cuando la altura se mueve medio tono durante unos 50 ms o el nivel baja 6 dB y vuelve a subir; quita notas de menos de unos 45 ms), `tempo(notas)` (fuerza circular de los inicios en el tiempo, el medio y el cuarto de tiempo, prefiriendo 70–140), `toBeats(notas, bpm)` y `source()` (una fuente de una pista para el importador, con `audio.notes` en segundos para que el importador rehaga los tiempos al cambiar el tempo). `polyphonic(buffer, progreso, análisis)` carga `vendor/` y pasa Basic Pitch a 22 050 Hz; une los trozos de la misma nota salvo si ahí baja el nivel (nota repetida). No funciona desde `file://`.

**Editor de notas (`noteEditor()` en `app.js`):** `toEvents()` convierte la notación en una lista de notas y silencios con su duración en semicorcheas (las ligadas, juntas) y `fromEvents()` la vuelve a escribir en compases (respetando la anacrusa) con ligaduras, diciendo de qué nota sale cada figura; el editor trabaja sobre la lista, así que cualquier cambio rehace los compases. Lo usan el importador, tus canciones y, en las de la app, una copia que se guarda en `st.propias` con `src: 'copia'`.

**Pegar notas (`pasteView()` en `app.js`):** `parseNoteText()` lee cada línea con notas como una frase (se salta números de línea, viñetas, guiones y palabras que no entiende, que enumera); `placeNotes()` pone cada nota en la octava más cercana a la anterior (un tritono va hacia el lado de las cuatro últimas notas; una octava escrita se respeta; ' o ^ sube desde la anterior; los cambios de octava a mano mueven esa nota y, con ella, las siguientes), elige la octava general que deja más notas en el rango escrito La3–Fa5 (suena La4–Fa6) más la que pida el alumno, encaja las líneas que aún se salen moviéndolas enteras (o partiéndolas por su salto más grande) y marca los saltos de tritono o más. El resultado va a `importView()` como fuente con `kind: 'Texto'` y `keep: true` (el transporte automático solo mueve octavas) y el `sp` de cada nota (sostenido o bemol como se escribió, que usa `spellM()`): todas negras o las pulsaciones marcadas (barra espaciadora, el botón o `makeOnsets()` con el micrófono, con el tiempo de la grabación de Sacar de oído si hay una abierta) a través de `OQAudio.source()`, así que al cambiar el tempo se vuelven a cuadrar. Estado en `PASTE`.

**Tablatura (`renderTab()` en `app.js`):** una tarjeta por nota atacada (las ligadas, juntas; `data-i`/`data-last` cubren las notas ligadas para que `mark()` la ilumine todo el rato), dibujada con `tabOca()` (los mismos agujeros que `oca()`, más grandes y sin rótulos), con el nombre y la figura; los silencios, como tarjetas punteadas del mismo tamaño para que los compases queden alineados; una línea entre compases. En la vista de la canción la columna de la derecha se estrecha (`.pair.tabmode`) para que quepan dos compases de 4/4 por fila en el ordenador. La vista de la canción cambia entre `renderScore` y `renderTab` y se guarda por canción en `st.vistas` (las pegadas empiezan en tablatura); el editor de notas usa siempre el pentagrama.

**Sacar de oído (`earView()` en `app.js`):** un `<audio>` con `preservesPitch` para escuchar más despacio, el bucle A–B comprobado en cada fotograma, un rollo de piano en un canvas (ventana de 10 s que sigue la reproducción, curva de altura y notas transportadas a la ocarina, en ámbar las que no caben) y una franja con toda la grabación; la nota que suena ahora sale de las notas analizadas. Grabar usa `MediaRecorder` con el micrófono (hasta 3 min). El estado vive en `EAR` mientras la app está abierta.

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
- en la web publicada: el service worker queda registrado y no hay errores de consola;
- 1.4.0 (dic. 2026):
  - importador: un MIDI de piano con las dos manos en una pista (la banda sonora de un videojuego que el usuario guarda en su copia local, no en el repositorio): «seguir la línea» se queda con la melodía donde «la nota más aguda» se metía en el acompañamiento, la separación por manos deja el ostinato en la izquierda y las notas que no caben se mueven por frases enteras; casos sintéticos: una melodía con saltos de octava conserva todas las notas, un trémolo de fusas y las notas repetidas muy rápidas quedan en una nota, las alternancias de semicorcheas (como en *Para Elisa*) se respetan, un adorno se quita y el acompañamiento bajo notas largas (por debajo o cerca de la melodía) se deja fuera; un MusicXML de piano con dos pentagramas da una pista por mano;
  - grabaciones (WAV generados con numpy, con armónicos, vibrato y ruido): «Mary tenía un corderito» 30 cents alta, una versión más oscura y con más ruido y la misma una octava más grave se transcriben nota a nota a 96 bpm (afinación corregida, notas repetidas separadas, tempo encontrado); también corcheas y silencios a 120 bpm; con acordes de piano debajo, Basic Pitch (Chrome sin ventana, con CPU, unos 26 s para 21 s de audio) da la melodía con un par de notas partidas, y el modo de un instrumento se confunde con los acordes, como era de esperar; una grabación de 3 s con el micrófono sintético da sus 5 notas;
  - sacar de oído: a 50 % avanza a la mitad de velocidad, el bucle A–B arrastrando se repite, el transporte y la nota que suena con su digitación, pasar un trozo y la canción entera, tempo a la mitad y al doble, ir y volver entre pantallas sin perder la grabación; Basic Pitch desde `file://` da un mensaje claro;
  - pegar notas: letras y Do-Re-Mi, ♯/♭, números de línea, una palabra desconocida que se salta, octavas escritas, marcas ', elección del tritono y saltos en ámbar, cambios de octava y líneas movidas para que quepan; todas negras (el Si♭ sigue siendo Si♭), ritmo marcado con la barra espaciadora (negra, negra… blanca sale exacto a 120 bpm) y con el micrófono sintético mientras suena la grabación (tempo 97 para 96, una nota una semicorchea tarde);
  - tablatura: las canciones pegadas se abren en ella, se cambia a partitura y vuelta (se recuerda), al escuchar y al tocar con la app se ilumina la tarjeta actual, tocar una tarjeta la hace sonar y la muestra, al corregir notas pasa al pentagrama; *Para Elisa* en tablatura; 1280 px en oscuro y 390 px en claro;
  - editor de notas: elegir, medio tono y octava, duración, silencio, duplicar, borrar, deshacer y teclado; pregunta antes de que un cambio de opción borre las correcciones; una canción de la app editada como copia deja la original igual;
  - todas las pruebas anteriores siguen pasando (36 lecciones, afinador, temas, importador, Synthrina: Mary 26/26, Korobeiniki 37/37, ligaduras 10/10); 390 px en tema claro y 1280 px en oscuro.
- 1.6.1 (dic. 2026), móvil: Pixel 7 emulado (táctil, 412 px): inicio, lección con micrófono (3/3), canciones, afinador, ajustes y Synthrina sin desbordar ni errores; la pantalla encendida se pide al encender el micrófono y se suelta al apagarlo (`wakeSync()`).
- 1.6.0 (dic. 2026), detección, con el micrófono sintético (una senoide más su octava, con la ganancia automatizada):
  - «Toca esta nota 3 veces»: silencios de 150, 30 y 20 ms entre las notas, bajadas de 20 dB durante 40 ms y de 10 dB durante 60–100 ms dan 3/3 (la 1.5.0: 3/3 solo con el silencio de 150 ms, 1/3 en el resto); una subida y bajada de 4 dB no es un ataque (1/3, como debe); notas 38 cents altas y 42 cents bajas dan 3/3 (la 1.5.0: 0/3) y a 48 cents sale «48 cents alta: sopla un poco más suave»; con ruido, 3/3;
  - sin ataques falsos en una nota de 4 s: recta, con 25–40 cents de vibrato de altura y ±3, ±6 dB (6 Hz) o ±8 dB (3 Hz) de trémolo de aire cuenta una vez (la 1.5.0 contaba tres veces el de ±8 dB a 3 Hz); un ±9 dB a 7 Hz, extremo, sí cuenta como ataques;
  - hora de los ataques: las notas atacadas con la lengua llegan 20–32 ms después del inicio real, siempre igual (la 1.5.0: de 20 a 105 ms según el fotograma); Synthrina con el retraso del micrófono en 30 ms: Mary 26/26 Perfectas en las dos vistas, Korobeiniki 37/37, ligaduras 10/10 y 10/10 a la primera;
  - ajustes: un retraso sin calibrar de 60 ms pasa una vez a 30 ms y se guarda; uno calibrado se queda y el botón vuelve a decir «Calibrar (30 s)»;
  - panel del micrófono: el contador marca 4 ataques con 4 notas atacadas, «Oigo Do4 (+20 cents)», y «Grabar 15 s de prueba» descarga un .webm;
  - todas las pruebas anteriores siguen pasando (lecciones, afinador, temas, importador, editor, pegar notas, tablatura, marcar el ritmo con el micrófono, calibración).

## Pendiente

- [ ] Probarla con la ocarina real (Night by Noble Alto C) y ajustar la detección si falla alguna nota.
- [ ] Probar «Sacar de oído» con grabaciones reales (voz, flauta, canciones con acompañamiento) y ajustar los umbrales de `notes()` o de Basic Pitch si hace falta.
- [ ] Interfaz en inglés con botón para cambiar de idioma.
- [x] Añadir la web en el recuadro *About* del repositorio.
