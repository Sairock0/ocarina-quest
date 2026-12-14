# Ocarina Quest

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Web app](https://img.shields.io/badge/web-online-2ea44f.svg)](https://sairock0.github.io/ocarina-quest/)

**▶ [Open the app · Abrir la app](https://sairock0.github.io/ocarina-quest/)**

<p align="center">
  <img src="docs/images/synthrina.gif" alt="Synthrina: notes fall onto the keys while the app shows the fingering / las notas caen sobre las teclas mientras la app muestra la digitación" width="720">
</p>

**English** · [Español](#español)

A step-by-step trainer for the 12-hole Alto C ocarina, tuned for a Night by Noble (A = 442 Hz). It is an installable web app (PWA): it opens in its own window, works offline and **listens through your microphone**, so each exercise moves on only when you play the right note.

- **Practice**: today's session at a glance (steps, minutes, streak and your week) and one button to start. One idea per screen, the ocarina drawn with the fingers marked.
- **Path**: 36 short lessons in 4 stages (foundations, fluent reading, the whole range, expression), with automatic review of the notes you miss most.

<p align="center">
  <img src="docs/images/practicar.png" alt="Today's session, streak and your week" width="600">
  <br><sub>Practice: today's session, minutes and streak</sub>
</p>

- **Songs**: sheet music with live fingering; the app follows you note by note. Notes are written as in ocarina methods and tab sites, an octave below how they sound (low C = C4). **Import MIDI or MusicXML** files (for example from MuseScore): the app follows the melody line, leaves out the accompaniment, can split a piano into hands, and fits it to the ocarina's range. **Learn by ear** from a recording (or record yourself): slow it down without changing the pitch, loop a passage A–B and see which note sounds and how to finger it; then turn it into sheet music. **Paste a note list** from a tab site (no octave or rhythm needed) and tap the rhythm; see any song as **tablature** (ocarina drawings with the holes to cover). **Fix any note** by tapping it on the staff. You can also write your own.

<p align="center">
  <img src="docs/images/cancion.png" alt="Greensleeves with sheet music and live fingering" width="600">
  <br><sub>Songs: sheet music with live fingering</sub>
</p>

- **Synthrina** (the mini-game): Synthesia style. Notes fall onto a keyboard of the song's notes under a soft night-sky glow, or the sheet music scrolls with fingering; practice, challenge and demo modes with scores.
- **Tuner**: cents, a graph of the last seconds and a vibrato meter (Hz), plus metronome, reference tone and recording analysis.
- **Settings**: dark (default), light or system theme; pick your microphone, see its level, adjust sensitivity, strictness and volume.

<p align="center">
  <img src="docs/images/afinador.png" alt="Tuner with cents, fingering and pitch graph" width="380">
  &nbsp;
  <img src="docs/images/digitaciones.png" alt="All 21 notes with their fingering" width="380">
  <br><sub>Tuner and fingering chart</sub>
</p>

The interface is in Spanish. Audio is analysed on your device: nothing is recorded or sent. Progress is stored in your browser (Settings → Backup to move it to another computer).

### Install on a computer
1. Open the app's address in **Chrome** or **Edge**.
2. Click the install icon at the right of the address bar (or menu ⋮ → *Install Ocarina Quest*).
3. Allow the microphone the first time a lesson listens to you.

### Install on a phone (Android)
1. Open the app's address in **Chrome**.
2. Menu ⋮ → *Install app*.
3. Allow the microphone the first time a lesson listens to you. Your progress stays on each device (Settings → Backup to move it).

<p align="center">
  <img src="docs/images/movil.png" alt="On a phone: today's session and Synthrina" width="420">
  <br><sub>On a phone: today's session and Synthrina</sub>
</p>

### For developers
No build step and no dependencies: plain HTML, CSS and JavaScript. See [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) for the code structure, how to run it locally, how to publish and what has been tested. Changes are listed in [CHANGELOG.md](CHANGELOG.md).

### License
Code, course content and icons: [MIT](LICENSE) © 2026 Sairock0. Fonts: SIL Open Font License. All included melodies are in the public domain; songs you import stay in your browser. Details and the song policy in [CREDITS.md](CREDITS.md).

---

## Español

Un entrenador paso a paso para ocarina de 12 agujeros en Do (Alto C), pensado para una Night by Noble (La = 442 Hz). Es una app web instalable (PWA): se abre en su propia ventana, funciona sin internet y **te escucha con el micrófono**, así que cada ejercicio avanza solo cuando tocas la nota correcta.

- **Practicar**: la sesión de hoy de un vistazo (pasos, minutos, racha y tu semana) y un botón para empezar. Una idea por pantalla y la ocarina dibujada con los dedos marcados.
- **Camino**: 36 lecciones cortas en 4 etapas (cimientos, lectura fluida, todo el instrumento, expresión), con repaso automático de las notas que más fallas.

<p align="center">
  <img src="docs/images/practicar.png" alt="Sesión de hoy, racha y tu semana" width="600">
  <br><sub>Practicar: la sesión de hoy, los minutos y la racha</sub>
</p>

- **Canciones**: partitura con digitación en vivo; la app te sigue nota a nota. Las notas se escriben como en los métodos y las webs de tabs, una octava más bajas de como suenan (Do grave = Do4). **Importa archivos MIDI o MusicXML** (por ejemplo de MuseScore): la app sigue la línea de la melodía, deja fuera el acompañamiento, puede separar un piano por manos y la ajusta al rango de la ocarina. **Saca canciones de oído** de una grabación (o grábate): escúchala más despacio sin que cambie el tono, repite un trozo A–B y mira qué nota suena y cómo se toca; luego pásala a partitura. **Pega una lista de notas** de una web de tabs (sin octava ni ritmo) y marca el ritmo; mira cualquier canción en **tablatura** (ocarinas dibujadas con los agujeros que se tapan). **Corrige cualquier nota** tocándola en el pentagrama. También puedes escribir las tuyas.

<p align="center">
  <img src="docs/images/cancion.png" alt="Greensleeves con partitura y digitación en vivo" width="600">
  <br><sub>Canciones: partitura con digitación en vivo</sub>
</p>

- **Synthrina** (el minijuego): estilo Synthesia. Las notas caen sobre un teclado con las notas de la canción, con una luz suave de cielo nocturno, o la partitura se desplaza con la digitación; modos práctica, reto y demostración, con puntuación.
- **Afinador**: cents, gráfica de los últimos segundos y medidor de vibrato (Hz), además de metrónomo, nota de referencia y análisis de grabaciones.
- **Ajustes**: tema oscuro (predeterminado), claro o el del sistema; elige tu micrófono, mira su nivel, los cents de la nota y los ataques con la lengua que oye, graba 15 s de prueba y ajusta la sensibilidad, la exigencia y el volumen.

<p align="center">
  <img src="docs/images/afinador.png" alt="Afinador con cents, digitación y gráfica" width="380">
  &nbsp;
  <img src="docs/images/digitaciones.png" alt="Las 21 notas con su digitación" width="380">
  <br><sub>Afinador y tabla de digitaciones</sub>
</p>

El audio se analiza en tu dispositivo: no se graba ni se envía nada. El progreso se guarda en el navegador (Ajustes → Copia de seguridad para pasarlo a otro ordenador).

### Instalarla en el ordenador
1. Abre la dirección de la app en **Chrome** o **Edge**.
2. Pulsa el icono de instalar a la derecha de la barra de direcciones (o menú ⋮ → *Instalar Ocarina Quest*).
3. Permite el micrófono la primera vez que una lección te escuche.

### Instalarla en el móvil (Android)
1. Abre la dirección de la app en **Chrome**.
2. Menú ⋮ → *Instalar aplicación*.
3. Permite el micrófono la primera vez que una lección te escuche. El progreso se guarda en cada dispositivo (Ajustes → Copia de seguridad para pasarlo).

<p align="center">
  <img src="docs/images/movil.png" alt="En el móvil: sesión de hoy y Synthrina" width="420">
  <br><sub>En el móvil: sesión de hoy y Synthrina</sub>
</p>

### Para desarrolladores
Sin compilación ni dependencias: HTML, CSS y JavaScript normales. En [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) está la estructura del código, cómo abrirla en local, cómo publicar y qué se ha probado. Los cambios se anotan en [CHANGELOG.md](CHANGELOG.md).

### Licencia
Código, contenido del curso e iconos: [MIT](LICENSE) © 2026 Sairock0. Fuentes: SIL Open Font License. Todas las melodías incluidas son de dominio público; las canciones que importes se quedan en tu navegador. Detalles y normas para las canciones en [CREDITS.md](CREDITS.md).
