'use strict';
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ================= estado ================= */
const APP_VERSION = '1.6.1';
const KEY = 'ocarina-app-v1';
const JG_DEF = () => ({ vista: 'barras', modo: 'practica', vel: 100, acomp: true, met: true, dig: true, prec: 'normal', lat: 30, av: 0, cal: false, det: 2, song: 'estrellita' });
const DEF = () => ({ ref: 442, done: [], ses: [], notes: {}, propias: [], libre: false, micId: '', sens: 6, agc: false, exig: 'normal', vol: 7, auto: true, jg: JG_DEF(), rec: {}, tema: 'oscuro', vistas: {} });
const st = DEF();
try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && typeof s === 'object') Object.assign(st, s); } catch (e) {}
const octDown = n => String(n).replace(/(^|[\s|])([A-G][#b]?)(\d)(?=[:~\s|]|$)/g, (m, p, a, d) => p + a + Math.max(0, +d - 1));
function sanitize() { if (![440, 442].includes(+st.ref)) st.ref = 442; else st.ref = +st.ref; ['done', 'ses', 'propias'].forEach(k => { if (!Array.isArray(st[k])) st[k] = []; }); st.done = st.done.filter(x => typeof x === 'string'); st.ses = st.ses.filter(x => x && typeof x.f === 'string' && /^\d{4}-\d\d-\d\d$/.test(x.f)).map(x => ({ ...x, min: clamp(+x.min || 0, 0, 600) })); st.propias = st.propias.filter(x => x && typeof x.id === 'string' && typeof x.n === 'string' && Array.isArray(x.ts)).map(x => ({ ...x, t: String(x.t || 'Mi canción').slice(0, 80), ts: x.ts.map(Number), tempo: clamp(+x.tempo || 80, 40, 200), key: x.key && typeof x.key === 'object' ? x.key : {} })); /* hasta el 3 dic. 2026 las canciones propias se guardaban en altura real (C5 = Do grave): se pasan una vez a la octava escrita */
  if (st.nota !== 2) { st.propias.forEach(x => { x.n = octDown(x.n); }); st.nota = 2; sanitize.migrated = true; } st.altReal = !!st.altReal;
  if (!st.notes || typeof st.notes !== 'object') st.notes = {}; if (!st.vistas || typeof st.vistas !== 'object' || Array.isArray(st.vistas)) st.vistas = {}; Object.keys(st.vistas).forEach(k => { if (!['tab', 'partitura'].includes(st.vistas[k])) delete st.vistas[k]; }); st.libre = !!st.libre; st.micId = typeof st.micId === 'string' ? st.micId : ''; st.sens = clamp(Math.round(+st.sens || 6), 1, 10); st.agc = !!st.agc; if (!['relajada', 'normal', 'estricta'].includes(st.exig)) st.exig = 'normal'; st.vol = clamp(Math.round(st.vol == null ? 7 : +st.vol || 0), 0, 10); st.auto = st.auto !== false; if (!['oscuro', 'claro', 'sistema'].includes(st.tema)) st.tema = 'oscuro';
  st.propias.forEach(x => { const k = {}; Object.entries(x.key || {}).forEach(([L, v]) => { if ('CDEFGAB'.includes(L) && L.length === 1 && (v === 1 || v === -1)) k[L] = v; }); x.key = k; });
  const jd = JG_DEF(), j = st.jg && typeof st.jg === 'object' ? st.jg : {}; st.jg = { vista: ['partitura', 'barras'].includes(j.vista) ? j.vista : jd.vista, modo: ['practica', 'reto', 'demo'].includes(j.modo) ? j.modo : jd.modo, vel: [50, 75, 100].includes(+j.vel) ? +j.vel : 100, acomp: j.acomp !== false, met: j.met !== false, dig: j.dig !== false, prec: ['facil', 'normal', 'dificil'].includes(j.prec) ? j.prec : 'normal', lat: j.lat == null ? jd.lat : clamp(Math.round(+j.lat || 0), 0, 500), av: clamp(Math.round(+j.av || 0), -100, 500), cal: !!j.cal, det: 2, song: typeof j.song === 'string' ? j.song : jd.song };
  /* 1.6.0: los ataques se oyen ~30–50 ms antes que con el detector anterior. Sin calibrar, el retraso del micrófono baja
     30 ms (60 → 30 por defecto); calibrado, se pide calibrar otra vez (cada reto lo sigue afinando solo) */
  if (j.det !== 2 && j.lat != null) { if (j.cal) st.jg.cal = false; else st.jg.lat = clamp(st.jg.lat - 30, 0, 500); sanitize.migrated = true; }
  const rec = {}; if (st.rec && typeof st.rec === 'object') Object.entries(st.rec).forEach(([k, v]) => { if (typeof k === 'string' && k.length < 120 && v && typeof v === 'object') rec[k] = { pts: clamp(Math.round(+v.pts || 0), 0, 1e7), acc: clamp(+v.acc || 0, 0, 1), st: clamp(Math.round(+v.st || 0), 0, 3), vel: [50, 75, 100].includes(+v.vel) ? +v.vel : 100 }; }); st.rec = rec; }
sanitize();
function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); return true; } catch (e) { return false; } }
if (sanitize.migrated) save(); /* las migraciones (octava escrita, retraso del micrófono) se guardan en seguida */
const today = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
/* tema: oscuro (predeterminado), claro o el del sistema */
function applyTema() { const r = document.documentElement; r.dataset.tema = st.tema; const dark = st.tema === 'oscuro' || (st.tema === 'sistema' && matchMedia('(prefers-color-scheme: dark)').matches); const m = $('meta[name=theme-color]'); if (m) m.content = dark ? '#0B1215' : '#F4FAFB'; }
applyTema(); try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTema); } catch (e) {}
/* copia local: abierta como archivo (FILE) o servida desde este ordenador por Ocarina Quest.cmd (127.0.0.1) */
const FILE = location.protocol === 'file:', LOCAL = FILE || ['127.0.0.1', 'localhost'].includes(location.hostname);
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => t.hidden = true, 2600); }

/* ================= notas ================= */
const LET = ['C', 'D', 'E', 'F', 'G', 'A', 'B'], ES = { C: 'Do', D: 'Re', E: 'Mi', F: 'Fa', G: 'Sol', A: 'La', B: 'Si' }, PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const SH = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'], FL = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
/* Notación de método (como los libros y webs de tabs): la ocarina Alto C se escribe una octava más baja de como suena.
   Los textos de canciones y los nombres usan la octava escrita (C4 = Do4 = Do grave); midi y Hz son la altura real
   (Do grave = midi 72). WR = semitonos entre lo escrito y lo que suena. Con «Mostrar la altura real» (st.altReal)
   los nombres y el pentagrama suben una octava (DSH); los textos de canciones siguen en octava escrita. */
const WR = 12, DSH = () => st.altReal ? 1 : 0;
const midiOf = (L, a, o) => 12 * (o + 1) + PC[L] + a + WR;
function P(n) { const m = /^([A-G])([#b]?)(\d)$/.exec(n); if (!m) return null; const a = m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0, o = +m[3]; return { L: m[1], acc: a, oct: o, midi: midiOf(m[1], a, o), dia: LET.indexOf(m[1]) + 7 * (o + DSH()), s: n }; }
const spell = (m, flat) => (flat ? FL : SH)[((m % 12) + 12) % 12] + (Math.floor((m - WR) / 12) - 1);
const PM = m => P(spell(clamp(m, 0, 127)));
const accS = a => a === 1 ? '♯' : a === -1 ? '♭' : '';
const nameOf = p => ES[p.L] + accS(p.acc) + (p.oct + DSH());
const sciOf = p => p.L + accS(p.acc) + (p.oct + DSH());
/* rango de la ocarina con los nombres que se muestran: «La3–Fa5» (o «La4–Fa6» con la altura real) */
const RNG = (sep = '–') => nameOf(PM(69)) + sep + nameOf(PM(89));
window.OQ_RANGO = RNG(); /* para los avisos del importador */
/* textos de las lecciones (escritos con la octava de método): con la altura real, sus nombres de nota suben una octava */
const NT = t => DSH() ? String(t).replace(/(Do|Re|Mi|Fa|Sol|La|Si)([♯♭]?)([3-7])(?![0-9])/g, (m, a, b, c) => a + b + (+c + 1)) : t;
const freq = m => st.ref * 2 ** ((m - 69) / 12);
const RANGE = []; for (let m = 69; m <= 89; m++) RANGE.push(m);
const MAIN = ['Lt', 'Li', 'Lm', 'Lr', 'Lp', 'Rt', 'Ri', 'Rm', 'Rr', 'Rp'], minus = (a, r) => a.filter(x => !r.includes(x));
/* Digitación estándar de ocarina de 12 agujeros Alto C (escrito La3–Fa5; suena La4–Fa6: midi 69–89) */
const FING = { 69: [...MAIN, 'Ls', 'Rs'], 70: [...MAIN, 'Ls'], 71: [...MAIN, 'Rs'], 72: MAIN, 73: [...minus(MAIN, ['Rp']), 'Rs'], 74: minus(MAIN, ['Rp']), 75: [...minus(MAIN, ['Rr', 'Rp']), 'Rs'], 76: minus(MAIN, ['Rr', 'Rp']), 77: ['Lt', 'Li', 'Lm', 'Lr', 'Lp', 'Rt', 'Ri'], 78: ['Lt', 'Li', 'Lm', 'Lr', 'Lp', 'Rt', 'Rr'], 79: ['Lt', 'Li', 'Lm', 'Lr', 'Lp', 'Rt'], 80: ['Lt', 'Li', 'Lm', 'Lp', 'Rt', 'Rr'], 81: ['Lt', 'Li', 'Lm', 'Lp', 'Rt'], 82: ['Lt', 'Li', 'Lp', 'Rt', 'Rr'], 83: ['Lt', 'Li', 'Lp', 'Rt'], 84: ['Lt', 'Lp', 'Rt'], 85: ['Lp', 'Rt', 'Rr'], 86: ['Lp', 'Rt'], 87: ['Lp', 'Rr'], 88: ['Lp'], 89: [] };
const HN = { Lp: 'meñique izquierdo', Lr: 'anular izquierdo', Lm: 'medio izquierdo', Li: 'índice izquierdo', Ri: 'índice derecho', Rm: 'medio derecho', Rr: 'anular derecho', Rp: 'meñique derecho', Ls: 'subagujero izquierdo', Rs: 'subagujero derecho', Lt: 'pulgar izquierdo', Rt: 'pulgar derecho' };
const HORDER = ['Lt', 'Rt', 'Lp', 'Lr', 'Lm', 'Li', 'Ri', 'Rm', 'Rr', 'Rp', 'Ls', 'Rs'];
function holesText(m) { const c = new Set(FING[m]), main = HORDER.slice(0, 10), open = main.filter(k => !c.has(k)), cov = main.filter(k => c.has(k)); const subs = ['Ls', 'Rs'].filter(k => c.has(k)); const sub = subs.length === 2 ? ' Tapa también los dos subagujeros.' : subs.length ? ' Tapa también el ' + HN[subs[0]] + '.' : '';
  if (!cov.length) return 'Todos los agujeros abiertos.'; if (!open.length) return 'Tapa los 10 agujeros grandes.' + sub; return (open.length <= cov.length ? 'Tapa todo menos: ' + open.map(k => HN[k]).join(', ') + '.' : 'Tapa solo: ' + cov.map(k => HN[k]).join(', ') + '.') + sub; }

/* ================= sonido ================= */
let AC = null; const live = new Set();
function ac() { if (!AC) { const C = window.AudioContext || window.webkitAudioContext; AC = new C(); } if (AC.state === 'suspended') AC.resume(); return AC; }
function tone(m, t0, dur, vol = .2) { vol = vol * st.vol / 7; const a = ac(), o = a.createOscillator(), o2 = a.createOscillator(), g = a.createGain(), g2 = a.createGain(), f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2800; o.type = 'sine'; o2.type = 'triangle'; o.frequency.value = freq(m); o2.frequency.value = freq(m) * 2; g2.gain.value = .05; o.connect(g); o2.connect(g2); g2.connect(g); g.connect(f); f.connect(a.destination); const r = Math.min(.06, dur / 3); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .03); g.gain.setValueAtTime(vol, t0 + Math.max(.03, dur - r)); g.gain.linearRampToValueAtTime(0, t0 + dur); o.start(t0); o2.start(t0); o.stop(t0 + dur + .02); o2.stop(t0 + dur + .02); const e = { o, o2, g }; live.add(e); o.onended = () => live.delete(e); }
function hush() { for (const e of live) { try { e.g.gain.cancelScheduledValues(0); e.g.gain.value = 0; e.o.stop(); e.o2.stop(); } catch (x) {} } live.clear(); }
function playNote(m, d = 1.1) { try { tone(m, ac().currentTime + .02, d); } catch (e) {} }
function click(t, lvl) { const a = ac(), o = a.createOscillator(), g = a.createGain(); o.type = 'triangle'; o.frequency.value = lvl === 2 ? 1760 : lvl === 1 ? 1180 : 820; const v = Math.max(.0002, (lvl === 2 ? .5 : lvl === 1 ? .32 : .16) * st.vol / 7); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .003); g.gain.exponentialRampToValueAtTime(.0001, t + .06); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + .07); }
function chime() { try { const t = ac().currentTime + .02; tone(84, t, .2, .12); tone(88, t + .16, .35, .12); } catch (e) {} }

/* metrónomo global */
const met = { on: false, bpm: 80, beats: 4, sub: 1, next: 0, n: 0, timer: 0, taps: [] };
function metStart(bpm, sub) { if (bpm) met.bpm = bpm; if (sub) met.sub = sub; metStop(true); const a = ac(); met.on = true; met.n = 0; met.next = a.currentTime + .08; met.timer = setInterval(() => { while (met.next < a.currentTime + .12) { const per = met.sub, bar = met.n % (met.beats * per) === 0, beat = met.n % per === 0; click(met.next, bar ? 2 : beat ? 1 : 0); if (beat) { const bi = Math.floor(met.n / per) % met.beats, dl = Math.max(0, (met.next - a.currentTime) * 1000); setTimeout(() => $$('.beats i').forEach((d, j) => d.classList.toggle('on', j === bi)), dl); } met.next += 60 / met.bpm / met.sub; met.n++; } }, 25); metUI(); }
function metStop(quiet) { clearInterval(met.timer); met.on = false; $$('.beats i').forEach(d => d.classList.remove('on')); if (!quiet) metUI(); }
function metUI() { $$('[data-metbtn]').forEach(b => b.textContent = met.on ? 'Parar metrónomo' : b.dataset.metbtn); const mb = $('#mBpm'); if (mb) { mb.textContent = met.bpm; $('#mRange').value = met.bpm; $('#mBeats').value = met.beats; $('#mSub').value = met.sub; $('#mGo').textContent = met.on ? 'Parar' : 'Arrancar'; $('#mDots').innerHTML = '<i></i>'.repeat(met.beats); } }

/* ================= dibujos ================= */
/* vista desde arriba, con la boquilla hacia ti. La mano izquierda llega por el otro lado: el índice queda en el extremo
   redondeado (junto a la boquilla) y el meñique hacia el centro. En la derecha, el índice va en el centro y el meñique en la cola.
   Los subagujeros, junto a los dedos medios. */
const HOLES = { Li: [80, 110, 13], Lm: [130, 90, 14], Lr: [180, 83, 13], Lp: [226, 90, 10], Ri: [298, 82, 13], Rm: [346, 86, 14], Rr: [394, 96, 13], Rp: [442, 116, 10], Ls: [134, 127, 6], Rs: [350, 123, 6] }, THUMB = { Lt: [200, 262, 13], Rt: [320, 262, 13] };
function oca(cov) { const c = new Set(cov || []); const h = (k, [x, y, r], th) => `<circle data-k="${k}" class="h${th ? ' th' : ''}${c.has(k) ? ' on' : ''}" cx="${x}" cy="${y}" r="${r}"><title>${HN[k]}</title></circle>`;
  return `<svg viewBox="0 0 520 300" class="oca" role="img" aria-label="Digitación: los agujeros en color se tapan"><path class="body" d="M118 150h64v62a10 10 0 0 1-10 10h-44a10 10 0 0 1-10-10z"/><rect class="wind" x="137" y="213" width="26" height="4" rx="2"/><path class="body" d="M26 120C26 72 120 52 262 52S498 72 498 120 404 178 262 178 26 166 26 120Z"/><text x="124" y="40" class="lbl" text-anchor="middle">mano izquierda</text><text x="396" y="40" class="lbl" text-anchor="middle">mano derecha</text>${Object.entries(HOLES).map(([k, v]) => h(k, v)).join('')}<line x1="150" x2="370" y1="262" y2="262" class="thl"/>${Object.entries(THUMB).map(([k, v]) => h(k, v, 1)).join('')}<text x="260" y="244" class="lbl" text-anchor="middle">pulgares, por debajo</text><text x="200" y="294" class="lbl" text-anchor="middle">izq.</text><text x="320" y="294" class="lbl" text-anchor="middle">der.</text></svg>`; }
function setOca(el, cov) { const c = new Set(cov || []); $$('.h', el).forEach(x => x.classList.toggle('on', c.has(x.dataset.k))); }
const LEGEND = '<div class="legend"><span><i class="lon"></i>tapado</span><span><i class="loff"></i>abierto</span></div>';

const G = 12, yOf = (d, b) => b - (d - 30) * G / 2;
/* armaduras: orden y altura (diatónica) de cada alteración en clave de sol */
const KORD = { 1: ['F', 'C', 'G', 'D', 'A', 'E', 'B'], '-1': ['B', 'E', 'A', 'D', 'G', 'C', 'F'] }, KDIA = { 1: { F: 38, C: 35, G: 39, D: 36, A: 33, E: 37, B: 34 }, '-1': { B: 34, E: 37, A: 33, D: 36, G: 32, C: 35, F: 31 } };
const kN = key => Object.values(key || {}).filter(v => v === 1 || v === -1).length, ksW = key => kN(key) * 11;
const DUR = { w: 4, hd: 3, h: 2, qd: 1.5, q: 1, ed: .75, e: .5, s: .25 };
function lines(x1, x2, b) { let s = ''; for (let i = 0; i < 5; i++) { const y = b - i * G; s += `<line x1="${x1}" x2="${x2}" y1="${y}" y2="${y}" class="sl"/>`; } return s; }
const clef = (x, b) => `<text x="${x}" y="${b - G}" font-size="${G * 4.4}">𝄞</text>`;
function keySig(x, b, key) { let s = '', i = 0; [1, -1].forEach(sg => KORD[sg].forEach(L => { if ((key || {})[L] !== sg) return; s += `<text x="${x + i * 11}" y="${yOf(KDIA[sg][L], b)}" font-size="26" dominant-baseline="central">${sg > 0 ? '♯' : '♭'}</text>`; i++; })); return s; }
function noteSVG(x, b, n, key, i, ba) { let s = `<g class="nt" data-i="${i}">`; const dotted = n.d.length === 2 && n.d.endsWith('d');
  if (n.rest) { const y = b - 2 * G; if (n.d === 'w') s += `<rect x="${x - 8}" y="${b - 3 * G}" width="16" height="6" class="rf"/>`; else if (n.d[0] === 'h') s += `<rect x="${x - 8}" y="${y - 6}" width="16" height="6" class="rf"/>`; else s += `<text x="${x}" y="${y}" font-size="38" text-anchor="middle" dominant-baseline="central">${n.d[0] === 'e' ? '𝄾' : n.d === 's' ? '𝄿' : '𝄽'}</text>`; if (dotted) s += `<circle cx="${x + 13}" cy="${y - G / 2}" r="2.3" class="dot2"/>`; return s + '</g>'; }
  const y = yOf(n.dia, b); for (let d = 40; d <= n.dia; d += 2) { const yy = yOf(d, b); s += `<line x1="${x - 12}" x2="${x + 12}" y1="${yy}" y2="${yy}" class="sl"/>`; }
  for (let d = 28; d >= n.dia; d -= 2) { const yy = yOf(d, b); s += `<line x1="${x - 12}" x2="${x + 12}" y1="${yy}" y2="${yy}" class="sl"/>`; }
  const pk = n.L + n.oct, prev = ba && ba[pk] != null ? ba[pk] : (key[n.L] || 0); if (ba) ba[pk] = n.acc;
  if (n.acc !== prev) s += `<text x="${x - 19}" y="${y}" font-size="24" text-anchor="middle" dominant-baseline="central">${n.acc === 1 ? '♯' : n.acc === -1 ? '♭' : '♮'}</text>`;
  const hol = n.d === 'w' || n.d[0] === 'h'; s += `<ellipse cx="${x}" cy="${y}" rx="7.2" ry="5.2" transform="rotate(-20 ${x} ${y})" class="${hol ? 'hh' : 'hf'}"/>`;
  if (n.d !== 'w') { const up = n.dia < 34, sx = up ? x + 6.4 : x - 6.4, ey = up ? y - 34 : y + 34; s += `<line x1="${sx}" x2="${sx}" y1="${y}" y2="${ey}" class="stem"/>`; const fl = n.d[0] === 'e' ? 1 : n.d === 's' ? 2 : 0; for (let f = 0; f < fl; f++) { const fy = up ? ey + f * 8 : ey - f * 8; s += up ? `<path d="M${sx} ${fy}c1 8 12 10 9 22c-1-9-5-12-9-13z" class="flag"/>` : `<path d="M${sx} ${fy}c1-8 12-10 9-22c-1 9-5 12-9 13z" class="flag"/>`; } }
  if (dotted) { const on = (n.dia - 30) % 2 === 0; s += `<circle cx="${x + 13}" cy="${y - (on ? G / 2 : 0)}" r="2.3" class="dot2"/>`; }
  return s + `<rect x="${x - 14}" y="${y - 16}" width="28" height="32" fill="transparent"/></g>`; }
function oneNote(p, max = 300) { const b = 118; return `<svg viewBox="0 0 200 160" class="staff" style="width:100%;max-width:${max}px;display:block" role="img" aria-label="${nameOf(p)} en el pentagrama">${lines(4, 196, b)}${clef(8, b)}${noteSVG(120, b, { ...p, d: 'q' }, {}, 0)}</svg>`; }
/* "C4:q D4:e~ | D4:e r:q" (octava escrita, C4 = Do grave): nota:duración, "~" liga con la nota siguiente (misma altura), "r" es silencio */
function parseSong(str) { const bars = str.split('|').map(x => x.trim()).filter(Boolean).map(bar => bar.split(/\s+/).map(t => { let tie = false; if (t.endsWith('~')) { tie = true; t = t.slice(0, -1); } const [n, d = 'q'] = t.split(':'); if (DUR[d] == null) throw new Error('Duración desconocida: “' + d + '”'); if (n === 'r') return { rest: 1, d, beats: DUR[d] }; const p = P(n); if (!p) throw new Error('Nota no válida: “' + n + '”'); if (p.midi < 69 || p.midi > 89) throw new Error(n + ' está fuera del rango de tu ocarina (' + sciOf(PM(69)) + '–' + sciOf(PM(89)) + ', con Do grave = C' + (4 + DSH()) + ')'); return { ...p, d, beats: DUR[d], tie }; })); if (!bars.length) throw new Error('No hay notas');
  const flat = bars.flat(); flat.forEach((n, i) => { if (!n.tie) return; const nx = flat[i + 1]; if (!nx || nx.rest || nx.midi !== n.midi) throw new Error('La ligadura (~) de ' + n.s + ' tiene que unirla con otra ' + n.s); nx.cont = true; }); return bars; }
/* notas que se atacan: las continuaciones de una ligadura se suman a la nota anterior */
function plays(flat) { const out = []; flat.forEach((n, i) => { if (n.rest) return; if (n.cont && out.length) { const h = out[out.length - 1]; h.beats += n.beats; h.last = i; return; } out.push({ i, last: i, midi: n.midi, beats: n.beats }); }); return out; }
function tieArc(x1, x2, y, up) { const dy = up ? 8 : -8, c = up ? 7 : -7; return `<path class="tie" d="M${x1.toFixed(1)} ${y + dy}Q${((x1 + x2) / 2).toFixed(1)} ${y + dy + c} ${x2.toFixed(1)} ${y + dy}"/>`; }
function renderScore(el, song) { const W = Math.max(300, el.clientWidth || 700), bars = song.bars, key = song.key || {}, ksw = ksW(key), hasTs = !!song.ts; const nw = n => 22 + 22 * Math.sqrt(n.beats); const bw = bars.map(b => b.reduce((s, n) => s + nw(n), 0) + 12); const p1 = 58 + ksw + (hasTs ? 26 : 6), pn = 58 + ksw + 6; const ls = []; let cur = [], w = 0; bars.forEach((b, i) => { const av = W - (ls.length ? pn : p1) - 8; if (cur.length && w + bw[i] > av) { ls.push(cur); cur = []; w = 0; } cur.push(i); w += bw[i]; }); if (cur.length) ls.push(cur);
  const si = []; let c = 0; bars.forEach((b, i) => { si[i] = c; c += b.length; }); const SHt = 132; let s = '', pt = null;
  ls.forEach((ln, li) => { const b = li * SHt + 96, pre = li ? pn : p1, tot = ln.reduce((a, i) => a + bw[i], 0), av = W - pre - 8, k = (li < ls.length - 1 || tot > av * .72) ? av / tot : 1; let x = pre; s += lines(4, pre + tot * k, b) + clef(8, b) + keySig(50, b, key); if (!li && hasTs) { const [t1, t2] = song.ts.map(Number); s += `<text x="${52 + ksw + 10}" y="${b - 3 * G}" class="ts" text-anchor="middle" dominant-baseline="central">${t1}</text><text x="${52 + ksw + 10}" y="${b - G}" class="ts" text-anchor="middle" dominant-baseline="central">${t2}</text>`; }
    if (pt && pt.li !== li) { s += tieArc(pt.x + 8, pt.end, yOf(pt.dia, pt.b), pt.up); pt = { ...pt, x: pre - 14, li, b }; }
    ln.forEach(bi => { let xx = x + 6 * k; const ba = {}; bars[bi].forEach((n, j) => { const ww = nw(n) * k, nx = xx + Math.min(ww * .4, 24); if (pt && !n.rest) { s += tieArc(pt.x + 8, nx - 8, yOf(pt.dia, b), pt.up); pt = null; } s += noteSVG(nx, b, n, key, si[bi] + j, ba); if (n.tie && !n.rest) pt = { x: nx, dia: n.dia, up: n.dia < 34, li, b, end: pre + tot * k - 4 }; xx += ww; }); x += bw[bi] * k; s += bi === bars.length - 1 ? `<line x1="${x - 6}" x2="${x - 6}" y1="${b - 4 * G}" y2="${b}" class="bl"/><line x1="${x - 1}" x2="${x - 1}" y1="${b - 4 * G}" y2="${b}" class="bf"/>` : `<line x1="${x}" x2="${x}" y1="${b - 4 * G}" y2="${b}" class="bl"/>`; }); });
  el.innerHTML = `<svg class="staff" width="${W}" height="${ls.length * SHt + 6}" viewBox="0 0 ${W} ${ls.length * SHt + 6}" role="img" aria-label="Partitura">${s}</svg>`; }
function seqBars(ns) { const notes = ns.trim().split(/\s+/).map(n => ({ ...P(n), d: 'q', beats: 1 })); const bars = []; for (let i = 0; i < notes.length; i += 8) bars.push(notes.slice(i, i + 8)); return bars; }
function songData(id) { const s = SONGS.find(x => x.id === id) || st.propias.find(x => x.id === id); if (!s) return null; try { return { ...s, bars: parseSong(s.n) }; } catch (e) { return null; } }

/* ================= micrófono ================= */
function yin(x, o, Wn, tmin, tmax) { const d = new Float32Array(tmax + 2); for (let t = 1; t <= tmax + 1; t++) { let s = 0; for (let j = 0; j < Wn; j++) { const v = x[o + j] - x[o + j + t]; s += v * v; } d[t] = s; } const c = new Float32Array(tmax + 2); c[0] = 1; let run = 0; for (let t = 1; t <= tmax + 1; t++) { run += d[t]; c[t] = run ? d[t] * t / run : 1; } let b = -1; for (let t = tmin; t <= tmax; t++) { if (c[t] < .15) { while (t + 1 <= tmax && c[t + 1] < c[t]) t++; b = t; break; } } if (b < 0) { let mn = 9; for (let t = tmin; t <= tmax; t++) if (c[t] < mn) { mn = c[t]; b = t; } if (mn > .3) return 0; } const a0 = c[b - 1], a1 = c[b], a2 = c[b + 1], den = a0 - 2 * a1 + a2, sh = den ? .5 * (a0 - a2) / den : 0; return b + (Math.abs(sh) < 1 ? sh : 0); }
const mic = { state: 'off', stream: null, src: null, an: null, buf: null, raf: 0, last: 0, hist: [], subs: new Set(), idle: 0, level: 0, label: '', err: '', ons: 0, onsT: 0, lastBuf: 0 };
/* Ataques con la lengua («tu»): el volumen se mide en trozos de 256 muestras (~5 ms) de todo el sonido nuevo de cada
   fotograma, sin huecos. Un ataque es una bajada brusca (9 dB o más en unos 30 ms, como la que hace la lengua; el
   vibrato de aire baja más despacio y no cuenta) o un silencio, y la vuelta a menos de 4 dB del nivel de la nota.
   Antes se medía sobre 43 ms enteros y una lengua corta o suave casi no se notaba: había que repetir la nota. */
const OD = { lvl: -120, dip: false, dipT: 0, t: 0, rec: [] };
function envStep(db, t, gDb) {
  const dt = Math.max(0, t - OD.t); OD.t = t; OD.lvl = Math.max(db, OD.lvl - 6 * dt);
  const r = OD.rec, hi = r.length ? Math.max(...r) : -120; r.push(db); if (r.length > 6) r.shift();
  if (!OD.dip) { if (db < gDb || (OD.lvl > gDb + 6 && db < OD.lvl - 9 && db < hi - 9)) { OD.dip = true; OD.dipT = t; } return; }
  if (db > OD.lvl - 4 && db > gDb) { OD.dip = false; mic.ons++; mic.onsT = t; OD.lvl = db; } else if (db > gDb && t - OD.dipT > 2) OD.dip = false; }
/* umbral de volumen por debajo del cual no se busca nota: sensibilidad 1 (poca) a 10 (mucha) */
const gate = () => .02 * Math.pow(.6, st.sens - 1);
const dbPct = v => clamp((20 * Math.log10(Math.max(v, 1e-6)) + 66) / 56, 0, 1);
/* exigencia: cuánto puede desviarse una nota (en semitonos) para darla por buena. En la ocarina la altura sube y baja
   con la fuerza del aire, y al empezar es normal ir 30–40 cents alto o bajo: con «normal» cuenta hasta 45 cents
   (antes 35, y una nota correcta pero algo desafinada no contaba). La afinación fina se trabaja en el afinador. */
const tolS = () => ({ relajada: .5, normal: .45, estricta: .3 })[st.exig] || .45;
const tolF = () => ({ relajada: 1.5, normal: 1, estricta: .7 })[st.exig] || 1;
async function micStart() { if (mic.state === 'on') return true; if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { mic.state = 'unsupported'; return false; }
  const base = { echoCancellation: false, noiseSuppression: false, autoGainControl: !!st.agc }, gum = c => navigator.mediaDevices.getUserMedia({ audio: c });
  try { const a = ac(); let s; try { s = await gum(st.micId ? { ...base, deviceId: { exact: st.micId } } : base); } catch (e) { if (st.micId && (e.name === 'OverconstrainedError' || e.name === 'NotFoundError')) { st.micId = ''; save(); s = await gum(base); } else throw e; }
    const tr = s.getAudioTracks()[0]; const src = a.createMediaStreamSource(s), an = a.createAnalyser(); an.fftSize = 4096; src.connect(an); Object.assign(mic, { state: 'on', stream: s, src, an, buf: new Float32Array(an.fftSize), hist: [], level: 0, err: '', label: (tr && tr.label) || 'Micrófono', lastBuf: 0 }); OD.dip = false; OD.lvl = -120; OD.rec = []; mic.raf = requestAnimationFrame(micLoop); wakeSync(); return true; }
  catch (e) { mic.state = 'denied'; mic.err = e && e.name || ''; return false; } }
