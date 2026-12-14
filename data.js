'use strict';
/* Contenido del curso: lecciones y canciones.
   Tipos de paso:
   explica {h, p:[frases], vis:{oca:'C5', staff:'C5 D5', score:'C5:w | C5:h C5:h', ts:[4,4]}}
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
const RANGO_NAT = ['A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5', 'C6'];

const LESSONS = [
  // ---------- Etapa 1 · Cimientos ----------
  { id: '1.1', e: 1, t: 'Tu primera nota', meta: 'Sujetar la ocarina, soplar suave y tocar Do5.', nuevas: ['C5'], steps: [
    { t: 'explica', h: 'Cómo se sujeta', p: ['Ocarina en horizontal, con la boquilla hacia ti.', 'Tapa los agujeros con la yema plana del dedo, no con la punta.', 'Los pulgares van por debajo.'], vis: { oca: 'C5' } },
    { t: 'explica', h: 'Cómo se sopla', p: ['Labios relajados sobre la punta de la boquilla.', 'Sopla suave y constante, como si empañaras un cristal.', 'No tapes la ranura que hay encima de la boquilla: por ahí sale el sonido.'] },
    { t: 'explica', h: 'Do5: todo tapado', p: ['Tapa los 10 agujeros grandes, pulgares incluidos.', 'Los dos agujeros pequeñitos (subagujeros) se quedan abiertos.', 'Empieza la nota diciendo “tu” sin voz.'], vis: { oca: 'C5' } },
    { t: 'toca', n: 'C5', reps: 3 },
    { t: 'larga', n: 'C5', s: 4, tol: 20 } ] },
  { id: '1.2', e: 1, t: 'Re y Mi', meta: 'Dos notas nuevas y tu primera lectura.', nuevas: ['D5', 'E5'], steps: [
    { t: 'explica', h: 'El pentagrama', p: ['La música se escribe en 5 líneas. Las notas van en las líneas o en los espacios.', 'Cuanto más arriba, más aguda.', 'Do5 se escribe en el 3.er espacio.'], vis: { staff: 'C5' } },
    { t: 'explica', h: 'Re5', p: ['Desde Do5, levanta el meñique derecho.', 'Se escribe en la 4.ª línea.'], vis: { oca: 'D5', staff: 'D5' } },
    { t: 'toca', n: 'D5', reps: 3 },
    { t: 'explica', h: 'Mi5', p: ['Levanta también el anular derecho.', 'Se escribe en el 4.º espacio.'], vis: { oca: 'E5', staff: 'E5' } },
    { t: 'toca', n: 'E5', reps: 3 },
    { t: 'sec', ns: 'C5 D5 E5 D5 C5', h: 'Sube y baja' },
    { t: 'leer', pool: ['C5', 'D5', 'E5'], n: 6 } ] },
  { id: '1.3', e: 1, t: 'Fa y Sol', meta: 'Completa la mano derecha.', nuevas: ['F5', 'G5'], steps: [
    { t: 'explica', h: 'Fa5', p: ['Levanta también el medio derecho.', 'Se escribe en la 5.ª línea, la de arriba.'], vis: { oca: 'F5', staff: 'F5' } },
    { t: 'toca', n: 'F5', reps: 3 },
    { t: 'explica', h: 'Sol5', p: ['Levanta el índice derecho: de esa mano solo queda el pulgar.', 'Se escribe justo encima de la 5.ª línea.'], vis: { oca: 'G5', staff: 'G5' } },
    { t: 'toca', n: 'G5', reps: 3 },
    { t: 'sec', ns: 'C5 D5 E5 F5 G5 F5 E5 D5 C5', h: 'Escalera de cinco notas' },
    { t: 'larga', n: 'G5', s: 4, tol: 20 },
    { t: 'leer', pool: ['C5', 'D5', 'E5', 'F5', 'G5'], n: 8 } ] },
  { id: '2.1', e: 1, t: 'La, Si y Do agudo', meta: 'La mano izquierda y las líneas adicionales.', nuevas: ['A5', 'B5', 'C6'], steps: [
    { t: 'explica', h: 'Líneas adicionales', p: ['Por encima del pentagrama se dibujan rayitas cortas para seguir subiendo.', 'La5 va sobre la 1.ª rayita y Do6 sobre la 2.ª.'], vis: { staff: 'A5 B5 C6' } },
    { t: 'explica', h: 'La5', p: ['Desde Sol5, levanta el anular izquierdo.'], vis: { oca: 'A5', staff: 'A5' } },
    { t: 'toca', n: 'A5', reps: 3 },
    { t: 'explica', h: 'Si5', p: ['Levanta también el medio izquierdo.'], vis: { oca: 'B5', staff: 'B5' } },
    { t: 'toca', n: 'B5', reps: 3 },
    { t: 'explica', h: 'Do6', p: ['Levanta el índice izquierdo. Quedan tapados los dos pulgares y el meñique izquierdo.', 'Sopla un poco más fuerte que en las notas graves.'], vis: { oca: 'C6', staff: 'C6' } },
    { t: 'toca', n: 'C6', reps: 3 },
    { t: 'sec', ns: 'C5 D5 E5 F5 G5 A5 B5 C6 B5 A5 G5 F5 E5 D5 C5', h: 'Escala de Do mayor' },
    { t: 'leer', pool: ['C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5', 'C6'], n: 8 } ] },
  { id: '2.2', e: 1, t: 'Notas largas y figuras', meta: 'Sonido estable y cuánto dura cada nota.', nuevas: [], steps: [
    { t: 'explica', h: 'Aire constante', p: ['Una nota larga bonita no sube, no baja y no tiembla.', 'Más aire hace la nota más aguda; menos aire, más grave. Busca un soplo quieto.'] },
    { t: 'larga', n: 'C5', s: 6, tol: 15 },
    { t: 'larga', n: 'G5', s: 6, tol: 15 },
    { t: 'larga', n: 'C6', s: 6, tol: 15 },
    { t: 'explica', h: 'Las figuras', p: ['Redonda: 4 tiempos. Blanca: 2 tiempos. Negra: 1 tiempo.', 'La forma de la nota te dice cuánto dura.'], vis: { score: 'C5:w | C5:h C5:h | C5 C5 C5 C5', ts: [4, 4] } },
    { t: 'quiz', q: '¿Cuántos tiempos dura una blanca?', o: ['1', '2', '4'], a: 1, ex: 'La blanca dura 2 tiempos: la mitad de una redonda.' },
    { t: 'quiz', q: '¿Qué dura más?', o: ['Una negra', 'Una redonda', 'Una blanca'], a: 1, ex: 'La redonda dura 4 tiempos, la más larga de las tres.' } ] },
  { id: '2.3', e: 1, t: 'Estrellita', meta: 'Tu primera canción entera.', nuevas: [], steps: [
    { t: 'explica', h: 'El compás de 4/4', p: ['Las barras verticales separan compases.', 'El 4/4 del principio dice que en cada compás caben 4 negras.', 'Cuenta “1, 2, 3, 4” mientras tocas.'], vis: { score: 'C5 C5 G5 G5 | A5 A5 G5:h', ts: [4, 4] } },
    { t: 'quiz', q: 'En 4/4, ¿cuántas negras caben en un compás?', o: ['2', '3', '4'], a: 2, ex: 'El número de arriba (4) dice cuántos tiempos tiene cada compás.' },
    { t: 'cancion', id: 'estrellita' } ] },
  { id: '3.1', e: 1, t: 'Pulso y ligaduras', meta: 'Tocar a tempo.', nuevas: [], steps: [
    { t: 'explica', h: 'El pulso', p: ['El pulso es el latido constante de la música, como un reloj.', 'El metrónomo lo marca por ti.'] },
    { t: 'met', h: 'Palmas y luego Do5', p: ['Da palmas con el metrónomo contando “1, 2, 3, 4”.', 'Después toca Do5 en cada clic, cortando con “tu”.'], bpm: 60, sub: 1 },
    { t: 'explica', h: 'La ligadura de prolongación', p: ['Una curva que une dos notas iguales: se tocan como una sola.', 'Sus duraciones se suman.'] },
    { t: 'quiz', q: 'Una blanca ligada a una negra, ¿cuánto dura?', o: ['2 tiempos', '3 tiempos', '4 tiempos'], a: 1, ex: 'Se suman: 2 + 1 = 3 tiempos.' },
    { t: 'cancion', id: 'mary' } ] },
  { id: '3.2', e: 1, t: 'Picado y ligado', meta: 'Dos formas de unir las notas.', nuevas: [], steps: [
    { t: 'explica', h: 'Picado', p: ['Dices “tu” en cada nota: suenan separadas.'] },
    { t: 'sec', ns: 'C5 D5 E5 F5 G5', h: 'Picado: “tu” en cada nota' },
    { t: 'explica', h: 'Ligado', p: ['Un solo “tu” al principio. El aire no se corta y solo se mueven los dedos.'] },
    { t: 'sec', ns: 'G5 F5 E5 D5 C5', h: 'Ligado: un solo soplo' },
    { t: 'leer', pool: ['C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5', 'C6'], n: 8 } ] },
  { id: '3.3', e: 1, t: 'Silencios', meta: 'Los silencios también se cuentan.', nuevas: [], steps: [
    { t: 'explica', h: 'Los silencios', p: ['Un silencio es un tiempo sin tocar, y se cuenta igual que una nota.', 'Silencio de negra: 1 tiempo. De blanca: 2 (se apoya en la 3.ª línea). De redonda: 4 (cuelga de la 4.ª).'], vis: { score: 'C5 r:q C5 r:q | C5:h r:h | r:w', ts: [4, 4] } },
    { t: 'quiz', q: '¿Cuántos tiempos dura un silencio de blanca?', o: ['1', '2', '4'], a: 1, ex: 'Igual que la blanca: 2 tiempos.' },
    { t: 'cancion', id: 'luna' } ] },
  // ---------- Etapa 2 · Lectura fluida ----------
  { id: '4.1', e: 2, t: 'Corcheas', meta: 'Notas de medio tiempo.', nuevas: [], steps: [
    { t: 'explica', h: 'La corchea', p: ['Dura medio tiempo y lleva un banderín.', 'Dos corcheas = una negra. Se cuentan “1 y 2 y”.'], vis: { score: 'C5:e C5:e C5:e C5:e C5 C5', ts: [4, 4] } },
    { t: 'quiz', q: '¿Cuántas corcheas caben en una negra?', o: ['1', '2', '4'], a: 1, ex: 'Cada corchea dura medio tiempo: dos llenan una negra.' },
    { t: 'met', h: 'Dos notas por clic', p: ['Toca Do5 dos veces por cada clic fuerte: “tu-tu”.', 'Después hazlo subiendo: Do Do, Re Re, Mi Mi…'], bpm: 70, sub: 2 },
    { t: 'sec', ns: 'E5 E5 F5 G5 G5 F5 E5 D5', h: 'Primera frase de la Oda' } ] },
  { id: '4.2', e: 2, t: 'El puntillo', meta: 'Un punto que alarga.', nuevas: [], steps: [
    { t: 'explica', h: 'El puntillo', p: ['Un punto detrás de la nota le suma la mitad de lo que dura.', 'Negra con puntillo = 1 + ½ = 1½ tiempos. Suele ir seguida de una corchea.'], vis: { score: 'E5:qd D5:e D5:h | D5:hd r:q', ts: [4, 4] } },
    { t: 'quiz', q: '¿Cuánto dura una blanca con puntillo?', o: ['2 tiempos', '3 tiempos', '2½ tiempos'], a: 1, ex: 'Blanca (2) + la mitad (1) = 3 tiempos.' },
    { t: 'sec', ns: 'C5 C5 D5 E5 E5 D5 D5', h: 'Final de la frase de la Oda' } ] },
  { id: '4.3', e: 2, t: 'Oda a la alegría', meta: 'Beethoven, entera.', nuevas: [], steps: [
    { t: 'cancion', id: 'oda' } ] },
  { id: '5.1', e: 2, t: 'Si4 y los subagujeros', meta: 'Bajamos del Do5.', nuevas: ['B4'], steps: [
    { t: 'explica', h: 'Los subagujeros', p: ['Son los dos agujeros pequeñitos junto a los de los dedos medios.', 'Se tapan aplanando el dedo medio para cubrir su agujero y el pequeño a la vez.'], vis: { oca: 'B4' } },
    { t: 'explica', h: 'Si4', p: ['Todo tapado como Do5 y además el subagujero derecho.', 'Sopla muy suave: los graves piden poco aire.', 'Se escribe en la 3.ª línea.'], vis: { oca: 'B4', staff: 'B4' } },
    { t: 'toca', n: 'B4', reps: 3 },
    { t: 'larga', n: 'B4', s: 4, tol: 20 },
    { t: 'sec', ns: 'D5 C5 B4 C5 D5', h: 'Alrededor de Do5' } ] },
  { id: '5.2', e: 2, t: 'La4, la nota más grave', meta: 'Los dos subagujeros.', nuevas: ['A4'], steps: [
    { t: 'explica', h: 'La4', p: ['Todo tapado y los dos subagujeros.', 'Aún menos aire que en Si4.', 'Se escribe en el 2.º espacio.'], vis: { oca: 'A4', staff: 'A4' } },
    { t: 'toca', n: 'A4', reps: 3 },
    { t: 'sec', ns: 'C5 B4 A4 B4 C5', h: 'Baja y vuelve' },
    { t: 'leer', pool: ['A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5', 'C6'], n: 10 } ] },
  { id: '5.3', e: 2, t: 'El compás de 3/4', meta: 'El ritmo del vals y el minueto.', nuevas: [], steps: [
    { t: 'explica', h: '3/4', p: ['Tres negras por compás. El primer tiempo pesa más: “UN dos tres”.', 'La blanca con puntillo llena un compás entero de 3/4.'], vis: { score: 'G5 C5:e D5:e E5:e F5:e | G5 C5 C5 | D5:hd', ts: [3, 4] } },
    { t: 'quiz', q: 'En 3/4, ¿qué figura llena un compás ella sola?', o: ['Redonda', 'Blanca con puntillo', 'Blanca'], a: 1, ex: 'Blanca con puntillo = 3 tiempos.' },
    { t: 'cancion', id: 'minueto', bars: [0, 4] } ] },
  { id: '6.1', e: 2, t: 'Frases y respiraciones', meta: 'Respirar donde la música respira.', nuevas: [], steps: [
    { t: 'explica', h: 'La frase musical', p: ['Como una frase hablada: dura 2 o 4 compases y acaba en una nota que reposa.', 'Respira al final de cada frase, antes de quedarte sin aire.', 'En el Minueto, respira tras los compases 2, 4 y 6.'] },
    { t: 'cancion', id: 'minueto' } ] },
  { id: '6.2', e: 2, t: 'Dedos ágiles', meta: 'Corcheas limpias.', nuevas: [], steps: [
    { t: 'sec', ns: 'G5 C5 D5 E5 F5 G5', h: 'Compás 1 del Minueto, despacio' },
    { t: 'sec', ns: 'G5 C5 D5 E5 F5 G5', h: 'Otra vez, un poco más rápido' },
    { t: 'sec', ns: 'A5 F5 G5 A5 B5 C6', h: 'Compás 3' },
    { t: 'met', h: 'Con metrónomo', p: ['Toca los compases 1 a 4 del Minueto a 60 bpm.', 'Cuando salga limpio 3 veces seguidas, sube a 70.'], bpm: 60, sub: 1 } ] },
  { id: '6.3', e: 2, t: 'Repaso de la etapa 2', meta: 'Lectura y canciones.', nuevas: [], steps: [
    { t: 'leer', pool: RANGO_NAT, n: 12 },
    { t: 'quiz', q: '¿Cuántos tiempos dura una negra con puntillo?', o: ['1', '1½', '2'], a: 1, ex: 'Negra (1) + la mitad (½) = 1½.' },
    { t: 'cancion', id: 'oda' } ] },
  // ---------- Etapa 3 · Todo el instrumento ----------
  { id: '7.1', e: 3, t: 'Sostenidos', meta: 'Notas entre notas.', nuevas: ['F#5', 'C#5'], steps: [
    { t: 'explica', h: '♯ ♭ ♮', p: ['El sostenido (♯) sube medio tono. El bemol (♭) lo baja. El becuadro (♮) los anula.', 'Una alteración vale hasta el final del compás.'] },
    { t: 'explica', h: 'Fa♯5', p: ['Como Sol5, pero tapa también el anular derecho.'], vis: { oca: 'F#5', staff: 'F#5' } },
    { t: 'toca', n: 'F#5', reps: 3 },
    { t: 'explica', h: 'Do♯5', p: ['Como Re5, y tapa también el subagujero derecho.'], vis: { oca: 'C#5', staff: 'C#5' } },
    { t: 'toca', n: 'C#5', reps: 3 },
    { t: 'quiz', q: 'Do♯ y Re♭…', o: ['Suenan igual', 'Son medio tono distintas', 'Son un tono distintas'], a: 0, ex: 'Son enarmónicas: mismo sonido, distinto nombre.' },
    { t: 'sec', ns: 'D5 C#5 D5 E5 F#5 G5', h: 'Con sostenidos' } ] },
  { id: '7.2', e: 3, t: 'Si♭ y la armadura', meta: 'Bemoles para toda la obra.', nuevas: ['Bb5', 'Bb4'], steps: [
    { t: 'explica', h: 'La armadura', p: ['Las alteraciones junto a la clave valen para toda la obra.', 'Con un ♭ en la 3.ª línea, todos los Si son Si♭.'], vis: { score: 'F5 G5 A5 Bb5 | A5:w', ts: [4, 4], key: { B: -1 } } },
    { t: 'explica', h: 'Si♭5', p: ['Como Si5, y tapa también el anular derecho.'], vis: { oca: 'Bb5', staff: 'Bb5' } },
    { t: 'toca', n: 'Bb5', reps: 3 },
    { t: 'explica', h: 'Si♭4', p: ['Todo tapado y el subagujero izquierdo (solo el izquierdo).'], vis: { oca: 'Bb4', staff: 'Bb4' } },
    { t: 'toca', n: 'Bb4', reps: 3 },
    { t: 'leer', pool: ['A4', 'Bb4', 'B4', 'C5', 'C#5', 'D5', 'F5', 'F#5', 'G5', 'A5', 'Bb5', 'B5'], n: 10, acc: 1 } ] },
  { id: '7.3', e: 3, t: 'Greensleeves (1.ª parte)', meta: 'Re menor, con Si♭ y Do♯.', nuevas: [], steps: [
    { t: 'explica', h: 'Antes de tocar', p: ['Mira la armadura: un ♭, así que todos los Si son Si♭.', 'Busca los Do♯: aparecen con su sostenido delante.'] },
    { t: 'cancion', id: 'greensleeves', bars: [0, 9] } ] },
  { id: '8.1', e: 3, t: 'Re6', meta: 'Empieza el registro agudo.', nuevas: ['D6'], steps: [
    { t: 'explica', h: 'Agudos con apoyo', p: ['Los agudos piden aire más rápido, empujado desde el abdomen.', 'No aprietes los labios ni la garganta.'] },
    { t: 'explica', h: 'Re6', p: ['Como Do6 y levanta el pulgar izquierdo.', 'Sujeta la ocarina con el meñique izquierdo y el resto de la mano.'], vis: { oca: 'D6', staff: 'D6' } },
    { t: 'toca', n: 'D6', reps: 3 },
    { t: 'larga', n: 'D6', s: 4, tol: 20 } ] },
  { id: '8.2', e: 3, t: 'Mi6 y Fa6', meta: 'Las notas más agudas.', nuevas: ['E6', 'F6'], steps: [
    { t: 'explica', h: 'Mi6', p: ['Levanta también el pulgar derecho: solo queda el meñique izquierdo.'], vis: { oca: 'E6', staff: 'E6' } },
    { t: 'toca', n: 'E6', reps: 3 },
    { t: 'explica', h: 'Fa6', p: ['Todo abierto. Es la nota que más aire pide.'], vis: { oca: 'F6', staff: 'F6' } },
    { t: 'toca', n: 'F6', reps: 3 },
    { t: 'sec', ns: 'C6 D6 E6 F6 E6 D6 C6', h: 'Arriba del todo' } ] },
  { id: '8.3', e: 3, t: 'Canon de Pachelbel', meta: 'Notas largas en el registro agudo.', nuevas: [], steps: [
    { t: 'cancion', id: 'canon' } ] },
  { id: '9.1', e: 3, t: 'Todas las notas', meta: 'La escala cromática.', nuevas: ['D#5', 'G#5', 'C#6', 'D#6'], steps: [
    { t: 'explica', h: 'Un truco', p: ['En muchas notas, tapar el anular derecho baja medio tono.', 'Sol♯5 = La5 + anular derecho. Do♯6 = Re6 + anular derecho. Re♯6 = Mi6 + anular derecho.', 'Re♯5 = Mi5 + subagujero derecho.'], vis: { oca: 'G#5' } },
    { t: 'sec', ns: 'C5 C#5 D5 D#5 E5 F5 F#5 G5 G#5 A5 A#5 B5 C6', h: 'Escala cromática' },
    { t: 'leer', pool: ['C5', 'C#5', 'D5', 'D#5', 'E5', 'F5', 'F#5', 'G5', 'G#5', 'A5', 'Bb5', 'B5', 'C6', 'C#6', 'D6', 'D#6', 'E6', 'F6'], n: 10, acc: 1 } ] },
  { id: '9.2', e: 3, t: 'Afinación y matices', meta: 'Tocar afinado a propósito.', nuevas: [], steps: [
    { t: 'explica', h: 'Aire y afinación', p: ['Más aire sube la nota; menos aire la baja.', 'Por eso en la ocarina los cambios de volumen son pequeños.'] },
    { t: 'larga', n: 'A5', s: 6, tol: 10 },
    { t: 'explica', h: 'Matices', p: ['p = piano (suave), mf = medio fuerte, f = forte (fuerte).', '< es crescendo (ir subiendo el volumen) y > diminuendo.'] },
    { t: 'quiz', q: '¿Qué significa “p”?', o: ['Pausa', 'Suave', 'Rápido'], a: 1, ex: 'p viene de “piano”: suave.' } ] },
  { id: '9.3', e: 3, t: 'Greensleeves completa', meta: 'Todo lo de la etapa 3.', nuevas: [], steps: [
    { t: 'cancion', id: 'greensleeves' } ] },
  // ---------- Etapa 4 · Expresión ----------
  { id: '10.1', e: 4, t: 'Pulsos de vibrato', meta: 'El vibrato empieza medido.', nuevas: [], steps: [
    { t: 'explica', h: 'Vibrato de diafragma', p: ['Empuja el aire con pequeños golpes del abdomen, como una risa muy suave.', 'Sin cortar el sonido: la nota ondula.', 'Empezamos lento, con el metrónomo.'] },
    { t: 'vib', n: 'A5', met: [60, 3], rate: [2.4, 3.6] },
    { t: 'vib', n: 'A5', met: [60, 4], rate: [3.4, 4.6] } ] },
  { id: '10.2', e: 4, t: 'Vibrato a 5', meta: 'La velocidad natural.', nuevas: [], steps: [
    { t: 'vib', n: 'A5', met: [60, 5], rate: [4.4, 5.6] },
    { t: 'explica', h: 'Suéltalo', p: ['Ahora sin metrónomo. Deja que fluya, sin exagerar.', 'Buscamos entre 4,5 y 6 ondas por segundo.'] },
    { t: 'vib', n: 'G5', rate: [4.5, 6.5] } ] },
  { id: '10.3', e: 4, t: 'Vibrato con música', meta: 'Dónde ponerlo.', nuevas: [], steps: [
    { t: 'explica', h: 'Vibrato retardado', p: ['Empieza la nota recta y añade el vibrato al final.', 'Úsalo en notas largas; en las cortas, no.'] },
    { t: 'cancion', id: 'canon' } ] },
  { id: '11.1', e: 4, t: 'Apoyatura y mordente', meta: 'Adornos rápidos.', nuevas: [], steps: [
    { t: 'explica', h: 'Apoyatura', p: ['Una nota pequeña justo antes de la principal, ligada a ella.'] },
    { t: 'sec', ns: 'D5 C5 E5 D5 F5 E5', h: 'Apoyaturas: la primera de cada pareja, corta' },
    { t: 'explica', h: 'Mordente', p: ['Nota, la de arriba y otra vez la nota, muy rápido.', 'Mi5–Fa5–Mi5: solo mueves el medio derecho.'] },
    { t: 'sec', ns: 'E5 F5 E5 E5 F5 E5', h: 'Dos mordentes' } ] },
  { id: '11.2', e: 4, t: 'El trino', meta: 'Alternar muy rápido.', nuevas: [], steps: [
    { t: 'explica', h: 'Trino', p: ['Alternas rápido una nota y la de arriba.', 'Sol5–La5: solo se mueve el anular izquierdo.'], vis: { oca: 'G5' } },
    { t: 'trino', a: 'G5', b: 'A5', alt: 8 } ] },
  { id: '11.3', e: 4, t: 'Greensleeves adornada', meta: 'Adornos en una pieza real.', nuevas: [], steps: [
    { t: 'quiz', q: 'Un trino es…', o: ['Una nota larga con vibrato', 'Alternar rápido una nota y la de arriba', 'Una nota pequeña antes de otra'], a: 1, ex: 'La nota pequeña antes de otra es la apoyatura.' },
    { t: 'explica', h: 'Decora', p: ['Pon un mordente en alguna nota larga y un trino antes del final.', 'Vibrato solo en las notas largas.'] },
    { t: 'cancion', id: 'greensleeves' } ] },
  { id: '12.1', e: 4, t: 'Doble picado', meta: 'Para pasajes rápidos.', nuevas: [], steps: [
    { t: 'explica', h: '“Tu-ku”', p: ['Alterna “tu” (lengua delante) y “ku” (lengua detrás).', 'Así puedes picar notas muy rápidas sin cansarte.'] },
    { t: 'met', h: 'Tu-ku en una nota', p: ['Toca Sol5 con “tu-ku-tu-ku”: cuatro notas por clic.', 'Cuando salga uniforme, hazlo en la escala de Do.'], bpm: 60, sub: 4 } ] },
  { id: '12.2', e: 4, t: 'Tu pieza', meta: 'Música de videojuegos y anime.', nuevas: [], steps: [
    { t: 'explica', h: 'Busca tu arreglo', p: ['Busca partituras para ocarina de 12 agujeros en Do (Alto C).', 'Si una nota baja de La4 o sube de Fa6, toca ese trozo una octava más arriba o más abajo.'] },
    { t: 'explica', h: 'Añádela a la app', p: ['En Canciones → Añadir tu canción, escribe las notas.', 'La app te la enseña en partitura y te sigue mientras la tocas.'] } ] },
  { id: '12.3', e: 4, t: 'Graduación', meta: 'Repaso de todo el curso.', nuevas: [], steps: [
    { t: 'leer', pool: ['A4', 'Bb4', 'B4', 'C5', 'C#5', 'D5', 'D#5', 'E5', 'F5', 'F#5', 'G5', 'G#5', 'A5', 'Bb5', 'B5', 'C6', 'C#6', 'D6', 'D#6', 'E6', 'F6'], n: 16, acc: 1 },
    { t: 'larga', n: 'E6', s: 4, tol: 20 },
    { t: 'cancion', id: 'minueto' } ] }
];

const SONGS = [
  { id: 'escala', t: 'Escala de Do mayor', g: 'Ejercicio', w: 2, ts: [4, 4], tempo: 72, n: 'C5 D5 E5 F5 | G5 A5 B5 C6 | C6 B5 A5 G5 | F5 E5 D5 C5' },
  { id: 'cromatica', t: 'Escala cromática', g: 'Ejercicio', w: 9, ts: [4, 4], tempo: 60, n: 'C5 C#5 D5 D#5 | E5 F5 F#5 G5 | G#5 A5 A#5 B5 | C6:w' },
  { id: 'estrellita', t: 'Estrellita', g: 'Tradicional', w: 2, ts: [4, 4], tempo: 90, n: 'C5 C5 G5 G5 | A5 A5 G5:h | F5 F5 E5 E5 | D5 D5 C5:h | G5 G5 F5 F5 | E5 E5 D5:h | G5 G5 F5 F5 | E5 E5 D5:h | C5 C5 G5 G5 | A5 A5 G5:h | F5 F5 E5 E5 | D5 D5 C5:h' },
  { id: 'mary', t: 'Mary tenía un corderito', g: 'Tradicional', w: 3, ts: [4, 4], tempo: 96, n: 'E5 D5 C5 D5 | E5 E5 E5:h | D5 D5 D5:h | E5 G5 G5:h | E5 D5 C5 D5 | E5 E5 E5 E5 | D5 D5 E5 D5 | C5:w' },
  { id: 'luna', t: 'Au clair de la lune', g: 'Tradicional', w: 3, ts: [4, 4], tempo: 80, n: 'C5 C5 C5 D5 | E5:h D5:h | C5 E5 D5 D5 | C5:w | C5 C5 C5 D5 | E5:h D5:h | C5 E5 D5 D5 | C5:w' },
  { id: 'oda', t: 'Oda a la alegría', c: 'Beethoven', g: 'Clásica', w: 4, ts: [4, 4], tempo: 100, n: 'E5 E5 F5 G5 | G5 F5 E5 D5 | C5 C5 D5 E5 | E5:qd D5:e D5:h | E5 E5 F5 G5 | G5 F5 E5 D5 | C5 C5 D5 E5 | D5:qd C5:e C5:h' },
  { id: 'minueto', t: 'Minueto en Sol (en Do)', c: 'Petzold', g: 'Clásica', w: 5, ts: [3, 4], tempo: 96, n: 'G5 C5:e D5:e E5:e F5:e | G5 C5 C5 | A5 F5:e G5:e A5:e B5:e | C6 C5 C5 | F5 G5:e F5:e E5:e D5:e | E5 F5:e E5:e D5:e C5:e | B4 C5:e D5:e E5:e C5:e | D5:hd' },
  { id: 'greensleeves', t: 'Greensleeves', c: 'Tradicional inglesa', g: 'Folk', w: 7, ts: [3, 4], tempo: 84, key: { B: -1 }, n: 'D5 | F5:h G5 | A5:qd Bb5:e A5 | G5:h E5 | C5:qd D5:e E5 | F5:h D5 | D5:qd C#5:e D5 | E5:h C#5 | A4:h D5 | F5:h G5 | A5:qd Bb5:e A5 | G5:h E5 | C5:qd D5:e E5 | F5:qd E5:e D5 | C#5:qd B4:e C#5 | D5:hd' },
  { id: 'canon', t: 'Canon (melodía)', c: 'Pachelbel', g: 'Clásica', w: 8, ts: [4, 4], tempo: 60, n: 'E6:h D6:h | C6:h B5:h | A5:h G5:h | A5:h B5:h | C6:h B5:h | A5:h G5:h | F5:h E5:h | F5:h D5:h' },
  { id: 'korobeiniki', t: 'Korobeiniki (tema de Tetris)', c: 'Canción popular rusa', g: 'Videojuegos', w: 6, ts: [4, 4], tempo: 100, n: 'E5 B4:e C5:e D5 C5:e B4:e | A4 A4:e C5:e E5 D5:e C5:e | B4:qd C5:e D5 E5 | C5 A4 A4:h | D5:qd F5:e A5 G5:e F5:e | E5:qd C5:e E5 D5:e C5:e | B4 B4:e C5:e D5 E5 | C5 A4 A4:h' },
  { id: 'reymontana', t: 'En la gruta del rey de la montaña', c: 'Grieg', g: 'Videojuegos', w: 9, ts: [4, 4], tempo: 100, n: 'A4:e B4:e C5:e D5:e E5:e C5:e E5 | D#5:e B4:e D#5 D5:e Bb4:e D5 | A4:e B4:e C5:e D5:e E5:e C5:e E5:e A5:e | G5:e E5:e C5:e E5:e G5:h | A4:e B4:e C5:e D5:e E5:e C5:e E5 | D#5:e B4:e D#5 D5:e Bb4:e D5 | A4:e B4:e C5:e D5:e E5:e C5:e E5:e A5:e | G5:e E5:e C5:e E5:e G5:h' },
  { id: 'bollitos', t: 'Hot Cross Buns', c: 'Canción infantil inglesa', g: 'Tradicional', w: 2, ts: [4, 4], tempo: 92, n: 'E5 D5 C5:h | E5 D5 C5:h | C5:e C5:e C5:e C5:e D5:e D5:e D5:e D5:e | E5 D5 C5:h' },
  { id: 'barca', t: 'Rema, rema (Row, Row, Row Your Boat)', c: 'Canción infantil', g: 'Tradicional', w: 2, ts: [6, 8], tempo: 120, n: 'C5:qd C5:qd | C5 D5:e E5:qd | E5 D5:e E5 F5:e | G5:hd | C6:e C6:e C6:e G5:e G5:e G5:e | E5:e E5:e E5:e C5:e C5:e C5:e | G5 F5:e E5 D5:e | C5:hd' },
  { id: 'londres', t: 'El puente de Londres', c: 'Canción infantil inglesa', g: 'Tradicional', w: 2, ts: [4, 4], tempo: 100, n: 'G5:qd A5:e G5 F5 | E5 F5 G5:h | D5 E5 F5:h | E5 F5 G5:h | G5:qd A5:e G5 F5 | E5 F5 G5:h | D5:h G5:h | E5 C5:hd' },
  { id: 'martinillo', t: 'Martinillo (Frère Jacques)', c: 'Canción popular francesa', g: 'Tradicional', w: 8, ts: [4, 4], tempo: 100, key: { B: -1 }, n: 'F5 G5 A5 F5 | F5 G5 A5 F5 | A5 Bb5 C6:h | A5 Bb5 C6:h | C6:e D6:e C6:e Bb5:e A5 F5 | C6:e D6:e C6:e Bb5:e A5 F5 | F5 C5 F5:h | F5 C5 F5:h' },
  { id: 'macdonald', t: 'En la granja de Pepito (Old MacDonald)', c: 'Canción popular', g: 'Tradicional', w: 2, ts: [4, 4], tempo: 110, key: { B: -1 }, n: 'F5 F5 F5 C5 | D5 D5 C5:h | A5 A5 G5 G5 | F5:hd C5 | F5 F5 F5 C5 | D5 D5 C5:h | A5 A5 G5 G5 | F5:w' },
  { id: 'cumple', t: 'Cumpleaños feliz', c: 'Mildred y Patty Hill', g: 'Tradicional', w: 7, ts: [3, 4], tempo: 100, key: { B: -1 }, n: 'C5:ed C5:s | D5 C5 F5 | E5:h C5:ed C5:s | D5 C5 G5 | F5:h C5:ed C5:s | C6 A5 F5 | E5 D5 Bb5:ed Bb5:s | A5 F5 G5 | F5:hd' },
  { id: 'jingle', t: 'Jingle Bells', c: 'James Lord Pierpont', g: 'Tradicional', w: 2, ts: [4, 4], tempo: 120, n: 'E5 E5 E5:h | E5 E5 E5:h | E5 G5 C5:qd D5:e | E5:w | F5 F5 F5:qd F5:e | F5 E5 E5 E5:e E5:e | E5 D5 D5 E5 | D5:h G5:h | E5 E5 E5:h | E5 E5 E5:h | E5 G5 C5:qd D5:e | E5:w | F5 F5 F5:qd F5:e | F5 E5 E5 E5:e E5:e | G5 G5 F5 D5 | C5:w' },
  { id: 'auldlang', t: 'Canción de la despedida (Auld Lang Syne)', c: 'Tradicional escocesa', g: 'Folk', w: 8, ts: [4, 4], tempo: 84, key: { B: -1 }, n: 'C5 | F5:qd F5:e F5 A5 | G5:qd F5:e G5 A5 | F5:qd F5:e A5 C6 | D6:hd D6 | C6:qd A5:e A5 F5 | G5:qd F5:e G5 A5 | F5:qd D5:e D5 C5 | F5:hd' },
  { id: 'amazing', t: 'Amazing Grace', c: 'Himno tradicional', g: 'Folk', w: 2, ts: [3, 4], tempo: 80, key: { B: -1 }, n: 'C5 | F5:h A5:e F5:e | A5:h G5 | F5:h D5 | C5:h C5 | F5:h A5:e F5:e | A5:h G5 | C6:hd~ | C6:h A5 | C6:h A5:e F5:e | A5:h G5 | F5:h D5 | C5:h C5 | F5:h A5:e F5:e | A5:h G5 | F5:hd' },
  { id: 'sakura', t: 'Sakura, Sakura', c: 'Canción popular japonesa', g: 'Folk', w: 5, ts: [4, 4], tempo: 72, n: 'A5 A5 B5:h | A5 A5 B5:h | A5 B5 C6 B5 | A5 B5:e A5:e F5:h | E5 C5 E5 F5 | E5 E5:e C5:e B4:h | A5 B5 C6 B5 | A5 B5:e A5:e F5:h | E5 C5 E5 F5 | E5 E5:e C5:e B4:h | A5 A5 B5:h | A5 A5 B5:h | E5 F5 B5:e A5:e F5 | E5:w' },
  { id: 'nana', t: 'Canción de cuna', c: 'Brahms', g: 'Clásica', w: 2, ts: [3, 4], tempo: 84, n: 'E5:e E5:e | G5:qd E5:e E5 | G5:h E5:e G5:e | C6 B5:qd A5:e | A5 G5 D5:e E5:e | F5 D5 D5:e E5:e | F5:h D5:e F5:e | B5:e A5:e G5 B5 | C6:h C5:e C5:e | C6:h A5:e F5:e | G5:h E5:e C5:e | F5 G5 A5 | G5:h C5:e C5:e | C6:h A5:e F5:e | G5:h E5:e C5:e | F5 E5 D5 | C5:hd' },
  { id: 'nachtmusik', t: 'Pequeña serenata nocturna', c: 'Mozart', g: 'Clásica', w: 7, ts: [4, 4], tempo: 100, key: { B: -1 }, n: 'F5 r:e C5:e F5 r:e C5:e | F5:e C5:e F5:e A5:e C6:h | Bb5 r:e G5:e Bb5 r:e G5:e | Bb5:e G5:e E5:e G5:e C5:h' },
  { id: 'elisa', t: 'Para Elisa', c: 'Beethoven', g: 'Clásica', w: 9, ts: [3, 8], tempo: 66, n: 'E6:s D#6:s | E6:s D#6:s E6:s B5:s D6:s C6:s | A5:e r:s C5:s E5:s A5:s | B5:e r:s E5:s G#5:s B5:s | C6:e r:s E5:s E6:s D#6:s | E6:s D#6:s E6:s B5:s D6:s C6:s | A5:e r:s C5:s E5:s A5:s | B5:e r:s E5:s C6:s B5:s | A5:qd' }
];
