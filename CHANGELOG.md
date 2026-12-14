# Changelog · Historial de cambios

All notable changes are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/) and versions follow [Semantic Versioning](https://semver.org/). The service-worker cache name (`VERSION` in `sw.js`) is noted for each release.

Aquí se anotan los cambios importantes. El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/) y las versiones siguen [Versionado Semántico](https://semver.org/lang/es/). Para cada versión se indica el nombre de la caché (`VERSION` en `sw.js`).

## [Unreleased] · [Sin publicar]

### Added · Añadido
- Screenshots and an animated Synthrina demo in the README (`docs/images/`), each next to the feature it shows, and steps to install on an Android phone. The app itself has not changed. / Capturas y una demostración animada de Synthrina en el README (`docs/images/`), cada una junto a lo que muestra, y pasos para instalarla en un móvil Android. La app no cambia.

## [1.6.1] - 2026-12-14

Cache / caché: `ocarina-quest-v9`

### Added · Añadido
- On phones and tablets the screen stays on while the microphone is listening or a Synthrina game is open (Screen Wake Lock), because with both hands on the ocarina you cannot touch the screen. It is released when you switch apps or stop, and requested again when you come back. / En el móvil y la tableta la pantalla no se apaga mientras el micrófono escucha o hay una partida de Synthrina (Screen Wake Lock), porque con las dos manos en la ocarina no puedes tocar la pantalla. Se suelta al cambiar de app o al terminar, y se vuelve a pedir al volver.

## [1.6.0] - 2026-12-04

Cache / caché: `ocarina-quest-v8`

### Changed · Cambiado
- **Repeated notes are heard reliably**: the microphone now measures the volume in 5 ms blocks with no gaps, and a tongue attack ("tu") counts when the sound drops quickly by 9 dB or more (or stops) and comes back. Before, the volume was measured over 43 ms every ~50 ms, and short or soft tonguing was often missed, so a note had to be played again. In tests, a 20 ms cut or a 10 dB dip now counts every time (before, one in three); breath vibrato and swells do not count as new notes. / **Las notas repetidas se oyen bien**: el micrófono mide ahora el volumen en trozos de 5 ms sin huecos, y un ataque con la lengua («tu») cuenta cuando el sonido baja deprisa 9 dB o más (o se corta) y vuelve. Antes se medía sobre 43 ms cada ~50 ms y una lengua corta o suave a menudo no se notaba, así que había que repetir la nota. En las pruebas, un corte de 20 ms o una bajada de 10 dB cuentan siempre (antes, una de cada tres); el vibrato de aire y los crescendos no cuentan como notas nuevas.
- **More tolerance for an ocarina's pitch**: "normal" accepts notes up to 45 cents off (was 35), "strict" 30 (was 20), "relaxed" up to half a semitone. On an ocarina the pitch follows the breath, and a beginner's right note 35–45 cents off did not count even though the app showed it as the right note. Fine tuning is practised in the tuner. / **Más margen para la afinación de la ocarina**: «normal» acepta notas hasta 45 cents desviadas (antes 35), «estricta» 30 (antes 20) y «relajada» hasta media nota. En la ocarina la altura sigue al aire, y una nota correcta de principiante 35–45 cents desviada no contaba aunque la app la mostraba como la nota correcta. La afinación fina se practica en el afinador.
- Synthrina and tapping the rhythm use the attack time (precise to ~5 ms) for repeated notes and for tongued new notes; before, the time depended on the frame and varied by up to 85 ms. The default microphone delay is now 30 ms: if you had not calibrated, 60 becomes 30 once; if you had, the button shows "Calibrar (30 s)" again: calibrate once more. / Synthrina y marcar el ritmo usan la hora del ataque (precisa a ~5 ms) en las notas repetidas y en las nuevas atacadas con la lengua; antes dependía del fotograma y variaba hasta 85 ms. El retraso del micrófono por defecto es ahora 30 ms: si no habías calibrado, 60 pasa a 30 una vez; si habías calibrado, el botón vuelve a decir «Calibrar (30 s)»: calibra otra vez.

### Added · Añadido
- "Toca esta nota" says why a note does not count: "Es Do4, pero 42 cents alta: sopla un poco más suave" (or lower: blow a bit harder), and "corta el aire con la lengua («tu»)" if you keep the note going without re-attacking it. / «Toca esta nota» dice por qué no cuenta: «Es Do4, pero 42 cents alta: sopla un poco más suave» (o baja: un poco más fuerte), y «corta el aire con la lengua («tu»)» si sigues con la nota sin volver a atacarla.
- Microphone panel (Ajustes and the first lesson): the cents of the note it hears, a counter of tongue attacks heard, and "Grabar 15 s de prueba", which downloads a short recording to check what the microphone receives. / Panel del micrófono (Ajustes y la primera lección): los cents de la nota que oye, un contador de ataques con la lengua oídos y «Grabar 15 s de prueba», que descarga una grabación corta para revisar lo que recibe el micrófono.

## [1.5.0] - 2026-12-03

Cache / caché: `ocarina-quest-v7`

### Changed · Cambiado
- **Method notation everywhere**: like ocarina methods and tab sites, the Alto C is now written an octave below how it sounds. The low C is **Do4 (C4)**, on the ledger line below the staff, and the range is written La3–Fa5. This applies to the staff (songs, lessons, importer, editor, Digitaciones, Synthrina), every note name (tablature, tuner, Sacar de oído, messages, "Copiar mi progreso") and the song text format ("Escribir una canción", "Pegar notas", importer output). The sound and the tuner's Hz and cents do not change. / **Notación de método en toda la app**: como en los métodos y las webs de tabs, la Alto C se escribe ahora una octava más baja de como suena. El Do grave es **Do4 (C4)**, en la línea adicional de debajo del pentagrama, y el rango escrito es La3–Fa5. Vale para el pentagrama (canciones, lecciones, importador, editor, Digitaciones, Synthrina), todos los nombres de nota (tablatura, afinador, Sacar de oído, mensajes, «Copiar mi progreso») y el formato de texto de las canciones («Escribir una canción», «Pegar notas», lo que sale del importador). El sonido y los Hz y cents del afinador no cambian.
- The lessons that say where a note goes on the staff were rewritten for the new positions (Do4 on a ledger line, Re4 under the first line, Mi4 on it…, Si3 and La3 below). / Las lecciones que dicen dónde va una nota en el pentagrama se han reescrito con las nuevas posiciones (Do4 en una línea adicional, Re4 bajo la primera línea, Mi4 en ella…, Si3 y La3 por debajo).
- The songs you had saved (written at sounding pitch) are converted automatically the first time the app opens, and also when restoring an older backup. If you type a song text in the old format (low C = C5), "Escribir una canción" converts it for you. / Las canciones que tenías guardadas (escritas en altura real) se convierten solas la primera vez que se abre la app, y también al restaurar una copia de seguridad antigua. Si escribes el texto de una canción en el formato antiguo (Do grave = C5), «Escribir una canción» lo convierte.

### Added · Añadido
- Ajustes → "Mostrar la altura real (una octava más aguda)", for whoever prefers it: names and staff go up an octave (low C = Do5); song texts keep the method octave. / Ajustes → «Mostrar la altura real (una octava más aguda)», para quien lo prefiera: los nombres y el pentagrama suben una octava (Do grave = Do5); los textos de canciones siguen en la octava de método.

## [1.4.0] - 2026-12-02

Cache / caché: `ocarina-quest-v6`

### Added · Añadido
- **Learn by ear** (Canciones → Sacar de oído): open a recording (MP3, WAV, OGG, M4A, FLAC…) or record yourself with the microphone. Play it slower without changing the pitch (25–100 %), loop a passage A–B (buttons or dragging over the notes), see the notes as a piano roll with the pitch curve, and the note sounding now with its fingering, transposed to your ocarina. Optionally the app listens to you too and says whether you match. New file `audio.js`. / **Sacar de oído** (Canciones → Sacar de oído): abre una grabación (MP3, WAV, OGG, M4A, FLAC…) o grábate con el micrófono. Escúchala más despacio sin que cambie el tono (25–100 %), repite un trozo A–B (con botones o arrastrando sobre las notas), mira las notas como un rollo de piano con la curva de altura y la nota que suena ahora con su digitación, transportada a tu ocarina. Si quieres, la app también te escucha y te dice si coincides. Archivo nuevo `audio.js`.
- **Recording → sheet music**: one instrument or voice is transcribed in the browser with the same YIN detector as the tuner (tuning of the recording corrected, repeated notes split by the volume dip, tempo estimated); recordings with accompaniment can use Basic Pitch (Spotify, open source, runs in the browser, loaded only when chosen). The notes go through the importer, where you adjust the tempo (with "half" and "double" shortcuts), listen and fix them. / **De grabación a partitura**: un instrumento o una voz se transcribe en el navegador con el mismo detector YIN del afinador (corrige la afinación de la grabación, separa las notas repetidas por la bajada de volumen y calcula el tempo); las grabaciones con acompañamiento pueden usar Basic Pitch (Spotify, código abierto, funciona en el navegador y solo se carga si se elige). Las notas pasan por el importador, donde ajustas el tempo (con atajos a la mitad y al doble), las escuchas y las corriges.
- **Note editor**: tap a note on the staff to raise or lower it a semitone or an octave, change its length, turn it into a rest, duplicate or delete it, with undo; bars and ties are rebuilt automatically. In the importer ("Corregir notas"), in your songs, and for the app's songs as your own copy ("Editar una copia"). Keyboard shortcuts on computers. / **Editor de notas**: toca una nota del pentagrama para subirla o bajarla medio tono o una octava, cambiar su duración, convertirla en silencio, duplicarla o borrarla, con deshacer; los compases y las ligaduras se rehacen solos. En el importador («Corregir notas»), en tus canciones y, en las de la app, sobre una copia tuya («Editar una copia»). Atajos de teclado en el ordenador.
- **Paste notes** (Canciones → Pegar notas): paste a note list from a tab site, without octave or rhythm (`1C F G A Bb C`, `Do Re Mi Fa#`…). Line numbers, bullets and dashes are skipped; letters or Do-Re-Mi, with #/♯ and b/♭, any case; an octave written with the note (C5) is kept, and ' or ^ means "up from the previous note". Each note goes to the octave nearest the previous one (a tritone goes towards the last notes), the whole is fitted into A4–F6 moving whole lines (phrases), and big leaps are marked in amber to check. Move everything or one note an octave, listen, and choose the rhythm: all quarter notes, or **tap the rhythm** with the space bar (or by playing the ocarina) while the recording from Sacar de oído plays, slower if you like; the taps are quantized in the importer, where you can fix the notes. Your sharps and flats are kept as you wrote them. / **Pegar notas** (Canciones → Pegar notas): pega una lista de notas de una web de tabs, sin octava ni ritmo (`1C F G A Bb C`, `Do Re Mi Fa#`…). Se saltan números de línea, viñetas y guiones; letras o Do-Re-Mi, con #/♯ y b/♭, en mayúsculas o minúsculas; si la nota trae octava (C5) se respeta, y ' o ^ significa «sube desde la anterior». Cada nota va a la octava más cercana a la anterior (un tritono va hacia el lado de las últimas notas), todo se encaja en La4–Fa6 moviendo líneas (frases) enteras y los saltos grandes salen en ámbar para revisarlos. Puedes mover todo o una nota de octava, escucharlo y elegir el ritmo: todas negras, o **marcar el ritmo** con la barra espaciadora (o tocando la ocarina) mientras suena la grabación de Sacar de oído, más despacio si quieres; las pulsaciones se cuadran en el importador, donde puedes corregir las notas. Los sostenidos y bemoles se escriben como los pusiste.
- **Tablature view**: any song can be shown as a row of ocarina drawings with the holes to cover in cyan and the note name and length underneath, bar by bar (Canciones → a song → Partitura / Tablatura; remembered per song). Pasted notes open in tablature and the paste screen shows them that way too. It is interactive like the staff: tap a drawing to hear the note and see it large, and the current note lights up while listening or playing along. / **Vista de tablatura**: cualquier canción se puede ver como una fila de ocarinas dibujadas con los agujeros que se tapan en cyan y, debajo, el nombre y la duración de la nota, compás a compás (Canciones → una canción → Partitura / Tablatura; se recuerda en cada canción). Las notas pegadas se abren en tablatura y la pantalla de pegar ya las muestra así. Es interactiva como la partitura: toca un dibujo para oír la nota y verla en grande, y la nota actual se ilumina al escuchar o al tocar con la app.
- Importer: choose how to take the melody ("follow the melody line", new default, or "highest note"), the time signature, and whether to clean tremolos, very fast repeated notes and ornaments. A piano in a single MIDI track can be split into right and left hand; in MusicXML each staff of a piano is offered on its own. / Importador: eliges cómo sacar la melodía («seguir la línea de la melodía», nuevo por defecto, o «la nota más aguda»), el compás y si limpiar trémolos, notas repetidas muy rápidas y adornos. Un piano en una sola pista de MIDI se puede separar en mano derecha e izquierda; en MusicXML cada pentagrama del piano sale por separado.

### Fixed · Corregido
- The left hand was drawn mirrored in every fingering drawing (fingering chart, lessons, tuner, Synthrina, tablature): the left index hole is at the rounded end by the mouthpiece and the pinky hole towards the middle, so for A5 the open hole is the third from the left, not the second. Only the drawing changed; the fingerings and their descriptions were already right. Reported by the user with his Night by Noble. / La mano izquierda salía dibujada al revés en todos los dibujos de digitación (tabla de digitaciones, lecciones, afinador, Synthrina, tablatura): el agujero del índice izquierdo está en el extremo redondeado, junto a la boquilla, y el del meñique hacia el centro, así que en La5 el agujero abierto es el tercero empezando por la izquierda, no el segundo. Solo cambia el dibujo; las digitaciones y sus textos ya estaban bien. Lo detectó el usuario con su Night by Noble.

### Changed · Cambiado
- Importer: the melody now follows the line (small steps, on top, not dropping into the accompaniment under a long note) instead of always taking the highest note. Notes that do not fit on the ocarina are moved an octave as **whole phrases** where possible, not one by one. / Importador: la melodía ahora sigue la línea (pasos pequeños, por arriba y sin meterse en el acompañamiento que suena bajo una nota larga) en vez de tomar siempre la nota más aguda. Las notas que no caben en la ocarina se mueven de octava por **frases enteras** cuando se puede, no una a una.
- If you have fixed notes in the importer and change an option, the app asks before rebuilding the score. / Si has corregido notas en el importador y cambias una opción, la app pregunta antes de rehacer la partitura.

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