/* Pantalla encendida mientras escucha el micrófono o hay una partida de Synthrina: en el móvil, con las dos manos en la
   ocarina, no se puede tocar la pantalla para que no se apague. Se suelta sola al cambiar de app y se pide otra vez al volver. */
const WL = { s: null, busy: false };
async function wakeSync() { if (!('wakeLock' in navigator) || WL.busy) return; const want = document.visibilityState === 'visible' && (mic.state === 'on' || !!GM); WL.busy = true;
  try { if (want && !WL.s) { const s = await navigator.wakeLock.request('screen'); WL.s = s; s.addEventListener('release', () => { if (WL.s === s) WL.s = null; }); } else if (!want && WL.s) { const s = WL.s; WL.s = null; await s.release(); } } catch (e) {}
  WL.busy = false; const again = document.visibilityState === 'visible' && (mic.state === 'on' || !!GM); if (again !== !!WL.s) setTimeout(wakeSync, 50); }
document.addEventListener('visibilitychange', wakeSync);
async function micRestart() { const want = mic.state === 'on' || mic.subs.size > 0; micStop(); return want ? micStart() : false; }
function micStop() { if (mic.stream) mic.stream.getTracks().forEach(t => t.stop()); try { if (mic.src) mic.src.disconnect(); } catch (e) {} cancelAnimationFrame(mic.raf); Object.assign(mic, { state: 'off', stream: null, src: null, an: null }); wakeSync(); }
function micLoop(t) { mic.raf = requestAnimationFrame(micLoop); if (t - mic.last < 35) return; const sr = ac().sampleRate, x = mic.buf, N = x.length, now = t / 1000; mic.an.getFloatTimeDomainData(x);
  /* volumen de los últimos 2048 (como antes) y envolvente fina de todo lo que ha entrado desde el fotograma anterior */
  let e = 0; for (let i = N - 2048; i < N; i++) e += x[i] * x[i]; const rms = Math.sqrt(e / 2048); let m = null;
  const B = 256, fresh = Math.min(N - B, mic.lastBuf ? Math.round((t - mic.last) / 1000 * sr) + B : 2048), gDb = 20 * Math.log10(gate());
  for (let s0 = N - Math.floor(fresh / B) * B; s0 + B <= N; s0 += B) { let q = 0; for (let i = s0; i < s0 + B; i++) q += x[i] * x[i]; envStep(10 * Math.log10(q / B + 1e-12), now - (N - s0 - B) / sr, gDb); }
  mic.last = t; mic.lastBuf = 1;
  mic.level = rms; if (rms > gate()) { const Wn = 1024, tmin = Math.floor(sr / 1600), tmax = Math.min(Math.ceil(sr / 380), N - Wn - 3), o = N - Wn - tmax - 2; const tau = yin(x, o, Wn, tmin, tmax); if (tau) m = 69 + 12 * Math.log2(sr / tau / st.ref); }
  mic.hist.push([now, m]); while (mic.hist.length && now - mic.hist[0][0] > 6) mic.hist.shift();
  const rec = mic.hist.slice(-3).map(h => h[1]).filter(v => v != null).sort((a, b) => a - b); const med = rec.length >= 2 ? rec[rec.length >> 1] : null;
  mic.subs.forEach(f => { try { f(med, now, rms, mic.ons); } catch (err) { console.error(err); } }); }
function listen(f) { mic.subs.add(f); clearTimeout(mic.idle); return () => { mic.subs.delete(f); if (!mic.subs.size) { clearTimeout(mic.idle); mic.idle = setTimeout(() => { if (!mic.subs.size) micStop(); }, 1500); } }; }
/* sigue una lista de notas: avanza cuando oye la siguiente sostenida `hold` segundos.
   Para repetir la misma nota hace falta separarla: un silencio corto o una bajada de volumen con la lengua ("tu") */
function follower(midis, hold, onStep) { let i = 0, last = null, armed = true, away = null, since = null, peak = 0, dip = false, ons0 = null, tAcc = 0; return (m, t, rms = 0, ons) => { if (i >= midis.length) return; const r = m == null ? null : Math.round(m); const near = m != null && Math.abs(m - r) < tolS();
  if (!armed && ons != null && ons0 != null && ons > ons0) { if (mic.onsT - tAcc > .12) armed = true; else ons0 = ons; }
  if (!armed) { if (r !== last) { if (away == null) away = t; if (t - away >= .06) { armed = true; away = null; } } else { away = null; if (ons == null) { peak = Math.max(peak * .985, rms); if (rms < peak * .3) dip = true; else if (dip && rms > peak * .65) { armed = true; dip = false; } } } }
  if (armed && near && r === midis[i]) { if (since == null) since = t; if (t - since >= hold) { i++; last = r; armed = false; since = null; peak = rms; dip = false; ons0 = ons; tAcc = t; onStep(i); } } else since = null; }; }
/* vibrato en los últimos 1,6 s del historial */
function vibNow(now) { const h = mic.hist.filter(x => now - x[0] <= 1.6); if (h.length < 25 || h.some(x => x[1] == null)) return null; const n0 = Math.round(h[0][1]); if (h.some(x => Math.round(x[1]) !== n0)) return null; const c = h.map(x => (x[1] - n0) * 100), ts = h.map(x => x[0]), N = c.length, mt = ts.reduce((a, b) => a + b, 0) / N, mc = c.reduce((a, b) => a + b, 0) / N; let sxy = 0, sxx = 0; for (let i = 0; i < N; i++) { sxy += (ts[i] - mt) * (c[i] - mc); sxx += (ts[i] - mt) ** 2; } const sl = sxx ? sxy / sxx : 0; const r = c.map((v, i) => v - (mc + sl * (ts[i] - mt))); const amp = Math.sqrt(2 * r.reduce((a, b) => a + b * b, 0) / N); let zc = 0, sg = 0; r.forEach(v => { const q = v > 2 ? 1 : v < -2 ? -1 : 0; if (q && sg && q !== sg) zc++; if (q) sg = q; }); return { n: n0, rate: zc / 2 / (ts[N - 1] - ts[0]), amp }; }
const fmt1 = v => v.toFixed(1).replace('.', ',');
function liveHTML() { return `<div class="live"><span class="ln">Escuchando…</span><div class="meter" aria-hidden="true"><span class="z"></span><i></i></div><div class="vu mini" title="Nivel del micrófono" aria-hidden="true"><i></i><s></s></div></div>`; }
function vuSet(vu) { if (!vu) return; vu.querySelector('i').style.width = (dbPct(mic.level) * 100) + '%'; vu.querySelector('s').style.left = (dbPct(gate()) * 100) + '%'; vu.classList.toggle('hot', mic.level > gate()); }
function liveSet(root, m, target) { const ln = $('.live .ln', root), nd = $('.live .meter i', root); if (!ln) return; vuSet($('.live .vu', root)); if (m == null) { ln.textContent = mic.level > gate() ? 'Oigo sonido…' : 'Escuchando…'; nd.className = ''; return; } const r = Math.round(m), ref = target != null && Math.abs(m - target) < .6 ? target : r; const c = (m - ref) * 100; ln.textContent = 'Suena ' + nameOf(PM(r)); nd.style.left = (50 + clamp(c, -50, 50)) + '%'; nd.className = 'on' + (Math.abs(c) <= 10 ? ' ok' : ''); }
function noteStat(midi, kind, ok) { const k = String(midi), o = st.notes[k] || (st.notes[k] = { r: [0, 0], p: [0, 0] }); o[kind][1]++; if (ok) o[kind][0]++; }

