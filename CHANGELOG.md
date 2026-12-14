# Changelog · Historial de cambios

All notable changes are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/) and versions follow [Semantic Versioning](https://semver.org/). The service-worker cache name (`VERSION` in `sw.js`) is noted for each release.

Aquí se anotan los cambios importantes. El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/) y las versiones siguen [Versionado Semántico](https://semver.org/lang/es/). Para cada versión se indica el nombre de la caché (`VERSION` en `sw.js`).

## [Unreleased] · [Sin publicar]

## [1.3.0] - 2026-11-29

Cache / caché: `ocarina-quest-v5`

### Added · Añadido
- **Import MIDI and MusicXML** (`.mid`, `.musicxml`, `.xml`, `.mxl`) in Canciones and Synthrina: pick the melody part, transpose (automatic into A4–F6), choose bars, listen and save. New file `import.js`. / **Importar MIDI y MusicXML** (`.mid`, `.musicxml`, `.xml`, `.mxl`) en Canciones y Synthrina: eliges la pista de la melodía, el transporte (automático a La4–Fa6) y los compases, la escuchas y la guardas. Archivo nuevo `import.js`.
- **Ties** in the song notation (`G5:h~ | G5:q`), drawn on the staff and played as one note. Key signatures up to 7 sharps or flats. / **Ligaduras** en la notación (`G5:h~ | G5:q`), dibujadas en el pentagrama y tocadas como una sola nota. Armaduras de hasta 7 sostenidos o bemoles.
- Synthrina **"notes that fall"** view: lanes per note, a row of keys that light up with the note you play, soft glowing notes, a night sky, sparks and a beam of light on each hit, a white flash on Perfect. / Vista **"notas que caen"** en Synthrina: un carril por nota, una fila de teclas que se iluminan con la nota que tocas, notas con brillo suave, cielo nocturno, chispas y un haz de luz al acertar y un destello blanco en las perfectas.
- Two public-domain melodies heard in video games: *Korobeiniki* (Tetris) and Grieg's *In the Hall of the Mountain King*. Songs are grouped by type. / Dos melodías de dominio público que suenan en videojuegos: *Korobeiniki* (Tetris) y *En la gruta del rey de la montaña* de Grieg. Las canciones salen agrupadas por tipo.
- **13 more public-domain songs** (24 in all): *Hot Cross Buns*, *Row, Row, Row Your Boat*, *London Bridge*, *Frère Jacques*, *Old MacDonald*, *Happy Birthday*, *Jingle Bells*, *Auld Lang Syne*, *Amazing Grace*, *Sakura*, Brahms's *Lullaby*, Mozart's *Eine kleine Nachtmusik* and Beethoven's *Für Elise*. Each unlocks in the week of the course whose notes it uses. / **13 canciones más de dominio público** (24 en total): *Hot Cross Buns*, *Rema, rema*, *El puente de Londres*, *Martinillo*, *En la granja de Pepito*, *Cumpleaños feliz*, *Jingle Bells*, *Canción de la despedida*, *Amazing Grace*, *Sakura*, la *Canción de cuna* de Brahms, la *Pequeña serenata nocturna* de Mozart y *Para Elisa* de Beethoven. Cada una se desbloquea en la semana del curso cuyas notas usa.
- Theme setting: dark (default), light or system. / Ajuste de tema: oscuro (predeterminado), claro o el del sistema.
- **Sync calibration** in Synthrina (about 30 seconds, once): tap along with clicks to measure how late your headphones or mixer play the sound, and optionally play a short note on each click to measure the microphone. / **Calibración de la sincronía** en Synthrina (unos 30 segundos, una vez): pulsas al oír unos clics para medir cuánto tardan en sonar tus auriculares o tu mezclador y, si quieres, tocas una nota corta en cada clic para medir el micrófono.
- Keyboard shortcuts on computers: the arrows move between lesson steps and Space starts today's session. / Atajos de teclado en el ordenador: las flechas pasan de un paso a otro en las lecciones y Espacio empieza la sesión de hoy.

### Changed · Cambiado
- Synthrina, as in Synthesia: a note lights up only while it crosses the line and its key lights at the same time; a soft outline on the key warns of the next one. A missed long note keeps its glow until it has passed the line and greys out afterwards. Before, the highlight jumped to the next note as soon as the previous one was counted, before it reached the line. / Synthrina, como en Synthesia: una nota se ilumina solo mientras cruza la línea y su tecla se enciende a la vez; un contorno suave en la tecla avisa de la siguiente. Una nota larga fallada sigue iluminada hasta que termina de pasar por la línea y se pone gris después. Antes el resaltado saltaba a la nota siguiente en cuanto se contaba la anterior, antes de llegar a la línea.
- Synthrina's picture follows the sound as you hear it (`getOutputTimestamp()`, plus the calibrated delay), so the falling notes and the music go together; before, the delay setting only moved the scoring. The microphone delay now fine-tunes itself after each challenge, and the sliders moved to «Ajuste fino». / La imagen de Synthrina va con el sonido tal como lo oyes (`getOutputTimestamp()` más el retraso calibrado), así que las notas que caen y la música van juntas; antes el ajuste de retraso solo movía la puntuación. El retraso del micrófono se afina solo al acabar cada reto y los deslizadores pasan a «Ajuste fino».
- New **"dark cyan"** design: cyan for active and correct, amber for warnings, flat surfaces, Figtree 400/500/600, new icons. Left sidebar on computers, bottom bar on phones. / Diseño nuevo **"oscuro cyan"**: cyan para lo activo y lo correcto, ámbar para los avisos, superficies planas, Figtree 400/500/600 e iconos nuevos. Barra lateral en el ordenador y barra inferior en el móvil.
- Practicar shows today's session (steps, minutes against a 20-minute goal, streak, your week) and, on computers, a compact tuner. The tuner is a ring that turns cyan when in tune, with a Low · In tune · High bar and the fingering of the note. / Practicar enseña la sesión de hoy (pasos, minutos frente a un objetivo de 20, racha y tu semana) y, en el ordenador, un afinador pequeño. El afinador es un aro que se pone cyan al afinar, con la barra Grave · Afinado · Agudo y la digitación de la nota.

### Fixed · Corregido
- Opened as a file (`file://`), the browser does not let the app list microphones and asks for permission every time: Settings now explains it. / Abierta como archivo (`file://`), el navegador no deja listar los micrófonos y pide permiso cada vez: Ajustes ahora lo explica.
- Synthrina sheet view: eighth notes had no flags and half and whole notes were drawn filled. / Vista de partitura de Synthrina: las corcheas salían sin corchete y las blancas y redondas, rellenas.
- A quick change between two notes could be heard as the previous note played again (a false "wrong note"). / Un cambio rápido entre dos notas podía oírse como la nota anterior tocada otra vez (una "nota equivocada" falsa).
- In lessons and songs, a repeated note separated only by a short "tu" (about 0.1 s) was not counted. / En las lecciones y canciones no contaba una nota repetida separada solo por un "tu" corto (unos 0,1 s).

## [1.2.0] - 2026-11-29

Cache / caché: `ocarina-quest-v4`

### Added · Añadido
- **Synthrina**, the mini-game section (Synthesia / Guitar Hero style): the song scrolls towards a red line and the app listens to your ocarina. / **Synthrina**, la sección del minijuego (estilo Synthesia / Guitar Hero): la canción se desplaza hacia una línea roja y la app escucha tu ocarina.
  - Views: scrolling sheet music with an optional fingering tablature row, or coloured bars by pitch with note names. / Vistas: partitura que se desplaza con una fila opcional de tablatura de digitación, o barras de colores por altura con el nombre de la nota.
  - Modes: Practice (waits for each note), Challenge (keeps time; Perfect/Good/Early/Late, combo multiplier, hold bonus) and Demo (plays by itself). / Modos: Práctica (espera cada nota), Reto (a tiempo; Perfecto/Bien/Pronto/Tarde, multiplicador de combo, bonus por sostener) y Demostración (suena sola).
  - Speed 50/75/100 %, timing precision, melody accompaniment for headphones, unpitched metronome click, delay compensation with an automatic suggestion, star ratings and best scores per song. / Velocidad 50/75/100 %, precisión de ritmo, acompañamiento para auriculares, clic de metrónomo sin nota, compensación de retraso con sugerencia automática, estrellas y récords por canción.

### Fixed · Corregido
- The microphone level bar inside lessons was taller than intended. / La barra de nivel del micrófono dentro de las lecciones salía más alta de la cuenta.
- On narrow screens, long checkbox labels (for example in Settings) wrapped below the box. / En pantallas estrechas, el texto largo de las casillas (por ejemplo en Ajustes) se iba debajo de la casilla.

## [1.1.1] - 2026-11-28

Cache / caché: `ocarina-quest-v3`

### Fixed · Corregido
- The installed app (or the Edge app window) could keep showing an old version after an update. The service worker now asks the network first and only uses the saved copy offline; when a new version arrives the app reloads itself (after the current lesson). / La app instalada (o la ventana de app de Edge) podía seguir mostrando una versión vieja tras una actualización. Ahora el service worker pide primero a la red y solo usa la copia guardada sin internet; cuando llega una versión nueva, la app se recarga sola (al terminar la lección en curso).

### Added · Añadido
- Version number on the home screen and in Settings. / Número de versión en Inicio y en Ajustes.
- Hint for virtual microphones (Wave Link, Voicemeeter, OBS) when no sound arrives. / Consejo para micrófonos virtuales (Wave Link, Voicemeeter, OBS) cuando no llega sonido.

## [1.1.0] - 2026-11-28

Cache / caché: `ocarina-quest-v2`

### Added · Añadido
- Microphone settings: choose the input device, live level meter with the detection threshold, sensitivity (1–10) and optional automatic gain. The same picker appears in the first step of every lesson, with hints when no sound arrives. / Ajustes del micrófono: elegir el dispositivo de entrada, medidor de nivel en vivo con el umbral de detección, sensibilidad (1–10) y ganancia automática opcional. El mismo selector aparece en el primer paso de cada lección, con consejos si no llega sonido.
- Lesson options: how strict pitch must be (relaxed / normal / strict) and whether to move on automatically. / Opciones de lecciones: exigencia de afinación (relajada / normal / estricta) y pasar solo al siguiente ejercicio.
- App volume for example notes, metronome and reference tone. / Volumen de la app para notas de ejemplo, metrónomo y nota de referencia.
- The tuner shows which microphone it is using, with a link to change it. / El afinador muestra qué micrófono usa, con un enlace para cambiarlo.
- MIT license, credits and song policy (`LICENSE`, `CREDITS.md`). / Licencia MIT, créditos y normas para las canciones.
- Contributing guide, developer docs and this changelog. / Guía para contribuir, documentación técnica y este historial.
- Repository settings: `.gitattributes`, `.editorconfig`, `.gitignore`, `.nojekyll` and a commit hook that keeps Sairock0 as the only author. / Ajustes del repositorio y un hook que mantiene a Sairock0 como único autor.


### Changed · Cambiado
- More sensitive by default: quiet microphones that were ignored before are now heard. / Más sensible por defecto: ahora se oyen micrófonos flojos que antes se ignoraban.
- Clearer microphone errors (no device, device busy, permission blocked) with Windows privacy hints. / Errores del micrófono más claros (sin dispositivo, ocupado, permiso bloqueado) con indicaciones de privacidad de Windows.
- "Start over" keeps your settings. / "Empezar de cero" conserva tus ajustes.

## [1.0.0] - 2026-11-28

Cache / caché: `ocarina-quest-v1`

### Added · Añadido
- First release of Ocarina Quest: 36 guided lessons in 4 stages that listen through the microphone, songs with live fingering, tuner with vibrato meter, metronome, reference tone and recording analysis. Installable PWA that works offline. / Primera versión: 36 lecciones guiadas en 4 etapas que escuchan con el micrófono, canciones con digitación en vivo, afinador con medidor de vibrato, metrónomo, nota de referencia y análisis de grabaciones. PWA instalable que funciona sin internet.

[Unreleased]: https://github.com/Sairock0/ocarina-quest/compare/v1.3.0...HEAD
[Sin publicar]: https://github.com/Sairock0/ocarina-quest/compare/v1.3.0...HEAD
[1.3.0]: https://github.com/Sairock0/ocarina-quest/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/Sairock0/ocarina-quest/compare/v1.1.1...v1.2.0
[1.1.1]: https://github.com/Sairock0/ocarina-quest/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/Sairock0/ocarina-quest/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/Sairock0/ocarina-quest/releases/tag/v1.0.0
