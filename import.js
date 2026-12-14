'use strict';
/* Importar canciones: MIDI (.mid) y MusicXML (.musicxml, .xml y .mxl comprimido).
   1. Lee el archivo y saca las notas de cada pista (en negras: on = inicio, dur = duración).
   2. Se queda con la melodía: la nota más aguda que suena en cada momento.
   3. Cuadra el ritmo a semicorcheas, lo reparte en compases (con ligaduras si una nota cruza la barra)
      y lo ajusta al rango de la ocarina de 12 agujeros (La4–Fa6) transportando.
   4. Lo escribe en la notación de la app: "C5:q D5:e~ | D5:e r:q".
   Todo ocurre en el navegador: el archivo no se sube a ningún sitio. */
window.OQImport = (() => {
  const LO = 69, HI = 89, U = 4; /* rango de la ocarina (La4–Fa6) y unidades por negra (semicorcheas) */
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
        parts.push({ name: (name || 'Pista ' + (ti + 1)) + (chs.length > 1 || !name ? ' · canal ' + (ch + 1) : '') + (fam ? ' (' + fam + ')' : ''), notes: ns, drum: ch === 9, kw: (name + ' ' + fam).toLowerCase() }); });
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
            notes.push({ on, dur, midi });
          }
        }
        time = mx > m0 ? mx : m0 + (ts ? ts[0] * 4 / ts[1] : 4);
      }
      meas.push(time);
      if (notes.length) parts.push({ name: names[part.getAttribute('id')] || 'Parte ' + (parts.length + 1), notes, meas, drum: unpitched > notes.length, kw: (names[part.getAttribute('id')] || '').toLowerCase() });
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

  /* armadura (−5…5) que mejor encaja con las notas; si el archivo traía una, se prefiere la equivalente */
  function bestKey(q, hint) { const w = new Array(12).fill(0); q.forEach(n => w[((n.midi % 12) + 12) % 12] += n.e - n.s);
    const fit = f => { const t = ((7 * f) % 12 + 12) % 12; return [0, 2, 4, 5, 7, 9, 11].reduce((a, i) => a + w[(t + i) % 12], 0); };
    let best = 0, bv = -1; for (let f = -5; f <= 5; f++) { const v = fit(f) - Math.abs(f) * 1e-6; if (v > bv) { bv = v; best = f; } }
    if (hint != null && hint >= -5 && hint <= 5 && fit(hint) >= .97 * fit(best)) return hint; return best; }
  function keyObj(f) { const k = {}; const ord = f > 0 ? ['F', 'C', 'G', 'D', 'A', 'E', 'B'] : ['B', 'E', 'A', 'D', 'G', 'C', 'F']; ord.slice(0, Math.abs(f)).forEach(L => k[L] = f > 0 ? 1 : -1); return k; }
  function spellM(m, key, f) { const pc = ((m % 12) + 12) % 12; let L = LETS.find(x => ((PC[x] + (key[x] || 0)) % 12 + 12) % 12 === pc), a;
    if (L) a = key[L] || 0; else { L = LETS.find(x => PC[x] === pc); a = 0; if (!L) { if (f >= 0) { L = LETS.find(x => (PC[x] + 1) % 12 === pc); a = 1; } else { L = LETS.find(x => (PC[x] + 11) % 12 === pc); a = -1; } } }
    const oct = (m - PC[L] - a) / 12 - 1; return L + (a === 1 ? '#' : a === -1 ? 'b' : '') + oct; }
  const DURS = [[16, 'w'], [12, 'hd'], [8, 'h'], [6, 'qd'], [4, 'q'], [3, 'ed'], [2, 'e'], [1, 's']];
  const pieces = len => { const out = []; while (len > 0) { const d = DURS.find(x => x[0] <= len); out.push(d[1]); len -= d[0]; } return out; };

  /* convierte una pista (o todas) a la notación de la app */
  function build(src, opt) {
    const warns = [...src.warns], parts = opt.part === 'all' ? src.parts.filter(p => !p.drum) : [src.parts[opt.part] || src.parts[src.best]];
    const mel = skyline(parts.flatMap(p => p.notes));
    if (parts.length > 1 || parts[0].notes.length > mel.length + 2) warns.push('Donde suenan varias notas a la vez, se toma la más aguda.');
    /* ritmo a semicorcheas */
    /* en los MIDI las notas suelen sonar algo más cortas de lo escrito: si a una le falta poco para una figura, se completa */
    const snap = du => { const v = [1, 2, 3, 4, 6, 8, 12, 16].find(x => x >= du - 1e-9 && x - du <= Math.max(.5, .12 * x)); return v || Math.round(du); };
    let q = mel.map(n => { const s = Math.round(n.on * U); return { s, e: src.kind === 'MIDI' ? s + snap(n.dur * U) : Math.round((n.on + n.dur) * U), midi: n.midi, off: Math.abs(n.on * U - s) }; });
    if (src.kind === 'MIDI' && q.filter(n => n.off > .2).length > q.length * .15) warns.push('Hay ritmos que no caben en semicorcheas (tresillos o tocado a mano): se han aproximado.');
    q = q.filter((n, i) => !i || n.s > q[i - 1].s);
    q.forEach((n, i) => { const nx = q[i + 1]; if (n.e <= n.s) n.e = n.s + 1; if (nx && n.e > nx.s) n.e = nx.s; if (nx && src.kind === 'MIDI') { const gap = nx.s - n.e; if (gap > 0 && (gap <= 1 || gap < (nx.s - n.s) * .25)) n.e = nx.s; } });
    q = q.filter(n => n.e > n.s);
    if (!q.length) throw err('Esta pista no tiene notas.');
    /* compases */
    const [bN, bD] = src.ts, bl = Math.max(1, Math.round(bN * 4 / bD * U)); let bars;
    const meas = (parts.find(p => p.meas) || {}).meas;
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
      if (fits.length) { const blk = k => ns.reduce((a, n) => a + ([1, 3, 6, 8, 10].includes(((n.midi + k) % 12 + 12) % 12) ? n.e - n.s : 0), 0) / ns.reduce((a, n) => a + n.e - n.s, 0);
        const score = k => blk(k) * 10 + (k % 12 ? 1.2 : 0) + Math.abs(k) / 12 * .4; shift = fits.reduce((a, k) => score(k) < score(a) ? k : a, fits[0]); }
      else { let bk = 0, bo = 1e9; for (let k = -36; k <= 36; k++) { const o = ns.filter(n => n.midi + k < LO || n.midi + k > HI).length + Math.abs(k) / 100; if (o < bo) { bo = o; bk = k; } } shift = bk; }
    } else shift = clampI(+opt.shift || 0, -36, 36);
    let folded = 0; ns.forEach(n => { let m = n.midi + shift; if (m < LO || m > HI) folded++; while (m < LO) m += 12; while (m > HI) m -= 12; n.midi = m; });
    if (folded) warns.push(folded + (folded === 1 ? ' nota no cabía' : ' notas no cabían') + ' en la ocarina (La4–Fa6) y se ' + (folded === 1 ? 'ha movido' : 'han movido') + ' una octava.');
    /* armadura y nombres de las notas */
    const hint = src.fifths == null ? null : (() => { let f = src.fifths + 7 * shift; f = ((f % 12) + 12) % 12; if (f > 6) f -= 12; return f; })();
    const f = bestKey(ns, hint), key = keyObj(f);
    /* escribir compás a compás: silencios donde no hay nota, ligaduras si una nota cruza la barra */
    const out = []; let ni = 0;
    sel.forEach(([b0, b1]) => { const tk = []; let p = b0;
      while (p < b1) { while (ni < ns.length && ns[ni].e <= p) ni++; const n = ns[ni];
        if (n && n.s <= p) { const e = Math.min(n.e, b1), ps = pieces(e - p), nm = spellM(n.midi, key, f); ps.forEach((d, i) => tk.push(nm + ':' + d + (i < ps.length - 1 || n.e > b1 ? '~' : ''))); p = e; }
        else { const e = Math.min(n ? n.s : b1, b1); pieces(e - p).forEach(d => tk.push('r:' + d)); p = e; } }
      out.push(tk.join(' ')); });
    /* una ligadura al final del fragmento no tiene con qué unirse */
    const last = out.length - 1; out[last] = out[last].replace(/~$/, '');
    const tempo = clampI(Math.round(opt.tempo || src.tempo), 40, 200);
    const mids = ns.map(n => n.midi); return { n: out.join(' | '), ts: [bN, bD], key, fifths: f, tempo, shift, fits, folded, total, from, to, notes: ns.length, lo: Math.min(...mids), hi: Math.max(...mids), warns };
  }
  const clampI = (v, a, b) => Math.max(a, Math.min(b, Math.round(v)));
  return { read, build };
})();