/* panel del micrófono: elegir dispositivo, ver el nivel y diagnosticar */
function micPanelHTML() { return `<div class="micp"><div class="row"><label for="mpSel">Micrófono</label><select id="mpSel"></select><button class="btn sm" id="mpRef" type="button">Actualizar lista</button></div><p class="small" id="mpNow"></p><div class="row"><span class="small">Nivel</span><div class="vu" aria-hidden="true"><i></i><s></s></div><b id="mpNote">–</b></div><p class="small" id="mpTip" aria-live="polite"></p><p class="small mpdiag"><span id="mpDiag">Ataques con la lengua oídos: 0</span> <button class="btn sm" id="mpRec" type="button">Grabar 15 s de prueba</button> <span id="mpRecM"></span></p></div>`; }
function micPanelBind(el) { const sel = $('#mpSel', el); let busy = false;
  const fill = async () => { let ds = []; try { ds = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audioinput'); } catch (e) {} const def = ds.find(d => d.deviceId === 'default'), list = ds.filter(d => d.deviceId && d.deviceId !== 'default' && d.deviceId !== 'communications');
    sel.innerHTML = `<option value="">Predeterminado del sistema${def && def.label ? ' (' + esc(def.label.replace(/^(Predeterminado|Default)\s*-\s*/i, '')) + ')' : ''}</option>` + list.map((d, i) => `<option value="${esc(d.deviceId)}">${esc(d.label || 'Micrófono ' + (i + 1))}</option>`).join('');
    sel.value = list.some(d => d.deviceId === st.micId) ? st.micId : ''; const now = $('#mpNow', el); now.className = 'small'; now.textContent = mic.state === 'on' ? 'Escuchando con: ' + mic.label : 'El micrófono está apagado.';
    if (!list.length && FILE) { now.className = 'small err'; now.textContent = 'Has abierto la app como archivo y así Edge no deja elegir micrófono ni recuerda el permiso (lo pide cada vez). Ábrela con «Ocarina Quest.cmd».'; }
    else if (!list.length && ds.length && !ds.some(d => d.label)) now.textContent += ' Para ver la lista de micrófonos, permite el acceso al micrófono.'; };
  sel.onchange = async () => { if (busy) return; busy = true; st.micId = sel.value; save(); if (mic.state === 'on') await micRestart(); busy = false; t0 = null; await fill(); };
  $('#mpRef', el).onclick = fill; fill();
  let t0 = null, heard = false; const tip = $('#mpTip', el);
  /* diagnóstico: cents de la nota que oye y cuántos ataques («tu») cuenta; y una grabación corta para revisarla */
  const ons0 = mic.ons, diag = $('#mpDiag', el), recB = $('#mpRec', el), recM = $('#mpRecM', el); let rec = null;
  recB.onclick = () => { if (rec) { rec.stop(); return; } if (mic.state !== 'on' || !window.MediaRecorder) { recM.textContent = mic.state !== 'on' ? 'Enciende antes el micrófono.' : 'Este navegador no puede grabar.'; return; }
    let r; try { r = new MediaRecorder(mic.stream); } catch (e) { recM.textContent = 'No se pudo grabar.'; return; } const parts = []; rec = r; let left = 15; recB.textContent = 'Parar'; recM.textContent = 'Grabando… 15 s';
    const iv = setInterval(() => { left--; if (left > 0) recM.textContent = 'Grabando… ' + left + ' s'; else r.stop(); }, 1000);
    r.ondataavailable = e => { if (e.data && e.data.size) parts.push(e.data); };
    r.onstop = () => { clearInterval(iv); rec = null; recB.textContent = 'Grabar 15 s de prueba'; if (!parts.length) { recM.textContent = 'No se grabó nada.'; return; } const b = new Blob(parts, { type: r.mimeType || 'audio/webm' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'ocarina-prueba-' + new Date().toISOString().slice(0, 10) + (/ogg/.test(b.type) ? '.ogg' : /mp4/.test(b.type) ? '.m4a' : '.webm'); a.textContent = 'Descargar la grabación'; recM.textContent = ''; recM.append(a); };
    r.start(); };
  const un = listen((m, now, rms, ons) => { vuSet($('.micp .vu', el)); if (t0 == null) t0 = now; let cs = ''; if (m != null) { const c = Math.round((m - Math.round(m)) * 100); cs = ' (' + (c > 0 ? '+' : c < 0 ? '−' : '±') + Math.abs(c) + ' cents)'; } $('#mpNote', el).textContent = m != null ? 'Oigo ' + nameOf(PM(Math.round(m))) + cs : '–'; diag.textContent = 'Ataques con la lengua oídos: ' + Math.max(0, ons - ons0); if (m != null) heard = true;
    const quiet = mic.hist.slice(-80).every(h => h[1] == null) && rms < gate(); const noisy = rms > gate() && m == null;
    if (m != null) { tip.className = 'small'; tip.textContent = 'Te oigo bien.'; }
    else if (now - t0 > 4 && quiet && !heard) { tip.className = 'small err'; tip.textContent = 'No llega sonido de este micrófono. Elige otro en la lista: los micrófonos virtuales (Wave Link, Voicemeeter, OBS…) solo suenan si su programa está abierto y tiene el micrófono dentro de esa mezcla; el micrófono directo suele ir mejor. Si ninguno se mueve, revisa en Windows: Configuración → Privacidad y seguridad → Micrófono, y que esté permitido para el navegador.'; }
    else if (noisy) { tip.className = 'small'; tip.textContent = 'Llega sonido pero no reconozco una nota: toca una nota larga y limpia. Si hay mucho ruido de fondo, baja la sensibilidad en Ajustes.'; } });
  const dc = () => fill(); try { navigator.mediaDevices.addEventListener('devicechange', dc); } catch (e) {}
  return () => { un(); if (rec) { try { rec.stop(); } catch (e) {} } try { navigator.mediaDevices.removeEventListener('devicechange', dc); } catch (e) {} }; }

/* ================= progreso ================= */
const lidx = id => LESSONS.findIndex(L => L.id === id);
const nextLesson = () => LESSONS.find(L => !st.done.includes(L.id)) || null;
function unlocked(L) { if (st.libre || st.done.includes(L.id)) return true; const n = nextLesson(); return !!n && lidx(L.id) <= lidx(n.id); }
function known() { const s = new Set(); LESSONS.forEach(L => { if (st.done.includes(L.id)) L.nuevas.forEach(n => s.add(n)); }); return [...s]; }
function weighted(list) { const out = []; list.forEach(n => { const p = P(n), o = st.notes[p.midi], r = o ? o.r : [0, 0]; const err = 1 - (r[0] + 1) / (r[1] + 2); const w = 1 + Math.round(err * 4); for (let i = 0; i < w; i++) out.push(n); }); return out; }
function byDay() { const by = {}; st.ses.forEach(s => by[s.f] = (by[s.f] || 0) + s.min); return by; }
function streak() { const by = byDay(); const c = new Date(); if (!by[today(c)]) c.setDate(c.getDate() - 1); let n = 0; while (by[today(c)]) { n++; c.setDate(c.getDate() - 1); } return n; }
function weekMin() { const by = byDay(); let t = 0; const c = new Date(); for (let i = 0; i < 7; i++) { t += by[today(c)] || 0; c.setDate(c.getDate() - 1); } return t; }

/* canciones: todas, agrupadas por tipo */
const allSongs = () => [...SONGS, ...st.propias.map(p => ({ ...p, g: 'Tuya' }))];
const GRUPOS = [['Ejercicios', s => s.g === 'Ejercicio'], ['Tradicional y folk', s => s.g === 'Tradicional' || s.g === 'Folk'], ['Clásica', s => s.g === 'Clásica'], ['Suenan en videojuegos', s => s.g === 'Videojuegos'], ['Tus canciones', s => s.g === 'Tuya']];
function songGroups(list, card) { const used = new Set(); let h = ''; GRUPOS.forEach(([name, f]) => { const xs = list.filter(s => !used.has(s.id) && f(s)); xs.forEach(s => used.add(s.id)); if (xs.length) h += `<p class="grp">${name}</p><div class="songs">${xs.map(card).join('')}</div>`; }); const rest = list.filter(s => !used.has(s.id)); if (rest.length) h += `<p class="grp">Otras</p><div class="songs">${rest.map(card).join('')}</div>`; return h; }
const songMeta = s => s.g === 'Tuya' ? (s.src === 'copia' ? 'Tu versión' + (s.c ? ' · ' + s.c : '') : s.src === 'Grabación' ? 'Sacada de una grabación' : s.src === 'Texto' ? 'Notas pegadas' : s.src ? 'Importada · ' + s.src : 'Escrita por ti') : (s.c ? s.c + ' · ' : '') + (s.w ? 'semana ' + (+s.w) : s.g);
/* armadura a partir del número de alteraciones (+ sostenidos, − bemoles) */
function keyOf(fifths) { const k = {}; const n = clamp(Math.round(fifths) || 0, -7, 7); (n > 0 ? KORD[1] : KORD[-1]).slice(0, Math.abs(n)).forEach(L => k[L] = n > 0 ? 1 : -1); return k; }

/* ---------- editor de notas: tocar una nota del pentagrama para cambiarla, borrarla o cambiar su duración ---------- */
const LEN = { w: 16, hd: 12, h: 8, qd: 6, q: 4, ed: 3, e: 2, s: 1 }, DORD = ['s', 'e', 'ed', 'q', 'qd', 'h', 'hd', 'w'];
const DNAME = { s: 'Semicorchea', e: 'Corchea', ed: 'Corchea con puntillo', q: 'Negra', qd: 'Negra con puntillo', h: 'Blanca', hd: 'Blanca con puntillo', w: 'Redonda' };
const DGLY = { s: '𝅘𝅥𝅯', e: '𝅘𝅥𝅮', ed: '𝅘𝅥𝅮.', q: '𝅘𝅥', qd: '𝅘𝅥.', h: '𝅗𝅥', hd: '𝅗𝅥.', w: '𝅝' };
const fifthsOf = key => { const v = Object.values(key || {}).filter(x => x === 1 || x === -1); return v.length * (v[0] > 0 ? 1 : -1) || 0; };
/* de la notación a una lista de notas (las ligadas, juntas) con su duración en semicorcheas; y al revés, repartiendo en compases */
function toEvents(n) { const bars = parseSong(n), ev = []; bars.flat().forEach(x => { const len = Math.round(x.beats * 4); if (x.cont && ev.length) ev[ev.length - 1].len += len; else ev.push({ m: x.rest ? null : x.midi, len }); }); return { ev, first: bars[0].reduce((a, x) => a + Math.round(x.beats * 4), 0) }; }
function fromEvents(ev, ts, key, first) { const bl = Math.max(1, Math.round(ts[0] * 16 / ts[1])), f = fifthsOf(key), bars = [], map = []; let cur = [], room = first > 0 && first < bl ? first : bl;
  ev.forEach((e, ei) => { let left = e.len; while (left > 0) { const take = Math.min(left, room), ps = OQImport.pieces(take), nm = e.m == null ? 'r' : OQImport.spell(e.m, f);
    ps.forEach((d, i) => { cur.push(nm + ':' + d + (e.m != null && (i < ps.length - 1 || left > take) ? '~' : '')); map.push(ei); }); left -= take; room -= take; if (!room) { bars.push(cur.join(' ')); cur = []; room = bl; } } });
  if (cur.length) bars.push(cur.join(' ')); return { n: bars.join(' | '), map }; }
function noteEditor(tools, sc, song, onChange) {
  let { ev, first } = toEvents(song.n), sel = 0, map = [], hist = [];
  tools.hidden = false;
  tools.innerHTML = `<div class="ed-head"><b id="edN">–</b><span class="small" id="edD"></span></div>
    <div class="ed-row"><button class="btn" data-a="down" title="Medio tono más grave (↓)">− ½ tono</button><button class="btn" data-a="up" title="Medio tono más agudo (↑)">+ ½ tono</button><button class="btn" data-a="o-" title="Una octava más grave (Mayús + ↓)">− octava</button><button class="btn" data-a="o+" title="Una octava más aguda (Mayús + ↑)">+ octava</button><button class="btn" data-a="rest" id="edR">Hacer silencio</button></div>
    <div class="ed-row ed-durs" role="group" aria-label="Duración">${DORD.map((d, i) => `<button class="btn" data-d="${d}" title="${DNAME[d]} (${i + 1})" aria-label="${DNAME[d]}"><span class="gly">${DGLY[d]}</span></button>`).join('')}</div>
    <div class="ed-row"><button class="btn" data-a="prev" title="Nota anterior (←)" aria-label="Nota anterior">←</button><button class="btn" data-a="next" title="Nota siguiente (→)" aria-label="Nota siguiente">→</button><button class="btn" data-a="dup" title="Añade otra nota igual detrás (Insert)">Añadir otra igual</button><button class="btn" data-a="del" title="Borrar (Supr)">Borrar</button><button class="btn" data-a="undo" title="Deshacer (Ctrl + Z)" id="edU" disabled>Deshacer</button></div>
    <p class="small" style="margin:6px 0 0">Toca una nota del pentagrama para elegirla. Los compases y las ligaduras se rehacen solos. En el ordenador: ↑ ↓ medio tono (con Mayús, octava), ← → otra nota, 1–8 duración, Supr borra, Ctrl + Z deshace.</p>`;
  const draw = () => { const r = fromEvents(ev, song.ts, song.key, first); map = r.map; song.n = r.n; renderScore(sc, { bars: parseSong(r.n), ts: song.ts, key: song.key });
    $$('.nt', sc).forEach(g => g.classList.toggle('sel', map[+g.dataset.i] === sel)); const e = ev[sel], d = DORD.find(k => LEN[k] === e.len);
    $('#edN', tools).textContent = e.m == null ? 'Silencio' : nameOf(PM(e.m)); $('#edD', tools).textContent = d ? DNAME[d] : (e.len / 4).toString().replace('.', ',') + ' tiempos';
    $('#edR', tools).textContent = e.m == null ? 'Hacer nota' : 'Hacer silencio'; $$('[data-d]', tools).forEach(b => b.setAttribute('aria-pressed', String(LEN[b.dataset.d] === e.len))); $('#edU', tools).disabled = !hist.length;
    const g = $(`.nt.sel`, sc); if (g && sc.scrollWidth > sc.clientWidth) { const r2 = g.getBoundingClientRect(), r1 = sc.getBoundingClientRect(); if (r2.left < r1.left || r2.right > r1.right) sc.scrollLeft += r2.left - r1.left - r1.width / 2; } };
  const change = f => { const snap = JSON.stringify({ ev, sel }); if (f() === false) return; hist.push(snap); if (hist.length > 200) hist.shift(); draw(); onChange(song.n); const m = ev[sel].m; if (m != null) playNote(m, .45); };
  const lastPitch = i => { for (let k = i; k >= 0; k--) if (ev[k].m != null) return ev[k].m; for (let k = i; k < ev.length; k++) if (ev[k].m != null) return ev[k].m; return 76; };
  const pitch = d => change(() => { const e = ev[sel]; if (e.m == null) return false; const m = e.m + d; if (m < 69 || m > 89) { toast('Esa nota no cabe en tu ocarina (de ' + RNG(' a ') + ')'); return false; } e.m = m; });
  const act = a => { switch (a) {
    case 'up': return pitch(1); case 'down': return pitch(-1); case 'o+': return pitch(12); case 'o-': return pitch(-12);
    case 'rest': return change(() => { const e = ev[sel]; e.m = e.m == null ? lastPitch(sel) : null; });
    case 'prev': if (sel > 0) { sel--; draw(); if (ev[sel].m != null) playNote(ev[sel].m, .35); } return;
    case 'next': if (sel < ev.length - 1) { sel++; draw(); if (ev[sel].m != null) playNote(ev[sel].m, .35); } return;
    case 'dup': return change(() => { ev.splice(sel + 1, 0, { ...ev[sel] }); sel++; });
    case 'del': return change(() => { if (ev.length < 2) { toast('La canción necesita al menos una nota'); return false; } ev.splice(sel, 1); if (sel >= ev.length) sel = ev.length - 1; });
    case 'undo': { const h = hist.pop(); if (!h) return; ({ ev, sel } = JSON.parse(h)); draw(); onChange(song.n); return; } } };
  const dur = d => change(() => { if (ev[sel].len === LEN[d]) return false; ev[sel].len = LEN[d]; });
  tools.onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; if (b.dataset.a) act(b.dataset.a); else if (b.dataset.d) dur(b.dataset.d); };
  const pick = e => { const g = e.target.closest('.nt'); if (!g) return; e.stopPropagation(); sel = map[+g.dataset.i] ?? sel; draw(); if (ev[sel].m != null) playNote(ev[sel].m, .4); };
  sc.addEventListener('click', pick, true); sc.classList.add('editing');
  const key = e => { const t = e.target; if (t && (/^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName) || t.isContentEditable) || e.altKey || e.metaKey) return;
    const k = e.key; let a = null;
    if ((e.ctrlKey) && (k === 'z' || k === 'Z')) a = 'undo'; else if (e.ctrlKey) return;
    else if (k === 'ArrowUp') a = e.shiftKey ? 'o+' : 'up'; else if (k === 'ArrowDown') a = e.shiftKey ? 'o-' : 'down'; else if (k === 'ArrowLeft') a = 'prev'; else if (k === 'ArrowRight') a = 'next';
    else if (k === 'Delete' || k === 'Backspace') a = 'del'; else if (k === 'Insert') a = 'dup'; else if (k === 'r' || k === 'R') a = 'rest';
    else if (/^[1-8]$/.test(k)) { e.preventDefault(); dur(DORD[+k - 1]); return; }
    if (a) { e.preventDefault(); act(a); } };
  document.addEventListener('keydown', key);
  draw();
  return { draw, off() { document.removeEventListener('keydown', key); sc.removeEventListener('click', pick, true); sc.classList.remove('editing'); tools.hidden = true; tools.innerHTML = ''; tools.onclick = null; } };
}

/* importar un MIDI, un MusicXML o una grabación ya analizada: elegir pista, cómo sacar la melodía, transporte y fragmento; escuchar, corregir notas y guardar */
function importView(el, onSaved, onBack, pre = {}) { let src = null, res = null, sp = 0, ed = null, prevVals = null;
  const fromAudio = !!pre.src, txt = fromAudio && pre.src.kind === 'Texto', tapped = txt && !!pre.src.audio;
  el.innerHTML = `<button class="ghost" id="iBack">${txt ? '← Pegar notas' : fromAudio ? '← Sacar de oído' : '← Canciones'}</button><h1>${txt ? 'Tus notas en la partitura' : fromAudio ? 'Pasar la grabación a partitura' : 'Importar una canción'}</h1>
   ${txt ? `<p class="mut">${tapped ? 'Este es el ritmo que has marcado, cuadrado a semicorcheas. Si sale raro, prueba otro tempo o compás.' : 'Todas las notas van como negras.'} Pulsa «Corregir notas» para cambiar duraciones o lo que haga falta, escúchala y guárdala.</p>` : fromAudio ? '<p class="mut">Estas son las notas que he oído. Ajusta el tempo hasta que el ritmo cuadre, escúchalo y corrige las notas que estén mal antes de guardarla.</p>' : `<p class="mut">Sube un MIDI (.mid) o una partitura MusicXML (.musicxml, .xml o .mxl, por ejemplo exportada desde MuseScore). La app saca la melodía y la ajusta a tu ocarina. ¿Tienes un audio? Usa <button class="link" id="iEar" type="button">Sacar de oído</button>.</p>
   <div class="drop" id="iDrop"><b>Arrastra aquí el archivo</b><button class="btn" id="iPick" type="button">Elegir archivo</button><input type="file" id="iF" accept=".mid,.midi,.kar,.musicxml,.xml,.mxl" hidden><span class="small">La canción se guarda solo en este navegador${LOCAL ? '. Deja tus archivos en la carpeta «mis-canciones»: no se suben a GitHub' : ''}.</span></div>`}
   <p class="err" id="iE" aria-live="polite"></p>
   <div id="iBox" hidden><div class="card"><div class="imp-grid">
     <label>Título<input id="iT" maxlength="80"></label><label>Pista con la melodía<select id="iP"></select></label>
     <label>Cómo sacar la melodía<select id="iM"><option value="linea">Seguir la línea de la melodía (recomendado)</option><option value="aguda">La nota más aguda en cada momento</option></select></label>
     <label>Transportar<select id="iS"></select></label><label>Compás<select id="iTs"></select></label>
     <label>Desde el compás<select id="iA"></select></label><label>Hasta el compás<select id="iB"></select></label>
     <label>Tempo (negras por minuto)<input id="iTe" type="number" min="40" max="200"></label></div>
    <label class="row" style="font-weight:400"><input type="checkbox" id="iC" checked> Limpiar trémolos, notas repetidas muy rápidas y adornos</label>
    ${fromAudio && (!txt || tapped) ? '<p class="small" id="iTeH">Si el ritmo sale raro (todo corcheas o todo blancas), prueba con <button class="link" type="button" data-tm=".5">la mitad</button> o <button class="link" type="button" data-tm="2">el doble</button> del tempo.</p>' : ''}
    <p class="small" id="iInfo" style="margin:4px 0 0"></p><ul class="warns" id="iW"></ul></div>
    <div class="row" style="margin:14px 0"><button class="big" id="iSave">Guardar canción</button><button class="btn" id="iHear">Escuchar</button><button class="btn" id="iEd" aria-pressed="false">Corregir notas</button></div>
    <div class="card ed-tools" id="iTools" hidden></div><div class="score" id="iSc"></div></div>`;
  const E = $('#iE', el), q = s => $(s, el);
  const shLbl = k => !k ? 'Sin transportar' : (k > 0 ? '+' : '−') + Math.abs(k) + (Math.abs(k) === 12 ? ' (una octava ' + (k > 0 ? 'arriba)' : 'abajo)') : Math.abs(k) === 24 ? ' (dos octavas ' + (k > 0 ? 'arriba)' : 'abajo)') : ' semitonos');
  const stopHear = () => { if (sp) { cancelAnimationFrame(sp); sp = 0; } hush(); const b = q('#iHear'); if (b) b.textContent = 'Escuchar'; };
  const IDS = ['#iP', '#iM', '#iS', '#iTs', '#iA', '#iB', '#iTe', '#iC'], vals = () => IDS.map(s => q(s).type === 'checkbox' ? q(s).checked : q(s).value);
  const setVals = v => IDS.forEach((s, i) => { if (q(s).type === 'checkbox') q(s).checked = v[i]; else q(s).value = v[i]; });
  const opts = () => ({ part: q('#iP').value === 'all' ? 'all' : +q('#iP').value, mode: q('#iM').value, clean: q('#iC').checked, ts: q('#iTs').value.split('/').map(Number), shift: q('#iS').value || 'auto', from: +q('#iA').value || 0, to: +q('#iB').value, tempo: +q('#iTe').value || null });
  const fillShift = () => { const s = q('#iS'), cur = s.value || 'auto', fits = new Set(res ? res.fits : []); let h = '<option value="auto">Automático (recomendado)</option>'; for (let k = 24; k >= -24; k--) h += `<option value="${k}">${shLbl(k)}${fits.has(k) ? ' · cabe entera' : ''}</option>`; s.innerHTML = h; s.value = cur; };
  const ranges = () => { let full; try { full = OQImport.build(src, { ...opts(), shift: 'auto', from: null, to: null }); } catch (x) { E.textContent = x.message; return false; } const o = Array.from({ length: full.total }, (_, i) => `<option value="${i}">${i + 1}</option>`).join(''); q('#iA').innerHTML = o; q('#iB').innerHTML = o; q('#iA').value = '0'; q('#iB').value = String(Math.min(full.total - 1, 99)); return true; };
  const edOff = () => { if (ed) { ed.off(); ed = null; } q('#iEd').setAttribute('aria-pressed', 'false'); q('#iEd').textContent = 'Corregir notas'; };
  const draw = () => { if (!res) return; if (ed) ed.draw(); else renderScore(q('#iSc'), { bars: res.bars, ts: res.ts, key: res.key }); };
  const compute = () => { stopHear(); edOff(); E.textContent = ''; try { res = OQImport.build(src, opts()); res.bars = parseSong(res.n); } catch (x) { res = null; E.textContent = x.user ? x.message : 'No se pudo convertir: ' + x.message; q('#iSave').disabled = true; q('#iSc').innerHTML = ''; return; }
    q('#iSave').disabled = false; fillShift(); prevVals = vals();
    q('#iInfo').textContent = `${res.notes} notas · compases ${res.from + 1} a ${res.to + 1} de ${res.total} · de ${nameOf(PM(res.lo))} a ${nameOf(PM(res.hi))} · ${res.ts.join('/')} · ${res.fifths ? Math.abs(res.fifths) + (res.fifths > 0 ? ' ♯' : ' ♭') : 'sin alteraciones'}${q('#iS').value === 'auto' ? ' · transporte: ' + shLbl(res.shift).toLowerCase() : ''}`;
    q('#iW').innerHTML = res.warns.map(w => `<li>${esc(w)}</li>`).join(''); draw(); };
  /* si ya has corregido notas, cambiar una opción las vuelve a sacar del archivo: se pregunta antes */
  const guard = f => () => { if (res && res.edited && !confirm('Si cambias esto, la partitura se vuelve a sacar del archivo y se pierden las notas que has corregido. ¿Seguir?')) { setVals(prevVals); return; } f(); };
  const retempo = () => { if (!src.audio) return; const t = clamp(Math.round(+q('#iTe').value || src.tempo), 40, 200); q('#iTe').value = t; src.tempo = t; src.parts[0].notes = OQAudio.toBeats(src.audio.notes, t); };
  const tsOpts = ts => { const l = [[2, 4], [3, 4], [4, 4], [6, 8], [3, 8], [12, 8], [2, 2]]; if (!l.some(x => x[0] === ts[0] && x[1] === ts[1])) l.unshift(ts); q('#iTs').innerHTML = l.map(x => `<option>${x.join('/')}</option>`).join(''); q('#iTs').value = ts.join('/'); };
  const show = s => { src = s; q('#iT').value = src.title; q('#iTe').value = clamp(Math.round(src.tempo), 40, 200); tsOpts(src.ts); if (src.audio) retempo();
    q('#iP').innerHTML = src.parts.map((p, i) => `<option value="${i}"${p.drum ? ' disabled' : ''}>${esc(p.name)} · ${p.notes.length} notas</option>`).join('') + (src.parts.filter(p => !p.drum && !p.hand).length > 1 ? '<option value="all">Todas juntas</option>' : '');
    q('#iP').value = String(src.best); q('#iM').value = 'linea'; q('#iC').checked = true; q('#iS').innerHTML = '<option value="auto">Automático (recomendado)</option>'; q('#iS').value = 'auto'; if (!ranges()) return; q('#iBox').hidden = false; compute(); };
  const load = async f => { stopHear(); q('#iBox').hidden = true; if (!f) return;
    if (!/\.(mid|midi|kar|rmi|musicxml|xml|mxl)$/i.test(f.name) && ((/^audio\//.test(f.type) && !/midi/i.test(f.type)) || /\.(mp3|wav|ogg|oga|m4a|aac|flac|opus|webm|weba)$/i.test(f.name))) { if (pre.onAudio) pre.onAudio(f); return; }
    E.textContent = 'Leyendo…'; let s; try { s = await OQImport.read(f); } catch (x) { E.textContent = x && x.user ? x.message : 'No se pudo leer el archivo. ¿Es un MIDI o un MusicXML?'; return; } E.textContent = ''; res = null; show(s); };
  q('#iBack').onclick = () => { stopHear(); onBack(); };
  if (!fromAudio) { q('#iPick').onclick = () => q('#iF').click(); q('#iF').onchange = e => load(e.target.files[0]); q('#iEar').onclick = () => { stopHear(); pre.onAudio && pre.onAudio(null); };
    const dz = q('#iDrop'); dz.ondragover = e => { e.preventDefault(); dz.classList.add('over'); }; dz.ondragleave = () => dz.classList.remove('over'); dz.ondrop = e => { e.preventDefault(); dz.classList.remove('over'); const f = e.dataTransfer && e.dataTransfer.files[0]; if (f) load(f); }; }
  q('#iP').onchange = guard(() => { q('#iS').value = 'auto'; if (ranges()) compute(); }); q('#iM').onchange = guard(() => { if (ranges()) compute(); }); q('#iC').onchange = guard(() => { if (ranges()) compute(); });
  q('#iTs').onchange = guard(() => { if (ranges()) compute(); }); q('#iS').onchange = guard(compute);
  q('#iTe').onchange = guard(() => { if (src.audio) { retempo(); if (ranges()) compute(); } else compute(); });
  $$('[data-tm]', el).forEach(b => b.onclick = guard(() => { q('#iTe').value = clamp(Math.round(+q('#iTe').value * +b.dataset.tm), 40, 200); retempo(); if (ranges()) compute(); }));
  q('#iA').onchange = guard(() => { if (+q('#iA').value > +q('#iB').value) q('#iB').value = q('#iA').value; compute(); }); q('#iB').onchange = guard(() => { if (+q('#iB').value < +q('#iA').value) q('#iA').value = q('#iB').value; compute(); });
  q('#iHear').onclick = () => { if (sp) { stopHear(); return; } if (!res) return; const flat = res.bars.flat(), pl = plays(flat), ch = {}, a = ac(), spb = 60 / (+q('#iTe').value || res.tempo); pl.forEach(x => ch[x.i] = x.beats); let t = a.currentTime + .1; flat.forEach((n, i) => { if (!n.rest && !n.cont) tone(n.midi, t, ch[i] * spb * .92); t += n.beats * spb; }); const end = t; q('#iHear').textContent = 'Parar'; const tick = () => { if (ac().currentTime < end) sp = requestAnimationFrame(tick); else stopHear(); }; sp = requestAnimationFrame(tick); };
  q('#iEd').onclick = () => { if (!res) return; if (ed) { edOff(); draw(); return; } stopHear(); const song = { n: res.n, ts: res.ts, key: res.key };
    ed = noteEditor(q('#iTools'), q('#iSc'), song, n => { res.n = n; res.bars = parseSong(n); res.edited = true; }); q('#iEd').setAttribute('aria-pressed', 'true'); q('#iEd').textContent = 'Dejar de corregir'; };
  q('#iSave').onclick = () => { if (!res) return; stopHear(); const s = { id: 'p' + Date.now().toString(36), t: q('#iT').value.trim().slice(0, 80) || src.title || 'Canción importada', n: res.n, ts: res.ts, key: res.key, tempo: clamp(+q('#iTe').value || res.tempo, 40, 200), src: src.kind }; st.propias.push(s); if (!save()) { st.propias.pop(); E.textContent = 'No queda espacio en el navegador para guardar la canción. Prueba con un fragmento más corto o borra alguna canción tuya.'; return; } edOff(); toast('Canción guardada'); onSaved(s.id); };
  const ro = new ResizeObserver(() => { if (res && !q('#iBox').hidden) draw(); }); ro.observe(q('#iSc'));
  if (fromAudio) show(pre.src);
  return () => { stopHear(); edOff(); ro.disconnect(); }; }

/* ---------- Sacar de oído: escuchar una grabación despacio, en bucle, viendo qué nota suena; y pasarla a partitura ---------- */
const EAR = { file: null, name: '', buf: null, an: null, mono: null, poly: null, url: '', A: null, B: null, loop: false, speed: 100, shift: 'auto', t: 0 };
const fmtT = s => { s = Math.max(0, s || 0); const m = Math.floor(s / 60), x = s - 60 * m; return m + ':' + (x < 10 ? '0' : '') + x.toFixed(1).replace('.', ','); };
const BLACK = [1, 3, 6, 8, 10];
/* transporte para que la grabación caiga en la ocarina: el que más tiempo deja dentro, con menos alteraciones y moviendo poco */
function earShift(ns) { if (!ns.length) return 0; let best = 0, bv = -1e9; for (let k = -36; k <= 36; k++) { let inT = 0, bl = 0; ns.forEach(n => { const m = n.midi + k; if (m >= 69 && m <= 89) inT += n.d; if (BLACK.includes(((m % 12) + 12) % 12)) bl += n.d; }); const v = inT * 10 - bl * 2 - Math.abs(k) * .01 - (k % 12 ? .05 : 0); if (v > bv) { bv = v; best = k; } } return best; }
function earView(el, nav, file) { let au = null, raf = 0, rec = null, recT = 0, micOff = null, drag = null, prog = '', busy = false, meM = null;
  el.innerHTML = `<button class="ghost" id="eBack">← Canciones</button><h1>Sacar de oído</h1>
    <p class="mut">Abre una grabación o graba con el micrófono. Escúchala más despacio sin que cambie el tono, repite un trozo en bucle y mira qué nota suena en cada momento y cómo se toca. Cuando la tengas, pásala a partitura y corrígela.</p>
    <div class="drop" id="eDrop"><b>Arrastra aquí el audio</b><div class="row" style="justify-content:center"><button class="btn" id="ePick" type="button">Elegir audio</button><button class="btn" id="eRec" type="button">Grabar con el micrófono</button></div><input type="file" id="eF" accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac,.opus,.webm" hidden><span class="small">MP3, WAV, OGG, M4A, FLAC… Funciona mejor con un solo instrumento o una voz (una flauta, una ocarina, silbando, cantando). El audio no sale de este navegador.</span></div>
    <p class="err" id="eE" aria-live="polite"></p><p class="small" id="eProg" aria-live="polite"></p>
    <div id="eBox" hidden>
     <div class="card ear"><div class="ear-head"><b id="eName"></b><span class="small" id="eMeta"></span></div>
      <canvas id="eRoll" class="ear-roll" aria-label="Notas de la grabación: arrastra para elegir un trozo, toca para ir a ese momento"></canvas>
      <canvas id="eOver" class="ear-over" aria-label="Toda la grabación: toca para ir a ese momento"></canvas>
      <div class="row ear-ctl"><button class="big" id="ePlay">Reproducir</button><button class="btn" id="eBack5" title="Atrás 3 segundos">−3 s</button><button class="btn" id="eHome" title="Al principio del trozo">Al principio</button><span class="ear-time" id="eTime">0:00,0</span></div>
      <div class="ear-grid">
       <label><span>Velocidad: <b id="eSpV">100 %</b></span><input type="range" id="eSp" min="25" max="100" step="5" value="100" aria-label="Velocidad"><span class="small">El tono no cambia.</span></label>
       <div><span class="lbl">Repetir un trozo (A–B)</span><div class="row"><button class="btn" id="eA">Marcar A</button><button class="btn" id="eB">Marcar B</button><button class="btn" id="eLoop" aria-pressed="false">Repetir</button><button class="ghost" id="eClr">Quitar</button></div><span class="small" id="eAB">También puedes arrastrar sobre las notas.</span></div>
       <label>Transportar a tu ocarina<select id="eSh"></select><span class="small" id="eShI"></span></label>
      </div></div>
     <div class="pair"><div><p class="eyebrow">Suena ahora</p><div class="target"><b id="eN">–</b><span id="eN2"></span></div><p class="small" id="eH"></p>
       <label class="row" style="font-weight:400"><input type="checkbox" id="eMe"> Escucharme también (mejor con auriculares)</label><p class="ear-me" id="eMeL" aria-live="polite"></p></div><div id="eOca">${oca([])}</div></div>
     <div class="card"><b>Pasar a partitura</b><p class="small" id="eCI" style="margin:4px 0 10px"></p>
      <div class="imp-grid"><label>Tipo de grabación<select id="eMode"><option value="mono">Un instrumento o una voz (rápido)</option><option value="poly">Con acompañamiento (Basic Pitch, más lento)</option></select></label></div>
      <div class="row"><button class="big" id="eConv">Pasar a partitura</button></div></div>
    </div>`;
  const q = s => $(s, el), E = q('#eE'), P2 = q('#eProg');
  const notesNow = () => (EAR.mono ? EAR.mono.notes : []);
  const shift = () => EAR.shift === 'auto' ? earShift(notesNow()) : +EAR.shift;
  /* colores del tema ya resueltos (las variables usan light-dark(), que el canvas no entiende) */
  const probe = document.createElement('i'); probe.hidden = true; el.appendChild(probe); let pal = {}, palT = 0;
  const css = n => { const now = performance.now(); if (now - palT > 1000) { pal = {}; palT = now; } if (!pal[n]) { probe.style.color = `var(${n})`; pal[n] = getComputedStyle(probe).color; } return pal[n]; };
  const cur = () => au ? au.currentTime : EAR.t;
  const fillSh = () => { const a = earShift(notesNow()), lbl = k => !k ? 'Sin transportar' : (k > 0 ? '+' : '−') + Math.abs(k) + (Math.abs(k) % 12 ? ' semitonos' : Math.abs(k) === 12 ? ' (una octava)' : ' (dos octavas)');
    let h = `<option value="auto">Automático (${lbl(a).toLowerCase()})</option>`; for (let k = 36; k >= -36; k--) h += `<option value="${k}">${lbl(k)}</option>`; q('#eSh').innerHTML = h; q('#eSh').value = String(EAR.shift);
    const s = shift(), ns = notesNow(), out = ns.filter(n => n.midi + s < 69 || n.midi + s > 89).length; q('#eShI').textContent = !ns.length ? '' : out ? out + (out === 1 ? ' nota queda' : ' notas quedan') + ' fuera de la ocarina (en ámbar).' : 'Todas las notas caben en la ocarina.'; };
  const abText = () => { const a = EAR.A, b = EAR.B; q('#eAB').textContent = a != null && b != null ? `Trozo de ${fmtT(a)} a ${fmtT(b)}${EAR.loop ? ' · se repite' : ''}` : a != null ? 'A en ' + fmtT(a) + '. Marca B donde acaba el trozo.' : 'También puedes arrastrar sobre las notas.'; q('#eLoop').setAttribute('aria-pressed', String(EAR.loop)); q('#eLoop').disabled = !(a != null && b != null);
    const ns = notesNow(), sel = a != null && b != null; q('#eCI').textContent = (sel ? `Se pasa el trozo A–B (${fmtT(a)} a ${fmtT(b)}).` : 'Se pasa toda la grabación; para pasar solo un trozo, márcalo con A y B.') + (EAR.mono ? ` He oído ${ns.length} notas${EAR.mono.tune ? `; la grabación está ${Math.abs(EAR.mono.tune)} cents ${EAR.mono.tune > 0 ? 'alta' : 'baja'} y lo he corregido` : ''}.` : ''); };
  /* --- dibujo: una ventana de 10 s que sigue la reproducción, con las notas (ya transportadas) y la curva de altura --- */
  const WS = () => Math.min(10, Math.max(2, EAR.buf ? EAR.buf.duration : 10)); let vs = 0;
  const yRange = () => { const s = shift(), ns = notesNow(); if (!ns.length) return [67, 91]; let lo = 200, hi = 0; ns.forEach(n => { lo = Math.min(lo, n.midi + s); hi = Math.max(hi, n.midi + s); }); lo -= 2; hi += 2; if (hi - lo < 14) { const c = (lo + hi) / 2; lo = Math.round(c - 7); hi = lo + 14; } return [Math.max(lo, 21), Math.min(hi, 120)]; };
  const fit = cv => { const r = cv.getBoundingClientRect(), d = devicePixelRatio || 1, w = Math.max(1, Math.round(r.width * d)), h = Math.max(1, Math.round(r.height * d)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } return [w, h, d]; };
  const drawAll = () => { if (!EAR.buf) return; const cv = q('#eRoll'), g = cv.getContext('2d'), [W, H, d] = fit(cv), dur = EAR.buf.duration, ws = WS(), t = cur();
    if (t < vs + ws * .1 || t > vs + ws * .8) vs = Math.max(0, Math.min(dur - ws, t - ws * .25));
    const s = shift(), [lo, hi] = yRange(), xOf = x => (x - vs) / ws * W, yOf2 = m => H - (m - lo + .5) / (hi - lo + 1) * H, rh = H / (hi - lo + 1);
    const cy = css('--cyan'), tx = css('--text-3'), bd = css('--border'), wn = css('--warn'), bgc = css('--cyan-bg'), tx1 = css('--text');
    g.clearRect(0, 0, W, H);
    /* franja de la ocarina y líneas en cada Do */
    g.fillStyle = bgc; g.globalAlpha = .35; g.fillRect(0, yOf2(89) - rh / 2, W, (89 - 69 + 1) * rh); g.globalAlpha = 1;
    g.font = `${11 * d}px Figtree, sans-serif`; g.textBaseline = 'middle';
    for (let m = lo; m <= hi; m++) if (m % 12 === 0) { const y = yOf2(m); g.strokeStyle = bd; g.lineWidth = d; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); g.fillStyle = tx; g.fillText(nameOf(PM(m)), 4 * d, y - 7 * d); }
    /* trozo A–B */
    if (EAR.A != null) { const a = xOf(EAR.A), b = EAR.B != null ? xOf(EAR.B) : a + 2 * d; g.fillStyle = cy; g.globalAlpha = .12; g.fillRect(a, 0, b - a, H); g.globalAlpha = .8; g.fillRect(a, 0, 2 * d, H); if (EAR.B != null) g.fillRect(b - 2 * d, 0, 2 * d, H); g.globalAlpha = 1; }
    if (drag && drag.moved) { const a = xOf(Math.min(drag.t0, drag.t1)), b = xOf(Math.max(drag.t0, drag.t1)); g.fillStyle = cy; g.globalAlpha = .18; g.fillRect(a, 0, b - a, H); g.globalAlpha = 1; }
    /* curva de altura */
    const an = EAR.an; if (an) { g.fillStyle = tx; g.globalAlpha = .5; const i0 = Math.max(0, Math.floor(vs / an.hop)), i1 = Math.min(an.n - 1, Math.ceil((vs + ws) / an.hop)), tune = EAR.mono ? EAR.mono.tune / 100 : 0;
      for (let i = i0; i <= i1; i++) { if (!an.f0[i] || an.ap[i] > .35) continue; const m = an.f0[i] - tune + s; if (m < lo - .5 || m > hi + .5) continue; g.fillRect(xOf(i * an.hop), yOf2(m) - d, Math.max(d, an.hop / ws * W), 2 * d); } g.globalAlpha = 1; }
    /* notas */
    notesNow().forEach(n => { if (n.t + n.d < vs || n.t > vs + ws) return; const m = n.midi + s, x = xOf(n.t), w = Math.max(2 * d, n.d / ws * W - d), y = yOf2(m) - rh * .42, on = t >= n.t && t < n.t + n.d;
      g.fillStyle = m < 69 || m > 89 ? wn : cy; g.globalAlpha = on ? 1 : .7; g.beginPath(); (g.roundRect ? g.roundRect(x, y, w, rh * .84, Math.min(4 * d, rh * .4)) : g.rect(x, y, w, rh * .84)); g.fill(); g.globalAlpha = 1;
      if (w > 30 * d && rh > 9 * d) { g.fillStyle = css('--on-cyan'); g.font = `500 ${Math.min(11 * d, rh * .7)}px Figtree, sans-serif`; g.fillText(nameOf(PM(m)), x + 4 * d, yOf2(m)); } });
    /* posición */
    const px = xOf(t); g.fillStyle = tx1; g.fillRect(px - d, 0, 2 * d, H);
    /* vista general */
    const ov = q('#eOver'), o = ov.getContext('2d'), [OW, OH] = fit(ov); o.clearRect(0, 0, OW, OH); o.fillStyle = css('--surface-2'); o.fillRect(0, 0, OW, OH);
    if (an) { o.fillStyle = tx; o.globalAlpha = .6; const st2 = Math.max(1, Math.floor(an.n / OW)); for (let x = 0; x < OW; x++) { const i = Math.floor(x / OW * an.n); let mx = -120; for (let k = i; k < Math.min(an.n, i + st2); k++) mx = Math.max(mx, an.db[k]); const hh = Math.max(0, (mx + 60) / 60) * OH; o.fillRect(x, (OH - hh) / 2, 1, hh); } o.globalAlpha = 1; }
    o.strokeStyle = cy; o.lineWidth = d; o.strokeRect(vs / dur * OW, d / 2, ws / dur * OW, OH - d);
    if (EAR.A != null && EAR.B != null) { o.fillStyle = cy; o.globalAlpha = .3; o.fillRect(EAR.A / dur * OW, 0, (EAR.B - EAR.A) / dur * OW, OH); o.globalAlpha = 1; }
    o.fillStyle = tx1; o.fillRect(t / dur * OW - d, 0, 2 * d, OH); };
  /* --- la nota que suena ahora y su digitación --- */
  let lastN = undefined;
  const nowNote = () => { const t = cur(), n = notesNow().find(x => t >= x.t && t < x.t + x.d); return n ? n.midi + shift() : null; };
  const showNow = () => { const m = nowNote(); if (m !== lastN) { lastN = m; const s = shift();
      if (m == null) { q('#eN').textContent = '–'; q('#eN2').textContent = ''; q('#eH').textContent = ''; setOca(q('#eOca'), []); }
      else { q('#eN').textContent = nameOf(PM(m)); q('#eN2').textContent = s ? 'en la grabación, ' + nameOf(PM(m - s)) : ''; const ok = m >= 69 && m <= 89; q('#eH').textContent = ok ? holesText(m) : 'No cabe en tu ocarina: transporta o tócala una octava ' + (m > 89 ? 'más grave.' : 'más aguda.'); setOca(q('#eOca'), ok ? FING[m] : []); } }
    q('#eTime').textContent = fmtT(cur()) + ' / ' + fmtT(EAR.buf ? EAR.buf.duration : 0); meShow(); };
  const meShow = () => { const L = q('#eMeL'); if (!micOff) { L.textContent = ''; return; } const t = lastN; if (meM == null) { L.textContent = 'Te escucho…'; L.className = 'ear-me'; return; } const r = Math.round(meM); L.textContent = 'Tú: ' + nameOf(PM(r)) + (t != null ? (r === t ? ' ✓' : ' · tiene que sonar ' + nameOf(PM(t))) : ''); L.className = 'ear-me' + (t != null && r === t ? ' ok' : ''); };
  const tick = () => { raf = requestAnimationFrame(tick); if (au && EAR.loop && EAR.A != null && EAR.B != null && !au.paused && au.currentTime >= EAR.B) au.currentTime = EAR.A; if (au) EAR.t = au.currentTime; drawAll(); showNow(); };
  /* --- reproducción --- */
  const mkAudio = () => { if (au) { au.pause(); au = null; } if (!EAR.url) return; au = new Audio(EAR.url); au.preload = 'auto'; ['preservesPitch', 'mozPreservesPitch', 'webkitPreservesPitch'].forEach(k => { if (k in au) au[k] = true; }); au.playbackRate = EAR.speed / 100; au.currentTime = EAR.t || 0;
    au.onended = () => { q('#ePlay').textContent = 'Reproducir'; if (EAR.loop && EAR.A != null) { au.currentTime = EAR.A; au.play(); q('#ePlay').textContent = 'Pausa'; } }; au.onpause = () => { if (!au.ended) q('#ePlay').textContent = 'Reproducir'; }; au.onplay = () => q('#ePlay').textContent = 'Pausa'; };
  const seek = t => { t = clamp(t, 0, EAR.buf ? EAR.buf.duration - .01 : 0); EAR.t = t; if (au) au.currentTime = t; };
  const play = () => { if (!au) return; if (au.paused) { hush(); if (EAR.loop && EAR.A != null && EAR.B != null && (au.currentTime < EAR.A || au.currentTime >= EAR.B)) au.currentTime = EAR.A; au.playbackRate = EAR.speed / 100; au.play().catch(() => {}); } else au.pause(); };
  /* --- cargar y analizar --- */
  const reset = () => { if (EAR.url) URL.revokeObjectURL(EAR.url); Object.assign(EAR, { file: null, name: '', buf: null, an: null, mono: null, poly: null, url: '', A: null, B: null, loop: false, shift: 'auto', t: 0 }); };
  const load = async f => { if (!f || busy) return; busy = true; E.textContent = ''; q('#eBox').hidden = true; if (au) { au.pause(); au = null; } reset();
    try { P2.textContent = 'Leyendo el audio…'; const buf = await OQAudio.decode(ac(), f); EAR.file = f; EAR.name = f.name.replace(/\.[^.]+$/, '') || 'Grabación'; EAR.buf = buf; EAR.url = URL.createObjectURL(f);
      EAR.an = await OQAudio.analyze(buf, p => P2.textContent = 'Buscando las notas… ' + Math.round(p * 100) + ' %'); EAR.mono = OQAudio.notes(EAR.an); P2.textContent = '';
      if (!EAR.mono.notes.length) E.textContent = 'No he encontrado notas claras en el audio. ¿Es muy bajo o tiene mucho ruido? Si tiene acompañamiento, prueba «Con acompañamiento» al pasarlo a partitura.';
      ready(); } catch (x) { reset(); P2.textContent = ''; E.textContent = x && x.user ? x.message : 'No se pudo abrir el audio: ' + (x && x.message || x); }
    busy = false; };
  const ready = () => { q('#eBox').hidden = false; q('#eName').textContent = EAR.name; q('#eMeta').textContent = ' · ' + fmtT(EAR.buf.duration).replace(/,\d$/, '') + (EAR.mono ? ' · ' + EAR.mono.notes.length + ' notas' : '');
    q('#eSp').value = EAR.speed; q('#eSpV').textContent = EAR.speed + ' %'; mkAudio(); fillSh(); abText(); lastN = undefined; if (!raf) raf = requestAnimationFrame(tick); };
  /* --- grabar con el micrófono --- */
  const recStop = () => { if (rec && rec.state !== 'inactive') rec.stop(); };
  q('#eRec').onclick = async () => { if (rec) { recStop(); return; } if (busy) return; E.textContent = '';
    if (typeof MediaRecorder === 'undefined') { E.textContent = 'Este navegador no puede grabar audio. Graba con otra aplicación y abre aquí el archivo.'; return; }
    const ok = await micStart(); if (!ok) { E.textContent = micMsg(); return; } if (au) au.pause();
    const chunks = []; try { rec = new MediaRecorder(mic.stream); } catch (x) { E.textContent = 'No se pudo empezar a grabar.'; return; }
    const t0 = Date.now(); rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    rec.onstop = () => { clearInterval(recT); const type = rec.mimeType || 'audio/webm', d = new Date(); rec = null; q('#eRec').textContent = 'Grabar con el micrófono'; q('#eRec').classList.remove('rec'); if (!mic.subs.size) micStop();
      if (!chunks.length) { E.textContent = 'La grabación está vacía.'; return; } const ext = /ogg/.test(type) ? 'ogg' : /mp4/.test(type) ? 'm4a' : 'webm';
      load(new File(chunks, `Grabación ${d.getHours()}h${String(d.getMinutes()).padStart(2, '0')}.${ext}`, { type })); };
    rec.start(250); q('#eRec').classList.add('rec'); const upd = () => { const s = (Date.now() - t0) / 1000; q('#eRec').textContent = 'Parar (' + fmtT(s).replace(/,\d$/, '') + ')'; if (s >= 180) recStop(); }; upd(); recT = setInterval(upd, 250); };
  /* --- controles --- */
  q('#eBack').onclick = () => nav.back(); q('#ePick').onclick = () => q('#eF').click(); q('#eF').onchange = e => load(e.target.files[0]);
  const dz = q('#eDrop'); dz.ondragover = e => { e.preventDefault(); dz.classList.add('over'); }; dz.ondragleave = () => dz.classList.remove('over'); dz.ondrop = e => { e.preventDefault(); dz.classList.remove('over'); const f = e.dataTransfer && e.dataTransfer.files[0]; if (f) load(f); };
  q('#ePlay').onclick = play; q('#eBack5').onclick = () => seek(cur() - 3); q('#eHome').onclick = () => seek(EAR.A != null ? EAR.A : 0);
  q('#eSp').oninput = e => { EAR.speed = +e.target.value; q('#eSpV').textContent = EAR.speed + ' %'; if (au) au.playbackRate = EAR.speed / 100; };
  q('#eA').onclick = () => { EAR.A = cur(); if (EAR.B != null && EAR.B <= EAR.A + .1) EAR.B = null; abText(); };
  q('#eB').onclick = () => { const t = cur(); if (EAR.A == null || t <= EAR.A + .1) { toast('Marca primero A, antes de B'); return; } EAR.B = t; EAR.loop = true; abText(); };
  q('#eLoop').onclick = () => { EAR.loop = !EAR.loop; abText(); }; q('#eClr').onclick = () => { EAR.A = EAR.B = null; EAR.loop = false; abText(); };
  q('#eSh').onchange = e => { EAR.shift = e.target.value === 'auto' ? 'auto' : +e.target.value; lastN = undefined; fillSh(); };
  const tAt = (cv, e, full) => { const r = cv.getBoundingClientRect(), x = clamp((e.clientX - r.left) / r.width, 0, 1); return full ? x * EAR.buf.duration : vs + x * WS(); };
  const roll = q('#eRoll');
  roll.onpointerdown = e => { if (!EAR.buf) return; roll.setPointerCapture(e.pointerId); drag = { t0: tAt(roll, e), t1: tAt(roll, e), moved: false, x: e.clientX }; };
  roll.onpointermove = e => { if (!drag) return; drag.t1 = tAt(roll, e); if (Math.abs(e.clientX - drag.x) > 6) drag.moved = true; };
  roll.onpointerup = e => { if (!drag) return; const d = drag; drag = null; if (d.moved && Math.abs(d.t1 - d.t0) > .15) { EAR.A = Math.max(0, Math.min(d.t0, d.t1)); EAR.B = Math.min(EAR.buf.duration, Math.max(d.t0, d.t1)); EAR.loop = true; abText(); seek(EAR.A); } else seek(d.t0); };
  roll.onpointercancel = () => { drag = null; };
  q('#eOver').onclick = e => { if (EAR.buf) seek(tAt(q('#eOver'), e, true)); };
  q('#eMe').onchange = async e => { if (e.target.checked) { const ok = await micStart(); if (!ok) { e.target.checked = false; E.textContent = micMsg(); return; } meM = null; micOff = listen(m => { meM = m; }); } else { if (micOff) micOff(); micOff = null; meM = null; } meShow(); };
  q('#eConv').onclick = async () => { if (!EAR.buf || busy) return; E.textContent = ''; if (au) au.pause(); const mode = q('#eMode').value; let ns;
    if (mode === 'poly') { if (!EAR.poly) { busy = true; q('#eConv').disabled = true; try { EAR.poly = await OQAudio.polyphonic(EAR.buf, p => P2.textContent = 'Basic Pitch está escuchando la grabación… ' + Math.round(p * 100) + ' % (puede tardar un rato)', EAR.an); } catch (x) { E.textContent = x && x.user ? x.message : 'Basic Pitch no ha podido analizar el audio: ' + (x && x.message || x); } busy = false; q('#eConv').disabled = false; P2.textContent = ''; if (!EAR.poly) return; } ns = EAR.poly; }
    else ns = notesNow();
    const a = EAR.A != null && EAR.B != null ? EAR.A : 0, b = EAR.A != null && EAR.B != null ? EAR.B : EAR.buf.duration;
    ns = ns.filter(n => n.t + n.d > a + .03 && n.t < b - .03).map(n => { const t = Math.max(n.t, a); return { t: t - a, d: Math.min(n.t + n.d, b) - t, midi: n.midi }; }).filter(n => n.d > .03);
    if (ns.length < 2) { E.textContent = 'En ese trozo no hay notas suficientes.'; return; }
    const tp = OQAudio.tempo(ns); nav.convert(OQAudio.source(EAR.name + (EAR.A != null && EAR.B != null ? ' (' + fmtT(a).replace(/,\d$/, '') + '–' + fmtT(b).replace(/,\d$/, '') + ')' : ''), ns, tp.bpm, { poly: mode === 'poly' })); };
  const ro = new ResizeObserver(() => drawAll()); ro.observe(roll);
  if (file) load(file); else if (EAR.buf) ready();
  return () => { cancelAnimationFrame(raf); raf = 0; ro.disconnect(); if (au) { EAR.t = au.currentTime; au.pause(); au = null; } recStop(); clearInterval(recT); if (micOff) { micOff(); micOff = null; } }; }

/* ---------- tablatura: cada nota con su digitación dibujada y el nombre debajo (como en las webs de tabs) ---------- */
function tabOca(m) { const c = new Set(FING[m] || []), h = (k, [x, y, r]) => `<circle class="h${c.has(k) ? ' on' : ''}" cx="${x}" cy="${y}" r="${r < 10 ? r + 6 : r + 8}"/>`;
  return `<svg viewBox="16 40 492 250" class="toca" aria-hidden="true"><path class="body" d="M118 150h64v62a10 10 0 0 1-10 10h-44a10 10 0 0 1-10-10z"/><path class="body" d="M26 120C26 72 120 52 262 52S498 72 498 120 404 178 262 178 26 166 26 120Z"/>${Object.entries(HOLES).map(([k, v]) => h(k, v)).join('')}${Object.entries(THUMB).map(([k, v]) => h(k, v)).join('')}</svg>`; }
const durLbl = beats => { const d = DORD.find(k => LEN[k] === Math.round(beats * 4)); return d ? { g: DGLY[d], t: DNAME[d] } : { g: '', t: String(beats).replace('.', ',') + ' tiempos' }; };
/* la canción entera en tablatura, compás a compás; las notas ligadas van en una sola tarjeta */
function renderTab(el, song) { const flat = song.bars.flat(), pl = plays(flat), at = {}; pl.forEach(p => at[p.i] = p); let i0 = 0, h = '<div class="tab">';
  song.bars.forEach(b => { h += '<div class="tbar">'; b.forEach(n => { const i = i0++, p = at[i];
    if (n.rest) { const d = durLbl(n.beats); h += `<span class="trest" title="Silencio: ${esc(d.t.toLowerCase())}"><b>Silencio</b><span class="gly">${{ w: '𝄻', hd: '𝄼', h: '𝄼', qd: '𝄽', q: '𝄽', ed: '𝄾', e: '𝄾', s: '𝄿' }[n.d] || '𝄽'}</span></span>`; return; }
    if (!p) return; const d = durLbl(p.beats);
    h += `<button class="nt tcard" data-i="${i}" data-last="${p.last}" aria-label="${esc(nameOf(n))}, ${esc(d.t.toLowerCase())}" title="${esc(d.t)}">${tabOca(n.midi)}<b>${esc(nameOf(n))}</b><small class="gly">${d.g}</small></button>`; }); h += '</div>'; });
  el.innerHTML = h + '</div>'; }

/* ---------- Pegar notas: listas de notas en texto, sin octava ni ritmo (como en muchas webs de tabs) ---------- */
const SOLF = { do: 0, re: 2, mi: 4, fa: 5, sol: 7, la: 9, si: 11, ti: 11 };
/* lee el texto: cada línea con notas es una frase; quita números de línea, viñetas y guiones.
   Notas: C–B o Do-Re-Mi, con #/♯ o b/♭, mayúsculas o minúsculas; con octava (C4, escrita) se respeta; ' o ^ detrás = una octava más aguda */
function parseNoteText(txt) {
  const NOTE = "(sol|do|re|mi|fa|la|si|ti|[a-g])(##|#|bb|b)?(\\d)?(['^]*)", one = new RegExp('^' + NOTE, 'i'), all = new RegExp('^(?:' + NOTE + ')+$', 'i');
  const lines = [], bad = [];
  String(txt || '').replace(/[♯＃]/g, '#').replace(/♭/g, 'b').replace(/\r/g, '').split('\n').forEach(raw => {
    let s = raw.replace(/^\s*[•·*>•\-–—]+\s*/, '').replace(/^\s*\d+\s*[.):\-–]?\s*(?=[a-zA-Z]|$)/, '');
    const toks = s.split(/[\s,;|\/\-–—()\[\]{}]+/).filter(Boolean), notes = [];
    toks.forEach(tk => { if (!all.test(tk)) { bad.push(tk); return; } let r = tk;
      while (r) { const m = one.exec(r); const nm = m[1].toLowerCase(), base = nm.length > 1 ? SOLF[nm] : PC[nm.toUpperCase()], acc = m[2] ? (m[2][0] === '#' ? m[2].length : -m[2].length) : 0;
        notes.push({ pc: base + acc, sp: Math.sign(acc), oct: m[3] != null ? +m[3] : null, up: (m[4] || '').length, src: m[0] }); r = r.slice(m[0].length); } });
    if (notes.length) lines.push(notes); });
  return { lines, bad: [...new Set(bad)].slice(0, 12) };
}
/* alturas: cada nota en la octava más cercana a la anterior (o la que traiga escrita); los cambios a mano mueven esa nota y,
   con ella, todas las que siguen; luego se encaja en el rango de la ocarina moviendo frases enteras */
function placeNotes(lines, ovr, oct) {
  const flat = []; lines.forEach((ln, li) => ln.forEach(n => flat.push({ ...n, li })));
  let prev = null; const recent = []; flat.forEach((n, i) => { let m;
    if (n.oct != null) m = 12 * (n.oct + 1) + n.pc + WR + 12 * (n.up || 0);
    else if (prev == null) m = n.pc + 12 * Math.round((79 - n.pc) / 12) + 12 * (n.up || 0);
    /* con ' o ^ la nota sube desde la anterior (una octava más por cada marca de más) */
    else if (n.up) { m = n.pc + 12 * Math.floor((prev - n.pc) / 12); while (m <= prev) m += 12; m += 12 * (n.up - 1); }
    else { m = n.pc + 12 * Math.round((prev - n.pc) / 12);
      /* a un tritono, arriba y abajo están igual de cerca: se elige el lado de las últimas notas */
      if (Math.abs(m - prev) === 6) { n.tri = true; const mean = recent.reduce((a, x) => a + x, 0) / recent.length, alt = m > prev ? m - 12 : m + 12; if (Math.abs(alt - mean) < Math.abs(m - mean)) m = alt; } }
    m += 12 * (ovr[i] || 0); n.midi = m; prev = m; recent.push(m); if (recent.length > 4) recent.shift(); });
  /* octava general: la que deja más notas dentro; luego la que pida el alumno */
  let best = 0, bv = -1; for (let k = -36; k <= 36; k += 12) { const v = flat.filter(n => n.midi + k >= 69 && n.midi + k <= 89).length - Math.abs(k) / 1000; if (v > bv) { bv = v; best = k; } }
  flat.forEach(n => n.midi += best + 12 * oct);
  /* frases (líneas) que se salen: entera una octava arriba o abajo si así cabe; si no, se parte por el salto más grande */
  let moved = 0; const fix = seg => { const lo = Math.min(...seg.map(n => n.midi)), hi = Math.max(...seg.map(n => n.midi)); if (lo >= 69 && hi <= 89) return;
    for (const k of hi > 89 ? [-12, -24, 12] : [12, 24, -12]) if (lo + k >= 69 && hi + k <= 89) { seg.forEach(n => { n.midi += k; n.moved = true; }); moved++; return; }
    if (seg.length === 1) { const n = seg[0]; while (n.midi < 69) n.midi += 12; while (n.midi > 89) n.midi -= 12; n.moved = true; moved++; return; }
    let cut = 1, big = -1; for (let i = 1; i < seg.length; i++) { const d = Math.abs(seg[i].midi - seg[i - 1].midi); if (d > big) { big = d; cut = i; } } fix(seg.slice(0, cut)); fix(seg.slice(cut)); };
  lines.forEach((_, li) => fix(flat.filter(n => n.li === li)));
  flat.forEach((n, i) => { const p = flat[i - 1]; n.doubt = !!p && p.li === n.li && (Math.abs(n.midi - p.midi) >= 6 || n.tri); });
  return { flat, moved };
}
const pName = n => nameOf(P(OQImport.spell(n.midi, 0, n.sp)));
const PASTE = { text: '', ovr: {}, oct: 0, rest: true, rhythm: 'negras', taps: null, sig: '', title: '', speed: 75, mic: false };
function pasteView(el, nav) { let parsed = null, placed = null, sel = -1, hp = 0, tap = null;
  el.innerHTML = `<button class="ghost" id="tBack">← Canciones</button><h1>Pegar notas</h1>
    <p class="mut">Pega las notas de una web de tabs o escríbelas: letras (C D E F G A B) o Do Re Mi, con # o ♯ y b o ♭, en mayúsculas o minúsculas. No hace falta la octava ni el ritmo: cada nota va a la octava más cercana a la anterior y todo se encaja en tu ocarina. Cada línea es una frase.</p>
    <div class="card"><div class="imp-grid"><label>Título<input id="tT" maxlength="80" placeholder="Mi canción"></label></div>
     <textarea id="tN" class="paste" aria-label="Notas" spellcheck="false" placeholder="1  C F G A G A Bb C D A&#10;2  A C# D E D&#10;3  Do Re Mi Fa Sol"></textarea>
     <p class="err" id="tE" aria-live="polite"></p></div>
    <div id="tBox" hidden class="stack" style="margin-top:12px">
     <div class="card"><div class="row" style="justify-content:space-between"><b id="tInfo"></b><div class="row"><button class="btn" id="tDn">Bajar todo una octava</button><button class="btn" id="tUp">Subir todo una octava</button><button class="btn" id="tHear">Escuchar</button></div></div>
      <ul class="warns" id="tW"></ul>
      <div id="tLines" class="tlines tab"></div>
      <div class="row tsel" id="tSel" hidden><span id="tSelN"></span><button class="btn" id="tSD">Esta nota una octava más grave</button><button class="btn" id="tSU">Esta nota una octava más aguda</button><span class="small">Las siguientes la acompañan.</span></div></div>
     <div class="card"><b>Ritmo</b>
      <div class="row" style="margin:8px 0" role="radiogroup" aria-label="Ritmo"><label class="row" style="font-weight:400"><input type="radio" name="tR" value="negras"> Todas negras (lo corriges luego)</label><label class="row" style="font-weight:400"><input type="radio" name="tR" value="marcar"> Marcar el ritmo</label></div>
      <label class="row" style="font-weight:400" id="tRestL"><input type="checkbox" id="tRest"> Silencio de negra al final de cada línea (para respirar)</label>
      <div id="tTap" hidden><p class="small" id="tTapI"></p>
       <div class="imp-grid" id="tTapO"><label id="tSpL">Velocidad de la grabación<select id="tSp"><option value="50">50 %</option><option value="75">75 %</option><option value="100">100 %</option></select></label></div>
       <label class="row" style="font-weight:400"><input type="checkbox" id="tMic"> Marcar tocando la ocarina (el micrófono oye cada nota; mejor con auriculares)</label>
       <div class="row" style="margin-top:10px"><button class="btn" id="tGo">Empezar a marcar</button><button class="ghost" id="tStop" hidden>Parar</button></div>
       <div class="tap-now" id="tNow" hidden><p class="eyebrow" id="tCnt"></p><div class="target"><b id="tCur">–</b><span id="tNext"></span></div><button class="tap-btn" id="tBtn" type="button">Pulsa aquí o la barra espaciadora al empezar cada nota</button></div>
       <p class="status" id="tSt" aria-live="polite"></p></div></div>
     <div class="row" style="margin:2px 0 14px"><button class="big" id="tCont">Continuar: ver la partitura</button></div>
    </div>`;
  const q = s => $(s, el), E = q('#tE');
  q('#tT').value = PASTE.title; q('#tN').value = PASTE.text; q('#tRest').checked = PASTE.rest; $$('[name=tR]', el).forEach(r => r.checked = r.value === PASTE.rhythm); q('#tSp').value = String(PASTE.speed); q('#tMic').checked = PASTE.mic;
  const N = () => placed ? placed.flat.length : 0;
  const stopH = () => { if (hp) { cancelAnimationFrame(hp); hp = 0; } hush(); q('#tHear').textContent = 'Escuchar'; };
  const render = () => { stopH(); parsed = parseNoteText(PASTE.text); const sig = parsed.lines.map(l => l.map(n => n.src.toLowerCase()).join(' ')).join('|');
    if (sig !== PASTE.sig) { PASTE.sig = sig; PASTE.ovr = {}; PASTE.taps = null; sel = -1; }
    if (!parsed.lines.length) { q('#tBox').hidden = true; E.textContent = PASTE.text.trim() ? 'No encuentro notas en el texto.' : ''; return; }
    E.textContent = ''; q('#tBox').hidden = false; placed = placeNotes(parsed.lines, PASTE.ovr, PASTE.oct);
    const fl = placed.flat, lo = Math.min(...fl.map(n => n.midi)), hi = Math.max(...fl.map(n => n.midi)), nd = fl.filter(n => n.doubt).length;
    q('#tInfo').textContent = `${fl.length} notas en ${parsed.lines.length} ${parsed.lines.length === 1 ? 'frase' : 'frases'} · de ${nameOf(PM(lo))} a ${nameOf(PM(hi))}`;
    const w = []; if (parsed.bad.length) w.push('No entiendo y me salto: ' + parsed.bad.join(', ') + '.'); if (nd) w.push(nd + (nd === 1 ? ' salto grande o de tritono, en ámbar: escúchalo y, si no es así, toca la nota y cámbiala de octava.' : ' saltos grandes o de tritono, en ámbar: escúchalos y, si no son así, toca la nota y cámbiala de octava.')); if (placed.moved) w.push((placed.moved === 1 ? 'Una frase o nota no cabía y se ha movido' : placed.moved + ' frases o notas no cabían y se han movido') + ' una octava para que quepa en la ocarina.');
    q('#tW').innerHTML = w.map(x => `<li>${esc(x)}</li>`).join('');
    let i = 0; q('#tLines').innerHTML = parsed.lines.map((ln, li) => `<div class="tline"><span class="tnum">${li + 1}</span><div class="tcards">${ln.map(() => { const n = fl[i], h = `<button class="tcard tchip${n.doubt ? ' doubt' : ''}${i === sel ? ' sel' : ''}" data-i="${i}" title="${n.doubt ? 'Salto grande: revisa la octava' : 'Toca para oírla o cambiarla de octava'}">${tabOca(n.midi)}<b>${pName(n)}</b></button>`; i++; return h; }).join('')}</div></div>`).join('');
    showSel(); rhythmUI(); };
  const showSel = () => { const b = q('#tSel'); if (sel < 0 || sel >= N()) { b.hidden = true; return; } b.hidden = false; q('#tSelN').textContent = 'Nota ' + (sel + 1) + ': ' + pName(placed.flat[sel]); };
  const rhythmUI = () => { const m = PASTE.rhythm === 'marcar'; q('#tTap').hidden = !m; q('#tRestL').hidden = m; const rec = !!EAR.buf;
    q('#tTapI').innerHTML = rec ? `Sonará la grabación de Sacar de oído (<b>${esc(EAR.name)}</b>${EAR.A != null && EAR.B != null ? ', desde la marca A' : ''}). Pulsa la barra espaciadora (o el botón) justo cuando empiece cada nota.` : 'Pulsa la barra espaciadora (o el botón) justo cuando empiece cada nota, como la recuerdes. Si abres antes la canción en <b>Sacar de oído</b>, sonará mientras marcas.';
    q('#tSpL').hidden = !rec; q('#tTapO').hidden = !rec;
    const t = PASTE.taps; q('#tSt').className = 'status' + (t && t.length === N() ? ' ok' : ''); q('#tSt').textContent = !t ? '' : t.length === N() ? 'Ritmo marcado. Pulsa «Continuar» para verlo en la partitura.' : ''; };
  /* --- escuchar todas como negras --- */
  q('#tHear').onclick = () => { if (hp) { stopH(); return; } if (!placed) return; const a = ac(), spb = .55; let t = a.currentTime + .1;
    placed.flat.forEach((n, i) => { tone(n.midi, t, spb * .9); t += spb; const nx = placed.flat[i + 1]; if (PASTE.rest && nx && nx.li !== n.li) t += spb; }); const end = t; q('#tHear').textContent = 'Parar'; const tk = () => { if (ac().currentTime < end) hp = requestAnimationFrame(tk); else stopH(); }; hp = requestAnimationFrame(tk); };
  q('#tN').oninput = e => { PASTE.text = e.target.value; render(); };
  q('#tT').oninput = e => { PASTE.title = e.target.value; };
  q('#tRest').onchange = e => { PASTE.rest = e.target.checked; };
  q('#tUp').onclick = () => { PASTE.oct++; render(); }; q('#tDn').onclick = () => { PASTE.oct--; render(); };
  q('#tLines').onclick = e => { const b = e.target.closest('.tchip'); if (!b) return; sel = +b.dataset.i; $$('.tchip', el).forEach(c => c.classList.toggle('sel', c === b)); showSel(); playNote(placed.flat[sel].midi, .5); };
  const moveSel = d => { if (sel < 0) return; PASTE.ovr[sel] = (PASTE.ovr[sel] || 0) + d; PASTE.taps = PASTE.taps && PASTE.taps.length === N() ? PASTE.taps : null; render(); playNote(placed.flat[sel].midi, .5); };
  q('#tSU').onclick = () => moveSel(1); q('#tSD').onclick = () => moveSel(-1);
  $$('[name=tR]', el).forEach(r => r.onchange = () => { PASTE.rhythm = r.value; rhythmUI(); });
  q('#tSp').onchange = e => PASTE.speed = +e.target.value; q('#tMic').onchange = e => PASTE.mic = e.target.checked;
  /* --- marcar el ritmo --- */
  const tapEnd = (done) => { if (!tap) return; const t = tap; tap = null; document.removeEventListener('keydown', t.key, true); if (t.au) t.au.pause(); if (t.micOff) t.micOff();
    q('#tNow').hidden = true; q('#tGo').hidden = false; q('#tStop').hidden = true;
    if (done) { PASTE.taps = t.times.slice(); } rhythmUI(); if (!done) { q('#tSt').className = 'status bad'; q('#tSt').textContent = t.times.length ? `Parado en la nota ${t.times.length} de ${N()}. Vuelve a empezar cuando quieras.` : ''; } };
  const tapShow = () => { const i = tap.times.length, fl = placed.flat; q('#tCnt').textContent = 'Nota ' + Math.min(i + 1, fl.length) + ' de ' + fl.length; q('#tCur').textContent = i < fl.length ? pName(fl[i]) : '✓'; q('#tNext').textContent = i + 1 < fl.length ? 'luego ' + pName(fl[i + 1]) : ''; };
  const mark = t => { if (!tap) return; const ts = tap.times; if (ts.length && t <= ts[ts.length - 1] + .06) return; ts.push(t); q('#tBtn').classList.remove('hit'); void q('#tBtn').offsetWidth; q('#tBtn').classList.add('hit'); tapShow(); if (ts.length >= N()) setTimeout(() => tapEnd(true), 250); };
  q('#tGo').onclick = async () => { if (!placed || tap) return; stopH(); const rec = !!EAR.buf, rate = PASTE.speed / 100;
    tap = { times: [], au: null, micOff: null, key: null }; let clock;
    if (rec) { const au = new Audio(EAR.url); ['preservesPitch', 'mozPreservesPitch', 'webkitPreservesPitch'].forEach(k => { if (k in au) au[k] = true; }); au.playbackRate = rate; au.currentTime = EAR.A != null && EAR.B != null ? EAR.A : 0; tap.au = au; clock = () => au.currentTime; au.play().catch(() => {}); au.onended = () => { if (tap) tapEnd(false); }; }
    else { clock = () => performance.now() / 1000; }
    if (PASTE.mic) { const ok = await micStart(); if (!ok) { tapEnd(false); E.textContent = micMsg(); return; } if (!tap) return;
      const od = makeOnsets((r, tEv) => { const lag = Math.max(0, performance.now() / 1000 - tEv); mark(clock() - lag * (rec ? rate : 1)); }); tap.micOff = listen((m, now, rms, ons) => od(m, now, rms, ons)); }
    tap.key = e => { if (e.code === 'Space' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) mark(clock() - Math.max(0, performance.now() - e.timeStamp) / 1000 * (rec ? rate : 1)); } else if (e.key === 'Escape') { e.preventDefault(); tapEnd(false); } };
    document.addEventListener('keydown', tap.key, true); tap.clock = clock;
    q('#tNow').hidden = false; q('#tGo').hidden = true; q('#tStop').hidden = false; q('#tSt').textContent = ''; tapShow(); q('#tBtn').focus(); };
  q('#tBtn').onpointerdown = e => { e.preventDefault(); if (tap) mark(tap.clock()); };
  q('#tBtn').onclick = e => e.preventDefault();
  q('#tStop').onclick = () => tapEnd(false);
  /* --- continuar al importador --- */
  q('#tCont').onclick = () => { if (!placed) return; stopH(); const fl = placed.flat, title = (PASTE.title.trim() || 'Notas pegadas').slice(0, 80);
    if (PASTE.rhythm === 'marcar') { const t = PASTE.taps; if (!t || t.length !== fl.length) { q('#tSt').className = 'status bad'; q('#tSt').textContent = 'Aún no has marcado el ritmo de todas las notas. Pulsa «Empezar a marcar», o elige «Todas negras».'; return; }
      const io = t.slice(1).map((x, i) => x - t[i]), med = io.length ? [...io].sort((a, b) => a - b)[io.length >> 1] : .5;
      /* cada nota dura hasta la siguiente pulsación; la última, lo normal entre pulsaciones */
      const ns = fl.map((n, i) => ({ t: t[i] - t[0], d: Math.max(.05, i < fl.length - 1 ? io[i] : med), midi: n.midi, sp: n.sp }));
      const tp = OQAudio.tempo(ns); nav.convert(OQAudio.source(title, ns, tp.bpm, { kind: 'Texto', keep: true })); return; }
    const notes = []; let b = 0; fl.forEach((n, i) => { notes.push({ on: b, dur: 1, midi: n.midi, sp: n.sp }); b += 1; const nx = fl[i + 1]; if (PASTE.rest && nx && nx.li !== n.li) b += 1; });
    nav.convert({ kind: 'Texto', keep: true, title, tempo: 90, ts: [4, 4], fifths: null, warns: [], parts: [{ name: 'Notas pegadas', notes, kw: 'melodía' }], best: 0 }); };
  q('#tBack').onclick = () => nav.back();
  render(); if (!PASTE.text) q('#tN').focus();
  return () => { stopH(); if (tap) tapEnd(false); }; }

/* nombres de los pasos de una lección para la tarjeta "Sesión de hoy" */
function stepName(s) { switch (s.t) { case 'explica': case 'met': return s.h; case 'toca': return 'Toca ' + nameOf(P(s.n)); case 'larga': return 'Nota larga: ' + nameOf(P(s.n)); case 'sec': return s.h || 'Secuencia'; case 'leer': return s.h || 'Lectura de notas'; case 'quiz': return 'Pregunta de teoría'; case 'cancion': { const sd = SONGS.find(x => x.id === s.id); return 'Canción: ' + (sd ? sd.t : ''); } case 'vib': return 'Vibrato en ' + nameOf(P(s.n)); case 'trino': return 'Trino ' + nameOf(P(s.a)) + '–' + nameOf(P(s.b)); default: return 'Ejercicio'; } }
function lessonSteps(L) { const k = known(), out = []; if (L.id !== '1.1') out.push('Calentamiento y nota larga'); L.steps.forEach(s => out.push(stepName(s))); const rev = k.filter(n => !L.nuevas.includes(n)); if (rev.length >= 3 && !L.steps.some(s => s.t === 'leer')) out.push('Repaso de lectura'); return out; }
const FLAME = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8.2 1.2c.3 2.4 4 3.9 4 7.6A4.2 4.2 0 0 1 8 13a4.2 4.2 0 0 1-4.2-4.2c0-1.7.9-2.9 1.8-3.7.1 1.2.7 2 1.5 2.4C6.9 5.6 7.3 3.3 8.2 1.2Z" fill="currentColor"/></svg>';
/* margen de afinación (cents) para dar una nota por afinada, según la exigencia */
const tolC = () => ({ relajada: 15, normal: 10, estricta: 5 })[st.exig] || 10;

/* ================= vistas ================= */
const VIEWS = ['inicio', 'camino', 'canciones', 'juego', 'afinador', 'digitaciones', 'ajustes'];
let view = '', viewOff = null, goMic = false, openImport = false;
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-mic]')) goMic = true; }, true);
function route() { const v = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'inicio'; if (viewOff) { viewOff(); viewOff = null; } view = v; $$('.view').forEach(s => s.classList.toggle('on', s.id === 'v-' + v)); $$('#nav a').forEach(a => a.toggleAttribute('aria-current', a.dataset.v === v)); $$('#nav a[aria-current]').forEach(a => a.setAttribute('aria-current', 'page')); $$('.tbtn').forEach(a => { if (a.getAttribute('href') === '#' + v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); viewOff = (RENDER[v](($('#v-' + v))) || null); window.scrollTo(0, 0); }
addEventListener('hashchange', route);
const go = h => { if (location.hash === '#' + h) route(); else location.hash = h; };

const RENDER = {
  inicio(el) { const L = nextLesson(), all = LESSONS.length, doneN = st.done.filter(id => lidx(id) >= 0).length, by = byDay(), now = new Date(), hr = now.getHours();
    const hola = hr < 6 ? 'Buenas noches' : hr < 13 ? 'Buenos días' : hr < 20 ? 'Buenas tardes' : 'Buenas noches', rach = streak(), hoyMin = by[today()] || 0, META = 20;
    const dow = (now.getDay() + 6) % 7, mon = new Date(now); mon.setDate(now.getDate() - dow);
    const dots = ['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d, i) => { const f = new Date(mon); f.setDate(mon.getDate() + i); return `<span class="${by[today(f)] ? 'on' : ''}${i === dow ? ' hoy' : ''}"><i></i>${d}</span>`; }).join('');
    const steps = L ? lessonSteps(L) : [], shown = steps.slice(0, 7);
    el.innerHTML = `<div class="home"><div class="home-main">
      <div class="home-top"><p class="eyebrow">${L ? `Semana ${parseInt(L.id)} · Lección ${lidx(L.id) + 1} de ${all}` : 'Curso completado'}</p><span class="chip${rach ? '' : ' off'}">${FLAME}${rach ? rach + (rach === 1 ? ' día' : ' días') : 'Sin racha'}</span></div>
      <h1>${hola}</h1><p class="mut">${L ? `Hoy toca <b>${esc(NT(L.t))}</b>. ${esc(NT(L.meta))}` : `Has terminado las ${all} lecciones. Sigue con repasos, canciones y Synthrina.`}</p>
      <div class="card today"><div class="today-head"><b>${L ? 'Sesión de hoy' : 'Práctica de hoy'}</b><span class="small">${L ? 'Unos 15 minutos · ' + (steps.length + 1) + ' pasos' : ''}</span></div>
       <div class="bar" role="progressbar" aria-label="Minutos de hoy" aria-valuemin="0" aria-valuemax="${META}" aria-valuenow="${Math.min(META, hoyMin)}"><i style="width:${Math.min(100, hoyMin / META * 100)}%"></i></div><p class="small" style="margin:0">${hoyMin ? `Hoy llevas ${hoyMin} de ${META} min` : `Objetivo: ${META} minutos al día`}</p>
       ${L ? `<ol class="steps">${shown.map(x => `<li>${esc(x)}</li>`).join('')}${steps.length > shown.length ? `<li class="more">y ${steps.length - shown.length} más</li>` : ''}</ol>` : ''}</div>
      <button class="big cta" id="hGo">${L ? (doneN ? 'Continuar' : 'Empezar') : 'Repaso rápido'}</button>
      <div class="quick"><button id="hRev2"><b>Repaso rápido</b><small>5 min de lectura y notas largas</small></button><button data-go="juego"><b>Synthrina</b><small>Toca canciones a tiempo</small></button><button data-go="canciones"><b>Canciones</b><small>La app te sigue al tocar</small></button><button data-go="afinador"><b>Afinador</b><small>Comprueba cualquier nota</small></button></div>
     </div>
     <aside class="home-side">
      <div class="card mini-tuner"><div class="today-head"><b>Afinador</b><button class="btn sm" id="mtGo">Activar</button></div><div class="mt"><div class="tu-ring" id="mtR" style="--rs:140px;margin:0"><b id="mtN" style="font-size:34px">–</b><span id="mtC">en silencio</span></div><div id="mtO">${oca([])}</div></div><p class="err small" id="mtE" hidden></p></div>
      <div class="card week"><b style="font-weight:500">Tu semana</b><div class="dots">${dots}</div><div class="nums"><div><b>${rach}</b><span>días seguidos</span></div><div><b>${weekMin()}</b><span>min en 7 días</span></div><div><b>${doneN}/${all}</b><span>lecciones</span></div></div></div>
      <p class="small">Ocarina Quest ${APP_VERSION}${LOCAL ? ' · copia local' : ''}</p>
     </aside></div>`;
    $('#hGo', el).onclick = () => L ? startLesson(L.id) : startReview(); $('#hRev2', el).onclick = startReview;
    $$('[data-go]', el).forEach(b => b.onclick = () => go(b.dataset.go));
    let un = null, sm = null, refN = null; const ring = $('#mtR', el);
    const off = () => { if (un) { un(); un = null; } ring.className = 'tu-ring'; $('#mtGo', el).textContent = 'Activar'; $('#mtN', el).textContent = '–'; $('#mtC', el).textContent = 'en silencio'; };
    $('#mtGo', el).onclick = async () => { if (un) { off(); return; } const ok = await micStart(); if (!ok) { $('#mtE', el).hidden = false; $('#mtE', el).textContent = micMsg(); return; } $('#mtE', el).hidden = true; $('#mtGo', el).textContent = 'Apagar'; ring.className = 'tu-ring live';
      un = listen(m => { if (m == null) { ring.className = 'tu-ring live'; $('#mtC', el).textContent = 'escuchando…'; return; } const r = Math.round(m); if (r !== refN) { refN = r; sm = null; } const c = (m - r) * 100; sm = sm == null ? c : sm * .55 + c * .45; const ok2 = Math.abs(sm) <= tolC();
        ring.className = 'tu-ring live ' + (ok2 ? 'ok' : 'warn'); $('#mtN', el).textContent = nameOf(PM(r)); $('#mtC', el).textContent = (sm > 0 ? '+' : sm < 0 ? '−' : '') + Math.abs(Math.round(sm)) + ' cents'; if (FING[r]) setOca($('#mtO', el), FING[r]); }); };
    return off; },

  camino(el) { const n = nextLesson(); el.innerHTML = `<h1>Tu camino</h1><p class="mut">36 lecciones cortas en 4 etapas. Cada lección se desbloquea al terminar la anterior; puedes repetir las que ya hiciste.</p>` + ETAPAS.map((e, ei) => `<div class="stage"><h2>Etapa ${ei + 1} · ${e}</h2><ol class="path">${LESSONS.filter(L => L.e === ei + 1).map(L => { const d = st.done.includes(L.id), now = n && n.id === L.id, u = unlocked(L); return `<li class="${d ? 'done' : now ? 'now' : ''}"><button data-l="${L.id}" ${u ? '' : 'disabled'}><span class="dot">${d ? '✓' : L.id}</span><span><b>${esc(NT(L.t))}</b><small>${esc(NT(L.meta))}</small></span><span class="go">${d ? 'Repetir' : now ? 'Empezar' : u ? 'Abrir' : ''}</span></button></li>`; }).join('')}</ol></div>`).join('');
    $$('[data-l]', el).forEach(b => b.onclick = () => startLesson(b.dataset.l)); },

  canciones(el) { let cur = null, fOff = null, roS = null, sp = null, impOff = null, edK = null;
    const list = () => { stopAll(); cur = null; el.innerHTML = `<h1>Canciones</h1><p class="mut">Elige una. Puedes escucharla o tocarla: la app te sigue nota a nota.</p>
      <div class="row" style="margin:14px 0 4px"><button class="big" id="impGo">Importar MIDI o MusicXML</button><button class="btn" id="earGo">Sacar de oído</button><button class="btn" id="pasteGo">Pegar notas</button><button class="btn" id="ownGo">Escribir una canción</button></div>
      ${songGroups(allSongs(), s => `<button data-s="${esc(s.id)}"><b>${esc(s.t)}</b><small>${esc(songMeta(s))}</small></button>`)}
      <details class="card help" id="ownBox"><summary>Escribir una canción</summary><p class="small">Escribe <code>nota:duración</code> separadas por espacios, y los compases con <code>|</code>. Duraciones: <code>w</code> redonda, <code>hd</code> blanca con puntillo, <code>h</code> blanca, <code>qd</code> negra con puntillo, <code>q</code> negra, <code>ed</code> corchea con puntillo, <code>e</code> corchea, <code>s</code> semicorchea. Silencio: <code>r:q</code>. Alteraciones: <code>C#4</code>, <code>Bb4</code>. Octava escrita, como en los métodos: <code>C4</code> es el Do grave de tu ocarina (rango <code>A3</code>–<code>F5</code>). Ligadura: <code>~</code> al final une con la nota siguiente (<code>G4:h~ | G4:q</code>).</p><form id="own" class="stack"><input id="oT" placeholder="Título" aria-label="Título"><div class="row"><select id="oTs" aria-label="Compás"><option>4/4</option><option>3/4</option><option>2/4</option><option>6/8</option></select><select id="oK" aria-label="Armadura"><option value="0">Sin alteraciones</option><option value="-1">1 ♭ (Fa mayor)</option><option value="-2">2 ♭ (Si♭ mayor)</option><option value="-3">3 ♭ (Mi♭ mayor)</option><option value="1">1 ♯ (Sol mayor)</option><option value="2">2 ♯ (Re mayor)</option><option value="3">3 ♯ (La mayor)</option></select><label class="row" style="font-weight:400">Tempo <input id="oTe" type="number" value="80" min="40" max="200" style="width:90px"></label></div><textarea id="oN" aria-label="Notas">C4:q D4:q E4:q F4:q | G4:h G4:h</textarea><p class="err" id="oE" aria-live="polite"></p><div><button class="big" type="submit">Guardar canción</button></div></form></details>`;
      $$('[data-s]', el).forEach(b => b.onclick = () => detail(b.dataset.s));
      $('#impGo', el).onclick = imp; $('#earGo', el).onclick = () => ear(); $('#pasteGo', el).onclick = () => paste(); $('#ownGo', el).onclick = () => { const d = $('#ownBox', el); d.open = true; d.scrollIntoView({ block: 'start', behavior: 'smooth' }); $('#oT', el).focus({ preventScroll: true }); };
      $('#own', el).onsubmit = e => { e.preventDefault(); let n = $('#oN', el).value.trim(); try { parseSong(n); } catch (x) {
          /* texto en altura real (Do grave = C5, como antes del 3 dic. 2026): si una octava más abajo cabe, se convierte */
          const dn = octDown(n); let ok = false; try { parseSong(dn); ok = dn !== n; } catch (y) {}
          if (!ok) { $('#oE', el).textContent = x.message; return; } n = dn; $('#oN', el).value = n; toast('Estaba en altura real (Do grave = C5): la he pasado a la octava escrita (C4)'); } const s = { id: 'p' + Date.now().toString(36), t: $('#oT', el).value.trim().slice(0, 80) || 'Mi canción', n, ts: $('#oTs', el).value.split('/').map(Number), key: keyOf(+$('#oK', el).value), tempo: clamp(+$('#oTe', el).value || 80, 40, 200) }; st.propias.push(s); save(); toast('Canción guardada'); detail(s.id); }; };
    const stopAll = () => { if (edK) { edK(); edK = null; } if (fOff) { fOff(); fOff = null; } if (roS) { roS.disconnect(); roS = null; } if (sp) { cancelAnimationFrame(sp.raf); sp = null; } if (impOff) { impOff(); impOff = null; } hush(); metStop(); };
    const imp = () => { stopAll(); impOff = importView(el, id => detail(id), list, { onAudio: f => ear(f) }); };
    const paste = () => { stopAll(); impOff = pasteView(el, { back: list, convert: src => { stopAll(); impOff = importView(el, id => detail(id), () => paste(), { src }); } }); };
    const ear = f => { stopAll(); impOff = earView(el, { back: list, convert: src => { stopAll(); impOff = importView(el, id => detail(id), () => ear(), { src }); } }, f); };
    const detail = id => { stopAll(); const s = songData(id); if (!s) { list(); return; } cur = s; const flat = s.bars.flat(), pl = plays(flat), chain = {}; pl.forEach(x => chain[x.i] = x.beats); const own = !!st.propias.find(x => x.id === id);
      el.innerHTML = `<div class="songview"><button class="ghost" id="back">← Canciones</button><h1>${esc(s.t)}</h1><p class="mut">${s.c ? esc(s.c) + ' · ' : ''}${s.ts.join('/')} · ${esc(rangeText(flat))}</p>
      <div class="row"><button class="big" id="follow">Tocar (te sigo)</button><button class="btn" id="hear">Escuchar</button><button class="btn" id="syn">En Synthrina</button><button class="btn" data-metbtn="Metrónomo" id="metb">Metrónomo</button><button class="btn" id="edit">${own ? 'Corregir notas' : 'Editar una copia'}</button>${own ? '<button class="ghost" id="del">Borrar</button>' : ''}</div>
      <div class="row" id="edBar" hidden><button class="big" id="edSave">Guardar cambios</button><button class="btn" id="edHear">Escuchar</button><button class="ghost" id="edCancel">Cancelar</button></div><div class="card ed-tools" id="edT" hidden></div>
      <div class="row" style="margin:12px 0"><label for="tempo">Tempo</label><input type="range" id="tempo" min="40" max="200" step="2" value="${clamp(s.tempo, 40, 200)}" style="max-width:260px"><b id="tv">${clamp(s.tempo, 40, 200)}</b> bpm</div>
      <div class="seg" role="group" aria-label="Cómo ver la canción" id="vSeg"><button class="btn" data-vista="partitura">Partitura</button><button class="btn" data-vista="tab">Tablatura</button></div>
      <p class="status" id="sst" aria-live="polite"></p>
      <div class="pair"><div class="score" id="score"></div><div class="sticky"><div id="so">${oca([])}</div><div class="target"><b id="sn">–</b><span id="ss"></span></div><div id="slive"></div></div></div></div>`;
      const sc = $('#score', el); let ed = null; const vista = () => st.vistas[id] || (s.src === 'Texto' ? 'tab' : 'partitura');
      const draw = () => { if (ed) { ed.draw(); return; } sc.classList.toggle('tabview', vista() === 'tab'); const pr = sc.closest('.pair'); if (pr) pr.classList.toggle('tabmode', vista() === 'tab'); (vista() === 'tab' ? renderTab : renderScore)(sc, s); mark(); $$('[data-vista]', el).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.vista === vista()))); }; let curI = -1, okUpTo = -1;
      const mark = () => { $$('.nt', sc).forEach(g => { const i = +g.dataset.i, L = g.dataset.last != null ? +g.dataset.last : i, on = curI >= i && curI <= L; g.classList.toggle('cur', on); g.classList.toggle('ok', i <= okUpTo && !on && !flat[i].rest); });
        const c = $('.tcard.cur', sc); if (c) { const r = c.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight - 20) c.scrollIntoView({ block: 'center', behavior: 'smooth' }); } };
      const show = i => { const n = flat[i]; if (!n || n.rest) return; setOca($('#so', el), FING[n.midi]); $('#sn', el).textContent = nameOf(n); $('#ss', el).textContent = holesText(n.midi); };
      draw(); show(pl[0].i); roS = new ResizeObserver(() => draw()); roS.observe(sc);
      $('#tempo', el).oninput = e => $('#tv', el).textContent = e.target.value;
      $('#back', el).onclick = list; $('#metb', el).onclick = () => met.on ? metStop() : metStart(+$('#tempo', el).value, 1);
      $('#syn', el).onclick = () => { stopAll(); startGame(id); };
      if (own) $('#del', el).onclick = () => { if (!confirm('¿Borrar «' + s.t + '» de tus canciones?')) return; st.propias = st.propias.filter(x => x.id !== id); Object.keys(st.rec).forEach(k => { if (k.startsWith(id + '|')) delete st.rec[k]; }); save(); toast('Canción borrada'); list(); };
      sc.onclick = e => { if (ed) return; const g = e.target.closest('.nt'); if (!g) return; const n = flat[+g.dataset.i]; if (!n.rest) { show(+g.dataset.i); playNote(n.midi, .9); } };
      /* corregir notas: en una canción tuya, sobre ella; en una de la app, sobre una copia que pasa a ser tuya */
      const startEdit = () => { if (fOff) { fOff(); fOff = null; } if (sp) { cancelAnimationFrame(sp.raf); sp = null; } hush(); metStop(); curI = -1; okUpTo = -1; $('#slive', el).innerHTML = ''; $('#sst', el).textContent = '';
        const work = { n: s.n, ts: s.ts, key: s.key }; let changed = false, hp = 0;
        $$('#follow,#hear,#syn,#metb,#edit,#del,#vSeg', el).forEach(b => b.hidden = true); $('#edBar', el).hidden = false; sc.classList.remove('tabview'); const pr = sc.closest('.pair'); if (pr) pr.classList.remove('tabmode');
        ed = noteEditor($('#edT', el), sc, work, () => { changed = true; }); edK = () => { if (ed) { ed.off(); ed = null; } };
        const stopH = () => { if (hp) { cancelAnimationFrame(hp); hp = 0; } hush(); $('#edHear', el).textContent = 'Escuchar'; };
        $('#edHear', el).onclick = () => { if (hp) { stopH(); return; } const fl = parseSong(work.n).flat(), p2 = plays(fl), ch = {}, a = ac(), spb = 60 / +$('#tempo', el).value; p2.forEach(x => ch[x.i] = x.beats); let t = a.currentTime + .1; fl.forEach((n, i) => { if (!n.rest && !n.cont) tone(n.midi, t, ch[i] * spb * .92); t += n.beats * spb; }); const end = t; $('#edHear', el).textContent = 'Parar'; const tk = () => { if (ac().currentTime < end) hp = requestAnimationFrame(tk); else stopH(); }; hp = requestAnimationFrame(tk); };
        $('#edCancel', el).onclick = () => { stopH(); if (changed && !confirm('¿Descartar los cambios?')) return; detail(id); };
        $('#edSave', el).onclick = () => { stopH(); const mine = st.propias.find(x => x.id === id), tempo = clamp(+$('#tempo', el).value || s.tempo, 40, 200); let nid = id;
          if (mine) { const old = mine.n; mine.n = work.n; mine.tempo = tempo; if (!save()) { mine.n = old; toast('No queda espacio en el navegador'); return; } }
          else { const c = { id: 'p' + Date.now().toString(36), t: (s.t + ' (mi versión)').slice(0, 80), n: work.n, ts: s.ts, key: s.key, tempo, src: 'copia', c: s.c || '' }; st.propias.push(c); if (!save()) { st.propias.pop(); toast('No queda espacio en el navegador'); return; } nid = c.id; }
          toast(changed || !mine ? 'Cambios guardados' : 'Sin cambios'); detail(nid); }; };
      $('#edit', el).onclick = startEdit;
      $$('[data-vista]', el).forEach(b => b.onclick = () => { if (ed) return; st.vistas[id] = b.dataset.vista; save(); draw(); });
      $('#hear', el).onclick = () => { if (sp) { cancelAnimationFrame(sp.raf); sp = null; hush(); $('#hear', el).textContent = 'Escuchar'; return; } const a = ac(), spb = 60 / +$('#tempo', el).value; let t = a.currentTime + .15; for (let i = 0; i < s.ts[0]; i++) click(t + i * spb, i ? 1 : 2); t += s.ts[0] * spb; const ev = []; flat.forEach((n, i) => { const d = n.beats * spb; if (!n.rest && !n.cont) tone(n.midi, t, chain[i] * spb * .92, .2); ev.push({ i, t }); t += d; }); const end = t; let lastK = -2; $('#hear', el).textContent = 'Parar';
        const step = () => { const now = a.currentTime; let k = -1; for (let j = 0; j < ev.length; j++) { if (ev[j].t <= now) k = j; else break; } if (k !== lastK) { lastK = k; curI = k >= 0 ? ev[k].i : -1; okUpTo = -1; mark(); if (k >= 0) show(ev[k].i); } if (now < end) sp.raf = requestAnimationFrame(step); else { sp = null; curI = -1; mark(); $('#hear', el).textContent = 'Escuchar'; } }; sp = { raf: 0 }; step(); };
      $('#follow', el).onclick = async () => { if (sp) { cancelAnimationFrame(sp.raf); sp = null; hush(); $('#hear', el).textContent = 'Escuchar'; } const ok = await micStart(); if (!ok) { $('#sst', el).className = 'status bad'; $('#sst', el).textContent = micMsg(); return; } if (fOff) { fOff(); fOff = null; } curI = pl[0].i; okUpTo = -1; mark(); show(curI); $('#slive', el).innerHTML = liveHTML(); $('#sst', el).className = 'status'; $('#sst', el).textContent = 'Toca la nota marcada en color. Avanzo cuando la oigo.'; $('#follow', el).textContent = 'Empezar de nuevo';
        const f = follower(pl.map(x => x.midi), .1, k => { okUpTo = pl[k - 1].last; curI = k < pl.length ? pl[k].i : -1; mark(); if (curI >= 0) show(curI); if (k === pl.length) { $('#sst', el).className = 'status ok'; $('#sst', el).textContent = '¡Canción completa!'; chime(); } });
        fOff = listen((m, t, rms, ons) => { liveSet(el, m, curI >= 0 ? flat[curI].midi : null); f(m, t, rms, ons); }); };
    };
    if (openImport) { openImport = false; imp(); } else list(); return () => stopAll(); },

  juego(el) { const all = allSongs();
    const seg = (name, opts) => `<div class="seg" role="group" aria-label="${name}">${opts.map(([v, t]) => `<button class="btn sm" data-k="${name}" data-v="${v}" aria-pressed="${String(st.jg[name]) === String(v)}">${t}</button>`).join('')}</div>`;
    el.innerHTML = `<div class="syn-hero"><span class="moon" aria-hidden="true"></span><h1>Synthrina</h1><p>Las notas caen hacia la línea de luz: tócalas con tu ocarina cuando llegan. La app te escucha, te sigue y te puntúa.</p></div>
    <div class="card jg-opts">
     <div class="jg-row"><span>Vista</span>${seg('vista', [['barras', 'Notas que caen'], ['partitura', 'Partitura']])}</div>
     <div class="jg-row"><span>Modo</span>${seg('modo', [['practica', 'Práctica: te espera'], ['reto', 'Reto: a tiempo'], ['demo', 'Demostración']])}</div>
     <div class="jg-row"><span>Velocidad</span>${seg('vel', [[50, '50%'], [75, '75%'], [100, '100%']])}</div>
     <div class="jg-row"><span>Precisión</span>${seg('prec', [['facil', 'Fácil'], ['normal', 'Normal'], ['dificil', 'Difícil']])}</div>
     <div class="stack" style="gap:8px;margin-top:10px"><label class="row" style="font-weight:400"><input type="checkbox" data-c="dig"> Mostrar digitación</label><label class="row" style="font-weight:400"><input type="checkbox" data-c="acomp"> Melodía de acompañamiento (con auriculares)</label><label class="row" style="font-weight:400"><input type="checkbox" data-c="met"> Metrónomo</label></div>
     <p class="small" id="jgInfo" style="margin-top:10px"></p>
     <div class="jg-row" style="margin-top:12px"><span>Sincronía</span><div class="row" style="gap:10px"><button class="btn sm" id="jgCal"></button><span class="small" id="jgCalT"></span></div></div>
     <details><summary class="small" style="cursor:pointer">Ajuste fino</summary><div class="stack" style="gap:4px;margin-top:8px">
      <label class="small" for="jgAv">Sonido e imagen: <b id="avV"></b></label><input type="range" id="jgAv" min="-100" max="500" step="5">
      <label class="small" for="jgLat">Micrófono: <b id="latV"></b></label><input type="range" id="jgLat" min="0" max="500" step="5">
      <p class="small">Lo normal es calibrar una vez y olvidarse: el del micrófono se afina solo al acabar cada reto. Sube "Sonido e imagen" si las notas llegan a la línea antes de que suene la música, y bájalo si llegan después.</p></div></details>
    </div>
    <div class="h-row"><h2>Elige canción</h2><button class="btn sm" id="jgImp">Importar MIDI o MusicXML</button></div><div id="jgSongs"></div>`;
    const info = () => { const m = st.jg.modo; $('#jgInfo', el).textContent = m === 'practica' ? 'Práctica: la canción se para en cada nota hasta que la tocas, como el modo Melody Practice de Synthesia. Puntúa las notas acertadas a la primera.' : m === 'reto' ? 'Reto: la canción no se para. Cada nota puntúa según lo a tiempo que la toques; las largas, sostenlas. La precisión decide cuánto margen tienes.' : 'Demostración: la canción suena sola y ves la digitación de cada nota. Ideal antes de tocarla tú.'; };
    const songs = () => { $('#jgSongs', el).innerHTML = songGroups(all, s => { const r = st.rec[s.id + '|' + st.jg.modo]; return `<button data-s="${esc(s.id)}"><b>${esc(s.t)}</b><small>${esc(songMeta(s))}</small>${st.jg.modo === 'demo' ? '' : `<span class="rec">${r ? jgStars(r.st) + ' · ' + (st.jg.modo === 'reto' ? r.pts + ' pts' : Math.round(r.acc * 100) + '%') : '<span class="mut">Sin jugar</span>'}</span>`}</button>`; }); $$('#jgSongs [data-s]', el).forEach(b => b.onclick = () => startGame(b.dataset.s)); };
    $$('.seg button', el).forEach(b => b.onclick = () => { const k = b.dataset.k, v = b.dataset.v; st.jg[k] = k === 'vel' ? +v : v; save(); $$(`.seg button[data-k="${k}"]`, el).forEach(x => x.setAttribute('aria-pressed', x === b)); info(); songs(); });
    $$('[data-c]', el).forEach(c => { c.checked = !!st.jg[c.dataset.c]; c.onchange = () => { st.jg[c.dataset.c] = c.checked; save(); }; });
    const lat = $('#jgLat', el), av = $('#jgAv', el), latUI = () => { lat.value = st.jg.lat; av.value = st.jg.av; $('#latV', el).textContent = st.jg.lat + ' ms'; $('#avV', el).textContent = st.jg.av + ' ms'; $('#jgCal', el).textContent = st.jg.cal ? 'Volver a calibrar' : 'Calibrar (30 s)'; $('#jgCalT', el).textContent = st.jg.cal ? 'Hecho. Repítelo si cambias de auriculares o de micrófono.' : 'Hazlo una vez con tus auriculares: así la música y las notas van juntas.'; };
    latUI(); lat.oninput = () => { st.jg.lat = +lat.value; save(); latUI(); }; av.oninput = () => { st.jg.av = +av.value; save(); latUI(); }; $('#jgCal', el).onclick = startCal;
    $('#jgImp', el).onclick = () => { openImport = true; go('canciones'); };
    info(); songs(); },

  afinador(el) { el.innerHTML = `<h1>Afinador</h1><p class="mut">Toca una nota larga: el aro se pone cyan cuando está afinada.</p>
    <div class="tuner"><div class="card tu-main">
     <div class="tu-ring" id="tRing"><b id="tN">–</b><span id="tC">pulsa Activar</span></div>
     <div class="tu-bar" aria-hidden="true"><span class="gz"></span><i id="tNd"></i></div><div class="tu-lbl" aria-hidden="true"><span>Grave</span><span>Afinado</span><span>Agudo</span></div>
     <p class="tu-msg" id="tM" aria-live="polite"></p>
     <button class="big" id="tGo">Activar micrófono</button>
     <p class="small" id="tDev" style="margin:6px 0 0"><a href="#ajustes" data-mic>Elegir micrófono y sensibilidad</a></p><p class="err" id="tE" hidden></p>
     <div class="row" style="margin-top:8px"><label for="tT">Objetivo</label><select id="tT"><option value="">Nota más cercana</option>${RANGE.map(m => `<option value="${m}">${nameOf(PM(m))}</option>`).join('')}</select></div></div>
     <div class="card tu-side"><p class="small" id="tH" style="margin:0 0 6px">Digitación de la nota que suena</p><div id="tO">${oca([])}</div>
      <div class="fig"><svg id="tSvg"></svg></div><p class="small" id="tV">La línea muestra los últimos 6 segundos: plana es nota estable, ondulada es vibrato.</p></div></div>
    <div class="stack" style="margin-top:16px">
     <details class="card"><summary>Metrónomo</summary><div class="bpm"><span id="mBpm">80</span> <span class="small">bpm</span></div><input type="range" id="mRange" min="30" max="220" value="80" aria-label="Tempo"><div class="row"><button class="btn sm" data-d="-5">−5</button><button class="btn sm" data-d="-1">−1</button><button class="btn sm" data-d="1">+1</button><button class="btn sm" data-d="5">+5</button><button class="btn sm" id="mTap">Marcar con toques</button></div><div class="row" style="margin-top:10px"><label for="mBeats">Tiempos</label><select id="mBeats"><option>2</option><option>3</option><option>4</option><option>6</option></select><label for="mSub">Pulsos por tiempo</label><select id="mSub"><option>1</option><option>2</option><option>3</option><option>4</option><option>5</option><option>6</option></select></div><div class="beats" id="mDots"></div><button class="big" id="mGo">Arrancar</button></details>
     <details class="card"><summary>Nota de referencia</summary><p class="small">Toca encima de la nota fija. Si oyes ondas (batidos), estás desafinado; cuanto más lentas, más cerca.</p><div class="row"><select id="rN" aria-label="Nota">${RANGE.map(m => `<option value="${m}" ${m === 81 ? 'selected' : ''}>${nameOf(PM(m))}</option>`).join('')}</select><button class="big" id="rGo">Sonar</button></div></details>
     <details class="card"><summary>Analizar una grabación</summary><p class="small">Sube un audio (máximo 40 s) de notas largas, una escala o tu vibrato.</p><input type="file" id="aF" accept="audio/*" aria-label="Archivo de audio"> <span class="small" id="aMsg"></span><div id="aOut" hidden><div class="fig" style="height:260px"><svg id="aSvg"></svg></div><div class="tbl"><table><thead><tr><th>Nota</th><th class="n">Duración</th><th class="n">Afinación</th><th class="n">Estabilidad</th><th class="n">Vibrato</th><th>Consejo</th></tr></thead><tbody id="aRows"></tbody></table></div></div></details>
    </div>`;
    let un = null, sm = null, refN = null; const ring = $('#tRing', el);
    const stopT = () => { if (un) { un(); un = null; } $('#tGo', el).textContent = 'Activar micrófono'; $('#tNd', el).className = ''; ring.className = 'tu-ring'; $('#tC', el).textContent = 'pulsa Activar'; $('#tM', el).textContent = ''; };
    $('#tGo', el).onclick = async () => { if (un) { stopT(); return; } const ok = await micStart(); if (!ok) { $('#tE', el).hidden = false; $('#tE', el).textContent = micMsg(); return; } $('#tE', el).hidden = true; $('#tGo', el).textContent = 'Apagar'; $('#tDev', el).innerHTML = ''; $('#tDev', el).append('Escuchando con: ' + mic.label + ' · '); const a2 = document.createElement('a'); a2.href = '#ajustes'; a2.dataset.mic = '1'; a2.textContent = 'cambiar'; $('#tDev', el).append(a2); ring.className = 'tu-ring live'; $('#tC', el).textContent = 'escuchando…';
      un = listen((m, now) => { const tgt = $('#tT', el).value ? +$('#tT', el).value : null, nd = $('#tNd', el), msg = $('#tM', el); graph(now, tgt); const v = vibNow(now); if (v) $('#tV', el).textContent = v.amp >= 5 && v.rate >= 2 && v.rate <= 9 ? 'Vibrato: ' + fmt1(v.rate) + ' Hz · ±' + Math.round(v.amp) + ' cents' + (v.rate < 4.5 ? ' (algo lento)' : v.rate > 6.5 ? ' (algo rápido)' : ' (buena velocidad)') : 'Nota recta, sin vibrato apreciable.';
        if (m == null) { nd.className = ''; ring.className = 'tu-ring live'; $('#tC', el).textContent = 'escuchando…'; msg.textContent = ''; msg.className = 'tu-msg'; return; }
        const ref = tgt != null ? tgt : Math.round(m); if (ref !== refN) { refN = ref; sm = null; } const c = (m - ref) * 100; sm = sm == null ? c : sm * .55 + c * .45; const heard = Math.round(m), ok2 = Math.abs(sm) <= tolC();
        $('#tN', el).textContent = nameOf(PM(ref)); $('#tC', el).textContent = (sm > 0 ? '+' : sm < 0 ? '−' : '') + Math.abs(Math.round(sm)) + ' cents · ' + fmt1(freq(m)) + ' Hz';
        nd.style.left = (50 + clamp(sm, -50, 50)) + '%'; nd.className = 'on' + (ok2 ? ' ok' : ''); ring.className = 'tu-ring live ' + (ok2 ? 'ok' : 'warn');
        if (FING[heard]) { setOca($('#tO', el), FING[heard]); $('#tH', el).textContent = 'Digitación de ' + nameOf(PM(heard)); }
        msg.className = 'tu-msg ' + (ok2 ? 'ok' : 'warn'); msg.textContent = Math.abs(c) > 50 ? 'Suena ' + nameOf(PM(heard)) + ': lejos del objetivo' : ok2 ? 'Afinada' : sm > 0 ? 'Alta: un poco menos de aire' : 'Baja: un poco más de aire'; }); };
    const graph = (now, tgt) => { const s = $('#tSvg', el); if (!s) return; const W = s.clientWidth || 600, H = s.clientHeight || 170, L = 40, R = 6, T = 8, B = 8, X = t => L + (1 - (now - t) / 6) * (W - L - R), Y = c => T + (50 - clamp(c, -50, 50)) / 100 * (H - T - B), tc = tolC(); let g = `<rect x="${L}" y="${Y(tc)}" width="${W - L - R}" height="${Y(-tc) - Y(tc)}" fill="var(--cyan-bg)"/>`; [50, 25, 0, -25, -50].forEach(c => { g += `<line x1="${L}" x2="${W - R}" y1="${Y(c)}" y2="${Y(c)}" stroke="var(--border)"/><text x="${L - 6}" y="${Y(c) + 4}" text-anchor="end">${c > 0 ? '+' : ''}${c}</text>`; }); let d = '', pen = false; mic.hist.forEach(([t, m]) => { if (m == null) { pen = false; return; } const ref = tgt != null ? tgt : Math.round(m); d += (pen ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Y((m - ref) * 100).toFixed(1); pen = true; }); s.innerHTML = g + `<path d="${d}" fill="none" stroke="var(--cyan)" stroke-width="2" stroke-linejoin="round"/>`; };
    $('#tT', el).onchange = () => { sm = null; refN = null; };
    // metrónomo
    metUI(); const setBpm = v => { met.bpm = clamp(Math.round(v), 30, 220); metUI(); if (met.on) metStart(); };
    $('#mRange', el).oninput = e => { met.bpm = +e.target.value; $('#mBpm', el).textContent = met.bpm; }; $('#mRange', el).onchange = e => setBpm(+e.target.value);
    $$('[data-d]', el).forEach(b => b.onclick = () => setBpm(met.bpm + +b.dataset.d)); $('#mBeats', el).onchange = e => { met.beats = +e.target.value; metUI(); if (met.on) metStart(); }; $('#mSub', el).onchange = e => { met.sub = +e.target.value; metUI(); if (met.on) metStart(); };
    $('#mTap', el).onclick = () => { const t = performance.now(); met.taps = met.taps.filter(x => t - x < 2500); met.taps.push(t); if (met.taps.length >= 3) setBpm(60000 / ((met.taps[met.taps.length - 1] - met.taps[0]) / (met.taps.length - 1))); };
    $('#mGo', el).onclick = () => met.on ? metStop() : metStart();
    // nota de referencia
    let dr = null; const drStop = () => { if (dr) { try { dr.g.gain.setTargetAtTime(0, ac().currentTime, .05); dr.o.stop(ac().currentTime + .3); } catch (e) {} dr = null; } $('#rGo', el).textContent = 'Sonar'; };
    const drStart = m => { drStop(); const a = ac(), o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.value = freq(m); g.gain.setValueAtTime(0, a.currentTime); g.gain.linearRampToValueAtTime(.16 * st.vol / 7, a.currentTime + .15); o.connect(g); g.connect(a.destination); o.start(); dr = { o, g }; $('#rGo', el).textContent = 'Parar'; };
    $('#rGo', el).onclick = () => dr ? drStop() : drStart(+$('#rN', el).value); $('#rN', el).onchange = () => { if (dr) drStart(+$('#rN', el).value); };
    $('#aF', el).onchange = e => analyzeFile(e.target.files[0], el);
    return () => { stopT(); drStop(); metStop(); }; },

  digitaciones(el) { let dm = 72, flat = false; el.innerHTML = `<h1>Digitaciones</h1><p class="mut">Las 21 notas de tu ocarina, de ${RNG(' a ')}${DSH() ? ' (altura real)' : ', escritas como en los métodos: una octava más bajas de como suenan'}. Pulsa una nota para verla y oírla.</p><div class="pair"><div>${oca(FING[72])}${LEGEND}</div><div><div class="target"><b id="dN"></b><span id="dS"></span></div><div id="dStaff"></div></div></div><p id="dH"></p><div class="row"><button class="btn" id="dP">Escuchar</button><button class="btn" id="dF" aria-pressed="false">Ver bemoles</button></div><div class="keys" id="dK"></div>`;
    const draw = () => { const p = P(spell(dm, flat)); setOca(el, FING[dm]); $('#dN', el).textContent = nameOf(p); $('#dS', el).textContent = fmt1(freq(dm)) + ' Hz'; $('#dStaff', el).innerHTML = oneNote(p, 260); $('#dH', el).textContent = holesText(dm); $('#dK', el).innerHTML = RANGE.map(m => { const q = P(spell(m, flat)); return `<button data-m="${m}" class="${q.acc ? 'blk' : ''}" aria-pressed="${m === dm}">${ES[q.L] + accS(q.acc)}<small>${sciOf(q)}</small></button>`; }).join(''); };
    draw(); $('#dK', el).onclick = e => { const b = e.target.closest('button'); if (b) { dm = +b.dataset.m; draw(); playNote(dm); } }; $('#dP', el).onclick = () => playNote(dm, 1.4); $('#dF', el).onclick = e => { flat = !flat; e.currentTarget.setAttribute('aria-pressed', flat); draw(); }; },

  ajustes(el) { el.innerHTML = `<h1>Ajustes</h1><div class="stack">
    <div class="card"><h3>Apariencia</h3><div class="row"><label class="row" style="font-weight:400"><input type="radio" name="tema" value="oscuro"> Oscuro (predeterminado)</label><label class="row" style="font-weight:400"><input type="radio" name="tema" value="claro"> Claro</label><label class="row" style="font-weight:400"><input type="radio" name="tema" value="sistema"> Del sistema</label></div>
      <h3 style="margin-top:16px">Nombres de las notas</h3><p class="mut small" style="margin:0 0 8px">Por defecto, como en los métodos y las webs de tabs: la ocarina se escribe una octava más baja de como suena, con el Do grave en <b>Do4</b> (rango ${nameOf(PM(69))}–${nameOf(PM(89))}). El afinador mide siempre el sonido real.</p>
      <label class="row" style="font-weight:400"><input type="checkbox" id="altReal"> Mostrar la altura real (una octava más aguda: Do grave = Do5)</label><p class="small" style="margin:4px 0 0">Cambia los nombres y el pentagrama. Las canciones que escribes o pegas siguen usando la octava de método (C4 = Do grave).</p></div>
    <div class="card" id="micCard"><h3>Micrófono</h3><p class="small">Elige el micrófono con el que tocas y comprueba que la barra de nivel se mueve al tocar.</p><div class="row" style="margin-bottom:12px"><button class="big" id="mpGo">Probar micrófono</button></div><div id="mpBox"></div>
     <label for="sens" style="display:block;margin-top:14px">Sensibilidad: <b id="sensV"></b></label><input type="range" id="sens" min="1" max="10" step="1"><p class="small">Súbela si la app no te oye; bájala si reconoce notas cuando no tocas (ruido de fondo). La rayita de la barra de nivel marca el mínimo que escucha.</p>
     <label class="row" style="font-weight:400"><input type="checkbox" id="agc"> Subir el volumen del micrófono automáticamente (para micrófonos muy flojos)</label></div>
    <div class="card"><h3>Lecciones</h3><p style="margin-bottom:6px"><b>Exigencia al tocar</b></p><div class="row"><label class="row" style="font-weight:400"><input type="radio" name="exig" value="relajada"> Relajada</label><label class="row" style="font-weight:400"><input type="radio" name="exig" value="normal"> Normal</label><label class="row" style="font-weight:400"><input type="radio" name="exig" value="estricta"> Estricta</label></div><p class="small">Cuánto puede desafinar una nota para darla por buena: relajada hasta 50 cents (media nota), normal hasta 45, estricta hasta 30. Relajada ayuda al principio; estricta, cuando ya controlas el aire. La afinación fina se practica en el afinador.</p>
     <label class="row" style="font-weight:400"><input type="checkbox" id="auto"> Pasar solo al siguiente ejercicio cuando lo consigo</label>
     <label class="row" style="font-weight:400;margin-top:8px"><input type="checkbox" id="libre"> Desbloquear todas las lecciones (para saltar lo que ya sabes)</label></div>
    <div class="card"><h3>Sonido</h3><label for="vol">Volumen de la app: <b id="volV"></b></label><input type="range" id="vol" min="0" max="10" step="1"><p class="small">Notas de ejemplo, metrónomo y nota de referencia.</p><button class="btn" id="volT">Probar sonido</button></div>
    <div class="card"><h3>Afinación de tu ocarina</h3><div class="row"><label class="row"><input type="radio" name="ref" value="442"> La = 442 Hz (Night by Noble)</label><label class="row"><input type="radio" name="ref" value="440"> 440 Hz</label></div></div>
    <div class="card"><h3>Revisar tu progreso con Claude</h3><p>Copia un resumen y pégalo en el chat del proyecto Ocarina.</p><button class="big" id="cp">Copiar mi progreso</button><textarea id="cpT" hidden readonly aria-label="Resumen del progreso"></textarea></div>
    <div class="card"><h3>Copia de seguridad</h3><p class="small">Tu progreso se guarda en este navegador. Para pasarlo a otro ordenador, copia el código y pégalo allí.</p><div class="row"><button class="btn" id="ex">Copiar código</button><button class="btn" id="imB">Pegar un código</button></div><div id="im" hidden class="stack" style="margin-top:12px"><textarea id="imT" aria-label="Código de copia"></textarea><div class="row"><button class="big" id="imGo">Restaurar</button></div><p class="err" id="imE"></p></div></div>
    <div class="card"><h3>Empezar de cero</h3><p class="small">Borra lecciones, registro, récords y canciones tuyas de este navegador. Tus ajustes (micrófono, sonido, tema…) se mantienen.</p><button class="btn" id="rs">Borrar mi progreso</button><button class="big" id="rs2" hidden style="background:var(--danger);border-color:var(--danger);color:#fff">Sí, borrar todo</button></div>
    <p class="small">Versión ${APP_VERSION}${LOCAL ? ' (copia local)' : ''}. Fuentes: Figtree y Noto Music (licencia SIL OFL). Digitaciones estándar de ocarina de 12 agujeros en Do.</p></div>`;
    $$('input[name=tema]', el).forEach(r => { r.checked = r.value === st.tema; r.onchange = () => { st.tema = r.value; save(); applyTema(); }; });
    $('#altReal', el).checked = st.altReal; $('#altReal', el).onchange = e => { st.altReal = e.target.checked; save(); window.OQ_RANGO = RNG(); toast(st.altReal ? 'Nombres en altura real: Do grave = Do5' : 'Nombres de método: Do grave = Do4'); };
    $$('input[name=ref]', el).forEach(r => { r.checked = +r.value === st.ref; r.onchange = () => { st.ref = +r.value; save(); toast('Afinación: La = ' + st.ref + ' Hz'); }; });
    $('#libre', el).checked = !!st.libre; $('#libre', el).onchange = e => { st.libre = e.target.checked; save(); };
    $('#auto', el).checked = st.auto; $('#auto', el).onchange = e => { st.auto = e.target.checked; save(); };
    $$('input[name=exig]', el).forEach(r => { r.checked = r.value === st.exig; r.onchange = () => { st.exig = r.value; save(); }; });
    const sensUI = () => { $('#sens', el).value = st.sens; $('#sensV', el).textContent = st.sens + ' de 10'; }; sensUI(); $('#sens', el).oninput = e => { st.sens = +e.target.value; sensUI(); save(); };
    const volUI = () => { $('#vol', el).value = st.vol; $('#volV', el).textContent = st.vol + ' de 10'; }; volUI(); $('#vol', el).oninput = e => { st.vol = +e.target.value; volUI(); save(); }; $('#volT', el).onclick = () => playNote(81, .8);
    $('#agc', el).checked = st.agc; $('#agc', el).onchange = async e => { st.agc = e.target.checked; save(); if (mic.state === 'on') { await micRestart(); toast('Micrófono reiniciado'); } };
    let panelOff = null; const box = $('#mpBox', el);
    const panelOn = () => { if (panelOff) panelOff(); box.innerHTML = micPanelHTML(); panelOff = micPanelBind(box); };
    $('#mpGo', el).onclick = async () => { if (panelOff) { panelOff(); panelOff = null; box.innerHTML = ''; $('#mpGo', el).textContent = 'Probar micrófono'; return; } const ok = await micStart(); if (!ok) { box.innerHTML = '<p class="err"></p>'; box.firstChild.textContent = micMsg(); return; } $('#mpGo', el).textContent = 'Terminar la prueba'; panelOn(); };
    const copy = async (txt, ta) => { try { await navigator.clipboard.writeText(txt); toast('Copiado'); } catch (e) { ta.hidden = false; ta.value = txt; ta.select(); toast('Selecciona el texto y cópialo'); } };
    $('#cp', el).onclick = () => copy(summary(), $('#cpT', el));
    $('#ex', el).onclick = () => copy(btoa(unescape(encodeURIComponent(JSON.stringify(st)))), $('#cpT', el));
    $('#imB', el).onclick = () => $('#im', el).hidden = false;
    $('#imGo', el).onclick = () => { try { const o = JSON.parse(decodeURIComponent(escape(atob($('#imT', el).value.trim())))); if (!o || !Array.isArray(o.done) || !Array.isArray(o.ses)) throw 0; Object.keys(st).forEach(k => delete st[k]); Object.assign(st, DEF(), o); sanitize(); save(); applyTema(); toast('Progreso restaurado'); go('inicio'); } catch (e) { $('#imE', el).textContent = 'Ese código no es válido.'; } };
    $('#rs', el).onclick = () => { $('#rs2', el).hidden = false; };
    $('#rs2', el).onclick = () => { const keep = { ref: st.ref, micId: st.micId, sens: st.sens, agc: st.agc, exig: st.exig, vol: st.vol, auto: st.auto, jg: st.jg, tema: st.tema, nota: 2, altReal: st.altReal, vistas: st.vistas }; Object.keys(st).forEach(k => delete st[k]); Object.assign(st, DEF(), keep); save(); toast('Progreso borrado'); go('inicio'); };
    if (goMic) { goMic = false; setTimeout(() => $('#micCard', el).scrollIntoView({ block: 'start' }), 50); }
    return () => { if (panelOff) panelOff(); }; }
};
function rangeText(flat) { const ns = flat.filter(n => !n.rest); const lo = ns.reduce((a, n) => n.midi < a.midi ? n : a, ns[0]), hi = ns.reduce((a, n) => n.midi > a.midi ? n : a, ns[0]); return 'de ' + nameOf(lo) + ' a ' + nameOf(hi); }
function micMsg() { if (mic.state === 'unsupported') return 'Este navegador no permite usar el micrófono aquí. Abre la app en Chrome o Edge desde su dirección https.'; const e = mic.err; if (e === 'NotFoundError' || e === 'OverconstrainedError') return 'No encuentro ningún micrófono conectado. Conéctalo y vuelve a intentarlo.'; if (e === 'NotReadableError' || e === 'AbortError') return 'Windows no deja abrir el micrófono: puede que otro programa lo esté usando en exclusiva. Ciérralo, o elige otro micrófono en Ajustes.'; return 'El permiso del micrófono está bloqueado. Pulsa el icono de ajustes junto a la dirección (en la app instalada, el menú ⋮ → Información de la app) y permite el micrófono. Revisa también Windows: Configuración → Privacidad y seguridad → Micrófono.'; }
function summary() { const L = nextLesson(), by = byDay(); const last = Object.keys(by).sort().slice(-7).map(d => d + ': ' + by[d] + ' min').join('; ');
  const weak = Object.entries(st.notes).map(([m, o]) => ({ m: +m, e: o.r[1] ? 1 - o.r[0] / o.r[1] : 0, t: o.r[1] })).filter(x => x.t >= 3 && x.e > .2).sort((a, b) => b.e - a.e).slice(0, 5).map(x => nameOf(PM(x.m)) + ' (' + Math.round(x.e * 100) + '% fallos)');
  return `Mi progreso en la app de ocarina (${today()}):\n- Lecciones hechas: ${st.done.length} de ${LESSONS.length}${L ? '. Siguiente: ' + L.id + ' «' + L.t + '»' : '. Curso completado'}\n- Racha: ${streak()} días · ${weekMin()} min en los últimos 7 días\n- Últimas sesiones: ${last || 'ninguna'}\n- Notas que más fallo leyendo: ${weak.join(', ') || 'ninguna destacada'}\n- Afinación: La = ${st.ref} Hz`; }

