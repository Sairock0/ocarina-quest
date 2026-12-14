'use strict';
/* Contenido del curso: lecciones y canciones.
   Tipos de paso:
   explica {h, p:[frases], vis:{oca:'C4', staff:'C4 D4', score:'C4:w | C4:h C4:h', ts:[4,4]}}
   toca    {n, reps}            la app escucha la nota n hasta oírla reps veces
   larga   {n, s, tol}          sostener n durante s segundos dentro de ±tol cents
   sec     {ns, h, rep}         tocar una secuencia nota a nota (la app te sigue)
   leer    {pool:[...], n}      leer notas en el pentagrama (respuesta pulsando o tocando)
   quiz    {q, o:[...], a, ex}  pregunta de teoría
   cancion {id, bars:[a,b]}     tocar una canción (la app te sigue)
   vib     {n, met:[bpm,sub], rate:[min,max]}   vibrato medido
   trino   {a, b, alt}          alternar rápido dos notas
   met     {h, p, bpm, sub}     ejercicio con metrónomo (lo marcas tú) */

const ETAPAS = ['Cimientos', 'Lectura fluida', 'Todo el instrumento', 'Expresión'];
const RANGO_NAT = ['A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'];

const LESSONS = [
  // ---------- Etapa 1 · Cimientos ----------
  { id: '1.1', e: 1, t: 'Tu primera nota', meta: 'Sujetar la ocarina, soplar suave y tocar Do4.', nuevas: ['C4'], steps: [
    { t: 'explica', h: 'Cómo se sujeta', p: ['Ocarina en horizontal, con la boquilla hacia ti.', 'Tapa los agujeros con la yema plana del dedo, no con la punta.', 'Los pulgares van por debajo.'], vis: { oca: 'C4' } },
    { t: 'explica', h: 'Cómo se sopla', p: ['Labios relajados sobre la punta de la boquilla.', 'Sopla suave y constante, como si empañaras un cristal.', 'No tapes la ranura que hay encima de la boquilla: por ahí sale el sonido.'] },
    { t: 'explica', h: 'Do4: todo tapado', p: ['Tapa los 10 agujeros grandes, pulgares incluidos.', 'Los dos agujeros pequeñitos (subagujeros) se quedan abiertos.', 'Empieza la nota diciendo “tu” sin voz.'], vis: { oca: 'C4' } },
    { t: 'toca', n: 'C4', reps: 3 },
    { t: 'larga', n: 'C4', s: 4, tol: 20 } ] },
  { id: '1.2', e: 1, t: 'Re y Mi', meta: 'Dos notas nuevas y tu primera lectura.', nuevas: ['D4', 'E4'], steps: [
    { t: 'explica', h: 'El pentagrama', p: ['La música se escribe en 5 líneas. Las notas van en las líneas o en los espacios.', 'Cuanto más arriba, más aguda.', 'Do4, el Do grave de tu ocarina, va sobre una rayita corta por debajo del pentagrama (una línea adicional).', 'Como en los métodos de ocarina, se escribe una octava más bajo de como suena.'], vis: { staff: 'C4' } },
    { t: 'explica', h: 'Re4', p: ['Desde Do4, levanta el meñique derecho.', 'Se escribe justo debajo de la 1.ª línea, la de abajo.'], vis: { oca: 'D4', staff: 'D4' } },
    { t: 'toca', n: 'D4', reps: 3 },
    { t: 'explica', h: 'Mi4', p: ['Levanta también el anular derecho.', 'Se escribe en la 1.ª línea.'], vis: { oca: 'E4', staff: 'E4' } },
    { t: 'toca', n: 'E4', reps: 3 },
    { t: 'sec', ns: 'C4 D4 E4 D4 C4', h: 'Sube y baja' },
    { t: 'leer', pool: ['C4', 'D4', 'E4'], n: 6 } ] },
  { id: '1.3', e: 1, t: 'Fa y Sol', meta: 'Completa la mano derecha.', nuevas: ['F4', 'G4'], steps: [
    { t: 'explica', h: 'Fa4', p: ['Levanta también el medio derecho.', 'Se escribe en el 1.er espacio.'], vis: { oca: 'F4', staff: 'F4' } },
    { t: 'toca', n: 'F4', reps: 3 },
    { t: 'explica', h: 'Sol4', p: ['Levanta el índice derecho: de esa mano solo queda el pulgar.', 'Se escribe en la 2.ª línea.'], vis: { oca: 'G4', staff: 'G4' } },
    { t: 'toca', n: 'G4', reps: 3 },
    { t: 'sec', ns: 'C4 D4 E4 F4 G4 F4 E4 D4 C4', h: 'Escalera de cinco notas' },
    { t: 'larga', n: 'G4', s: 4, tol: 20 },
    { t: 'leer', pool: ['C4', 'D4', 'E4', 'F4', 'G4'], n: 8 } ] },
  { id: '2.1', e: 1, t: 'La, Si y Do agudo', meta: 'La mano izquierda y el centro del pentagrama.', nuevas: ['A4', 'B4', 'C5'], steps: [
    { t: 'explica', h: 'En el pentagrama', p: ['Seguimos subiendo nota a nota, línea, espacio, línea…', 'La4 va en el 2.º espacio, Si4 en la 3.ª línea (la del centro) y Do5 en el 3.er espacio.'], vis: { staff: 'A4 B4 C5' } },
    { t: 'explica', h: 'La4', p: ['Desde Sol4, levanta el anular izquierdo.'], vis: { oca: 'A4', staff: 'A4' } },
    { t: 'toca', n: 'A4', reps: 3 },
    { t: 'explica', h: 'Si4', p: ['Levanta también el medio izquierdo.'], vis: { oca: 'B4', staff: 'B4' } },
    { t: 'toca', n: 'B4', reps: 3 },
    { t: 'explica', h: 'Do5', p: ['Levanta el índice izquierdo. Quedan tapados los dos pulgares y el meñique izquierdo.', 'Sopla un poco más fuerte que en las notas graves.'], vis: { oca: 'C5', staff: 'C5' } },
    { t: 'toca', n: 'C5', reps: 3 },
    { t: 'sec', ns: 'C4 D4 E4 F4 G4 A4 B4 C5 B4 A4 G4 F4 E4 D4 C4', h: 'Escala de Do mayor' },
    { t: 'leer', pool: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'], n: 8 } ] },
  { id: '2.2', e: 1, t: 'Notas largas y figuras', meta: 'Sonido estable y cuánto dura cada nota.', nuevas: [], steps: [
    { t: 'explica', h: 'Aire constante', p: ['Una nota larga bonita no sube, no baja y no tiembla.', 'Más aire hace la nota más aguda; menos aire, más grave. Busca un soplo quieto.'] },
    { t: 'larga', n: 'C4', s: 6, tol: 15 },
    { t: 'larga', n: 'G4', s: 6, tol: 15 },
    { t: 'larga', n: 'C5', s: 6, tol: 15 },
    { t: 'explica', h: 'Las figuras', p: ['Redonda: 4 tiempos. Blanca: 2 tiempos. Negra: 1 tiempo.', 'La forma de la nota te dice cuánto dura.'], vis: { score: 'C4:w | C4:h C4:h | C4 C4 C4 C4', ts: [4, 4] } },
    { t: 'quiz', q: '¿Cuántos tiempos dura una blanca?', o: ['1', '2', '4'], a: 1, ex: 'La blanca dura 2 tiempos: la mitad de una redonda.' },
    { t: 'quiz', q: '¿Qué dura más?', o: ['Una negra', 'Una redonda', 'Una blanca'], a: 1, ex: 'La redonda dura 4 tiempos, la más larga de las tres.' } ] },
  { id: '2.3', e: 1, t: 'Estrellita', meta: 'Tu primera canción entera.', nuevas: [], steps: [
    { t: 'explica', h: 'El compás de 4/4', p: ['Las barras verticales separan compases.', 'El 4/4 del principio dice que en cada compás caben 4 negras.', 'Cuenta “1, 2, 3, 4” mientras tocas.'], vis: { score: 'C4 C4 G4 G4 | A4 A4 G4:h', ts: [4, 4] } },
    { t: 'quiz', q: 'En 4/4, ¿cuántas negras caben en un compás?', o: ['2', '3', '4'], a: 2, ex: 'El número de arriba (4) dice cuántos tiempos tiene cada compás.' },
    { t: 'cancion', id: 'estrellita' } ] },
  { id: '3.1', e: 1, t: 'Pulso y ligaduras', meta: 'Tocar a tempo.', nuevas: [], steps: [
    { t: 'explica', h: 'El pulso', p: ['El pulso es el latido constante de la música, como un reloj.', 'El metrónomo lo marca por ti.'] },
    { t: 'met', h: 'Palmas y luego Do4', p: ['Da palmas con el metrónomo contando “1, 2, 3, 4”.', 'Después toca Do4 en cada clic, cortando con “tu”.'], bpm: 60, sub: 1 },
    { t: 'explica', h: 'La ligadura de prolongación', p: ['Una curva que une dos notas iguales: se tocan como una sola.', 'Sus duraciones se suman.'] },
    { t: 'quiz', q: 'Una blanca ligada a una negra, ¿cuánto dura?', o: ['2 tiempos', '3 tiempos', '4 tiempos'], a: 1, ex: 'Se suman: 2 + 1 = 3 tiempos.' },
    { t: 'cancion', id: 'mary' } ] },
  { id: '3.2', e: 1, t: 'Picado y ligado', meta: 'Dos formas de unir las notas.', nuevas: [], steps: [
    { t: 'explica', h: 'Picado', p: ['Dices “tu” en cada nota: suenan separadas.'] },
    { t: 'sec', ns: 'C4 D4 E4 F4 G4', h: 'Picado: “tu” en cada nota' },
    { t: 'explica', h: 'Ligado', p: ['Un solo “tu” al principio. El aire no se corta y solo se mueven los dedos.'] },
    { t: 'sec', ns: 'G4 F4 E4 D4 C4', h: 'Ligado: un solo soplo' },
    { t: 'leer', pool: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'], n: 8 } ] },
  { id: '3.3', e: 1, t: 'Silencios', meta: 'Los silencios también se cuentan.', nuevas: [], steps: [
    { t: 'explica', h: 'Los silencios', p: ['Un silencio es un tiempo sin tocar, y se cuenta igual que una nota.', 'Silencio de negra: 1 tiempo. De blanca: 2 (se apoya en la 3.ª línea). De redonda: 4 (cuelga de la 4.ª).'], vis: { score: 'C4 r:q C4 r:q | C4:h r:h | r:w', ts: [4, 4] } },
    { t: 'quiz', q: '¿Cuántos tiempos dura un silencio de blanca?', o: ['1', '2', '4'], a: 1, ex: 'Igual que la blanca: 2 tiempos.' },
    { t: 'cancion', id: 'luna' } ] },
  // ---------- Etapa 2 · Lectura fluida ----------
  { id: '4.1', e: 2, t: 'Corcheas', meta: 'Notas de medio tiempo.', nuevas: [], steps: [
    { t: 'explica', h: 'La corchea', p: ['Dura medio tiempo y lleva un banderín.', 'Dos corcheas = una negra. Se cuentan “1 y 2 y”.'], vis: { score: 'C4:e C4:e C4:e C4:e C4 C4', ts: [4, 4] } },
    { t: 'quiz', q: '¿Cuántas corcheas caben en una negra?', o: ['1', '2', '4'], a: 1, ex: 'Cada corchea dura medio tiempo: dos llenan una negra.' },
    { t: 'met', h: 'Dos notas por clic', p: ['Toca Do4 dos veces por cada clic fuerte: “tu-tu”.', 'Después hazlo subiendo: Do Do, Re Re, Mi Mi…'], bpm: 70, sub: 2 },
    { t: 'sec', ns: 'E4 E4 F4 G4 G4 F4 E4 D4', h: 'Primera frase de la Oda' } ] },
  { id: '4.2', e: 2, t: 'El puntillo', meta: 'Un punto que alarga.', nuevas: [], steps: [
    { t: 'explica', h: 'El puntillo', p: ['Un punto detrás de la nota le suma la mitad de lo que dura.', 'Negra con puntillo = 1 + ½ = 1½ tiempos. Suele ir seguida de una corchea.'], vis: { score: 'E4:qd D4:e D4:h | D4:hd r:q', ts: [4, 4] } },
    { t: 'quiz', q: '¿Cuánto dura una blanca con puntillo?', o: ['2 tiempos', '3 tiempos', '2½ tiempos'], a: 1, ex: 'Blanca (2) + la mitad (1) = 3 tiempos.' },
    { t: 'sec', ns: 'C4 C4 D4 E4 E4 D4 D4', h: 'Final de la frase de la Oda' } ] },
  { id: '4.3', e: 2, t: 'Oda a la alegría', meta: 'Beethoven, entera.', nuevas: [], steps: [
    { t: 'cancion', id: 'oda' } ] },
  { id: '5.1', e: 2, t: 'Si3 y los subagujeros', meta: 'Bajamos del Do4.', nuevas: ['B3'], steps: [
    { t: 'explica', h: 'Los subagujeros', p: ['Son los dos agujeros pequeñitos junto a los de los dedos medios.', 'Se tapan aplanando el dedo medio para cubrir su agujero y el pequeño a la vez.'], vis: { oca: 'B3' } },
    { t: 'explica', h: 'Si3', p: ['Todo tapado como Do4 y además el subagujero derecho.', 'Sopla muy suave: los graves piden poco aire.', 'Se escribe justo debajo de la rayita del Do4.'], vis: { oca: 'B3', staff: 'B3' } },
    { t: 'toca', n: 'B3', reps: 3 },
    { t: 'larga', n: 'B3', s: 4, tol: 20 },
    { t: 'sec', ns: 'D4 C4 B3 C4 D4', h: 'Alrededor de Do4' } ] },
  { id: '5.2', e: 2, t: 'La3, la nota más grave', meta: 'Los dos subagujeros.', nuevas: ['A3'], steps: [
    { t: 'explica', h: 'La3', p: ['Todo tapado y los dos subagujeros.', 'Aún menos aire que en Si3.', 'Se escribe sobre una 2.ª rayita por debajo del pentagrama.'], vis: { oca: 'A3', staff: 'A3' } },
    { t: 'toca', n: 'A3', reps: 3 },
    { t: 'sec', ns: 'C4 B3 A3 B3 C4', h: 'Baja y vuelve' },
    { t: 'leer', pool: ['A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'], n: 10 } ] },
  { id: '5.3', e: 2, t: 'El compás de 3/4', meta: 'El ritmo del vals y el minueto.', nuevas: [], steps: [
    { t: 'explica', h: '3/4', p: ['Tres negras por compás. El primer tiempo pesa más: “UN dos tres”.', 'La blanca con puntillo llena un compás entero de 3/4.'], vis: { score: 'G4 C4:e D4:e E4:e F4:e | G4 C4 C4 | D4:hd', ts: [3, 4] } },
    { t: 'quiz', q: 'En 3/4, ¿qué figura llena un compás ella sola?', o: ['Redonda', 'Blanca con puntillo', 'Blanca'], a: 1, ex: 'Blanca con puntillo = 3 tiempos.' },
    { t: 'cancion', id: 'minueto', bars: [0, 4] } ] },
  { id: '6.1', e: 2, t: 'Frases y respiraciones', meta: 'Respirar donde la música respira.', nuevas: [], steps: [
    { t: 'explica', h: 'La frase musical', p: ['Como una frase hablada: dura 2 o 4 compases y acaba en una nota que reposa.', 'Respira al final de cada frase, antes de quedarte sin aire.', 'En el Minueto, respira tras los compases 2, 4 y 6.'] },
    { t: 'cancion', id: 'minueto' } ] },
  { id: '6.2', e: 2, t: 'Dedos ágiles', meta: 'Corcheas limpias.', nuevas: [], steps: [
    { t: 'sec', ns: 'G4 C4 D4 E4 F4 G4', h: 'Compás 1 del Minueto, despacio' },
    { t: 'sec', ns: 'G4 C4 D4 E4 F4 G4', h: 'Otra vez, un poco más rápido' },
    { t: 'sec', ns: 'A4 F4 G4 A4 B4 C5', h: 'Compás 3' },
    { t: 'met', h: 'Con metrónomo', p: ['Toca los compases 1 a 4 del Minueto a 60 bpm.', 'Cuando salga limpio 3 veces seguidas, sube a 70.'], bpm: 60, sub: 1 } ] },
  { id: '6.3', e: 2, t: 'Repaso de la etapa 2', meta: 'Lectura y canciones.', nuevas: [], steps: [
    { t: 'leer', pool: RANGO_NAT, n: 12 },
    { t: 'quiz', q: '¿Cuántos tiempos dura una negra con puntillo?', o: ['1', '1½', '2'], a: 1, ex: 'Negra (1) + la mitad (½) = 1½.' },
    { t: 'cancion', id: 'oda' } ] },
  // ---------- Etapa 3 · Todo el instrumento ----------
  { id: '7.1', e: 3, t: 'Sostenidos', meta: 'Notas entre notas.', nuevas: ['F#4', 'C#4'], steps: [
    { t: 'explica', h: '♯ ♭ ♮', p: ['El sostenido (♯) sube medio tono. El bemol (♭) lo baja. El becuadro (♮) los anula.', 'Una alteración vale hasta el final del compás.'] },
    { t: 'explica', h: 'Fa♯4', p: ['Como Sol4, pero tapa también el anular derecho.'], vis: { oca: 'F#4', staff: 'F#4' } },
    { t: 'toca', n: 'F#4', reps: 3 },
    { t: 'explica', h: 'Do♯4', p: ['Como Re4, y tapa también el subagujero derecho.'], vis: { oca: 'C#4', staff: 'C#4' } },
    { t: 'toca', n: 'C#4', reps: 3 },
    { t: 'quiz', q: 'Do♯ y Re♭…', o: ['Suenan igual', 'Son medio tono distintas', 'Son un tono distintas'], a: 0, ex: 'Son enarmónicas: mismo sonido, distinto nombre.' },
    { t: 'sec', ns: 'D4 C#4 D4 E4 F#4 G4', h: 'Con sostenidos' } ] },
  { id: '7.2', e: 3, t: 'Si♭ y la armadura', meta: 'Bemoles para toda la obra.', nuevas: ['Bb4', 'Bb3'], steps: [
    { t: 'explica', h: 'La armadura', p: ['Las alteraciones junto a la clave valen para toda la obra.', 'Con un ♭ en la 3.ª línea, todos los Si son Si♭.'], vis: { score: 'F4 G4 A4 Bb4 | A4:w', ts: [4, 4], key: { B: -1 } } },
    { t: 'explica', h: 'Si♭4', p: ['Como Si4, y tapa también el anular derecho.'], vis: { oca: 'Bb4', staff: 'Bb4' } },
    { t: 'toca', n: 'Bb4', reps: 3 },
    { t: 'explica', h: 'Si♭3', p: ['Todo tapado y el subagujero izquierdo (solo el izquierdo).'], vis: { oca: 'Bb3', staff: 'Bb3' } },
    { t: 'toca', n: 'Bb3', reps: 3 },
    { t: 'leer', pool: ['A3', 'Bb3', 'B3', 'C4', 'C#4', 'D4', 'F4', 'F#4', 'G4', 'A4', 'Bb4', 'B4'], n: 10, acc: 1 } ] },
  { id: '7.3', e: 3, t: 'Greensleeves (1.ª parte)', meta: 'Re menor, con Si♭ y Do♯.', nuevas: [], steps: [
    { t: 'explica', h: 'Antes de tocar', p: ['Mira la armadura: un ♭, así que todos los Si son Si♭.', 'Busca los Do♯: aparecen con su sostenido delante.'] },
    { t: 'cancion', id: 'greensleeves', bars: [0, 9] } ] },
  { id: '8.1', e: 3, t: 'Re5', meta: 'Empieza el registro agudo.', nuevas: ['D5'], steps: [
    { t: 'explica', h: 'Agudos con apoyo', p: ['Los agudos piden aire más rápido, empujado desde el abdomen.', 'No aprietes los labios ni la garganta.'] },
    { t: 'explica', h: 'Re5', p: ['Como Do5 y levanta el pulgar izquierdo.', 'Sujeta la ocarina con el meñique izquierdo y el resto de la mano.'], vis: { oca: 'D5', staff: 'D5' } },
    { t: 'toca', n: 'D5', reps: 3 },
    { t: 'larga', n: 'D5', s: 4, tol: 20 } ] },
  { id: '8.2', e: 3, t: 'Mi5 y Fa5', meta: 'Las notas más agudas.', nuevas: ['E5', 'F5'], steps: [
    { t: 'explica', h: 'Mi5', p: ['Levanta también el pulgar derecho: solo queda el meñique izquierdo.'], vis: { oca: 'E5', staff: 'E5' } },
    { t: 'toca', n: 'E5', reps: 3 },
    { t: 'explica', h: 'Fa5', p: ['Todo abierto. Es la nota que más aire pide.'], vis: { oca: 'F5', staff: 'F5' } },
    { t: 'toca', n: 'F5', reps: 3 },
    { t: 'sec', ns: 'C5 D5 E5 F5 E5 D5 C5', h: 'Arriba del todo' } ] },
  { id: '8.3', e: 3, t: 'Canon de Pachelbel', meta: 'Notas largas en el registro agudo.', nuevas: [], steps: [
    { t: 'cancion', id: 'canon' } ] },
  { id: '9.1', e: 3, t: 'Todas las notas', meta: 'La escala cromática.', nuevas: ['D#4', 'G#4', 'C#5', 'D#5'], steps: [
    { t: 'explica', h: 'Un truco', p: ['En muchas notas, tapar el anular derecho baja medio tono.', 'Sol♯4 = La4 + anular derecho. Do♯5 = Re5 + anular derecho. Re♯5 = Mi5 + anular derecho.', 'Re♯4 = Mi4 + subagujero derecho.'], vis: { oca: 'G#4' } },
    { t: 'sec', ns: 'C4 C#4 D4 D#4 E4 F4 F#4 G4 G#4 A4 A#4 B4 C5', h: 'Escala cromática' },
    { t: 'leer', pool: ['C4', 'C#4', 'D4', 'D#4', 'E4', 'F4', 'F#4', 'G4', 'G#4', 'A4', 'Bb4', 'B4', 'C5', 'C#5', 'D5', 'D#5', 'E5', 'F5'], n: 10, acc: 1 } ] },
  { id: '9.2', e: 3, t: 'Afinación y matices', meta: 'Tocar afinado a propósito.', nuevas: [], steps: [
    { t: 'explica', h: 'Aire y afinación', p: ['Más aire sube la nota; menos aire la baja.', 'Por eso en la ocarina los cambios de volumen son pequeños.'] },
    { t: 'larga', n: 'A4', s: 6, tol: 10 },
    { t: 'explica', h: 'Matices', p: ['p = piano (suave), mf = medio fuerte, f = forte (fuerte).', '< es crescendo (ir subiendo el volumen) y > diminuendo.'] },
    { t: 'quiz', q: '¿Qué significa “p”?', o: ['Pausa', 'Suave', 'Rápido'], a: 1, ex: 'p viene de “piano”: suave.' } ] },
  { id: '9.3', e: 3, t: 'Greensleeves completa', meta: 'Todo lo de la etapa 3.', nuevas: [], steps: [
    { t: 'cancion', id: 'greensleeves' } ] },
  // ---------- Etapa 4 · Expresión ----------
  { id: '10.1', e: 4, t: 'Pulsos de vibrato', meta: 'El vibrato empieza medido.', nuevas: [], steps: [
    { t: 'explica', h: 'Vibrato de diafragma', p: ['Empuja el aire con pequeños golpes del abdomen, como una risa muy suave.', 'Sin cortar el sonido: la nota ondula.', 'Empezamos lento, con el metrónomo.'] },
    { t: 'vib', n: 'A4', met: [60, 3], rate: [2.4, 3.6] },
    { t: 'vib', n: 'A4', met: [60, 4], rate: [3.4, 4.6] } ] },
  { id: '10.2', e: 4, t: 'Vibrato a 5', meta: 'La velocidad natural.', nuevas: [], steps: [
    { t: 'vib', n: 'A4', met: [60, 5], rate: [4.4, 5.6] },
    { t: 'explica', h: 'Suéltalo', p: ['Ahora sin metrónomo. Deja que fluya, sin exagerar.', 'Buscamos entre 4,5 y 6 ondas por segundo.'] },
    { t: 'vib', n: 'G4', rate: [4.5, 6.5] } ] },
  { id: '10.3', e: 4, t: 'Vibrato con música', meta: 'Dónde ponerlo.', nuevas: [], steps: [
    { t: 'explica', h: 'Vibrato retardado', p: ['Empieza la nota recta y añade el vibrato al final.', 'Úsalo en notas largas; en las cortas, no.'] },
    { t: 'cancion', id: 'canon' } ] },
  { id: '11.1', e: 4, t: 'Apoyatura y mordente', meta: 'Adornos rápidos.', nuevas: [], steps: [
    { t: 'explica', h: 'Apoyatura', p: ['Una nota pequeña justo antes de la principal, ligada a ella.'] },
    { t: 'sec', ns: 'D4 C4 E4 D4 F4 E4', h: 'Apoyaturas: la primera de cada pareja, corta' },
    { t: 'explica', h: 'Mordente', p: ['Nota, la de arriba y otra vez la nota, muy rápido.', 'Mi4–Fa4–Mi4: solo mueves el medio derecho.'] },
    { t: 'sec', ns: 'E4 F4 E4 E4 F4 E4', h: 'Dos mordentes' } ] },
  { id: '11.2', e: 4, t: 'El trino', meta: 'Alternar muy rápido.', nuevas: [], steps: [
    { t: 'explica', h: 'Trino', p: ['Alternas rápido una nota y la de arriba.', 'Sol4–La4: solo se mueve el anular izquierdo.'], vis: { oca: 'G4' } },
    { t: 'trino', a: 'G4', b: 'A4', alt: 8 } ] },
  { id: '11.3', e: 4, t: 'Greensleeves adornada', meta: 'Adornos en una pieza real.', nuevas: [], steps: [
    { t: 'quiz', q: 'Un trino es…', o: ['Una nota larga con vibrato', 'Alternar rápido una nota y la de arriba', 'Una nota pequeña antes de otra'], a: 1, ex: 'La nota pequeña antes de otra es la apoyatura.' },
    { t: 'explica', h: 'Decora', p: ['Pon un mordente en alguna nota larga y un trino antes del final.', 'Vibrato solo en las notas largas.'] },
    { t: 'cancion', id: 'greensleeves' } ] },
  { id: '12.1', e: 4, t: 'Doble picado', meta: 'Para pasajes rápidos.', nuevas: [], steps: [
    { t: 'explica', h: '“Tu-ku”', p: ['Alterna “tu” (lengua delante) y “ku” (lengua detrás).', 'Así puedes picar notas muy rápidas sin cansarte.'] },
    { t: 'met', h: 'Tu-ku en una nota', p: ['Toca Sol4 con “tu-ku-tu-ku”: cuatro notas por clic.', 'Cuando salga uniforme, hazlo en la escala de Do.'], bpm: 60, sub: 4 } ] },
  { id: '12.2', e: 4, t: 'Tu pieza', meta: 'Música de videojuegos y anime.', nuevas: [], steps: [
    { t: 'explica', h: 'Busca tu arreglo', p: ['Busca partituras para ocarina de 12 agujeros en Do (Alto C).', 'Si una nota baja de La3 o sube de Fa5, toca ese trozo una octava más arriba o más abajo.'] },
    { t: 'explica', h: 'Añádela a la app', p: ['En Canciones → Añadir tu canción, escribe las notas.', 'La app te la enseña en partitura y te sigue mientras la tocas.'] } ] },
  { id: '12.3', e: 4, t: 'Graduación', meta: 'Repaso de todo el curso.', nuevas: [], steps: [
    { t: 'leer', pool: ['A3', 'Bb3', 'B3', 'C4', 'C#4', 'D4', 'D#4', 'E4', 'F4', 'F#4', 'G4', 'G#4', 'A4', 'Bb4', 'B4', 'C5', 'C#5', 'D5', 'D#5', 'E5', 'F5'], n: 16, acc: 1 },
    { t: 'larga', n: 'E5', s: 4, tol: 20 },
    { t: 'cancion', id: 'minueto' } ] }
];

const SONGS = [
  { id: 'escala', t: 'Escala de Do mayor', g: 'Ejercicio', w: 2, ts: [4, 4], tempo: 72, n: 'C4 D4 E4 F4 | G4 A4 B4 C5 | C5 B4 A4 G4 | F4 E4 D4 C4' },
  { id: 'cromatica', t: 'Escala cromática', g: 'Ejercicio', w: 9, ts: [4, 4], tempo: 60, n: 'C4 C#4 D4 D#4 | E4 F4 F#4 G4 | G#4 A4 A#4 B4 | C5:w' },
  { id: 'estrellita', t: 'Estrellita', g: 'Tradicional', w: 2, ts: [4, 4], tempo: 90, n: 'C4 C4 G4 G4 | A4 A4 G4:h | F4 F4 E4 E4 | D4 D4 C4:h | G4 G4 F4 F4 | E4 E4 D4:h | G4 G4 F4 F4 | E4 E4 D4:h | C4 C4 G4 G4 | A4 A4 G4:h | F4 F4 E4 E4 | D4 D4 C4:h' },
  { id: 'mary', t: 'Mary tenía un corderito', g: 'Tradicional', w: 3, ts: [4, 4], tempo: 96, n: 'E4 D4 C4 D4 | E4 E4 E4:h | D4 D4 D4:h | E4 G4 G4:h | E4 D4 C4 D4 | E4 E4 E4 E4 | D4 D4 E4 D4 | C4:w' },
  { id: 'luna', t: 'Au clair de la lune', g: 'Tradicional', w: 3, ts: [4, 4], tempo: 80, n: 'C4 C4 C4 D4 | E4:h D4:h | C4 E4 D4 D4 | C4:w | C4 C4 C4 D4 | E4:h D4:h | C4 E4 D4 D4 | C4:w' },
  { id: 'oda', t: 'Oda a la alegría', c: 'Beethoven', g: 'Clásica', w: 4, ts: [4, 4], tempo: 100, n: 'E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | E4:qd D4:e D4:h | E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | D4:qd C4:e C4:h' },
  { id: 'minueto', t: 'Minueto en Sol (en Do)', c: 'Petzold', g: 'Clásica', w: 5, ts: [3, 4], tempo: 96, n: 'G4 C4:e D4:e E4:e F4:e | G4 C4 C4 | A4 F4:e G4:e A4:e B4:e | C5 C4 C4 | F4 G4:e F4:e E4:e D4:e | E4 F4:e E4:e D4:e C4:e | B3 C4:e D4:e E4:e C4:e | D4:hd' },
  { id: 'greensleeves', t: 'Greensleeves', c: 'Tradicional inglesa', g: 'Folk', w: 7, ts: [3, 4], tempo: 84, key: { B: -1 }, n: 'D4 | F4:h G4 | A4:qd Bb4:e A4 | G4:h E4 | C4:qd D4:e E4 | F4:h D4 | D4:qd C#4:e D4 | E4:h C#4 | A3:h D4 | F4:h G4 | A4:qd Bb4:e A4 | G4:h E4 | C4:qd D4:e E4 | F4:qd E4:e D4 | C#4:qd B3:e C#4 | D4:hd' },
  { id: 'canon', t: 'Canon (melodía)', c: 'Pachelbel', g: 'Clásica', w: 8, ts: [4, 4], tempo: 60, n: 'E5:h D5:h | C5:h B4:h | A4:h G4:h | A4:h B4:h | C5:h B4:h | A4:h G4:h | F4:h E4:h | F4:h D4:h' },
  { id: 'korobeiniki', t: 'Korobeiniki (tema de Tetris)', c: 'Canción popular rusa', g: 'Videojuegos', w: 6, ts: [4, 4], tempo: 100, n: 'E4 B3:e C4:e D4 C4:e B3:e | A3 A3:e C4:e E4 D4:e C4:e | B3:qd C4:e D4 E4 | C4 A3 A3:h | D4:qd F4:e A4 G4:e F4:e | E4:qd C4:e E4 D4:e C4:e | B3 B3:e C4:e D4 E4 | C4 A3 A3:h' },
  { id: 'reymontana', t: 'En la gruta del rey de la montaña', c: 'Grieg', g: 'Videojuegos', w: 9, ts: [4, 4], tempo: 100, n: 'A3:e B3:e C4:e D4:e E4:e C4:e E4 | D#4:e B3:e D#4 D4:e Bb3:e D4 | A3:e B3:e C4:e D4:e E4:e C4:e E4:e A4:e | G4:e E4:e C4:e E4:e G4:h | A3:e B3:e C4:e D4:e E4:e C4:e E4 | D#4:e B3:e D#4 D4:e Bb3:e D4 | A3:e B3:e C4:e D4:e E4:e C4:e E4:e A4:e | G4:e E4:e C4:e E4:e G4:h' },
  { id: 'bollitos', t: 'Hot Cross Buns', c: 'Canción infantil inglesa', g: 'Tradicional', w: 2, ts: [4, 4], tempo: 92, n: 'E4 D4 C4:h | E4 D4 C4:h | C4:e C4:e C4:e C4:e D4:e D4:e D4:e D4:e | E4 D4 C4:h' },
  { id: 'barca', t: 'Rema, rema (Row, Row, Row Your Boat)', c: 'Canción infantil', g: 'Tradicional', w: 2, ts: [6, 8], tempo: 120, n: 'C4:qd C4:qd | C4 D4:e E4:qd | E4 D4:e E4 F4:e | G4:hd | C5:e C5:e C5:e G4:e G4:e G4:e | E4:e E4:e E4:e C4:e C4:e C4:e | G4 F4:e E4 D4:e | C4:hd' },
  { id: 'londres', t: 'El puente de Londres', c: 'Canción infantil inglesa', g: 'Tradicional', w: 2, ts: [4, 4], tempo: 100, n: 'G4:qd A4:e G4 F4 | E4 F4 G4:h | D4 E4 F4:h | E4 F4 G4:h | G4:qd A4:e G4 F4 | E4 F4 G4:h | D4:h G4:h | E4 C4:hd' },
  { id: 'martinillo', t: 'Martinillo (Frère Jacques)', c: 'Canción popular francesa', g: 'Tradicional', w: 8, ts: [4, 4], tempo: 100, key: { B: -1 }, n: 'F4 G4 A4 F4 | F4 G4 A4 F4 | A4 Bb4 C5:h | A4 Bb4 C5:h | C5:e D5:e C5:e Bb4:e A4 F4 | C5:e D5:e C5:e Bb4:e A4 F4 | F4 C4 F4:h | F4 C4 F4:h' },
  { id: 'macdonald', t: 'En la granja de Pepito (Old MacDonald)', c: 'Canción popular', g: 'Tradicional', w: 2, ts: [4, 4], tempo: 110, key: { B: -1 }, n: 'F4 F4 F4 C4 | D4 D4 C4:h | A4 A4 G4 G4 | F4:hd C4 | F4 F4 F4 C4 | D4 D4 C4:h | A4 A4 G4 G4 | F4:w' },
  { id: 'cumple', t: 'Cumpleaños feliz', c: 'Mildred y Patty Hill', g: 'Tradicional', w: 7, ts: [3, 4], tempo: 100, key: { B: -1 }, n: 'C4:ed C4:s | D4 C4 F4 | E4:h C4:ed C4:s | D4 C4 G4 | F4:h C4:ed C4:s | C5 A4 F4 | E4 D4 Bb4:ed Bb4:s | A4 F4 G4 | F4:hd' },
  { id: 'jingle', t: 'Jingle Bells', c: 'James Lord Pierpont', g: 'Tradicional', w: 2, ts: [4, 4], tempo: 120, n: 'E4 E4 E4:h | E4 E4 E4:h | E4 G4 C4:qd D4:e | E4:w | F4 F4 F4:qd F4:e | F4 E4 E4 E4:e E4:e | E4 D4 D4 E4 | D4:h G4:h | E4 E4 E4:h | E4 E4 E4:h | E4 G4 C4:qd D4:e | E4:w | F4 F4 F4:qd F4:e | F4 E4 E4 E4:e E4:e | G4 G4 F4 D4 | C4:w' },
  { id: 'auldlang', t: 'Canción de la despedida (Auld Lang Syne)', c: 'Tradicional escocesa', g: 'Folk', w: 8, ts: [4, 4], tempo: 84, key: { B: -1 }, n: 'C4 | F4:qd F4:e F4 A4 | G4:qd F4:e G4 A4 | F4:qd F4:e A4 C5 | D5:hd D5 | C5:qd A4:e A4 F4 | G4:qd F4:e G4 A4 | F4:qd D4:e D4 C4 | F4:hd' },
  { id: 'amazing', t: 'Amazing Grace', c: 'Himno tradicional', g: 'Folk', w: 2, ts: [3, 4], tempo: 80, key: { B: -1 }, n: 'C4 | F4:h A4:e F4:e | A4:h G4 | F4:h D4 | C4:h C4 | F4:h A4:e F4:e | A4:h G4 | C5:hd~ | C5:h A4 | C5:h A4:e F4:e | A4:h G4 | F4:h D4 | C4:h C4 | F4:h A4:e F4:e | A4:h G4 | F4:hd' },
  { id: 'sakura', t: 'Sakura, Sakura', c: 'Canción popular japonesa', g: 'Folk', w: 5, ts: [4, 4], tempo: 72, n: 'A4 A4 B4:h | A4 A4 B4:h | A4 B4 C5 B4 | A4 B4:e A4:e F4:h | E4 C4 E4 F4 | E4 E4:e C4:e B3:h | A4 B4 C5 B4 | A4 B4:e A4:e F4:h | E4 C4 E4 F4 | E4 E4:e C4:e B3:h | A4 A4 B4:h | A4 A4 B4:h | E4 F4 B4:e A4:e F4 | E4:w' },
  { id: 'nana', t: 'Canción de cuna', c: 'Brahms', g: 'Clásica', w: 2, ts: [3, 4], tempo: 84, n: 'E4:e E4:e | G4:qd E4:e E4 | G4:h E4:e G4:e | C5 B4:qd A4:e | A4 G4 D4:e E4:e | F4 D4 D4:e E4:e | F4:h D4:e F4:e | B4:e A4:e G4 B4 | C5:h C4:e C4:e | C5:h A4:e F4:e | G4:h E4:e C4:e | F4 G4 A4 | G4:h C4:e C4:e | C5:h A4:e F4:e | G4:h E4:e C4:e | F4 E4 D4 | C4:hd' },
  { id: 'nachtmusik', t: 'Pequeña serenata nocturna', c: 'Mozart', g: 'Clásica', w: 7, ts: [4, 4], tempo: 100, key: { B: -1 }, n: 'F4 r:e C4:e F4 r:e C4:e | F4:e C4:e F4:e A4:e C5:h | Bb4 r:e G4:e Bb4 r:e G4:e | Bb4:e G4:e E4:e G4:e C4:h' },
  { id: 'elisa', t: 'Para Elisa', c: 'Beethoven', g: 'Clásica', w: 9, ts: [3, 8], tempo: 66, n: 'E5:s D#5:s | E5:s D#5:s E5:s B4:s D5:s C5:s | A4:e r:s C4:s E4:s A4:s | B4:e r:s E4:s G#4:s B4:s | C5:e r:s E4:s E5:s D#5:s | E5:s D#5:s E5:s B4:s D5:s C5:s | A4:e r:s C4:s E4:s A4:s | B4:e r:s E4:s C5:s B4:s | A4:qd' }
];
