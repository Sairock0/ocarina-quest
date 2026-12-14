'use strict';
/* Grabaciones: de un audio (mp3, wav, ogg, m4a…) o de lo que se graba con el micrófono a notas.
   1. Pasa el audio a mono a 11 025 Hz y busca la altura en trozos de 46 ms cada 11,6 ms (YIN, el mismo detector del afinador).
   2. Corrige la afinación general de la grabación (si no está a La = 440) y la parte en notas: una nota cambia
      cuando la altura se mueve medio tono o más durante unos 50 ms, o cuando el volumen baja y vuelve a subir
      (una nota repetida).
   3. Calcula el tempo más probable a partir de dónde empiezan las notas y lo pasa a negras.
   Funciona bien con un solo instrumento o una voz (una ocarina, una flauta, silbando, cantando).
   Para grabaciones con acompañamiento está Basic Pitch (Spotify, código abierto), que se carga solo si se pide.
   Todo ocurre en el navegador: el audio no se sube a ningún sitio. */
window.OQAudio = (() => {
  const SR = 11025, HOP = 128, WIN = 512, FMIN = 60, FMAX = 1600;
  const err = m => { const e = new Error(m); e.user = true; return e; };
  const pause = () => new Promise(r => setTimeout(r, 0));

  async function decode(ctx, file) {
    if (!file) throw err('No hay archivo.');
    if (file.size > 60e6) throw err('El audio es demasiado grande (máximo 60 MB).');
    const raw = await file.arrayBuffer();
    let buf; try { buf = await ctx.decodeAudioData(raw.slice(0)); } catch (e) { throw err('No puedo leer ese audio. Prueba con un MP3, WAV, OGG o M4A.'); }
    if (buf.duration > 900) throw err('El audio dura más de 15 minutos. Recorta el trozo que quieres sacar.');
    if (buf.duration < .3) throw err('El audio es demasiado corto.');
    return buf;
  }

  /* mono y a otra frecuencia de muestreo (con su filtro), con OfflineAudioContext */
  async function resample(buf, sr) {
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext, len = Math.max(1, Math.ceil(buf.duration * sr));
    const oc = new OAC(1, len, sr), s = oc.createBufferSource(); s.buffer = buf; s.connect(oc.destination); s.start();
    return (await oc.startRendering()).getChannelData(0);
  }

  /* YIN con su "aperiodicidad" (0 = tono limpio, 1 = ruido) */
  function yinC(x, o, W, tmin, tmax, d, c) {
    for (let t = 1; t <= tmax + 1; t++) { let s = 0; for (let j = 0; j < W; j++) { const v = x[o + j] - x[o + j + t]; s += v * v; } d[t] = s; }
    c[0] = 1; let run = 0; for (let t = 1; t <= tmax + 1; t++) { run += d[t]; c[t] = run ? d[t] * t / run : 1; }
    let b = -1; for (let t = tmin; t <= tmax; t++) if (c[t] < .2) { while (t + 1 <= tmax && c[t + 1] < c[t]) t++; b = t; break; }
    if (b < 0) { let mn = 9; for (let t = tmin; t <= tmax; t++) if (c[t] < mn) { mn = c[t]; b = t; } }
    const a0 = c[b - 1], a1 = c[b], a2 = c[b + 1], den = a0 - 2 * a1 + a2, sh = den ? .5 * (a0 - a2) / den : 0;
    return [b + (Math.abs(sh) < 1 ? sh : 0), a1];
  }

  /* altura real (en semitonos MIDI: 69 = La de 440 Hz) y volumen de cada trozo */
  async function analyze(buf, onProg) {
    const x = await resample(buf, SR), n = Math.max(0, Math.floor((x.length - WIN - 200) / HOP));
    const tmin = Math.floor(SR / FMAX), tmax = Math.ceil(SR / FMIN), d = new Float32Array(tmax + 2), c = new Float32Array(tmax + 2);
    const f0 = new Float32Array(n), ap = new Float32Array(n), db = new Float32Array(n);
    let t0 = performance.now();
    for (let i = 0; i < n; i++) { const o = i * HOP; let e = 0; for (let j = 0; j < WIN; j++) e += x[o + j] * x[o + j];
      const r = Math.sqrt(e / WIN); db[i] = 20 * Math.log10(r + 1e-9);
      if (r > 1e-4) { const [tau, a] = yinC(x, o, WIN, tmin, tmax, d, c); f0[i] = 69 + 12 * Math.log2(SR / tau / 440); ap[i] = a; } else { f0[i] = 0; ap[i] = 1; }
      if (performance.now() - t0 > 40) { if (onProg) onProg(i / n); await pause(); t0 = performance.now(); } }
    if (onProg) onProg(1);
    return { hop: HOP / SR, n, f0, ap, db, dur: buf.duration };
  }

  const median = a => { const s = Array.from(a).sort((p, q) => p - q); return s.length ? s[s.length >> 1] : 0; };

  /* de la curva de altura a notas sueltas (en segundos) */
  function notes(an, opt = {}) {
    const { n, f0, ap, db, hop } = an; if (!n) return { notes: [], tune: 0 };
    const dbs = Array.from(db).sort((a, b) => a - b), loud = dbs[Math.floor(dbs.length * .95)] || -20;
    const gate = Math.max(-55, loud - (opt.gateDb || 30)), maxAp = opt.ap || .3;
    const v = new Float32Array(n); for (let i = 0; i < n; i++) v[i] = db[i] > gate && ap[i] < maxAp && f0[i] > 20 ? f0[i] : NaN;
    /* afinación de la grabación: dónde caen, de media, las alturas entre dos semitonos */
    let cs = 0, sn = 0; for (let i = 0; i < n; i++) if (!isNaN(v[i])) { const a = 2 * Math.PI * (v[i] - Math.round(v[i])); cs += Math.cos(a); sn += Math.sin(a); }
    const tune = Math.atan2(sn, cs) / (2 * Math.PI); /* en semitonos, −0,5…0,5 */
    const m = new Float32Array(n); for (let i = 0; i < n; i++) m[i] = isNaN(v[i]) ? NaN : v[i] - tune;
    /* mediana de 5 para quitar saltos de octava sueltos */
    const sm = new Float32Array(n); for (let i = 0; i < n; i++) { if (isNaN(m[i])) { sm[i] = NaN; continue; } const w = []; for (let k = -2; k <= 2; k++) { const q = m[i + k]; if (q != null && !isNaN(q)) w.push(q); } sm[i] = median(w); }
    const segs = []; let cur = null, dip = 0, peak = -200;
    const close = i => { if (cur) { cur.e = i; segs.push(cur); cur = null; } };
    for (let i = 0; i < n; i++) {
      const p = sm[i];
      if (isNaN(p)) { if (cur && i - cur.lastV > 2) close(cur.lastV + 1); continue; }
      const r = Math.round(p);
      if (!cur) { cur = { s: i, ref: r, fr: [p], lastV: i, cand: null }; peak = db[i]; dip = 0; continue; }
      /* nota repetida: el volumen baja 6 dB o más y vuelve a subir */
      if (db[i] < peak - 6) dip = 1; else if (dip && db[i] > peak - 2 && Math.abs(p - cur.ref) < .7 && i - cur.s > 4) { close(i); cur = { s: i, ref: r, fr: [p], lastV: i, cand: null, art: 1 }; peak = db[i]; dip = 0; continue; }
      peak = Math.max(peak - .15, db[i]);
      if (Math.abs(p - cur.ref) < .7) { cur.fr.push(p); cur.lastV = i; cur.cand = null; continue; }
      /* otra nota: tiene que durar unos 50 ms */
      if (!cur.cand || Math.round(cur.cand.p) !== r) cur.cand = { i, p };
      if (i - cur.cand.i >= 3) { const s = cur.cand.i; close(s); cur = { s, ref: r, fr: [], lastV: i, cand: null }; for (let k = s; k <= i; k++) if (!isNaN(sm[k])) cur.fr.push(sm[k]); peak = db[i]; dip = 0; }
      else cur.lastV = i;
    }
    close(n);
    let out = segs.filter(s => s.e - s.s >= 4 && s.fr.length >= 3).map(s => ({ t: s.s * hop, d: (s.e - s.s) * hop, midi: Math.round(median(s.fr)), art: !!s.art }));
    /* une trozos de la misma nota pegados (salvo si se separaron por una rearticulación) */
    const mg = []; out.forEach(x => { const p = mg[mg.length - 1]; if (p && p.midi === x.midi && !x.art && x.t - (p.t + p.d) <= 1.5 * hop) p.d = x.t + x.d - p.t; else mg.push({ ...x }); });
    mg.forEach(x => delete x.art); return { notes: mg, tune: Math.round(tune * 100) };
  }

  /* tempo: el periodo con el que más inicios de nota encajan (en negras y corcheas), prefiriendo 70–140 */
  const strength = (ons, g) => { let c = 0, s = 0, W = 0; ons.forEach(([t, w]) => { const a = 2 * Math.PI * t / g; c += w * Math.cos(a); s += w * Math.sin(a); W += w; }); return { r: Math.hypot(c, s) / (W || 1), ph: Math.atan2(s, c) }; };
  function tempo(ns) {
    const ons = ns.map(x => [x.t, 1 + Math.min(1, x.d)]); if (ons.length < 4) return { bpm: 90, conf: 0 };
    let best = 90, bv = -1;
    for (let b = 50; b <= 200; b += .5) { const P = 60 / b, sc = strength(ons, P).r + .6 * strength(ons, P / 2).r + .25 * strength(ons, P / 4).r, pr = Math.exp(-((Math.log2(b / 100)) ** 2) / (2 * .45 ** 2)), v = sc * (.55 + .45 * pr); if (v > bv) { bv = v; best = b; } }
    return { bpm: Math.round(best), conf: bv };
  }
  /* de segundos a negras con un tempo dado; el primer tiempo se encaja con los inicios de nota */
  function toBeats(ns, bpm) {
    if (!ns.length) return [];
    const P = 60 / bpm, ph = strength(ns.map(x => [x.t, 1 + Math.min(1, x.d)]), P).ph, off = ph / (2 * Math.PI) * P;
    let b = ns.map(x => ({ on: (x.t - off) / P, dur: x.d / P, midi: x.midi, sp: x.sp }));
    const k = Math.floor(Math.min(...b.map(x => x.on)) + .15); b.forEach(x => x.on -= k); return b;
  }

  /* fuente para el importador (como un MIDI de una sola pista) */
  function source(title, ns, bpm, extra = {}) {
    return { kind: 'Grabación', title, tempo: bpm, ts: [4, 4], fifths: null, warns: [], audio: { notes: ns }, ...extra,
      parts: [{ name: extra.poly ? 'Todas las notas (Basic Pitch)' : 'Melodía detectada', notes: toBeats(ns, bpm), kw: 'melodía' }], best: 0 };
  }

  /* ---------- Basic Pitch (varios instrumentos a la vez) ---------- */
  let bpLoad = null;
  const loadScript = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(err('No se pudo cargar ' + src + '.')); document.head.appendChild(s); });
  function basicPitchReady() {
    if (location.protocol === 'file:') return Promise.reject(err('Basic Pitch necesita la app abierta desde el servidor local o la web, no como archivo.'));
    if (!bpLoad) bpLoad = (async () => { if (!window.tf) await loadScript('vendor/tf.min.js'); if (!window.BasicPitchLib) await loadScript('vendor/basic-pitch.js'); return window.BasicPitchLib; })().catch(e => { bpLoad = null; throw e; });
    return bpLoad;
  }
  async function polyphonic(buf, onProg, an) {
    const L = await basicPitchReady(), x = await resample(buf, 22050);
    const bp = new L.BasicPitch('vendor/basic-pitch-model/model.json'), frames = [], onsets = [], contours = [];
    await bp.evaluateModel(x, (f, o, c) => { frames.push(...f); onsets.push(...o); contours.push(...c); }, p => onProg && onProg(p));
    const ev = L.noteFramesToTime(L.outputToNotesPoly(frames, onsets, .5, .3, 5, true, null, null, true, 11));
    const ns = ev.map(e => ({ t: e.startTimeSeconds, d: e.durationSeconds, midi: e.pitchMidi })).filter(e => e.d > .04).sort((a, b) => a.midi - b.midi || a.t - b.t);
    /* el vibrato puede partir una nota en trozos pegados: se vuelven a unir, salvo si el volumen
       baja y vuelve a subir justo ahí (entonces es la misma nota tocada otra vez) */
    const dipAt = t => { if (!an) return false; const fr = x => Math.max(0, Math.min(an.n - 1, Math.round(x / an.hop))); let mn = Infinity, mx = -Infinity; for (let i = fr(t - .05); i <= fr(t + .05); i++) mn = Math.min(mn, an.db[i]); for (let i = fr(t - .15); i <= fr(t + .15); i++) mx = Math.max(mx, an.db[i]); return mn < mx - 4; };
    const out = []; ns.forEach(x => { const p = out[out.length - 1]; if (p && p.midi === x.midi && x.t - (p.t + p.d) < .02 && !dipAt(x.t)) p.d = Math.max(p.d, x.t + x.d - p.t); else out.push({ ...x }); });
    return out.sort((a, b) => a.t - b.t || b.midi - a.midi);
  }

  return { decode, analyze, notes, tempo, toBeats, source, polyphonic, basicPitchReady, SR };
})();