/* ================= analizador de grabaciones ================= */
async function analyzeFile(f, el) { if (!f) return; const msg = $('#aMsg', el); $('#aOut', el).hidden = true; msg.textContent = 'Leyendo…';
  try { const a = ac(), au = await a.decodeAudioData(await f.arrayBuffer()); let sr = au.sampleRate; const raw = au.getChannelData(0), N = Math.min(raw.length, sr * 40); let x; if (sr >= 44100) { x = new Float32Array(N >> 1); for (let i = 0; i < x.length; i++) x[i] = (raw[2 * i] + raw[2 * i + 1]) / 2; sr /= 2; } else x = raw.slice(0, N);
    const Wn = Math.round(sr * .021), tmin = Math.floor(sr / 1600), tmax = Math.ceil(sr / 380), hop = Math.round(sr * .02), fr = [], rms = []; let mx = 0; for (let o = 0; o + Wn + tmax + 2 < x.length; o += hop) { let s = 0; for (let j = 0; j < Wn; j++) s += x[o + j] ** 2; const r = Math.sqrt(s / Wn); rms.push(r); if (r > mx) mx = r; }
    let k = 0; for (let o = 0; o + Wn + tmax + 2 < x.length; o += hop, k++) { if (rms[k] < Math.max(.004, mx * .12)) { fr.push(0); continue; } const t = yin(x, o, Wn, tmin, tmax); fr.push(t ? sr / t : 0); if (k % 150 === 0) { msg.textContent = 'Analizando… ' + Math.round(o / x.length * 100) + '%'; await new Promise(r => setTimeout(r)); } }
    const dt = hop / sr, mf = fr.map(v => v > 0 ? 69 + 12 * Math.log2(v / st.ref) : null); for (let i = 1; i < mf.length - 1; i++) if (mf[i] != null && mf[i - 1] != null && mf[i + 1] != null && Math.abs(mf[i] - mf[i - 1]) > 1.5 && Math.abs(mf[i] - mf[i + 1]) > 1.5) mf[i] = (mf[i - 1] + mf[i + 1]) / 2;
    const segs = []; let cur = null; mf.forEach((m, i) => { const r = m == null ? null : Math.round(m); if (r != null && cur && cur.n === r && i - cur.e <= 3) { cur.e = i; cur.v.push(m); } else { if (cur && cur.v.length * dt >= .3) segs.push(cur); cur = r == null ? null : { n: r, e: i, v: [m] }; } }); if (cur && cur.v.length * dt >= .3) segs.push(cur);
    if (!segs.length) { msg.textContent = 'No encontré notas estables. Graba más cerca y con notas de al menos medio segundo.'; return; }
    const rows = segs.map(s => { const c = s.v.map(v => (v - s.n) * 100), dur = s.v.length * dt, K = Math.max(3, Math.round(.35 / dt)); const tr = c.map((_, i) => { let q = 0, n = 0; for (let j = Math.max(0, i - (K >> 1)); j <= Math.min(c.length - 1, i + (K >> 1)); j++) { q += c[j]; n++; } return q / n; }); const r = c.map((v, i) => v - tr[i]); const mean = c.reduce((p, q) => p + q, 0) / c.length; const sd = Math.sqrt(tr.reduce((p, q) => p + (q - mean) ** 2, 0) / tr.length); const amp = Math.sqrt(2 * r.reduce((p, q) => p + q * q, 0) / r.length); let zc = 0, sg = 0; r.forEach(v => { const q = v > 2 ? 1 : v < -2 ? -1 : 0; if (q && sg && q !== sg) zc++; if (q) sg = q; }); return { n: s.n, dur, mean, sd, amp, rate: zc / 2 / dur }; });
    $('#aRows', el).innerHTML = rows.map(r => { const vib = r.amp >= 6 && r.rate >= 2 && r.rate <= 9; const tip = r.n < 69 || r.n > 89 ? 'Fuera del rango de tu ocarina.' : Math.abs(r.mean) <= 10 ? (vib ? (r.rate < 4.5 ? 'Afinada. Vibrato algo lento.' : r.rate > 6.5 ? 'Afinada. Vibrato rápido: relájalo.' : 'Afinada y con buen vibrato.') : r.sd > 8 ? 'Afinada de media, pero se mueve: aire más quieto.' : 'Afinada y estable.') : r.mean > 0 ? 'Alta: sopla un poco menos.' : 'Baja: sopla un poco más o revisa que tapas bien.'; return `<tr><td><b>${nameOf(PM(r.n))}</b></td><td class="n">${fmt1(r.dur)} s</td><td class="n">${r.mean > 0 ? '+' : ''}${Math.round(r.mean)} cents</td><td class="n">±${Math.round(r.sd)}</td><td class="n">${vib ? fmt1(r.rate) + ' Hz · ±' + Math.round(r.amp) : '–'}</td><td>${tip}</td></tr>`; }).join('');
    $('#aOut', el).hidden = false; msg.textContent = f.name.slice(0, 60);
    const s = $('#aSvg', el), W = s.clientWidth || 600, H = s.clientHeight || 260, v = mf.filter(m => m != null); let lo = Math.floor(Math.min(...v)) - 1, hi = Math.ceil(Math.max(...v)) + 1; if (hi - lo < 4) { lo--; hi++; } const L = 58, R = 10, T = 10, B = 26, X = i => L + i / (mf.length - 1 || 1) * (W - L - R), Y = m => T + (hi - m) / (hi - lo) * (H - T - B); let g = ''; const step = hi - lo > 14 ? 2 : 1; for (let m = lo; m <= hi; m += step) g += `<line x1="${L}" x2="${W - R}" y1="${Y(m)}" y2="${Y(m)}" stroke="var(--border)"/><text x="${L - 8}" y="${Y(m) + 4}" text-anchor="end">${nameOf(PM(m))}</text>`; let d = '', pen = false; mf.forEach((m, i) => { if (m == null) { pen = false; return; } d += (pen ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(m).toFixed(1); pen = true; }); const secs = mf.length * dt, ts = secs > 20 ? 5 : secs > 8 ? 2 : 1; for (let t = 0; t <= secs; t += ts) g += `<text x="${X(t / dt)}" y="${H - 6}" text-anchor="middle">${t}s</text>`; s.innerHTML = g + `<path d="${d}" fill="none" stroke="var(--cyan)" stroke-width="2"/>`;
  } catch (err) { msg.textContent = 'No se pudo leer el audio. Prueba con otro formato (m4a, mp3 o wav).'; } }

/* ================= sesión guiada ================= */
let S = null;
function startLesson(id) { const L = LESSONS.find(x => x.id === id); if (!L || !unlocked(L)) return; const k = known(); const steps = [{ t: 'micro' }];
  if (L.id !== '1.1') { steps.push({ t: 'explica', h: 'Calentamiento', p: ['Respira 4 tiempos llenando el abdomen.', 'Suelta el aire 8 tiempos haciendo “sss”.', 'Repite 3 veces.'] }); const w = k.filter(n => ['C4', 'D4', 'E4', 'F4', 'G4'].includes(n)); steps.push({ t: 'larga', n: w[Math.floor(Math.random() * w.length)] || 'C4', s: 4, tol: 20, h: 'Nota larga para calentar' }); }
  steps.push(...L.steps); const rev = k.filter(n => !L.nuevas.includes(n)); if (rev.length >= 3 && !L.steps.some(s => s.t === 'leer')) steps.push({ t: 'leer', pool: weighted(rev), n: 5, acc: rev.some(n => n.length > 2) ? 1 : 0, h: 'Repaso' });
  steps.push({ t: 'fin' }); openSession({ L, steps }); }
function startReview() { const k = known(); const pool = k.length >= 3 ? k : ['C4', 'D4', 'E4', 'F4', 'G4']; const nat = pool.filter(n => n.length === 2); const songs = SONGS.filter(s => s.w <= Math.max(2, parseInt((nextLesson() || LESSONS[LESSONS.length - 1]).id))); const song = songs[Math.floor(Math.random() * songs.length)] || SONGS[2];
  const worst = [...pool].sort((a, b) => { const ea = st.notes[P(a).midi], eb = st.notes[P(b).midi]; const fa = ea && ea.r[1] ? 1 - ea.r[0] / ea.r[1] : 0, fb = eb && eb.r[1] ? 1 - eb.r[0] / eb.r[1] : 0; return fb - fa; })[0];
  openSession({ L: { id: 'repaso', t: 'Repaso rápido' }, steps: [{ t: 'micro' }, { t: 'larga', n: nat[0] || 'C4', s: 4, tol: 20, h: 'Nota larga para calentar' }, { t: 'leer', pool: weighted(pool), n: 10, acc: pool.some(n => n.length > 2) ? 1 : 0, h: 'Lectura' }, { t: 'toca', n: worst, reps: 3, h: 'La nota que más te cuesta' }, { t: 'cancion', id: song.id }, { t: 'fin' }] }); }
function openSession(o) { S = { ...o, i: 0, t0: Date.now(), nomic: false, skipped: 0, off: null, hold: null, saved: false }; if (mic.state === 'on') S.steps = S.steps.filter(s => s.t !== 'micro'); $('#session').hidden = false; document.body.style.overflow = 'hidden'; S.hold = listen(() => {}); renderStep(); }
function closeSession() { if (!S) return; if (reloadPending) setTimeout(() => location.reload(), 300); if (S.off) S.off(); hush(); metStop(); const mins = Math.round((Date.now() - S.t0) / 60000); if (!S.saved && mins >= 1) { st.ses.push({ id: Date.now().toString(36), f: today(), min: mins, l: S.L.id, parcial: 1 }); save(); } if (S.hold) S.hold(); S = null; $('#session').hidden = true; document.body.style.overflow = ''; route(); }
$('#sExit').onclick = closeSession;
/* atajos (PC): Escape sale, flechas = paso anterior / siguiente; en Practicar, Espacio empieza */
addEventListener('keydown', e => { const typing = /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || e.target.isContentEditable;
  if (S) { if (e.key === 'Escape') closeSession(); else if (!typing && e.key === 'ArrowRight' && !$('#sNext').disabled) { e.preventDefault(); $('#sNext').click(); } else if (!typing && e.key === 'ArrowLeft' && !$('#sBack').hidden) { e.preventDefault(); $('#sBack').click(); } return; }
  if (!GM && view === 'inicio' && e.key === ' ' && !typing && !['BUTTON', 'A'].includes(e.target.tagName)) { const g = $('#hGo'); if (g) { e.preventDefault(); g.click(); } } });
$('#sBack').onclick = () => { if (S && S.i > 0) { S.i--; renderStep(); } };
$('#sSkip').onclick = () => { if (S) { S.skipped++; next(); } };
$('#sNext').onclick = () => { if (!S) return; if (S.steps[S.i].t === 'fin') { closeSession(); return; } next(); };
function next() { if (!S) return; if (S.i < S.steps.length - 1) { S.i++; renderStep(); } }
function renderStep() { if (S.off) { S.off(); S.off = null; } hush(); metStop(true); metUI(); const s = S.steps[S.i], body = $('#sBody'); const real = S.steps.filter(x => x.t !== 'micro'); const ri = Math.max(0, real.indexOf(s));
  $('#sBar').style.width = (S.i / (S.steps.length - 1) * 100) + '%'; $('#sCount').textContent = s.t === 'micro' ? '' : (ri + 1) + ' / ' + real.length;
  $('#sBack').hidden = S.i === 0; $('#sSkip').hidden = ['explica', 'fin', 'micro', 'met'].includes(s.t); const nx = $('#sNext'); nx.textContent = s.t === 'fin' ? 'Terminar' : 'Siguiente'; nx.disabled = !['explica', 'fin', 'met'].includes(s.t);
  body.scrollTop = 0; body.innerHTML = '<div class="s-in" id="sIn"></div>'; const el = $('#sIn');
  const api = { done(auto) { nx.disabled = false; if (auto && st.auto) { const at = S.i; setTimeout(() => { if (S && S.i === at) next(); }, 1300); } } };
  S.off = STEP[s.t](s, el, api) || null; nx.focus({ preventScroll: true }); }
function noMicHTML(txt) { return `<div class="notice"><p style="margin:0 0 10px">${txt}</p><button class="btn" data-hecho>Hecho</button></div>`; }
function bindNoMic(el, api) { const b = $('[data-hecho]', el); if (b) b.onclick = () => { b.disabled = true; b.textContent = 'Hecho ✓'; api.done(); }; }
function hearBtn(el, midis, gap = .5) { const b = $('[data-hear]', el); if (b) b.onclick = () => { hush(); const a = ac(); let t = a.currentTime + .05; midis.forEach(m => { tone(m, t, gap * .9); t += gap; }); }; }
function visHTML(v) { if (!v) return ''; const parts = []; if (v.oca) parts.push(`<div>${oca(FING[P(v.oca).midi])}${LEGEND}</div>`); if (v.staff) parts.push(`<div><div class="score" data-staff="${esc(v.staff)}"></div>${v.staff.split(' ').length === 1 ? `<p class="small">${esc(nameOf(P(v.staff)))}</p>` : ''}</div>`); if (v.score) parts.push(`<div class="score" data-score="1"></div>`); return `<div class="pair${parts.length === 1 ? ' one' : ''}">${parts.join('')}</div>`; }
function visDraw(el, v) { if (!v) return null; const fill = () => { const a = $('[data-staff]', el); if (a) renderScore(a, { bars: seqBars(v.staff), ts: null }); const b = $('[data-score]', el); if (b) renderScore(b, { bars: parseSong(v.score), ts: v.ts || [4, 4], key: v.key || {} }); }; fill(); const ro = new ResizeObserver(fill); $$('.score', el).forEach(x => ro.observe(x)); return () => ro.disconnect(); }

const STEP = {
  micro(s, el, api) { el.innerHTML = `<h1>La app te escucha</h1><p class="lead">Para saber si tocas la nota correcta necesito el micrófono. No se graba ni se envía nada: todo se analiza en tu ordenador.</p><button class="big" id="mOn">Activar micrófono</button><p class="status" id="mSt" aria-live="polite"></p><div id="mLive"></div>`;
    let un = null; const on = async () => { const ok = await micStart(); if (!S) return; const stEl = $('#mSt', el);
      if (ok) { $('#mOn', el).hidden = true; stEl.className = 'status'; stEl.textContent = 'Toca una nota larga. Si la barra de nivel no se mueve, elige otro micrófono.'; $('#mLive', el).innerHTML = micPanelHTML() + '<p class="small">Puedes cambiar esto cuando quieras en Ajustes → Micrófono.</p>'; api.done(); if (un) un(); const panel = micPanelBind(el); const watch = listen(m => { if (m != null) { stEl.className = 'status ok'; stEl.textContent = 'Te oigo. Pulsa Siguiente.'; } }); un = () => { panel(); watch(); }; }
      else { stEl.className = 'status bad'; stEl.textContent = micMsg(); $('#mOn', el).textContent = 'Volver a intentar'; $('#mLive', el).innerHTML = '<button class="btn" id="mNo">Seguir sin micrófono</button><p class="small" style="margin-top:8px">Sin micrófono tú marcas cada ejercicio como hecho.</p>'; $('#mNo', el).onclick = () => { S.nomic = true; next(); }; } };
    $('#mOn', el).onclick = on; return () => un && un(); },

  explica(s, el) { el.innerHTML = `<h1>${esc(NT(s.h))}</h1><ul class="say">${s.p.map(x => `<li>${esc(NT(x))}</li>`).join('')}</ul>${visHTML(s.vis)}`; return visDraw(el, s.vis); },

  toca(s, el, api) { const p = P(s.n); el.innerHTML = `<p class="eyebrow">${esc(s.h || 'Toca esta nota ' + s.reps + ' veces')}</p><div class="pair"><div>${oca(FING[p.midi])}${LEGEND}</div><div><div class="target"><b>${nameOf(p)}</b></div>${oneNote(p, 240)}<button class="btn sm" data-hear>Escuchar</button></div></div><div class="reps">${'<i></i>'.repeat(s.reps)}</div><p class="status" id="st" aria-live="polite">Corta cada nota con “tu” y vuelve a empezar.</p>${S.nomic ? noMicHTML('Tócala ' + s.reps + ' veces y pulsa Hecho.') : liveHTML()}`;
    hearBtn(el, [p.midi], 1); if (S.nomic) { bindNoMic(el, api); return; } const reps = $$('.reps i', el), stEl = $('#st', el); let c = 0, wrong = null, wsince = 0;
    let tOk = null, onsOk = 0, offT = null, offC = 0; const say = (cl, tx) => { if (stEl.textContent !== tx) { stEl.className = 'status ' + cl; stEl.textContent = tx; } };
    const f = follower(Array(s.reps).fill(p.midi), .3, k => { c = k; tOk = null; reps[k - 1].classList.add('ok'); reps[k - 1].textContent = '✓'; noteStat(p.midi, 'p', true); if (k >= s.reps) { stEl.className = 'status ok'; stEl.textContent = '¡Perfecto!'; chime(); api.done(true); } else { stEl.className = 'status ok'; stEl.textContent = '¡Bien! Otra vez.'; } });
    return listen((m, t, rms, ons) => { liveSet(el, m, p.midi); const c0 = c; f(m, t, rms, ons); if (c >= s.reps) return; if (c !== c0) { tOk = t; onsOk = ons; return; } const r = m == null ? null : Math.round(m);
      if (r != null && r !== p.midi && Math.abs(m - p.midi) > .5) { offT = null; if (wrong !== r) { wrong = r; wsince = t; } else if (t - wsince > .7) say('bad', 'Suena ' + nameOf(PM(r)) + '. ' + (r > p.midi ? 'Revisa que tapas bien todos los agujeros, o sopla más suave.' : 'Sopla un poco más fuerte, o revisa los dedos.')); return; }
      wrong = null; if (m == null) { offT = null; return; }
      /* es la nota, pero tan desafinada que no cuenta: decir cuánto y hacia dónde (en la ocarina, más aire = más alta) */
      const cents = Math.round((m - p.midi) * 100); if (Math.abs(m - p.midi) >= tolS()) { if (offT == null) { offT = t; offC = cents; } else offC = offC * .7 + cents * .3; if (t - offT > .6) say('bad', 'Es ' + nameOf(p) + ', pero ' + Math.abs(Math.round(offC)) + ' cents ' + (offC > 0 ? 'alta: sopla un poco más suave.' : 'baja: sopla un poco más fuerte.') + ' En Ajustes puedes poner la exigencia en «relajada».'); return; }
      offT = null;
      /* sigue sonando la misma nota sin cortar después de contarla */
      if (tOk != null && c > 0 && ons === onsOk && t - tOk > 1.2) say('', 'Para que cuente otra vez, corta el aire con la lengua («tu») y vuelve a soplar: no hace falta parar del todo.'); else if (ons !== onsOk) tOk = null; }); },

  larga(s, el, api) { const p = P(s.n); el.innerHTML = `<p class="eyebrow">${esc(s.h || 'Nota larga')}</p><div class="pair"><div>${oca(FING[p.midi])}</div><div><div class="target"><b>${nameOf(p)}</b><span>${s.s} segundos, sin cortar el aire</span></div><div class="ring" id="rg"><span id="rgT">0</span></div><button class="btn sm" data-hear style="margin-top:12px">Escuchar</button></div></div><p class="status" id="st" aria-live="polite">Sopla suave y constante. El círculo se llena mientras estás afinado.</p>${S.nomic ? noMicHTML('Sostén la nota ' + s.s + ' segundos y pulsa Hecho.') : liveHTML()}`;
    hearBtn(el, [p.midi], 2); if (S.nomic) { bindNoMic(el, api); return; } let acc = 0, last = null, sil = null, fin = false; const rg = $('#rg', el), stEl = $('#st', el);
    return listen((m, t) => { liveSet(el, m, p.midi); if (fin) return; const dt = last == null ? 0 : Math.min(.1, t - last); last = t;
      if (m == null) { if (acc > 0) { if (sil == null) sil = t; if (t - sil > .4) { acc = 0; stEl.className = 'status bad'; stEl.textContent = 'Se cortó. Respira y vuelve a empezar.'; } } }
      else { sil = null; const c = (m - p.midi) * 100; if (Math.abs(c) <= s.tol * tolF()) { acc += dt; stEl.className = 'status'; stEl.textContent = 'Así, aguanta…'; } else if (Math.abs(c) < 60) { stEl.className = 'status bad'; stEl.textContent = c > 0 ? 'Un poco alta: menos aire.' : 'Un poco baja: algo más de aire.'; } else { stEl.className = 'status bad'; stEl.textContent = 'Suena ' + nameOf(PM(Math.round(m))) + ': revisa los dedos.'; } }
      rg.style.setProperty('--p', Math.min(1, acc / s.s)); $('#rgT', el).textContent = Math.min(s.s, Math.floor(acc)) + 's';
      if (acc >= s.s) { fin = true; stEl.className = 'status ok'; stEl.textContent = '¡Nota estable!'; noteStat(p.midi, 'p', true); chime(); api.done(true); } }); },

  sec(s, el, api) { const ns = s.ns.trim().split(/\s+/).map(P), bars = seqBars(s.ns), flat = bars.flat(); const rep = s.rep || 1; el.innerHTML = `<p class="eyebrow">Toca la secuencia</p><h2>${esc(s.h || '')}</h2><div class="pair"><div class="score" id="sc"></div><div><div id="so">${oca(FING[ns[0].midi])}</div><div class="target"><b id="sn">${nameOf(ns[0])}</b></div><button class="btn sm" data-hear>Escuchar</button></div></div><p class="status" id="st" aria-live="polite">Toca la nota marcada en color. Avanzo cuando la oigo.</p>${S.nomic ? noMicHTML('Tócala entera, despacio, y pulsa Hecho.') : liveHTML()}`;
    const sc = $('#sc', el); let cur = 0; const mark = () => $$('.nt', sc).forEach(g => { const i = +g.dataset.i; g.classList.toggle('cur', i === cur); g.classList.toggle('ok', i < cur); }); const draw = () => { renderScore(sc, { bars, ts: null }); mark(); }; draw(); const ro = new ResizeObserver(draw); ro.observe(sc);
    hearBtn(el, ns.map(p => p.midi)); if (S.nomic) { bindNoMic(el, api); return () => ro.disconnect(); }
    const f = follower(ns.map(p => p.midi), .1, k => { cur = k; mark(); if (k < ns.length) { setOca($('#so', el), FING[ns[k].midi]); $('#sn', el).textContent = nameOf(ns[k]); } else { $('#st', el).className = 'status ok'; $('#st', el).textContent = '¡Secuencia completa!'; chime(); api.done(true); } });
    const un = listen((m, t, rms, ons) => { liveSet(el, m, cur < ns.length ? ns[cur].midi : null); f(m, t, rms, ons); }); return () => { un(); ro.disconnect(); }; },

  leer(s, el, api) { const need = s.n, me = S.i; let got = 0, cur = null, acc = 0, misses = 0, lock = false; const pool = s.pool.map(P).filter(Boolean);
    el.innerHTML = `<p class="eyebrow">${esc(s.h || 'Lectura')}</p><h2>¿Qué nota es?</h2><p class="mut">Pulsa su nombre${S.nomic ? '' : ' o tócala en la ocarina'}. <b id="cnt">0/${need}</b></p><div class="pair"><div id="card"></div><div><p class="status" id="st" aria-live="polite"></p><div id="fo"></div></div></div>${s.acc ? '<div class="accrow" id="ar"><button class="btn sm" data-a="0" aria-pressed="true">♮ natural</button><button class="btn sm" data-a="1" aria-pressed="false">♯ sostenido</button><button class="btn sm" data-a="-1" aria-pressed="false">♭ bemol</button></div>' : ''}<div class="ans" id="ans">${LET.map(l => `<button data-l="${l}">${ES[l]}</button>`).join('')}</div>${S.nomic ? '' : liveHTML()}`;
    const stEl = $('#st', el); const setAcc = a => { acc = a; $$('#ar button', el).forEach(b => b.setAttribute('aria-pressed', +b.dataset.a === a)); };
    const ask = () => { let p; do { p = pool[Math.floor(Math.random() * pool.length)]; } while (cur && pool.length > 1 && p.midi === cur.midi); cur = p; misses = 0; lock = false; $('#card', el).innerHTML = oneNote(p, 340); $('#fo', el).innerHTML = ''; stEl.className = 'status'; stEl.textContent = ''; $$('#ans button', el).forEach(b => b.className = ''); setAcc(0); };
    const right = how => { lock = true; got++; noteStat(cur.midi, 'r', misses === 0); $('#cnt', el).textContent = got + '/' + need; stEl.className = 'status ok'; stEl.textContent = (how === 'play' ? '¡Bien tocada! ' : '¡Bien! ') + nameOf(cur); $('#fo', el).innerHTML = oca(FING[cur.midi]); if (how !== 'play') playNote(cur.midi, .7); if (got >= need) { chime(); stEl.textContent = '¡Lectura completada!'; api.done(true); } else setTimeout(() => { if (S && S.i === me) ask(); }, 1100); };
    if (s.acc) $('#ar', el).onclick = e => { const b = e.target.closest('button'); if (b) setAcc(+b.dataset.a); };
    $('#ans', el).onclick = e => { const b = e.target.closest('button'); if (!b || lock || got >= need) return; const L = b.dataset.l, pm = midiOf(L, acc, cur.oct); if ((L === cur.L && acc === cur.acc) || pm === cur.midi) { b.className = 'good'; right('click'); } else { b.className = 'bad'; misses++; noteStat(cur.midi, 'r', false); if (misses >= 2) { lock = true; stEl.className = 'status bad'; stEl.textContent = 'Era ' + nameOf(cur) + '. Fíjate en el dibujo.'; $('#fo', el).innerHTML = oca(FING[cur.midi]); setTimeout(() => { if (S && S.i === me) ask(); }, 2200); } else { stEl.className = 'status bad'; stEl.textContent = 'No es ' + ES[L] + accS(acc) + '. Prueba otra vez.'; } } };
    ask(); if (S.nomic) return; let since = null; return listen((m, t) => { liveSet(el, m, cur && cur.midi); if (lock || !cur) { since = null; return; } if (m != null && Math.round(m) === cur.midi && Math.abs(m - cur.midi) < tolS()) { if (since == null) since = t; if (t - since > .25) { since = null; right('play'); } } else since = null; }); },

  quiz(s, el, api) { el.innerHTML = `<p class="eyebrow">Pregunta</p><h2>${esc(NT(s.q))}</h2><div class="opts">${s.o.map((o, i) => `<button class="btn" data-i="${i}">${esc(NT(o))}</button>`).join('')}</div><p class="status" id="st" aria-live="polite"></p>`; let fin = false;
    $('.opts', el).onclick = e => { const b = e.target.closest('button'); if (!b || fin) return; if (+b.dataset.i === s.a) { fin = true; b.classList.add('good'); $('#st', el).className = 'status ok'; $('#st', el).textContent = '¡Correcto! ' + NT(s.ex); api.done(false); } else { b.classList.add('bad'); b.disabled = true; $('#st', el).className = 'status bad'; $('#st', el).textContent = 'No. Prueba otra vez.'; } }; },

  cancion(s, el, api) { const sd = songData(s.id); if (!sd) { el.innerHTML = '<p>No encuentro esta canción.</p>'; api.done(); return; } const bars = s.bars ? sd.bars.slice(s.bars[0], s.bars[1]) : sd.bars, flat = bars.flat(), pl = plays(flat), chain = {}; pl.forEach(x => chain[x.i] = x.beats);
    el.innerHTML = `<p class="eyebrow">Canción${s.bars ? ' · fragmento' : ''}</p><h2>${esc(sd.t)}</h2><div class="row"><button class="btn" id="hear">Escuchar primero</button><span class="small">${sd.ts.join('/')} · ${esc(rangeText(flat))}</span></div><p class="status" id="st" aria-live="polite">${S.nomic ? '' : 'Toca la nota marcada en color. Avanzo cuando la oigo, a tu ritmo.'}</p><div class="pair"><div class="score" id="sc"></div><div class="sticky"><div id="so">${oca(FING[flat[pl[0].i].midi])}</div><div class="target"><b id="sn">${nameOf(flat[pl[0].i])}</b></div></div></div>${S.nomic ? noMicHTML('Tócala entera y pulsa Hecho.') : liveHTML()}`;
    const sc = $('#sc', el); let k = 0; const song = { ...sd, bars }; const mark = () => $$('.nt', sc).forEach(g => { const i = +g.dataset.i; g.classList.toggle('cur', k < pl.length && i === pl[k].i); g.classList.toggle('ok', k > 0 && i <= pl[k - 1].last && !flat[i].rest); }); const draw = () => { renderScore(sc, song); mark(); }; draw(); const ro = new ResizeObserver(draw); ro.observe(sc);
    let raf = 0; $('#hear', el).onclick = () => { hush(); const a = ac(), spb = 60 / sd.tempo; let t = a.currentTime + .1; flat.forEach((n, i) => { const d = n.beats * spb; if (!n.rest && !n.cont) tone(n.midi, t, chain[i] * spb * .9); t += d; }); };
    if (S.nomic) { bindNoMic(el, api); return () => ro.disconnect(); }
    const f = follower(pl.map(x => x.midi), .1, j => { k = j; mark(); if (j < pl.length) { const n = flat[pl[j].i]; setOca($('#so', el), FING[n.midi]); $('#sn', el).textContent = nameOf(n); } else { $('#st', el).className = 'status ok'; $('#st', el).textContent = '¡Canción completa!'; chime(); api.done(false); } });
    const un = listen((m, t, rms, ons) => { liveSet(el, m, k < pl.length ? flat[pl[k].i].midi : null); f(m, t, rms, ons); }); return () => { un(); ro.disconnect(); cancelAnimationFrame(raf); }; },

  vib(s, el, api) { const p = P(s.n), lo = s.rate[0], hi = s.rate[1]; el.innerHTML = `<p class="eyebrow">Vibrato</p><div class="pair"><div><div class="target"><b>${nameOf(p)}</b></div><p class="lead">${s.met ? `${s.met[1]} pulsos por cada clic del metrónomo (${s.met[0]} bpm).` : 'Vibrato libre, sin metrónomo.'} Objetivo: entre ${fmt1(lo)} y ${fmt1(hi)} ondas por segundo.</p>${s.met ? `<button class="btn" data-metbtn="Metrónomo" id="mb">Metrónomo</button>` : ''}</div><div><div class="ring" id="rg"><span id="rgT">0s</span></div></div></div><p class="status" id="st" aria-live="polite">Sostén la nota y haz los pulsos sin cortar el sonido.</p>${S.nomic ? noMicHTML('Hazlo 30 segundos y pulsa Hecho.') : liveHTML()}`;
    if (s.met) { $('#mb', el).onclick = () => met.on ? metStop() : metStart(s.met[0], s.met[1]); metStart(s.met[0], s.met[1]); }
    if (S.nomic) { bindNoMic(el, api); return () => metStop(); } let acc = 0, last = null, fin = false; const stEl = $('#st', el);
    const un = listen((m, t) => { liveSet(el, m, p.midi); if (fin) return; const dt = last == null ? 0 : Math.min(.1, t - last); last = t; const v = vibNow(t); if (!v) return; if (v.n !== p.midi) { stEl.className = 'status bad'; stEl.textContent = 'Suena ' + nameOf(PM(v.n)) + ': toca ' + nameOf(p) + '.'; return; }
      if (v.amp < 5) { stEl.className = 'status'; stEl.textContent = 'Nota recta: empieza los pulsos.'; return; } const ok = v.rate >= lo && v.rate <= hi; stEl.className = 'status' + (ok ? ' ok' : ' bad'); stEl.textContent = 'Vibrato: ' + fmt1(v.rate) + ' Hz · ±' + Math.round(v.amp) + ' cents' + (ok ? ' · ¡así!' : v.rate < lo ? ' · más rápido' : ' · más lento');
      if (ok) acc += dt; $('#rg', el).style.setProperty('--p', Math.min(1, acc / 3)); $('#rgT', el).textContent = fmt1(Math.min(3, acc)) + 's'; if (acc >= 3) { fin = true; chime(); stEl.textContent = '¡Conseguido!'; api.done(true); } });
    return () => { un(); metStop(); }; },

  trino(s, el, api) { const a = P(s.a), b = P(s.b); el.innerHTML = `<p class="eyebrow">Trino</p><h2>${nameOf(a)} ↔ ${nameOf(b)}</h2><div class="pair"><div>${oca(FING[a.midi])}</div><div><p class="lead">Alterna rápido las dos notas sin cortar el aire.</p><div class="ring" id="rg"><span id="rgT">0/${s.alt}</span></div></div></div><p class="status" id="st" aria-live="polite"></p>${S.nomic ? noMicHTML('Haz el trino 3 veces y pulsa Hecho.') : liveHTML()}`;
    if (S.nomic) { bindNoMic(el, api); return; } let n = 0, lastN = null, sil = null, fin = false; let flip = false;
    return listen((m, t) => { liveSet(el, m, null); if (fin) return; const r = m == null ? null : Math.round(m); if (r == null) { if (sil == null) sil = t; if (t - sil > .6 && n) { n = 0; $('#st', el).textContent = 'Se cortó: empieza otra vez.'; } } else sil = null;
      if (r === a.midi || r === b.midi) { if (lastN != null && r !== lastN) { n++; flip = !flip; setOca(el, FING[r]); } lastN = r; }
      $('#rg', el).style.setProperty('--p', Math.min(1, n / s.alt)); $('#rgT', el).textContent = Math.min(n, s.alt) + '/' + s.alt; if (n >= s.alt) { fin = true; chime(); $('#st', el).className = 'status ok'; $('#st', el).textContent = '¡Trino conseguido!'; api.done(true); } }); },

  met(s, el) { el.innerHTML = `<p class="eyebrow">Con metrónomo · ${s.bpm} bpm${s.sub > 1 ? ' · ' + s.sub + ' pulsos por clic' : ''}</p><h1>${esc(NT(s.h))}</h1><ul class="say">${s.p.map(x => `<li>${esc(NT(x))}</li>`).join('')}</ul><button class="big" data-metbtn="Arrancar metrónomo" id="mb">Arrancar metrónomo</button><div class="beats">${'<i></i>'.repeat(4)}</div><p class="small">Cuando lo tengas, pulsa Siguiente.</p>`; met.beats = 4; $('#mb', el).onclick = () => met.on ? metStop() : metStart(s.bpm, s.sub); return () => metStop(); },

  fin(s, el) { const mins = Math.max(1, Math.round((Date.now() - S.t0) / 60000)); const isL = lidx(S.L.id) >= 0; if (!S.saved) { S.saved = true; if (isL && !st.done.includes(S.L.id)) st.done.push(S.L.id); st.ses.push({ id: Date.now().toString(36), f: today(), min: mins, l: S.L.id }); save(); }
    const nx = nextLesson(); el.innerHTML = `<p class="eyebrow">${isL ? 'Lección ' + esc(S.L.id) : 'Repaso'}</p><p class="done-big">¡Hecho!</p><h2>${esc(NT(S.L.t))}</h2><div class="stats"><div class="stat"><b>${mins}</b><span>minutos</span></div><div class="stat"><b>${streak()}</b><span>días seguidos</span></div><div class="stat"><b>${st.done.length}/${LESSONS.length}</b><span>lecciones</span></div></div>${isL && S.L.nuevas && S.L.nuevas.length ? `<p>Notas nuevas: <b>${S.L.nuevas.map(n => nameOf(P(n))).join(', ')}</b></p>` : ''}${S.skipped ? `<p class="notice">Saltaste ${S.skipped} ${S.skipped === 1 ? 'ejercicio' : 'ejercicios'}. Puedes repetir la lección cuando quieras desde Camino.</p>` : ''}${nx ? `<p class="mut">Siguiente: ${esc(nx.t)}</p>` : '<p>¡Has completado el curso!</p>'}`; chime(); }
};

/* ================= Synthrina (estilo Synthesia, con la luz suave de los vídeos de piano) =================
   Modos: práctica (la canción te espera, como "Melody Practice" de Synthesia),
   reto (la canción no se para; puntúa ritmo y afinación) y demostración (se toca sola).
   Vistas: notas que caen sobre un teclado con las notas de la canción (con brillo y chispas al acertar)
   o partitura que se desplaza (con tablatura de digitación debajo, opcional). */
const WIN = { facil: { p: .12, g: .28 }, normal: { p: .08, g: .18 }, dificil: { p: .05, g: .11 } };
let GM = null, NB = null, CAL = null;
const REDUCED = () => matchMedia('(prefers-reduced-motion: reduce)').matches, mod = (a, n) => ((a % n) + n) % n, isBlk = m => SH[((m % 12) + 12) % 12].length > 1;
function noiseClick(t, lvl) { const a = ac(); if (!NB) { NB = a.createBuffer(1, Math.round(a.sampleRate * .03), a.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3); }
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = NB; f.type = 'highpass'; f.frequency.value = lvl === 2 ? 2600 : 1800; g.gain.value = (lvl === 2 ? .9 : .55) * st.vol / 7; s.connect(f); f.connect(g); g.connect(a.destination); s.start(t); const own = GM || CAL; if (own) own.srcs.push(s); }
/* ataques: avisa cuando empieza una nota nueva (cambio de nota, o la misma nota rearticulada con la lengua).
   Una rearticulación solo cuenta si la nota se mantiene un fotograma más: así, al pasar rápido de una nota a otra,
   el resto de la nota anterior que queda en el análisis no se toma por un ataque nuevo. */
function makeOnsets(cb) { let cur = null, cand = null, cnt = 0, candT = 0, sil = 0, peak = 0, dip = false, re = null, ons0 = null, tAcc = 0;
  return (m, now, rms, ons) => { const r = m == null ? null : Math.round(m), ok = m != null && Math.abs(m - r) < tolS();
    /* misma nota otra vez: con el contador de ataques (envolvente fina) si lo hay; si no, con la bajada de volumen de antes */
    /* el ataque se decide cuando la ventana de altura (~30 ms) ya es toda posterior a él: si no, en un cambio de nota
       se oiría todavía la nota anterior y saldría repetida */
    if (ons != null) { if (ons0 == null) ons0 = ons; if (ons > ons0 && now - mic.onsT >= .035 && ok && r === cur) { ons0 = ons; if (mic.onsT - tAcc > .12) { re = null; cand = null; cnt = 0; sil = 0; tAcc = mic.onsT; cb(r, mic.onsT); return; } } }
    if (r == null || !ok) { re = null; if (r == null) { sil++; if (cur != null && rms < peak * .5) dip = true; if (sil >= 3) cur = null; } cand = null; cnt = 0; return; }
    sil = 0;
    if (r === cur) { cand = null; cnt = 0; if (ons != null) return; if (re != null) { const t = re; re = null; peak = Math.max(peak, rms); cb(r, t); return; } peak = Math.max(peak * .985, rms); if (rms < peak * .3) dip = true; else if (dip && rms > peak * .65) { dip = false; peak = rms; re = now - .035; } return; }
    re = null; if (cand === r) cnt++; else { cand = r; cnt = 1; candT = now; }
    /* nota nueva: si la empezó un ataque con la lengua, su hora es la del ataque (precisa a ~5 ms); si no (ligado), la del
       primer fotograma con esa altura, que puede llegar uno o dos fotogramas tarde */
    if (cnt >= 2) { let tEv = candT; if (ons != null) { if (ons > ons0 && mic.onsT > tAcc && candT - mic.onsT > -.02 && candT - mic.onsT < .15) tEv = mic.onsT; ons0 = ons; }
      cur = r; peak = rms; dip = false; cand = null; cnt = 0; tAcc = now; cb(r, tEv); } }; }
function miniOca(midi, x, y) { const s = .115, c = new Set(FING[midi]); let o = `<g transform="translate(${(x - 262 * s).toFixed(1)} ${y}) scale(${s})"><path d="M26 120C26 72 120 52 262 52S498 72 498 120 404 178 262 178 26 166 26 120Z" class="mob"/>`;
  Object.entries(HOLES).forEach(([k, [hx, hy, r]]) => { o += `<circle cx="${hx}" cy="${hy}" r="${Math.max(r, 9) * 1.45}" class="${c.has(k) ? 'mon' : 'mof'}"/>`; });
  [['Lt', 200], ['Rt', 320]].forEach(([k, hx]) => { o += `<circle cx="${hx}" cy="222" r="20" class="${c.has(k) ? 'mon' : 'mof'} mth"/>`; }); return o + '</g>'; }
const jgStars = n => '★'.repeat(n) + '☆'.repeat(3 - n);

function startGame(id) { const sd = songData(id); if (!sd) return; const o = { ...st.jg }; st.jg.song = id; save();
  const spb = 60 / (sd.tempo * o.vel / 100), comp = sd.ts[1] === 8, beatLen = (comp ? 1.5 : 1) * spb, cntBeats = comp ? Math.max(1, Math.round(sd.ts[0] / 3)) : sd.ts[0];
  const notes = [], barStarts = []; let beat = 0; sd.bars.forEach((bar, bi) => { barStarts.push(beat * spb); bar.forEach(n => { notes.push({ ...n, fig: n.d, idx: notes.length, bar: bi, t: beat * spb, d: n.beats * spb }); beat += n.beats; }); });
  /* cada nota que hay que atacar; las ligadas se suman a la anterior */
  const targets = []; notes.forEach(n => { if (n.rest) return; const h = targets[targets.length - 1]; if (n.cont && h && h.midi === n.midi) { h.d = n.t + n.d - h.t; h.conts.push(n.idx); return; } n.conts = []; targets.push(n); });
  if (!targets.length) return;
  GM = { sd, o, spb, beatLen, cntBeats, notes, targets, barStarts, total: beat * spb, N: targets.length, i: 0, t: -1.5, last: 0, lastF: 0, t0: 0, paused: false, srcs: [], raf: 0, un: null, ro: null, els: [], curOn: null, hold: null, cur: -1,
    scan: 0, cross: -1, soon: -1, pend: [], pendMiss: [], pts: 0, combo: 0, maxCombo: 0, perfect: 0, good: 0, miss: 0, wrong: 0, dts: [], near: [], first: 0, startedAt: Date.now(), done: false, k: 1.35, fx: [], beams: [], keys: null, keyOn: null, dpr: 1, fxW: 0, fxH: 0 };
  $('#game').hidden = false; document.body.style.overflow = 'hidden'; $('#gTitle').textContent = sd.t; $('#gScore').textContent = o.modo === 'demo' ? '' : '0'; $('#gPause').hidden = false; $('#gPause').textContent = 'Pausa';
  gBuild(); gBegin(); wakeSync(); }

function gBuild() { const o = GM.o, part = o.vista === 'partitura', main = $('#gMain');
  main.innerHTML = `<div class="g-stage"><div class="g-view ${part ? 'part' : 'casc'}" id="gView"><div class="g-stars ${part ? 'h' : 'v'}" id="gStars"></div>${part ? '<div class="g-move" id="gMove"></div><div class="g-head" id="gHead"></div><div class="g-hit" id="gHit"></div>' : '<div class="g-lanes" id="gLanes"></div><div class="g-fall" id="gMove"></div><div class="g-hl" id="gHL"></div><div class="g-keys" id="gKeys"></div>'}<canvas class="g-fx" id="gFx"></canvas><div class="g-flash" id="gFlash"></div><div class="g-pop" id="gPop" aria-live="polite"></div><div class="g-count" id="gCount"></div></div>
    <p class="small g-help" id="gHelp"></p></div>
    <aside class="g-side"><p class="small" style="margin:0">${o.modo === 'demo' ? 'Suena' : 'Ahora toca'}</p><div class="target" style="margin:0"><b id="gN">–</b></div><div id="gOca"${o.dig ? '' : ' hidden'}>${oca([])}</div><p class="small" style="margin:6px 0">Luego: <b id="gNext">–</b></p>
    ${o.modo === 'demo' ? '' : `<div class="g-st"><div><b id="gCombo">0</b><span>combo</span></div><div><b id="gHits">0</b><span>aciertos</span></div><div><b id="gMiss">0</b><span>fallos</span></div></div>${liveHTML()}`}
    <button class="btn sm" id="gHear" style="margin-top:10px">Oír la nota</button></aside>`;
  const view = $('#gView'), move = $('#gMove');
  if (part) { const head = $('#gHead'), k = GM.k, key = GM.sd.key || {}, ksw = ksW(key), b = 130, ppsU = 80 / GM.spb, tw = 472 * .115 + 6, dense = GM.targets.some((n, i) => i && (n.t - GM.targets[i - 1].t) * ppsU < tw), tabH = o.dig ? (dense ? 76 : 44) : 0, Hu = 200 + tabH, PAD = 30; GM.ppsU = ppsU; GM.PAD = PAD;
    const Wu = Math.ceil(PAD + GM.total * ppsU + 260); let s = lines(0, Wu, b), ba = {}, lastBar = -1, tabRow = 1, pt = null;
    GM.barStarts.forEach((bt, i) => { if (i) { const x = PAD + bt * ppsU - 16; s += `<line x1="${x}" x2="${x}" y1="${b - 4 * G}" y2="${b}" class="bl"/>`; } });
    const xe = PAD + GM.total * ppsU + 10; s += `<line x1="${xe}" x2="${xe}" y1="${b - 4 * G}" y2="${b}" class="bl"/><line x1="${xe + 5}" x2="${xe + 5}" y1="${b - 4 * G}" y2="${b}" class="bf"/>`;
    GM.notes.forEach(n => { if (n.bar !== lastBar) { ba = {}; lastBar = n.bar; } const x = PAD + n.t * ppsU; if (pt && !n.rest) { s += tieArc(pt.x + 8, x - 8, yOf(pt.dia, b), pt.up); pt = null; } s += noteSVG(x, b, { ...n, d: n.fig }, key, n.idx, ba); if (n.tie && !n.rest) pt = { x, dia: n.dia, up: n.dia < 34 }; if (tabH && !n.rest && !n.cont) { const row = dense && (tabRow = (tabRow + 1) % 2) === 1 ? 1 : 0; s += miniOca(n.midi, x, b + 38 + row * 32); } });
    move.innerHTML = `<svg class="staff g-strip" width="${Wu * k}" height="${Hu * k}" viewBox="0 0 ${Wu} ${Hu}">${s}</svg>`; view.style.height = (Hu * k) + 'px';
    const Wh = 58 + ksw + 34, [t1, t2] = GM.sd.ts.map(Number); head.innerHTML = `<svg class="staff" width="${Wh * k}" height="${Hu * k}" viewBox="0 0 ${Wh} ${Hu}">${lines(0, Wh, b)}${clef(8, b)}${keySig(50, b, key)}<text x="${52 + ksw + 12}" y="${b - 3 * G}" class="ts" text-anchor="middle" dominant-baseline="central">${t1}</text><text x="${52 + ksw + 12}" y="${b - G}" class="ts" text-anchor="middle" dominant-baseline="central">${t2}</text>${tabH ? `<text x="6" y="${b + 32}" class="tabl">digitación</text>` : ''}</svg>`;
    GM.headW = (Wh + 14) * k; head.style.width = GM.headW + 'px'; GM.scale = k; GM.els = GM.notes.map(n => move.querySelector(`.nt[data-i="${n.idx}"]`)); }
  else { const lanes = [...new Set(GM.targets.map(n => n.midi))].sort((a, b) => a - b), lname = {}; GM.targets.forEach(n => { if (!lname[n.midi]) lname[n.midi] = nameOf(n); }); GM.lanes = lanes;
    $('#gLanes').innerHTML = lanes.map(m => `<i class="${isBlk(m) ? 'blk' : ''}"></i>`).join('');
    $('#gKeys').innerHTML = lanes.map(m => `<div class="g-key${isBlk(m) ? ' blk' : ''}" data-m="${m}">${esc(lname[m])}</div>`).join('');
    move.innerHTML = GM.targets.map(n => `<div class="g-n${isBlk(n.midi) ? ' blk' : ''}" data-i="${n.idx}"><span>${esc(nameOf(n))}</span></div>`).join('');
    GM.els = []; $$('.g-n', move).forEach(e => GM.els[+e.dataset.i] = e); GM.keys = {}; $$('.g-key', view).forEach(e => GM.keys[e.dataset.m] = e); }
  $('#gHelp').textContent = (o.modo === 'practica' ? 'Práctica: la canción se para en cada nota hasta que la tocas.' : o.modo === 'reto' ? 'Reto: toca cada nota cuando llegue a la línea de luz. Las notas largas, sostenlas.' : 'Demostración: escucha y mira la digitación. No hace falta tocar.') + (o.modo !== 'practica' && !st.jg.cal ? ' Si la música y las notas no van juntas, sal y pulsa «Calibrar» en Synthrina.' : '');
  $('#gHear').onclick = () => { const n = GM.targets[Math.max(0, Math.min(GM.N - 1, GM.cur >= 0 ? GM.cur : GM.i))]; if (n) playNote(n.midi, .8); };
  const place = () => { if (!GM || !document.body.contains(view)) return; const vw = view.clientWidth || 600;
    if (part) { GM.hitX = clamp(Math.round(vw * .3), GM.headW + 40, 460); move.style.left = (GM.hitX - GM.PAD * GM.scale) + 'px'; $('#gHit').style.left = GM.hitX + 'px'; $('#gPop').style.left = GM.hitX + 'px'; }
    else { const H = Math.round(innerWidth >= 820 ? clamp(innerHeight - 150, 340, 720) : clamp(innerHeight * .56, 300, 560)); if (Math.abs(view.offsetHeight - H) > 1) view.style.height = H + 'px';
      const keyH = 58, n = GM.lanes.length, lw = clamp(Math.floor((vw - 16) / n), 28, 76), x0 = Math.round((vw - lw * n) / 2); GM.hitY = H - keyH; GM.lw = lw; GM.pps = GM.hitY / clamp(4.5 * GM.spb, 2.2, 4.2); GM.lx = m => x0 + GM.lanes.indexOf(m) * lw;
      $$('#gLanes i').forEach((e, i) => { e.style.left = (x0 + i * lw) + 'px'; e.style.width = lw + 'px'; }); $$('.g-key', view).forEach((e, i) => { e.style.left = (x0 + i * lw) + 'px'; e.style.width = (lw - 6) + 'px'; });
      $('#gKeys').style.height = keyH + 'px'; $('#gHL').style.top = (GM.hitY - 1) + 'px'; $('#gPop').style.left = '50%'; $('#gPop').style.top = Math.round(GM.hitY * .3) + 'px';
      GM.targets.forEach(nt => { const e = GM.els[nt.idx]; if (!e) return; const h = Math.max(12, nt.d * GM.pps - 4); e.style.left = (GM.lx(nt.midi) + 4) + 'px'; e.style.width = (lw - 8) + 'px'; e.style.top = (-(nt.t * GM.pps) - h).toFixed(1) + 'px'; e.style.height = h.toFixed(1) + 'px'; e.classList.toggle('nolbl', h < 24 || lw < 40); }); }
    const cv = $('#gFx'), dpr = Math.min(2, devicePixelRatio || 1), H2 = view.clientHeight || 300; GM.dpr = dpr; GM.fxW = vw; GM.fxH = H2; cv.width = Math.round(vw * dpr); cv.height = Math.round(H2 * dpr); cv.style.width = vw + 'px'; cv.style.height = H2 + 'px'; gMove(); };
  GM.ro = new ResizeObserver(place); GM.ro.observe(view); place(); gCurrent(); }
function gMove() { const mv = $('#gMove'), sk = $('#gStars'); if (!GM || !mv) return;
  if (GM.o.vista === 'partitura') { mv.style.transform = `translate3d(${(-GM.t * GM.ppsU * GM.scale).toFixed(1)}px,0,0)`; if (sk) sk.style.transform = `translate3d(${(-mod(GM.t * GM.ppsU * GM.scale * .12, 420)).toFixed(1)}px,0,0)`; }
  else { mv.style.transform = `translate3d(0,${(GM.hitY + GM.t * GM.pps).toFixed(1)}px,0)`; if (sk) sk.style.transform = `translate3d(0,${mod(GM.t * GM.pps * .1, 420).toFixed(1)}px,0)`; } }
/* luces: chispas que suben y un haz de luz en la tecla al acertar */
function gFxAt(tg) { if (GM.o.vista === 'partitura') return [GM.hitX, yOf(tg.dia, 130) * GM.scale]; return [GM.lx(tg.midi) + GM.lw / 2, GM.hitY]; }
function gFx(tg, kind) { if (!GM || REDUCED()) return; const [x, y] = gFxAt(tg), n = kind === 'top' ? 26 : 14, w = GM.lw || 30;
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 1.5, v = 60 + Math.random() * (kind === 'top' ? 220 : 140); GM.fx.push({ x: x + (Math.random() - .5) * w * .6, y, vx: Math.cos(a) * v * .5, vy: Math.sin(a) * v, life: 0, max: .5 + Math.random() * .6, r: 1 + Math.random() * 2.2, c: Math.random() < (kind === 'top' ? .5 : .25) ? '255,255,255' : '103,232,249' }); }
  if (GM.o.vista !== 'partitura') GM.beams.push({ x, y, w: w - 6, life: 0, max: .38 });
  if (kind === 'top') { const f = $('#gFlash'); if (f) { f.style.setProperty('--fx', (x / (GM.fxW || 1) * 100).toFixed(1) + '%'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); } } }
