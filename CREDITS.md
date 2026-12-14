# Credits and copyright · Créditos y derechos de autor

**English** · [Español](#español)

## What the MIT license covers

The [MIT license](LICENSE) (© 2026 Sairock0) covers everything written for this project:

- the source code (`*.html`, `*.css`, `*.js`, `sw.js`, `manifest.webmanifest`);
- the course: lessons, texts, exercises and quizzes in `data.js`;
- the song transcriptions in `data.js` (the notes as written for the app, not the melodies themselves, which are public domain);
- the icons in `icons/`.

## Third-party material

| Material | Files | Author | License |
|---|---|---|---|
| Figtree (font) | `fonts/figtree-*.woff2` | The Figtree Project Authors | [SIL OFL 1.1](fonts/OFL-Figtree.txt) |
| Noto Music (font) | `fonts/noto-music-*.woff2` | The Noto Project Authors | [SIL OFL 1.1](fonts/OFL-NotoMusic.txt) |
| TensorFlow.js 3.21.0 | `vendor/tf.min.js` | Google LLC | [Apache 2.0](vendor/LICENSE-Apache-2.0.txt) |
| Basic Pitch 1.0.1 (library and model) | `vendor/basic-pitch.js`, `vendor/basic-pitch-model/` | Spotify AB | [Apache 2.0](vendor/LICENSE-Apache-2.0.txt) |

The fonts are not covered by the MIT license. They may be redistributed with the app, but not sold on their own, and their license files must stay next to them. TensorFlow.js and Basic Pitch are not covered by the MIT license either: they are used unmodified (Basic Pitch bundled with esbuild, keeping only `BasicPitch`, `outputToNotesPoly` and `noteFramesToTime`) under the Apache License 2.0, and are only loaded when you choose "Con acompañamiento" in Sacar de oído.

## Melodies

Every melody included in the app is in the public domain:

| In the app | Origin |
|---|---|
| Escala de Do mayor, Escala cromática | Exercises (not a work) |
| Estrellita | French folk song *Ah ! vous dirai-je, maman* (18th century) |
| Mary tenía un corderito | *Mary Had a Little Lamb*, American folk song (19th century) |
| Au clair de la lune | French folk song (18th century) |
| Oda a la alegría | Ludwig van Beethoven, Symphony No. 9 (1824) |
| Minueto en Sol (en Do) | Minuet in G, attributed to Christian Petzold (c. 1725) |
| Greensleeves | English folk song (16th century) |
| Canon (melodía) | Johann Pachelbel, Canon in D (c. 1680) |
| Korobeiniki (tema de Tetris) | *Korobeiniki*, Russian folk song (19th century), best known as the music of Tetris |
| En la gruta del rey de la montaña | Edvard Grieg, *In the Hall of the Mountain King*, from *Peer Gynt* (1875), heard in many video games |
| Hot Cross Buns | *Hot Cross Buns*, English nursery rhyme (18th century) |
| Rema, rema | *Row, Row, Row Your Boat*, American round (1852) |
| El puente de Londres | *London Bridge Is Falling Down*, English folk song (17th–18th century) |
| Martinillo | *Frère Jacques*, French round (18th century) |
| En la granja de Pepito | *Old MacDonald Had a Farm*, folk song (early 20th century, from older versions) |
| Cumpleaños feliz | Mildred and Patty Hill, *Good Morning to All* (1893); public domain in the US since 2016 and in the EU since 2017 |
| Jingle Bells | James Lord Pierpont (1857) |
| Canción de la despedida | *Auld Lang Syne*, Scottish folk tune (18th century) |
| Amazing Grace | Hymn tune *New Britain* (1829–1835) |
| Sakura, Sakura | Japanese folk song (Edo period) |
| Canción de cuna | Johannes Brahms, *Wiegenlied*, Op. 49 No. 4 (1868) |
| Pequeña serenata nocturna | Wolfgang Amadeus Mozart, *Eine kleine Nachtmusik*, K. 525 (1787) |
| Para Elisa | Ludwig van Beethoven, *Für Elise*, WoO 59 (1810) |

### Song policy

- Only **public-domain** melodies or **original** compositions go into this repository.
- Melodies from video games, anime, films or recent pop songs are **protected by copyright**, even when transcribed by ear. They are not added to the repository.
- To practise them, use **Canciones → Importar MIDI o MusicXML** or **Escribir una canción** (Songs → Import / Write a song) inside the app: the song is saved only in your own browser and is not published. If you keep the downloaded files next to a local copy of the app, put them in a `mis-canciones/` folder: it is listed in `.gitignore`, so it never reaches the repository.

## Trademarks

Night by Noble is a trademark of its owner. Ocarina Quest is an independent project and is not affiliated with or endorsed by any ocarina maker. The name is mentioned only to say which instrument the app was tuned for.

Synthesia, Guitar Hero and Tetris are trademarks of their owners. They are mentioned only to describe the style of the Synthrina mini-game, or to say where a public-domain melody is best known from. Ocarina Quest is not affiliated with or endorsed by them.

---

## Español

## Qué cubre la licencia MIT

La [licencia MIT](LICENSE) (© 2026 Sairock0) cubre todo lo escrito para este proyecto:

- el código (`*.html`, `*.css`, `*.js`, `sw.js`, `manifest.webmanifest`);
- el curso: lecciones, textos, ejercicios y preguntas de `data.js`;
- las transcripciones de las canciones de `data.js` (las notas tal como están escritas para la app, no las melodías, que son de dominio público);
- los iconos de `icons/`.

## Material de terceros

| Material | Archivos | Autor | Licencia |
|---|---|---|---|
| Figtree (fuente) | `fonts/figtree-*.woff2` | The Figtree Project Authors | [SIL OFL 1.1](fonts/OFL-Figtree.txt) |
| Noto Music (fuente) | `fonts/noto-music-*.woff2` | The Noto Project Authors | [SIL OFL 1.1](fonts/OFL-NotoMusic.txt) |
| TensorFlow.js 3.21.0 | `vendor/tf.min.js` | Google LLC | [Apache 2.0](vendor/LICENSE-Apache-2.0.txt) |
| Basic Pitch 1.0.1 (biblioteca y modelo) | `vendor/basic-pitch.js`, `vendor/basic-pitch-model/` | Spotify AB | [Apache 2.0](vendor/LICENSE-Apache-2.0.txt) |

Las fuentes no están bajo la licencia MIT. Se pueden distribuir con la app, pero no venderse por separado, y sus archivos de licencia tienen que seguir a su lado. TensorFlow.js y Basic Pitch tampoco están bajo la licencia MIT: se usan sin modificar (Basic Pitch empaquetado con esbuild, solo con `BasicPitch`, `outputToNotesPoly` y `noteFramesToTime`) con la licencia Apache 2.0, y solo se cargan si eliges «Con acompañamiento» en Sacar de oído.

## Melodías

Todas las melodías incluidas en la app son de dominio público:

| En la app | Origen |
|---|---|
| Escala de Do mayor, Escala cromática | Ejercicios (no son una obra) |
| Estrellita | Canción popular francesa *Ah ! vous dirai-je, maman* (siglo XVIII) |
| Mary tenía un corderito | *Mary Had a Little Lamb*, canción popular estadounidense (siglo XIX) |
| Au clair de la lune | Canción popular francesa (siglo XVIII) |
| Oda a la alegría | Ludwig van Beethoven, Sinfonía n.º 9 (1824) |
| Minueto en Sol (en Do) | Minueto en Sol, atribuido a Christian Petzold (h. 1725) |
| Greensleeves | Canción popular inglesa (siglo XVI) |
| Canon (melodía) | Johann Pachelbel, Canon en Re (h. 1680) |
| Korobeiniki (tema de Tetris) | *Korobeiniki*, canción popular rusa (siglo XIX), conocida sobre todo como la música de Tetris |
| En la gruta del rey de la montaña | Edvard Grieg, *En la gruta del rey de la montaña*, de *Peer Gynt* (1875), que suena en muchos videojuegos |
| Hot Cross Buns | *Hot Cross Buns*, canción infantil inglesa (siglo XVIII) |
| Rema, rema | *Row, Row, Row Your Boat*, canon estadounidense (1852) |
| El puente de Londres | *London Bridge Is Falling Down*, canción popular inglesa (siglos XVII–XVIII) |
| Martinillo | *Frère Jacques*, canon francés (siglo XVIII) |
| En la granja de Pepito | *Old MacDonald Had a Farm*, canción popular (principios del siglo XX, a partir de versiones más antiguas) |
| Cumpleaños feliz | Mildred y Patty Hill, *Good Morning to All* (1893); de dominio público en EE. UU. desde 2016 y en la UE desde 2017 |
| Jingle Bells | James Lord Pierpont (1857) |
| Canción de la despedida | *Auld Lang Syne*, melodía popular escocesa (siglo XVIII) |
| Amazing Grace | Melodía de himno *New Britain* (1829–1835) |
| Sakura, Sakura | Canción popular japonesa (período Edo) |
| Canción de cuna | Johannes Brahms, *Wiegenlied*, op. 49 n.º 4 (1868) |
| Pequeña serenata nocturna | Wolfgang Amadeus Mozart, *Eine kleine Nachtmusik*, K. 525 (1787) |
| Para Elisa | Ludwig van Beethoven, *Für Elise*, WoO 59 (1810) |

### Normas para las canciones

- En este repositorio solo entran melodías de **dominio público** o composiciones **propias**.
- Las melodías de videojuegos, anime, películas o canciones pop recientes **tienen derechos de autor**, aunque se saquen de oído. No se añaden al repositorio.
- Para practicarlas, usa **Canciones → Importar MIDI o MusicXML** o **Escribir una canción** dentro de la app: la canción se guarda solo en tu navegador y no se publica. Si guardas los archivos descargados junto a una copia local de la app, ponlos en una carpeta `mis-canciones/`: está en `.gitignore` y nunca llega al repositorio.

## Marcas

Night by Noble es una marca de su propietario. Ocarina Quest es un proyecto independiente, sin relación ni respaldo de ningún fabricante de ocarinas. El nombre solo aparece para indicar con qué instrumento se afinó la app.

Synthesia, Guitar Hero y Tetris son marcas de sus propietarios. Solo se mencionan para describir el estilo del minijuego Synthrina o para decir dónde es más conocida una melodía de dominio público. Ocarina Quest no tiene relación ni respaldo de ellos.
