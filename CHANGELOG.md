# Changelog · Historial de cambios

All notable changes are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/) and versions follow [Semantic Versioning](https://semver.org/). The service-worker cache name (`VERSION` in `sw.js`) is noted for each release.

Aquí se anotan los cambios importantes. El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/) y las versiones siguen [Versionado Semántico](https://semver.org/lang/es/). Para cada versión se indica el nombre de la caché (`VERSION` en `sw.js`).

## [Unreleased] · [Sin publicar]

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

[Unreleased]: https://github.com/Sairock0/ocarina-quest/compare/v1.2.0...HEAD
[Sin publicar]: https://github.com/Sairock0/ocarina-quest/compare/v1.2.0...HEAD
[1.2.0]: https://github.com/Sairock0/ocarina-quest/compare/v1.1.1...v1.2.0
[1.1.1]: https://github.com/Sairock0/ocarina-quest/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/Sairock0/ocarina-quest/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/Sairock0/ocarina-quest/releases/tag/v1.0.0