function gFxDraw(dt) { const cv = $('#gFx'); if (!cv || !GM) return; const c = cv.getContext('2d'); if (!GM.fx.length && !GM.beams.length) { if (GM.fxDirty) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); GM.fxDirty = false; } return; }
  GM.fxDirty = true; c.setTransform(GM.dpr, 0, 0, GM.dpr, 0, 0); c.clearRect(0, 0, GM.fxW, GM.fxH); c.globalCompositeOperation = 'lighter';
  GM.beams = GM.beams.filter(b => (b.life += dt) < b.max); GM.beams.forEach(b => { const a = 1 - b.life / b.max, hg = 180, g = c.createLinearGradient(0, b.y, 0, b.y - hg); g.addColorStop(0, `rgba(165,243,252,${(.42 * a).toFixed(3)})`); g.addColorStop(1, 'rgba(34,211,238,0)'); c.fillStyle = g; c.fillRect(b.x - b.w / 2, b.y - hg, b.w, hg); });
  GM.fx = GM.fx.filter(p => (p.life += dt) < p.max); GM.fx.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 40 * dt; const a = 1 - p.life / p.max; c.fillStyle = `rgba(${p.c},${a.toFixed(3)})`; c.beginPath(); c.arc(p.x, p.y, p.r * (.6 + a * .4), 0, 6.2832); c.fill(); });
  c.globalCompositeOperation = 'source-over'; }
