'use strict';
/* Importar canciones: MIDI (.mid) y MusicXML (.musicxml, .xml y .mxl comprimido).
   1. Lee el archivo y saca las notas de cada pista (en negras: on = inicio, dur = duración).
   2. Se queda con la melodía: sigue la línea más cantable (notas cercanas entre sí, arriba del todo
      y sin las notas del acompañamiento que suenan debajo de una nota larga), o solo la más aguda.
      Limpia trémolos, notas repetidas muy rápidas y adornos. Un piano en una sola pista se puede separar por manos.
   3. Cuadra el ritmo a semicorcheas, lo reparte en compases (con ligaduras si una nota cruza la barra)
      y lo ajusta al rango de la ocarina de 12 agujeros (escrito La3–Fa5) transportando; si aun así algo no cabe,
      mueve de octava frases enteras antes que notas sueltas.
   4. Lo escribe en la notación de la app, con la octava escrita de los métodos (C4 = Do grave): "C4:q D4:e~ | D4:e r:q".
   Todo ocurre en el navegador: el archivo no se sube a ningún sitio. */
window.OQImport = (() => {
  const LO = 69, HI = 89, U = 4; /* rango de la ocarina en altura real (midi 69–89; escrito La3–Fa5) y unidades por negra (semicorcheas) */
  const WR = 12; /* la notación es la de los métodos: se escribe una octava más baja de como suena (C4 = Do grave) */
  const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, LETS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  const FAM = ['Piano', 'Percusión afinada', 'Órgano', 'Guitarra', 'Bajo', 'Cuerdas', 'Conjunto', 'Metales', 'Lengüetas', 'Flautas', 'Sintetizador solista', 'Sintetizador de fondo', 'Efectos', 'Étnico', 'Percusión', 'Efectos de sonido'];
  const err = m => { const e = new Error(m); e.user = true; return e; };

  /* ---------- MIDI ---------- */
  function readMidi(buf) {
    const d = new DataView(buf), n = buf.byteLength; let p = 0;
    const tag = q => q + 4 <= n ? String.fromCharCode(d.getUint8(q), d.getUint8(q + 1), d.getUint8(q + 2), d.getUint8(q + 3)) : '';
    if (tag(0) === 'RIFF') { for (let q = 12; q + 8 <= n; q++) if (tag(q) === 'MThd') { p = q; break; } }
    if (tag(p) !== 'MThd') throw err('No es un archivo MIDI válido.');
    const hl = d.getUint32(p + 4), ntr = d.getUint16(p + 10), div = d.getUint16(p + 12); p += 8 + hl;
    if (div & 0x8000) throw err('Este MIDI mide el tiempo en fotogramas (SMPTE). Expórtalo de nuevo con tiempo musical.');
    if (!div) throw err('El MIDI no indica la resolución del tiempo.');
    const vlq = () => { let v = 0, b; do { b = d.getUint8(p++); v = v * 128 + (b & 127); } while (b & 128 && p < n); return v; };
    const tracks = []; let guard = 0;
    while (tracks.length < ntr && p + 8 <= n && guard++ < 1000) {
      const id = tag(p), len = d.getUint32(p + 4); p += 8; const end = Math.min(n, p + len);
      if (id !== 'MTrk') { p = end; continue; }
      const ev = []; let tick = 0, rs = 0;
      try {
        while (p < end) {
          tick += vlq(); let s = d.getUint8(p);
          if (s & 128) p++; else if (rs) s = rs; else throw 0;
          if (s === 0xFF) { const ty = d.getUint8(p++), l = vlq(); ev.push({ tick, meta: ty, data: new Uint8Array(buf, p, Math.min(l, end - p)) }); p += l; rs = 0; if (ty === 0x2F) break; }
          else if (s === 0xF0 || s === 0xF7) { p += vlq(); rs = 0; }
          else { const hi = s & 0xF0, a = d.getUint8(p++), b = hi === 0xC0 || hi === 0xD0 ? 0 : d.getUint8(p++); rs = s; ev.push({ tick, hi, ch: s & 15, a, b }); }
        }
      } catch (e) { /* pista dañada: se usa lo leído hasta ahí */ }
      p = end; tracks.push(ev);
    }
    if (!tracks.length) throw err('El MIDI no tiene pistas.');
    const txt = a => { try { return new TextDecoder('utf-8', { fatal: true }).decode(a); } catch (e) { return new TextDecoder('latin1').decode(a); } };
    let ts = null, fifths = null, title = '', tempos = [];
    const parts = [];
    tracks.forEach((ev, ti) => {
      let name = '';
      const open = {}, byCh = {}, prog = {};
      ev.forEach(e => {
        if (e.meta === 0x51 && e.data.length >= 3) tempos.push([e.tick, 60e6 / ((e.data[0] << 16) | (e.data[1] << 8) | e.data[2])]);
        else if (e.meta === 0x58 && e.data.length >= 2 && !ts) ts = [e.data[0], 2 ** e.data[1]];
        else if (e.meta === 0x59 && e.data.length >= 1 && fifths == null) fifths = e.data[0] > 127 ? e.data[0] - 256 : e.data[0];
        else if (e.meta === 0x03 && !name) name = txt(e.data).replace(/\0/g, '').trim();
        else if (e.hi === 0xC0 && prog[e.ch] == null) prog[e.ch] = e.a;
        else if (e.hi === 0x90 && e.b > 0) { const k = e.ch * 128 + e.a; (open[k] = open[k] || []).push(e.tick); }
        else if (e.hi === 0x80 || (e.hi === 0x90 && e.b === 0)) { const k = e.ch * 128 + e.a, q = open[k]; if (q && q.length) { const on = q.shift(); (byCh[e.ch] = byCh[e.ch] || []).push({ on: on / div, dur: (e.tick - on) / div, midi: e.a }); } }
      });
      if (ti === 0 && name && !title) title = name;
      const chs = Object.keys(byCh).map(Number);
      chs.forEach(ch => { const ns = byCh[ch].filter(x => x.dur > 0); if (!ns.length) return; const fam = ch === 9 ? 'Batería' : prog[ch] != null ? FAM[prog[ch] >> 3] : '';
        const pn = (name || 'Pista ' + (ti + 1)) + (chs.length > 1 || !name ? ' · canal ' + (ch + 1) : '') + (fam ? ' (' + fam + ')' : ''), kw = (name + ' ' + fam).toLowerCase();
        parts.push({ name: pn, notes: ns, drum: ch === 9, kw });
        if (ch !== 9 && twoHands(ns, kw)) { const [rh, lh] = splitHands(ns); if (rh.length && lh.length) { parts.push({ name: pn + ' · mano derecha', notes: rh, kw: kw + ' right', hand: 1 }); parts.push({ name: pn + ' · mano izquierda', notes: lh, kw: kw + ' left', hand: 2 }); } } });
    });
    tempos.sort((a, b) => a[0] - b[0]);
    const warns = []; if (new Set(tempos.map(t => Math.round(t[1]))).size > 1) warns.push('El tempo cambia a lo largo del MIDI: se usa el del principio.');
    return { kind: 'MIDI', title, tempo: tempos.length ? tempos[0][1] : 120, ts: ts || [4, 4], fifths, parts, warns };
  }

  /* ---------- MusicXML ---------- */
  async function unzipMain(buf) {
    const d = new DataView(buf), n = buf.byteLength; let eo = -1;
    for (let q = n - 22; q >= Math.max(0, n - 65557); q--) if (d.getUint32(q, true) === 0x06054b50) { eo = q; break; }
    if (eo < 0) throw err('El archivo .mxl está dañado.');
    const cnt = d.getUint16(eo + 10, true); let q = d.getUint32(eo + 16, true); const files = {};
    for (let i = 0; i < cnt && q + 46 <= n; i++) { if (d.getUint32(q, true) !== 0x02014b50) break; const meth = d.getUint16(q + 10, true), cs = d.getUint32(q + 20, true), nl = d.getUint16(q + 28, true), xl = d.getUint16(q + 30, true), cl = d.getUint16(q + 32, true), lo = d.getUint32(q + 42, true); const name = new TextDecoder().decode(new Uint8Array(buf, q + 46, nl)); files[name] = { meth, cs, lo }; q += 46 + nl + xl + cl; }
    const get = async name => { const f = files[name]; if (!f) return null; const l = f.lo, ds = l + 30 + d.getUint16(l + 26, true) + d.getUint16(l + 28, true), raw = new Uint8Array(buf, ds, f.cs);
      if (f.meth === 0) return new TextDecoder().decode(raw);
      if (f.meth !== 8) throw err('El .mxl usa una compresión que no conozco. Expórtalo como .musicxml sin comprimir.');
      if (typeof DecompressionStream === 'undefined') throw err('Este navegador no puede abrir .mxl. Exporta la partitura como .musicxml sin comprimir.');
      const out = await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer(); return new TextDecoder().decode(out); };
    let main = null; const cont = await get('META-INF/container.xml');
    if (cont) { const m = /full-path="([^"]+)"/.exec(cont); if (m) main = m[1]; }
    if (!main || !files[main]) main = Object.keys(files).find(k => !k.startsWith('META-INF') && /\.(xml|musicxml)$/i.test(k));
    if (!main) throw err('No encuentro la partitura dentro del .mxl.');
    return get(main);
  }
  function readXml(text) {
    const doc = new DOMParser().parseFromString(text, 'application/xml');
    if (doc.getElementsByTagName('parsererror').length) throw err('El archivo MusicXML no se puede leer (XML no válido).');
    const root = doc.documentElement;
    if (root.nodeName === 'score-timewise') throw err('Esta partitura está en MusicXML «timewise». Expórtala de nuevo como MusicXML normal.');
    if (root.nodeName !== 'score-partwise') throw err('No es una partitura MusicXML.');
    const kid = (el, nm) => { for (const c of el.children) if (c.nodeName === nm) return c; return null; };
    const val = (el, path) => { let x = el; for (const nm of path.split('>')) { x = x && kid(x, nm); } return x ? x.textContent.trim() : ''; };
    const title = val(root, 'work>work-title') || val(root, 'movement-title') || (() => { const c = root.getElementsByTagName('credit-words')[0]; return c ? c.textContent.trim() : ''; })();
    const names = {}; for (const sp of root.getElementsByTagName('score-part')) names[sp.getAttribute('id')] = val(sp, 'part-name') || val(sp, 'part-abbreviation');
    let ts = null, fifths = null, tempo = null; const parts = [], warns = []; let tuplets = false, repeats = false;
    for (const part of root.children) {
      if (part.nodeName !== 'part') continue;
      let div = 1, time = 0, trans = 0, unpitched = 0; const notes = [], meas = [];
      for (const m of part.children) {
        if (m.nodeName !== 'measure') continue;
        const m0 = time; let cur = time, mx = time, lastOn = time; meas.push(m0);
        for (const c of m.children) {
          const nm = c.nodeName;
          if (nm === 'attributes') {
            const dv = val(c, 'divisions'); if (dv) div = +dv || 1;
            const kf = val(c, 'key>fifths'); if (kf !== '' && fifths == null) fifths = +kf;
            const tb = val(c, 'time>beats'), tt = val(c, 'time>beat-type'); if (tb && tt && !ts) ts = [parseInt(tb) || 4, +tt || 4];
            const tr = kid(c, 'transpose'); if (tr) trans = (+val(tr, 'chromatic') || 0) + 12 * (+val(tr, 'octave-change') || 0);
          } else if (nm === 'direction' || nm === 'sound') {
            if (tempo == null) { const sd = nm === 'sound' ? c : c.getElementsByTagName('sound')[0]; const tv = sd && sd.getAttribute('tempo'); if (tv && +tv > 0) tempo = +tv;
              else { const mt = c.getElementsByTagName('metronome')[0]; if (mt) { const pm = +val(mt, 'per-minute'), bu = val(mt, 'beat-unit'), f = { whole: 4, half: 2, quarter: 1, eighth: .5, '16th': .25 }[bu] || 1; if (pm > 0) tempo = pm * f * (kid(mt, 'beat-unit-dot') ? 1.5 : 1); } } }
          } else if (nm === 'backup') { cur -= (+val(c, 'duration') || 0) / div; }
          else if (nm === 'forward') { cur += (+val(c, 'duration') || 0) / div; mx = Math.max(mx, cur); }
          else if (nm === 'barline') { if (kid(c, 'repeat')) repeats = true; }
          else if (nm === 'note') {
            if (kid(c, 'grace')) continue;
            const dur = (+val(c, 'duration') || 0) / div, chord = !!kid(c, 'chord'), on = chord ? lastOn : cur;
            if (!chord) { lastOn = cur; cur += dur; mx = Math.max(mx, cur); }
            if (kid(c, 'time-modification')) tuplets = true;
            if (kid(c, 'rest') || kid(c, 'cue')) continue;
            if (kid(c, 'unpitched')) { unpitched++; continue; }
            const pt = kid(c, 'pitch'); if (!pt) continue;
            const step = val(pt, 'step'), oct = +val(pt, 'octave'), alt = Math.round(+val(pt, 'alter') || 0); if (PC[step] == null || isNaN(oct)) continue;
            const midi = 12 * (oct + 1) + PC[step] + alt + trans;
            const ties = [...c.children].filter(x => x.nodeName === 'tie').map(x => x.getAttribute('type'));
            if (ties.includes('stop')) { const prev = [...notes].reverse().find(x => x.midi === midi && Math.abs(x.on + x.dur - on) < 1e-6); if (prev) { prev.dur += dur; continue; } }
            notes.push({ on, dur, midi, staff: +val(c, 'staff') || 1 });
          }
        }
        time = mx > m0 ? mx : m0 + (ts ? ts[0] * 4 / ts[1] : 4);
      }
      meas.push(time);
      if (notes.length) { const pn = names[part.getAttribute('id')] || 'Parte ' + (parts.length + 1), kw = (names[part.getAttribute('id')] || '').toLowerCase(), drum = unpitched > notes.length;
        parts.push({ name: pn, notes, meas, drum, kw });
        /* piano y otros instrumentos de dos pentagramas: cada pentagrama por separado */
        const stv = [...new Set(notes.map(x => x.staff))].sort((a, b) => a - b);
        if (!drum && stv.length > 1) stv.forEach(k => parts.push({ name: pn + ' · ' + (stv.length === 2 ? (k === stv[0] ? 'mano derecha (pentagrama de arriba)' : 'mano izquierda (pentagrama de abajo)') : 'pentagrama ' + k), notes: notes.filter(x => x.staff === k), meas, kw: kw + (k === stv[0] ? ' right' : ' left'), hand: k === stv[0] ? 1 : 2 })); }
    }
    if (tuplets) warns.push('Hay tresillos u otros grupos irregulares: se aproximan a corcheas y semicorcheas.');
    if (repeats) warns.push('La partitura tiene signos de repetición: las repeticiones no se escriben dos veces.');
    return { kind: 'MusicXML', title, tempo: tempo || 90, ts: ts || [4, 4], fifths, parts, warns };
  }

  async function read(file) {
    const name = (file && file.name || '').toLowerCase(); if (!file) throw err('No hay archivo.');
    if (file.size > 8e6) throw err('El archivo es demasiado grande (máximo 8 MB).');
    const buf = await file.arrayBuffer(), head = new Uint8Array(buf, 0, Math.min(4, buf.byteLength)), sig = String.fromCharCode(...head);
    let src;
    if (sig === 'MThd' || sig === 'RIFF' || /\.(mid|midi|kar|rmi)$/.test(name)) src = readMidi(buf);
    else if (sig === 'PK\u0003\u0004' || /\.mxl$/.test(name)) src = readXml(await unzipMain(buf));
    else if (/\.(xml|musicxml)$/.test(name) || /^\s*</.test(new TextDecoder().decode(new Uint8Array(buf, 0, Math.min(200, buf.byteLength))))) src = readXml(new TextDecoder().decode(buf));
    else throw err('No reconozco el formato. Usa un MIDI (.mid) o un MusicXML (.musicxml, .xml o .mxl).');
    src.parts = src.parts.filter(p => p.notes.length);
    if (!src.parts.length) throw err('No encuentro notas en el archivo: puede estar vacío o dañado.');
    if (!src.parts.some(p => !p.drum)) throw err('No encuentro notas con altura en el archivo (¿solo tiene batería?).');
    src.title = (src.title || file.name.replace(/\.[^.]+$/, '')).slice(0, 80);
    src.best = bestPart(src.parts);
    return src;
  }

  /* la pista que más parece la melodía: aguda, de una sola voz y con nombre de melodía */
  function bestPart(parts) { let bi = 0, bs = -1e9;
    parts.forEach((p, i) => { if (p.drum) return; const ns = p.notes, avg = ns.reduce((a, n) => a + n.midi, 0) / ns.length; let over = 0; const s = [...ns].sort((a, b) => a.on - b.on); for (let k = 1; k < s.length; k++) if (s[k].on < s[k - 1].on + s[k - 1].dur - .05) over++;
      let sc = avg - 40 * (over / ns.length) + Math.min(20, ns.length / 10); if (ns.length < 8) sc -= 30;
      if (/melod|lead|vocal|voice|voz|canto|solo|flut|flaut|ocarin|soprano|violin|right|derech|tema|whistle|recorder|piccolo/.test(p.kw)) sc += 25;
      if (/bass|bajo|drum|bater|percus|pad|chord|acomp|accomp|left|izquier|strings/.test(p.kw)) sc -= 20;
      if (sc > bs) { bs = sc; bi = i; } }); return bi; }

  /* melodía: en cada momento, la nota más aguda */
  function skyline(ns) { const a = ns.filter(n => n.dur > 1e-6).slice().sort((x, y) => x.on - y.on || y.midi - x.midi), out = [];
    for (const n of a) { const pv = out[out.length - 1]; if (!pv) { out.push({ ...n }); continue; } if (n.on < pv.on + 1e-6) continue;
      const left = pv.on + pv.dur - n.on; if (left > 1e-6) { if (n.midi > pv.midi || left <= .25) pv.dur = n.on - pv.on; else continue; } out.push({ ...n }); }
    return out; }

  /* ¿un piano (o similar) con las dos manos en la misma pista? Varias notas a la vez y mucho registro */
  function twoHands(ns, kw) { if (ns.length < 16) return false; const ms = ns.map(n => n.midi), span = Math.max(...ms) - Math.min(...ms); if (span < 19) return false;
    const s = [...ns].sort((a, b) => a.on - b.on); let over = 0; for (let k = 1; k < s.length; k++) if (s[k].on < s[k - 1].on + s[k - 1].dur - .1) over++;
    return over / ns.length > .2 || /piano|teclad|keyboard|harp|arpa|clav|organ|órgano/.test(kw); }
  /* separa las manos: en cada acorde la nota más aguda es de la derecha y la más grave de la izquierda;
     el resto, y las notas sueltas, van con la mano cuya última posición queda más cerca */
  function splitHands(ns) { const a = ns.slice().sort((x, y) => x.on - y.on || y.midi - x.midi), R = [], L = [], srt = a.map(n => n.midi).sort((x, y) => x - y), pc = f => srt[Math.min(srt.length - 1, Math.floor(f * srt.length))]; let r = pc(.8), l = pc(.2), i = 0;
    const near = m => Math.abs(m - r) <= Math.abs(m - l);
    while (i < a.length) { const g = [a[i++]]; while (i < a.length && a[i].on - g[0].on <= .06) g.push(a[i++]);
      if (g.length >= 2) { R.push(g[0]); L.push(g[g.length - 1]); g.slice(1, -1).forEach(n => (near(n.midi) ? R : L).push(n)); r = .6 * r + .4 * g[0].midi; l = .6 * l + .4 * g[g.length - 1].midi; }
      else { const n = g[0]; if (near(n.midi)) { R.push(n); r = .6 * r + .4 * n.midi; } else { L.push(n); l = .6 * l + .4 * n.midi; } } }
    return [R, L]; }

  /* melodía siguiendo la línea. Entre todas las formas de ir de nota en nota (como mucho una por momento),
     se queda con la que más tiempo pasa "por arriba" (sin otras notas sonando encima), con saltos pequeños
     y sin huecos. Así no se mete en el acompañamiento que suena bajo una nota larga de la melodía,
     y una nota de más no suma por sí sola: cuenta el tiempo que ocupa. */
  function lineDP(ns) { const a = ns.filter(n => n.dur > 1e-6).slice().sort((x, y) => x.on - y.on || y.midi - x.midi), C = [];
    for (const n of a) { const c = C[C.length - 1]; if (c && n.on - c.on <= .06) { const ex = c.ns.find(x => x.midi === n.midi); if (ex) ex.dur = Math.max(ex.dur, n.dur); else c.ns.push({ ...n, on: c.on }); } else C.push({ on: n.on, ns: [{ ...n }] }); }
    C.forEach(c => { c.ns.sort((x, y) => y.midi - x.midi); c.ns = c.ns.slice(0, 6); c.top = c.ns[0].midi; });
    const N = C.length; if (!N) return [];
    /* peso de cada nota: 1 si no suena nada por encima al empezar, menos cuantas más notas tenga encima */
    const act = []; let ai = 0; C.forEach(c => { c.ns.forEach(n => { let above = 0; for (let q = ai; q < a.length && a[q].on <= c.on + .06; q++) { const x = a[q]; if (x.midi > n.midi && x.on + x.dur > c.on + .1 && x.on <= c.on + .06) above++; } n.w = Math.max(.15, 1 - .3 * above); });
      while (ai < a.length && a[ai].on + 8 < c.on) ai++; });
    const LB = 16, WIN = 6, cover = (p, to) => Math.max(0, Math.min(to - p.on, p.dur + .25)) * p.w + .05;
    const leap = d => { d = Math.abs(d); return Math.min(1, .03 * d + (d > 7 ? .04 * (d - 7) : 0) + (d > 12 ? .15 : 0)); };
    const best = C.map(c => c.ns.map(() => -Infinity)), from = C.map(c => c.ns.map(() => null)), pre = new Array(N).fill(-Infinity), preAt = new Array(N).fill(null);
    for (let i = 0; i < N; i++) { const ci = C[i];
      let jlim = i - 1; while (jlim >= 0 && i - jlim <= LB && ci.on - C[jlim].on <= WIN) jlim--;
      ci.ns.forEach((n, k) => {
        /* empezar aquí, o seguir tras una pausa larga desde el mejor camino anterior */
        let b = 0, f = null; if (jlim >= 0 && preAt[jlim]) { const [pi, pk] = preAt[jlim]; const v = best[pi][pk] + cover(C[pi].ns[pk], ci.on) - .5; if (v > b) { b = v; f = [pi, pk]; } }
        for (let j = i - 1; j > jlim; j--) { const cj = C[j];
          cj.ns.forEach((p, kp) => { const bp = best[j][kp]; if (bp === -Infinity) return; const pe = p.on + p.dur - .02;
            let sc = 0; for (let m = j + 1; m < i; m++) { const cm = C[m], dur = cm.on < pe; let x = dur ? (cm.top <= p.midi ? .02 : .15) : (cm.top < Math.min(p.midi, n.midi) - 6 ? .1 : cm.ns.length === 1 ? .8 : .2); if (cm.top > Math.max(p.midi, n.midi) + 2) x += .3; sc += x; }
            const v = bp + cover(p, n.on) - leap(n.midi - p.midi) - sc; if (v > b) { b = v; f = [j, kp]; } }); }
        best[i][k] = b; from[i][k] = f; });
      let mi = 0; best[i].forEach((v, k) => { if (v + cover(ci.ns[k], 1e9) > best[i][mi] + cover(ci.ns[mi], 1e9)) mi = k; });
      const here = best[i][mi] + cover(ci.ns[mi], 1e9), prev = i && preAt[i - 1] ? best[preAt[i - 1][0]][preAt[i - 1][1]] + cover(C[preAt[i - 1][0]].ns[preAt[i - 1][1]], 1e9) : -Infinity;
      if (here >= prev) { pre[i] = here; preAt[i] = [i, mi]; } else { pre[i] = pre[i - 1]; preAt[i] = preAt[i - 1]; } }
    let e = preAt[N - 1];
    const out = []; let guard = 0; while (e && guard++ < N + 5) { out.push({ ...C[e[0]].ns[e[1]] }); e = from[e[0]][e[1]]; }
    out.reverse(); out.forEach((n, i) => { delete n.w; const nx = out[i + 1]; if (nx && n.on + n.dur > nx.on) n.dur = nx.on - n.on; }); return out.filter(n => n.dur > 1e-6); }

  /* limpia la melodía: un trémolo (dos notas que se alternan muy rápido) o una nota repetida muy rápido
     se quedan en una sola nota larga; un adorno muy corto pegado a la nota siguiente se quita */
  function cleanLine(line) { const a = line.map(n => ({ ...n })), out = []; let i = 0, merged = 0, orn = 0; const FAST = .13; /* fusas o más rápido: las semicorcheas de una melodía se respetan */
    while (i < a.length) { let j = i + 1;
      /* rápido: dos notas que se alternan cada fusa o menos, o la misma nota repetida con notas muy cortas (fusas) aunque haya huecos */
      const fast = k => a[k] && (a[k].on - a[k - 1].on <= FAST + 1e-6 || (a[k].midi === a[k - 1].midi && a[k - 1].dur <= FAST + .02 && a[k].on - a[k - 1].on <= 2 * FAST + .02));
      if (fast(j)) { const p1 = a[i].midi, p2 = a[j].midi; if (Math.abs(p1 - p2) <= 4) { let k = j; while (fast(k + 1) && a[k + 1].midi === (((k + 1 - i) % 2) ? p2 : p1)) k++;
          if (k - i + 1 >= (p1 === p2 ? 4 : 6)) { const last = a[k]; out.push({ ...a[i], dur: last.on + last.dur - a[i].on }); merged += k - i; i = k + 1; continue; } } }
      const n = a[i], nx = a[i + 1], pv = out[out.length - 1];
      if (nx && n.dur < .13 && nx.on - (n.on + n.dur) < .05 && Math.abs(nx.midi - n.midi) <= 2 && nx.dur >= 2 * n.dur) { const grid = x => Math.abs(x * 4 - Math.round(x * 4)) < .08;
        /* el adorno cae en el tiempo y la nota principal justo después: la nota empieza donde el adorno; si no, el adorno se lo queda la nota anterior */
        if ((grid(n.on) && !grid(nx.on)) || !pv || pv.on + pv.dur < n.on - .05) { nx.dur += nx.on - n.on; nx.on = n.on; } else pv.dur = n.on + n.dur - pv.on; orn++; i++; continue; }
      out.push(n); i++; }
    return { line: out, merged, orn }; }

  /* si algo no cabe en la ocarina, mueve de octava la frase entera (separadas por silencios de una negra o más);
     si la frase no cabe ni así, la parte por el salto más grande y lo vuelve a intentar con cada trozo */
  function foldPhrases(ns, lo, hi) { let phr = 0, single = 0; const ph = []; let cur = [];
    ns.forEach((n, i) => { if (i && n.s - ns[i - 1].e >= U) { ph.push(cur); cur = []; } cur.push(n); }); if (cur.length) ph.push(cur);
    const fix = seg => { const mn = Math.min(...seg.map(n => n.midi)), mx = Math.max(...seg.map(n => n.midi)); if (mn >= lo && mx <= hi) return;
      for (const k of mx > hi ? [-12, -24, 12] : [12, 24, -12]) if (mn + k >= lo && mx + k <= hi) { seg.forEach(n => n.midi += k); if (seg.length > 1) phr++; else single++; return; }
      if (seg.length === 1) { const n = seg[0]; while (n.midi < lo) n.midi += 12; while (n.midi > hi) n.midi -= 12; single++; return; }
      let cut = 1, big = -1; for (let i = 1; i < seg.length; i++) { const d = Math.abs(seg[i].midi - seg[i - 1].midi); if (d > big) { big = d; cut = i; } }
      if (big < 5) cut = seg.length >> 1; fix(seg.slice(0, cut)); fix(seg.slice(cut)); };
    ph.forEach(fix); return { phr, single }; }

  /* armadura (−5…5) que mejor encaja con las notas; si el archivo traía una, se prefiere la equivalente */
  function bestKey(q, hint) { const w = new Array(12).fill(0); q.forEach(n => w[((n.midi % 12) + 12) % 12] += n.e - n.s);
    const fit = f => { const t = ((7 * f) % 12 + 12) % 12; return [0, 2, 4, 5, 7, 9, 11].reduce((a, i) => a + w[(t + i) % 12], 0); };
    let best = 0, bv = -1; for (let f = -5; f <= 5; f++) { const v = fit(f) - Math.abs(f) * 1e-6; if (v > bv) { bv = v; best = f; } }
    if (hint != null && hint >= -5 && hint <= 5 && fit(hint) >= .97 * fit(best)) return hint; return best; }
  function keyObj(f) { const k = {}; const ord = f > 0 ? ['F', 'C', 'G', 'D', 'A', 'E', 'B'] : ['B', 'E', 'A', 'D', 'G', 'C', 'F']; ord.slice(0, Math.abs(f)).forEach(L => k[L] = f > 0 ? 1 : -1); return k; }
  /* sp: cómo la escribió el alumno (1 sostenido, −1 bemol), para las notas que no están en la armadura */
  function spellM(m, key, f, sp) { const pc = ((m % 12) + 12) % 12; let L = LETS.find(x => ((PC[x] + (key[x] || 0)) % 12 + 12) % 12 === pc), a;
    if (L) a = key[L] || 0; else { L = LETS.find(x => PC[x] === pc); a = 0; if (!L) { if (sp ? sp > 0 : f >= 0) { L = LETS.find(x => (PC[x] + 1) % 12 === pc); a = 1; } else { L = LETS.find(x => (PC[x] + 11) % 12 === pc); a = -1; } } }
    const oct = (m - PC[L] - a - WR) / 12 - 1; return L + (a === 1 ? '#' : a === -1 ? 'b' : '') + oct; }
  const DURS = [[16, 'w'], [12, 'hd'], [8, 'h'], [6, 'qd'], [4, 'q'], [3, 'ed'], [2, 'e'], [1, 's']];
  const pieces = len => { const out = []; while (len > 0) { const d = DURS.find(x => x[0] <= len); out.push(d[1]); len -= d[0]; } return out; };

  /* convierte una pista (o todas) a la notación de la app */
  function build(src, opt) {
    const warns = [...src.warns], parts = opt.part === 'all' ? src.parts.filter(p => !p.drum) : [src.parts[opt.part] || src.parts[src.best]];
    const raw = parts.flatMap(p => p.notes), aguda = opt.mode === 'aguda';
    let mel = aguda ? skyline(raw) : lineDP(raw);
    if (parts.length > 1 || raw.length > mel.length + 2) warns.push(aguda ? 'Donde suenan varias notas a la vez, se toma la más aguda.' : 'Se ha seguido la línea de la melodía y se han dejado fuera ' + (raw.length - mel.length) + ' notas del acompañamiento. Si falta algo, prueba «La nota más aguda» u otra pista.');
    if (opt.clean !== false) { const c = cleanLine(mel); mel = c.line; if (c.merged || c.orn) warns.push([c.merged ? 'trémolos y notas repetidas muy rápido unidos en notas largas (' + c.merged + ' notas menos)' : '', c.orn ? c.orn + (c.orn === 1 ? ' adorno quitado' : ' adornos quitados') : ''].filter(Boolean).join(' y ').replace(/^./, x => x.toUpperCase()) + '.'); }
    /* ritmo a semicorcheas */
    /* en los MIDI las notas suelen sonar algo más cortas de lo escrito: si a una le falta poco para una figura, se completa */
    const snap = du => { const v = [1, 2, 3, 4, 6, 8, 12, 16].find(x => x >= du - 1e-9 && x - du <= Math.max(.5, .12 * x)); return v || Math.round(du); };
    let q = mel.map(n => { const s = Math.round(n.on * U); return { s, e: src.kind === 'MIDI' ? s + snap(n.dur * U) : Math.round((n.on + n.dur) * U), midi: n.midi, sp: n.sp, off: Math.abs(n.on * U - s) }; });
    if (src.kind === 'MIDI' && q.filter(n => n.off > .2).length > q.length * .15) warns.push('Hay ritmos que no caben en semicorcheas (tresillos o tocado a mano): se han aproximado.');
    q = q.filter((n, i) => !i || n.s > q[i - 1].s);
    q.forEach((n, i) => { const nx = q[i + 1]; if (n.e <= n.s) n.e = n.s + 1; if (nx && n.e > nx.s) n.e = nx.s; if (nx && src.kind === 'MIDI') { const gap = nx.s - n.e; if (gap > 0 && (gap <= 1 || gap < (nx.s - n.s) * .25)) n.e = nx.s; } });
    q = q.filter(n => n.e > n.s);
    if (!q.length) throw err('Esta pista no tiene notas.');
    /* compases */
    const [bN, bD] = opt.ts || src.ts, bl = Math.max(1, Math.round(bN * 4 / bD * U)); let bars;
    const meas = opt.ts && (opt.ts[0] !== src.ts[0] || opt.ts[1] !== src.ts[1]) ? null : (parts.find(p => p.meas) || {}).meas;
    if (meas) { const ms = [...new Set(meas.map(x => Math.round(x * U)))].sort((a, b) => a - b); bars = []; for (let i = 0; i + 1 < ms.length; i++) if (ms[i + 1] > ms[i]) bars.push([ms[i], ms[i + 1]]); const last = q[q.length - 1].e; while (!bars.length || bars[bars.length - 1][1] < last) { const s0 = bars.length ? bars[bars.length - 1][1] : 0; bars.push([s0, s0 + bl]); } }
    else { const last = q[q.length - 1].e; bars = []; for (let s0 = 0; s0 < last; s0 += bl) bars.push([s0, s0 + bl]); }
    const first = bars.findIndex(b => b[1] > q[0].s), lastB = bars.findIndex(b => b[1] >= q[q.length - 1].e); bars = bars.slice(first, (lastB < 0 ? bars.length : lastB + 1));
    const total = bars.length, from = clampI(opt.from == null ? 0 : opt.from, 0, total - 1), to = clampI(opt.to == null ? total - 1 : opt.to, from, total - 1);
    const sel = bars.slice(from, to + 1), s0 = sel[0][0], s1 = sel[sel.length - 1][1];
    let ns = q.filter(n => n.e > s0 && n.s < s1).map(n => ({ ...n, s: Math.max(n.s, s0), e: Math.min(n.e, s1) }));
    if (!ns.length) throw err('En esos compases no hay notas.');
    /* transporte al rango de la ocarina */
    const lo = Math.min(...ns.map(n => n.midi)), hi = Math.max(...ns.map(n => n.midi)), fits = [];
    for (let k = -36; k <= 36; k++) if (lo + k >= LO && hi + k <= HI) fits.push(k);
    let shift;
    if (opt.shift === 'auto' || opt.shift == null) {
      /* notas pegadas a mano: se respetan sus nombres, solo se mueve de octava */
      const fitsK = src.keep ? fits.filter(k => k % 12 === 0) : fits;
      if (fitsK.length) { const blk = k => ns.reduce((a, n) => a + ([1, 3, 6, 8, 10].includes(((n.midi + k) % 12 + 12) % 12) ? n.e - n.s : 0), 0) / ns.reduce((a, n) => a + n.e - n.s, 0);
        const score = k => blk(k) * 10 + (k % 12 ? 1.2 : 0) + Math.abs(k) / 12 * .4; shift = fitsK.reduce((a, k) => score(k) < score(a) ? k : a, fitsK[0]); }
      else { let bk = 0, bo = 1e9; for (let k = -36; k <= 36; k += src.keep ? 12 : 1) { const o = ns.filter(n => n.midi + k < LO || n.midi + k > HI).length + Math.abs(k) / 100; if (o < bo) { bo = o; bk = k; } } shift = bk; }
    } else shift = clampI(+opt.shift || 0, -36, 36);
    ns.forEach(n => n.midi += shift); const folded = ns.filter(n => n.midi < LO || n.midi > HI).length;
    if (folded && opt.fold !== false) { const fp = foldPhrases(ns, LO, HI); warns.push(folded + (folded === 1 ? ' nota no cabía' : ' notas no cabían') + ' en la ocarina (' + (window.OQ_RANGO || 'La3–Fa5') + '): ' + [fp.phr ? 'se ' + (fp.phr === 1 ? 'ha movido 1 frase entera' : 'han movido ' + fp.phr + ' frases enteras') + ' una octava' : '', fp.single ? (fp.single === 1 ? '1 nota suelta' : fp.single + ' trozos o notas sueltas') + ' de octava' : ''].filter(Boolean).join(' y ') + '.'); }
    /* armadura y nombres de las notas */
    const hint = src.fifths == null ? null : (() => { let f = src.fifths + 7 * shift; f = ((f % 12) + 12) % 12; if (f > 6) f -= 12; return f; })();
    const f = bestKey(ns, hint), key = keyObj(f);
    /* escribir compás a compás: silencios donde no hay nota, ligaduras si una nota cruza la barra */
    const out = []; let ni = 0;
    sel.forEach(([b0, b1]) => { const tk = []; let p = b0;
      while (p < b1) { while (ni < ns.length && ns[ni].e <= p) ni++; const n = ns[ni];
        if (n && n.s <= p) { const e = Math.min(n.e, b1), ps = pieces(e - p), nm = spellM(n.midi, key, f, n.sp); ps.forEach((d, i) => tk.push(nm + ':' + d + (i < ps.length - 1 || n.e > b1 ? '~' : ''))); p = e; }
        else { const e = Math.min(n ? n.s : b1, b1); pieces(e - p).forEach(d => tk.push('r:' + d)); p = e; } }
      out.push(tk.join(' ')); });
    /* una ligadura al final del fragmento no tiene con qué unirse */
    const last = out.length - 1; out[last] = out[last].replace(/~$/, '');
    const tempo = clampI(Math.round(opt.tempo || src.tempo), 40, 200);
    const mids = ns.map(n => n.midi); return { n: out.join(' | '), ts: [bN, bD], key, fifths: f, tempo, shift, fits, folded, total, from, to, notes: ns.length, lo: Math.min(...mids), hi: Math.max(...mids), warns };
  }
  const clampI = (v, a, b) => Math.max(a, Math.min(b, Math.round(v)));
  return { read, build, spell: (m, f, sp) => spellM(m, keyObj(f), f, sp), bestKey: (ns, hint) => bestKey(ns, hint), keyObj, pieces, LO, HI };
})();