/* tecla iluminada: la nota que suena (la tuya o la de la demostración) */
function gKey(m) { if (!GM || !GM.keys) return; const k = m != null && GM.keys[m] ? m : null; if (k === GM.keyOn) return; if (GM.keyOn != null && GM.keys[GM.keyOn]) GM.keys[GM.keyOn].classList.remove('on'); GM.keyOn = k; if (k != null) GM.keys[k].classList.add('on'); }
const gEls = tg => [tg.idx, ...(tg.conts || [])].map(i => GM.els[i]).filter(Boolean);

async function gBegin() { const o = GM.o; clk.off = null;
  if (o.modo !== 'demo') { const ok = await micStart(); if (!GM) return; if (!ok) { gNoMic(); return; } const od = makeOnsets(gOnset);
    GM.un = listen((m, now, rms, ons) => { if (!GM) return; const tg = GM.targets[GM.i]; liveSet($('#game'), m, tg ? tg.midi : null); const r = m == null ? null : Math.round(m); gKey(r != null && Math.abs(m - r) < tolS() ? r : null); if (GM.paused || GM.done) return; od(m, now, rms, ons); gHoldFeed(m); }); }
  if (o.modo === 'practica') { GM.t = -1.5; GM.last = performance.now() / 1000; }
  else gSchedule(0, true);
  GM.lastF = performance.now() / 1000; GM.raf = requestAnimationFrame(gFrame); }
function gNoMic() { $('#gMain').innerHTML = `<div class="g-end"><h2>No puedo usar el micrófono</h2><p class="err" id="gErr"></p><div class="row"><button class="big" id="gDemo">Ver la demostración</button><button class="btn" id="gBack">Volver</button></div></div>`; $('#gErr').textContent = micMsg(); $('#gDemo').onclick = () => { const id = GM.sd.id, prev = st.jg.modo; closeGame(); st.jg.modo = 'demo'; startGame(id); st.jg.modo = prev; save(); }; $('#gBack').onclick = closeGame; }
/* programa metrónomo y acompañamiento desde el instante `from` de la canción (con cuenta atrás de un compás si `count`) */
function gSchedule(from, count) { const a = ac(), o = GM.o, lead = (count ? GM.cntBeats * GM.beatLen : 0) + .35; GM.t0 = a.currentTime + lead - from;
  if (count && (o.met || o.modo === 'reto')) for (let k = 0; k < GM.cntBeats; k++) noiseClick(GM.t0 + from - (GM.cntBeats - k) * GM.beatLen, k ? 1 : 2);
  GM.countUntil = from;
  if (o.met) { const bars = GM.barStarts; for (let k = Math.ceil(from / GM.beatLen - 1e-6); k * GM.beatLen <= GM.total + 1e-6; k++) { const tt = k * GM.beatLen; if (tt >= GM.total - 1e-6) break; noiseClick(GM.t0 + tt, bars.some(b => Math.abs(b - tt) < 1e-3) ? 2 : 1); } }
  if (o.modo === 'demo' || o.acomp) GM.targets.forEach(n => { if (n.t < from - 1e-6) return; tone(n.midi, GM.t0 + n.t, n.d * .92, o.modo === 'demo' ? .2 : .12); }); }
/* reloj de lo que se oye ahora mismo, en tiempo del AudioContext. getOutputTimestamp() ya cuenta el retraso
   de la tarjeta de sonido; lo que el navegador no sabe (auriculares bluetooth, mezcladores como Wave Link)
   lo mide la calibración y se guarda en st.jg.av. */
const clk = { off: null };
function audNow(p = performance.now()) { const a = ac(); let off = null; try { const ts = a.getOutputTimestamp && a.getOutputTimestamp(); if (ts && ts.contextTime > 0 && ts.performanceTime > 0) off = ts.contextTime - ts.performanceTime / 1000; } catch (e) {}
  if (off == null) off = a.currentTime - (a.outputLatency || 0) - (a.baseLatency || 0) - performance.now() / 1000;
  clk.off = clk.off == null || Math.abs(off - clk.off) > .2 ? off : clk.off * .92 + off * .08; return p / 1000 + clk.off; }
function gStopAudio() { hush(); if (GM) { GM.srcs.forEach(s => { try { s.stop(); } catch (e) {} }); GM.srcs = []; } }
/* tiempo de la canción tal como suena en tus oídos (la imagen va con esto; +12 ms por lo que tarda en verse el fotograma) */
function gClock() { return audNow(performance.now() + 12) - GM.t0 - st.jg.av / 1000; }

function gFrame() { if (!GM || GM.done) return; GM.raf = requestAnimationFrame(gFrame); const nowF = performance.now() / 1000, dtF = Math.min(.1, nowF - (GM.lastF || nowF)); GM.lastF = nowF; gFxDraw(dtF); if (GM.paused) return; const o = GM.o, now = nowF, W = WIN[o.prec] || WIN.normal;
  if (o.modo === 'practica') { const dt = Math.min(.1, now - GM.last); GM.last = now; let t = GM.t + dt; const tg = GM.targets[GM.i];
    if (tg) { if (GM.curOn && !GM.curOn.used && GM.curOn.r === tg.midi && t >= tg.t - 1) gHit(tg, 'bien', 0); const tg2 = GM.targets[GM.i]; if (tg2 && t > tg2.t) { t = tg2.t; GM.waiting = true; } else GM.waiting = false; }
    GM.t = t; if (!GM.targets[GM.i] && t > GM.total + .6) return gEnd(); }
  else { GM.t = gClock(); const t = GM.t;
    if (o.modo === 'demo') { while (GM.i < GM.N && GM.targets[GM.i].t <= t) { const tg = GM.targets[GM.i]; tg.res = 'demo'; GM.i++; gEls(tg).forEach(e => e.classList.add('ok')); gFx(tg, 'ok'); } const sn = GM.targets[GM.i - 1]; gKey(sn && t < sn.t + sn.d ? sn.midi : null); }
    else { const late = W.g + st.jg.lat / 1000 + .12; for (let j = GM.i; j < GM.N; j++) { const tg = GM.targets[j]; if (tg.res) continue; if (t > tg.t + late) gMiss(tg); else break; } while (GM.i < GM.N && GM.targets[GM.i].res) GM.i++; }
    const c = $('#gCount'); if (t < GM.countUntil - .05) { const left = Math.ceil((GM.countUntil - t) / GM.beatLen); c.textContent = left; c.hidden = false; } else c.hidden = true;
    if (t > GM.total + 1) return gEnd(); }
  if (GM.pend.length) GM.pend = GM.pend.filter(tg => { if (GM.t < tg.t - .02) return true; gEls(tg).forEach(e => e.classList.add('ok')); return false; });
  if (GM.pendMiss.length) GM.pendMiss = GM.pendMiss.filter(tg => { if (GM.t < tg.t + tg.d) return true; gEls(tg).forEach(e => e.classList.add('miss')); return false; });
  gMove(); gCurrent(); $('#gBar').style.width = clamp(GM.t / GM.total * 100, 0, 100) + '%'; if (GM.hold && GM.t > GM.hold.tg.t + GM.hold.tg.d) gHoldEnd(); }
/* nota que está cruzando la línea ahora (como en Synthesia): la decide el mismo reloj que mueve la imagen,
   no si ya la has acertado, así que se ilumina justo cuando toca la línea y se apaga cuando acaba */
function gCurrent() { if (!$('#gN')) return; const o = GM.o, t = GM.t + 1e-3; GM.scan = GM.scan || 0;
  while (GM.scan < GM.N - 1 && GM.targets[GM.scan].t + GM.targets[GM.scan].d <= t) GM.scan++;
  const up = GM.targets[GM.scan], cross = up && t >= up.t && t < up.t + up.d ? GM.scan : -1, soon = up && cross < 0 && up.t - t < 1.5 * GM.beatLen ? GM.scan : -1;
  if (cross !== GM.cross) { const p = GM.targets[GM.cross]; if (p) { gEls(p).forEach(e => e.classList.remove('cur')); if (GM.keys && GM.keys[p.midi]) GM.keys[p.midi].classList.remove('guide'); }
    GM.cross = cross; const c = GM.targets[cross]; if (c) { gEls(c).forEach(e => e.classList.add('cur')); if (GM.keys && GM.keys[c.midi]) GM.keys[c.midi].classList.add('guide'); } }
  if (soon !== GM.soon) { const p = GM.targets[GM.soon]; if (p && GM.keys && GM.keys[p.midi]) GM.keys[p.midi].classList.remove('next'); GM.soon = soon; const s = GM.targets[soon]; if (s && GM.keys && GM.keys[s.midi]) GM.keys[s.midi].classList.add('next'); }
  const ci = up ? GM.scan : -1; if (ci === GM.cur) return; GM.cur = ci; const tg = GM.targets[ci], nx = GM.targets[ci + 1];
  $('#gN').textContent = tg ? nameOf(tg) : '–'; $('#gNext').textContent = nx ? nameOf(nx) : '–'; if (tg && o.dig) setOca($('#gOca'), FING[tg.midi]); }
function gPop(txt, cls, sub) { const p = $('#gPop'); if (!p) return; p.className = 'g-pop ' + (cls || ''); p.innerHTML = ''; const b = document.createElement('b'); b.textContent = txt; p.append(b); if (sub) { const s = document.createElement('span'); s.textContent = sub; p.append(s); } void p.offsetWidth; p.classList.add('go'); }
function gStats() { if (GM.o.modo === 'demo') return; $('#gScore').textContent = GM.pts; $('#gCombo').textContent = GM.combo; $('#gHits').textContent = GM.perfect + GM.good; $('#gMiss').textContent = GM.miss; }
function gHit(tg, q, dt) { if (tg.res) return; tg.res = q; if (GM.curOn) GM.curOn.used = true; if (GM.t >= tg.t - .02) gEls(tg).forEach(e => e.classList.add('ok')); else GM.pend.push(tg); if (GM.o.modo === 'practica') { tg.tries = tg.tries || 0; if (!tg.tries) GM.first++; }
  if (q === 'perfecto') GM.perfect++; else GM.good++; GM.combo++; GM.maxCombo = Math.max(GM.maxCombo, GM.combo); const mult = Math.min(4, 1 + Math.floor(GM.combo / 8)); GM.pts += (q === 'perfecto' ? 100 : 60) * mult; if (GM.o.modo === 'reto') GM.dts.push(dt);
  const W = WIN[GM.o.prec] || WIN.normal; gPop(q === 'perfecto' ? '¡Perfecta!' : '¡Bien!', q === 'perfecto' ? 'top' : 'ok', GM.o.modo === 'reto' && Math.abs(dt) > W.p ? (dt < 0 ? 'Pronto' : 'Tarde') : (mult > 1 ? 'x' + mult : '')); gFx(tg, q === 'perfecto' ? 'top' : 'ok');
  if (GM.hold) gHoldEnd(); if (tg.d >= .45) GM.hold = { tg, good: 0, tot: 0 }; while (GM.i < GM.N && GM.targets[GM.i].res) GM.i++; gStats(); }
/* el fallo cuenta ya, pero la nota no se apaga hasta que termina de pasar por la línea */
function gMiss(tg) { if (tg.res) return; tg.res = 'fallo'; GM.miss++; GM.combo = 0; if (GM.t >= tg.t + tg.d) gEls(tg).forEach(e => e.classList.add('miss')); else GM.pendMiss.push(tg); gPop('Fallo', 'bad'); gStats(); }
function gHoldFeed(m) { const h = GM.hold; if (!h || GM.t < h.tg.t || GM.t > h.tg.t + h.tg.d) return; h.tot++; if (m != null && Math.round(m) === h.tg.midi) h.good++; }
function gHoldEnd() { const h = GM.hold; GM.hold = null; if (!h || h.tot < 4) return; const p = h.good / h.tot; GM.pts += Math.round(50 * p); if (p < .55) gPop('Sostén la nota', 'warn'); gStats(); }
function gOnset(r, tEv) { if (!GM || GM.paused || GM.done) return; GM.curOn = { r, used: false }; const o = GM.o;
  if (o.modo === 'practica') { const tg = GM.targets[GM.i]; if (!tg) return; if (r === tg.midi && GM.t >= tg.t - 1) gHit(tg, 'bien', 0); else if (r !== tg.midi && GM.t >= tg.t - .3) { tg.tries = (tg.tries || 0) + 1; GM.wrong++; gPop('Suena ' + nameOf(PM(r)), 'warn', 'Toca ' + nameOf(tg)); } return; }
  if (o.modo !== 'reto') return; const W = WIN[o.prec] || WIN.normal; const s = audNow(tEv * 1000) - GM.t0 - st.jg.av / 1000 - st.jg.lat / 1000;
  for (let j = GM.i; j < GM.N; j++) { const tg = GM.targets[j]; if (tg.t - s > W.g) break; if (tg.res) continue; if (tg.midi === r && Math.abs(s - tg.t) <= W.g) { const dt = s - tg.t; gHit(tg, Math.abs(dt) <= W.p ? 'perfecto' : 'bien', dt); return; } }
  for (let j = Math.max(0, GM.i - 4); j < GM.N; j++) { const tg = GM.targets[j]; if (tg.t - s > .6) break; if ((tg.res === 'fallo' || !tg.res) && tg.midi === r && Math.abs(s - tg.t) <= .6 && !tg.near) { tg.near = 1; GM.near.push(s - tg.t); gPop('Casi', 'warn', s < tg.t ? 'Pronto' : 'Tarde'); return; } }
  const tg = GM.targets[GM.i]; if (tg && Math.abs(s - tg.t) <= W.g && r !== tg.midi) { GM.wrong++; GM.combo = 0; gPop('Suena ' + nameOf(PM(r)), 'warn', 'Era ' + nameOf(tg)); gStats(); } }
function gPause() { if (!GM || GM.done) return; const o = GM.o;
  if (!GM.paused) { GM.paused = true; if (o.modo !== 'practica') { GM.pauseAt = GM.t; gStopAudio(); } $('#gPause').textContent = 'Seguir'; gPop('En pausa', ''); }
  else { GM.paused = false; if (o.modo === 'practica') GM.last = performance.now() / 1000; else gSchedule(Math.max(0, GM.pauseAt - GM.beatLen * GM.cntBeats), true); $('#gPause').textContent = 'Pausa'; } }
function gEnd() { if (!GM || GM.done) return; GM.done = true; cancelAnimationFrame(GM.raf); if (GM.ro) { GM.ro.disconnect(); GM.ro = null; } gStopAudio(); if (GM.hold) gHoldEnd(); const o = GM.o, N = GM.N; $('#gPause').hidden = true;
  if (o.modo === 'demo') { $('#gMain').innerHTML = `<div class="g-end"><h2>Fin de la demostración</h2><p class="mut">Ahora prueba a tocarla tú.</p><div class="row"><button class="big" id="gP">Practicarla</button><button class="btn" id="gR">Reto</button><button class="btn" id="gX">Otra canción</button></div></div>`;
    const id = GM.sd.id; $('#gP').onclick = () => { closeGame(); st.jg.modo = 'practica'; save(); startGame(id); }; $('#gR').onclick = () => { closeGame(); st.jg.modo = 'reto'; save(); startGame(id); }; $('#gX').onclick = closeGame; return; }
  const acc = o.modo === 'reto' ? (GM.perfect + .7 * GM.good) / N : GM.first / N, stars = acc >= .95 ? 3 : acc >= .8 ? 2 : acc >= .55 ? 1 : 0, pts = o.modo === 'reto' ? GM.pts : Math.round(acc * 100);
  const key = GM.sd.id + '|' + o.modo, old = st.rec[key], better = (pts > 0 || acc > 0) && (!old || (o.modo === 'reto' ? pts > old.pts : acc > old.acc)); if (better) { st.rec[key] = { pts, acc: Math.round(acc * 1000) / 1000, st: stars, vel: o.vel }; save(); }
  /* ajuste automático del retraso del micrófono: si en el reto vas siempre igual de tarde (o pronto) respecto a lo que oyes,
     es el retraso del micrófono y de la detección, no tuyo. Se corrige poco a poco (máximo 60 ms por partida). */
  const offs = GM.dts.concat(GM.near).sort((a, b) => a - b), med = offs.length ? offs[offs.length >> 1] : 0, mad = offs.length ? offs.map(x => Math.abs(x - med)).sort((a, b) => a - b)[offs.length >> 1] : 1;
  let tip = '', adj = null; if (o.modo === 'reto' && offs.length >= 6 && Math.abs(med) > .02 && mad < .09) { const old = st.jg.lat, nw = clamp(Math.round(old + clamp(med * 900, -60, 60)), 0, 500); if (nw !== old) { st.jg.lat = nw; save(); adj = [old, nw]; } }
  if (adj && Math.abs(med) > .05) tip = `<p class="notice" style="margin-top:14px">Tus notas llegaban unos ${Math.round(Math.abs(med) * 1000)} ms ${med > 0 ? 'tarde' : 'pronto'}, casi siempre lo mismo: eso es el retraso del micrófono, no tuyo. Lo he ajustado solo para la próxima (${adj[0]} → ${adj[1]} ms).</p>`;
  else if (acc < .55 && o.vel > 50) tip = `<p class="notice" style="margin-top:14px">Prueba más despacio o en modo práctica, y sube la velocidad cuando te salga.</p>`;
  $('#gMain').innerHTML = `<div class="g-end"><p class="eyebrow">${o.modo === 'reto' ? 'Reto' : 'Práctica'} · ${o.vel}%</p><p class="g-starsr" aria-label="${stars} de 3 estrellas">${jgStars(stars)}</p><h2>${esc(GM.sd.t)}</h2>${better ? '<p class="status ok">¡Nuevo récord!</p>' : ''}
    <div class="stats"><div class="stat"><b>${o.modo === 'reto' ? pts : Math.round(acc * 100) + '%'}</b><span>${o.modo === 'reto' ? 'puntos' : 'a la primera'}</span></div><div class="stat"><b>${Math.round(acc * 100)}%</b><span>precisión</span></div><div class="stat"><b>${GM.maxCombo}</b><span>combo máximo</span></div></div>
    <p class="mut">${o.modo === 'reto' ? `Perfectas: ${GM.perfect} · Bien: ${GM.good} · Falladas: ${GM.miss}${GM.wrong ? ' · Notas equivocadas: ' + GM.wrong : ''}` : `${GM.first} de ${N} notas a la primera · ${GM.wrong} ${GM.wrong === 1 ? 'nota equivocada' : 'notas equivocadas'}`}</p>${tip}
    <div class="row" style="margin-top:16px"><button class="big" id="gAgain">Otra vez</button>${o.vel > 50 && acc < .8 ? '<button class="btn" id="gSlow">Más despacio</button>' : ''}${o.vel < 100 && acc >= .8 ? '<button class="btn" id="gFast">Más rápido</button>' : ''}<button class="btn" id="gOther">Otra canción</button></div></div>`;
  chime(); const id = GM.sd.id; $('#gAgain').onclick = () => { closeGame(); startGame(id); }; $('#gOther').onclick = closeGame;
  const s1 = $('#gSlow'), s2 = $('#gFast'); if (s1) s1.onclick = () => { st.jg.vel = o.vel === 100 ? 75 : 50; save(); closeGame(); startGame(id); }; if (s2) s2.onclick = () => { st.jg.vel = o.vel === 50 ? 75 : 100; save(); closeGame(); startGame(id); }; }
/* ================= calibración de la sincronía =================
   1. Sonido: suenan clics y pulsas cuando los OYES. Lo que tardan de más respecto a lo que el navegador cree
      (auriculares bluetooth, mezcladores como Wave Link…) se guarda en st.jg.av y la imagen se retrasa eso.
   2. Micrófono (opcional): tocas una nota corta en cada clic. Lo que queda es el retraso del micrófono y de la
      detección (st.jg.lat). Después, cada reto lo afina solo. */
const CAL_P1 = .75, CAL_N1 = 14, CAL_P2 = .9, CAL_N2 = 10;
const median = xs => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[s.length >> 1] : 0; }, mad = xs => { const m = median(xs); return median(xs.map(x => Math.abs(x - m))); };
function startCal() { CAL = { srcs: [], taps: [], clicks: [], ons: [], un: null, timer: 0, on: false };
  $('#game').hidden = false; document.body.style.overflow = 'hidden'; $('#gTitle').textContent = 'Sincronizar Synthrina'; $('#gScore').textContent = ''; $('#gPause').hidden = true; $('#gBar').style.width = '0%'; calStep1(); }
function calStop() { if (!CAL) return; clearTimeout(CAL.timer); CAL.srcs.forEach(s => { try { s.stop(); } catch (e) {} }); CAL.srcs = []; if (CAL.un) { CAL.un(); CAL.un = null; } CAL.on = false; }
function endCal() { if (!CAL) return; calStop(); CAL = null; $('#game').hidden = true; $('#gMain').innerHTML = ''; document.body.style.overflow = ''; if (reloadPending) setTimeout(() => location.reload(), 300); else route(); }
function calTap(p) { if (!CAL || !CAL.on || CAL.step !== 1) return; CAL.taps.push(audNow(p)); const pad = $('#cPad'); if (pad) { pad.classList.remove('hit'); void pad.offsetWidth; pad.classList.add('hit'); } }
function calClicks(n, per, lead) { const a = ac(); clk.off = null; audNow(); const t0 = a.currentTime + lead; CAL.clicks = []; for (let k = 0; k < n; k++) { noiseClick(t0 + k * per, k % 4 === 0 ? 2 : 1); CAL.clicks.push(t0 + k * per); }
  const end = t0 + n * per; const tick = () => { if (!CAL) return; const b = $('#gBar'); if (b) b.style.width = clamp((a.currentTime - t0) / (end - t0) * 100, 0, 100) + '%'; if (a.currentTime < end + .6) CAL.timer = setTimeout(tick, 100); else CAL.done(); }; tick(); }
/* empareja cada pulsación o nota con el clic más cercano dentro de [lo, hi] segundos */
function calOffsets(evs, lo, hi, skip) { const out = []; evs.forEach(h => { let best = null; CAL.clicks.forEach((c, k) => { if (k < skip) return; const d = h - c; if (d >= lo && d <= hi && (best == null || Math.abs(d) < Math.abs(best))) best = d; }); if (best != null) out.push(best); }); return out; }
function calStep1() { CAL.step = 1; $('#gMain').innerHTML = `<div class="g-end cal"><p class="eyebrow">Paso 1 de 2 · Sonido</p><h2>Pulsa cuando OIGAS cada clic</h2><p class="mut">Ponte los auriculares de siempre. Cierra los ojos y pulsa la barra espaciadora (o el recuadro) justo al oír cada clic. Son ${CAL_N1} clics, unos 12 segundos.</p>
    <button class="cal-pad" id="cPad" type="button">Pulsa aquí o la barra espaciadora</button><p class="status" id="cSt" aria-live="polite"></p><div class="row"><button class="big" id="cGo">Empezar</button><button class="btn" id="cX">Cancelar</button></div></div>`;
  $('#cPad').onpointerdown = e => { e.preventDefault(); calTap(e.timeStamp); }; $('#cX').onclick = endCal;
  $('#cGo').onclick = () => { $('#cGo').disabled = true; $('#cGo').blur(); CAL.taps = []; CAL.on = true; $('#cSt').className = 'status'; $('#cSt').textContent = 'Escucha… y pulsa con cada clic.';
    CAL.done = () => { CAL.on = false; const d = calOffsets(CAL.taps, -CAL_P1 / 2, CAL_P1 / 2, 2), st2 = $('#cSt'); $('#cGo').disabled = false; $('#cGo').textContent = 'Repetir';
      if (d.length < 7) { st2.className = 'status bad'; st2.textContent = 'Me faltan pulsaciones (' + d.length + ' de ' + (CAL_N1 - 2) + '). Repítelo pulsando con cada clic.'; return; }
      if (mad(d) > .06) { st2.className = 'status bad'; st2.textContent = 'Las pulsaciones han salido irregulares. Repítelo con calma, siguiendo el clic.'; return; }
      st.jg.av = clamp(Math.round(median(d) * 1000), -100, 500); st.jg.cal = true; save(); calStep2(); };
    calClicks(CAL_N1, CAL_P1, 1); }; }
function calStep2() { calStop(); CAL.step = 2; const av = st.jg.av; $('#gBar').style.width = '0%';
  $('#gMain').innerHTML = `<div class="g-end cal"><p class="status ok" style="margin-top:0">Sonido listo: ${Math.abs(av) < 15 ? 'tus auriculares van a tiempo.' : 'tu sonido llega ' + Math.abs(av) + ' ms ' + (av > 0 ? 'más tarde' : 'antes') + ' de lo que cree el navegador; la imagen ya lo tiene en cuenta.'}</p>
    <p class="eyebrow">Paso 2 de 2 · Micrófono (opcional)</p><h2>Toca una nota corta en cada clic</h2><p class="mut">Con la ocarina, por ejemplo ${nameOf(PM(72))}, cortando cada nota con "tu". Son ${CAL_N2} clics. Si lo saltas, se ajusta solo mientras juegas al reto.</p>
    <div id="cLive">${liveHTML()}</div><p class="status" id="cSt" aria-live="polite"></p><div class="row"><button class="big" id="cGo">Empezar</button><button class="btn" id="cSkip">Saltar</button></div></div>`;
  $('#cSkip').onclick = calFin;
  $('#cGo').onclick = async () => { const ok = await micStart(); if (!CAL) return; if (!ok) { $('#cSt').className = 'status bad'; $('#cSt').textContent = micMsg(); return; } $('#cGo').disabled = true; CAL.ons = []; CAL.on = true; $('#cSt').className = 'status'; $('#cSt').textContent = 'Toca con cada clic…';
    const od = makeOnsets((r, tEv) => { if (CAL && CAL.on) CAL.ons.push(audNow(tEv * 1000)); }); if (CAL.un) CAL.un(); CAL.un = listen((m, now, rms, ons) => { liveSet($('#cLive'), m, null); od(m, now, rms, ons); });
    CAL.done = () => { CAL.on = false; const d = calOffsets(CAL.ons, -.15, .6, 1), st2 = $('#cSt'); $('#cGo').disabled = false; $('#cGo').textContent = 'Repetir';
      if (d.length < 6) { st2.className = 'status bad'; st2.textContent = 'Solo he oído ' + d.length + ' notas a tiempo. Revisa el micrófono en Ajustes, o pulsa Saltar.'; return; }
      if (mad(d) > .07) { st2.className = 'status bad'; st2.textContent = 'Las notas han salido irregulares. Repítelo siguiendo el clic, o pulsa Saltar.'; return; }
      st.jg.lat = clamp(Math.round(median(d) * 1000 - st.jg.av), 0, 500); save(); calFin(); };
    calClicks(CAL_N2, CAL_P2, 1); }; }
function calFin() { calStop(); CAL.step = 3; $('#gBar').style.width = '100%'; $('#gMain').innerHTML = `<div class="g-end cal"><p class="g-starsr" aria-hidden="true">✓</p><h2>Synthrina sincronizada</h2><p class="mut">Sonido e imagen: ${st.jg.av} ms · Micrófono: ${st.jg.lat} ms. Se guarda para siempre en este navegador; vuelve a calibrar solo si cambias de auriculares o de micrófono.</p><div class="row"><button class="big" id="cOk">Listo</button><button class="btn" id="cRe">Repetir</button></div></div>`;
  $('#cOk').onclick = endCal; $('#cRe').onclick = () => { calStep1(); }; }
function closeGame() { if (CAL) { endCal(); return; } if (!GM) return; cancelAnimationFrame(GM.raf); gStopAudio(); if (GM.un) GM.un(); if (GM.ro) GM.ro.disconnect(); const mins = Math.round((Date.now() - GM.startedAt) / 60000); if (mins >= 1) { st.ses.push({ id: Date.now().toString(36), f: today(), min: mins, l: 'juego' }); save(); }
  GM = null; wakeSync(); $('#game').hidden = true; $('#gMain').innerHTML = ''; document.body.style.overflow = ''; if (reloadPending) setTimeout(() => location.reload(), 300); else route(); }
$('#gExit').onclick = closeGame; $('#gPause').onclick = gPause;
addEventListener('keydown', e => { if (CAL) { if (e.key === 'Escape') endCal(); else if (e.key === ' ' && !e.repeat) { e.preventDefault(); calTap(e.timeStamp); } return; } if (!GM) return; if (e.key === 'Escape') closeGame(); else if (e.key === ' ' && !/INPUT|SELECT|TEXTAREA|BUTTON/.test(e.target.tagName)) { e.preventDefault(); gPause(); } });

/* ================= arranque ================= */
$('#navVer').textContent = APP_VERSION + (LOCAL ? ' · copia local' : '');
/* Actualizaciones: busca versión nueva al abrir y cada 30 min; cuando llega, recarga sola (si estás en una lección, al salir de ella). */
let reloadPending = false;
function applyUpdate() { if (S || GM) { if (!reloadPending) toast('Hay una versión nueva: se cargará al terminar la lección'); reloadPending = true; } else location.reload(); }
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  const hadSW = !!navigator.serviceWorker.controller; let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!hadSW || reloading) return; reloading = true; applyUpdate(); });
  navigator.serviceWorker.register('sw.js').then(r => { r.update().catch(() => {}); setInterval(() => r.update().catch(() => {}), 30 * 60 * 1000); }).catch(() => {});
}
route();
})();
