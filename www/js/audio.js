// Sonido: todo se sintetiza aquí, sin archivos. Cuatro partes:
//  1. efectos sueltos (FX), armas (ARMAS) y poderes (HECHIZO)
//  2. voces: cada enemigo tiene su garganta (VOCES) y la vela murmura según su humor
//  3. ambiente de cada zona (ZONAS): agua, viento, fuego, y ruidos sueltos
//  4. música: el vals de la vela en la portada, frases sueltas en cada zona y un tema por jefe (TEMAS)
// La música reacciona a la tensión (0..1). Tres volúmenes: música, efectos y ambiente.
'use strict';
const SND = (() => {
  const S = { tension: 0, boss: 0, jefe: null, theme: null, vals: 0 };
  let ac, master, mus, sfx, amb, musR, sfxR, rev, noise, brown, drone, dread, beds, vm = .7, vs = .8, va = .6, vivas = 0;
  const ult = {}, R = (a, b) => a + Math.random() * (b - a), al = a => a[Math.random() * a.length | 0], st = n => Math.pow(2, n / 12);
  S.start = ctx => {
    if (ac && !ctx) { if (ac.state === 'suspended' && !S.held) ac.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!ctx && !C) return;
    ac = ctx || new C(); S.prueba = !!ctx; vivas = 0; for (const k in ult) delete ult[k]; master = ac.createDynamicsCompressor(); master.connect(ac.destination);
    const bus = to => { const g = ac.createGain(); g.gain.value = 0; g.connect(to); return g; }; mus = bus(master); sfx = bus(master); amb = bus(master);
    const buf = (ch, s, f) => { const b = ac.createBuffer(ch, ac.sampleRate * s, ac.sampleRate); for (let c = 0; c < ch; c++) f(b.getChannelData(c)); return b; };
    noise = buf(1, 2, d => { for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; });
    brown = buf(1, 4, d => { let v = 0; for (let i = 0; i < d.length; i++) { v = (v + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = v * 3.5; } const n = 4000; for (let i = 0; i < n; i++) { const k = i / n; d[i] = d[i] * k + d[d.length - n + i] * (1 - k); } });      // el principio se funde con el final para que no haga clic al repetir
    // un solo eco para todo; cada grupo manda a él por su propio volumen
    rev = ac.createConvolver(); rev.buffer = buf(2, 2.6, q => { for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / q.length, 3.2); }); const wet = ac.createGain(); wet.gain.value = .5; rev.connect(wet); wet.connect(master); musR = bus(rev); sfxR = bus(rev);
    // zumbido grave de la cripta
    const f = filt('lowpass', 190), g = ac.createGain(); g.gain.value = .13; f.connect(g); g.connect(mus); g.connect(musR);
    drone = [1, 1.004, 1.5].map((k, i) => { const o = ac.createOscillator(); o.type = i === 2 ? 'triangle' : 'sawtooth'; o.k = k; o.frequency.value = 55 * k; o.connect(f); o.start(); return o; }); drone.f = f; drone.g = g;
    // segundas menores que crecen con el peligro
    const dg = ac.createGain(); dg.gain.value = 0; const df = filt('bandpass', 520, 1.2); df.connect(dg); dg.connect(mus); dg.connect(musR);
    dread = [6, 6.36, 8.98].map(k => { const o = ac.createOscillator(); o.type = 'sawtooth'; o.k = k; o.frequency.value = 55 * k; o.connect(df); o.start(); return o; }); dread.g = dg;
    // tres fondos de ambiente que cambian de forma en cada zona: aire, rumor grave y siseo agudo
    const bed = (b, type, lf) => { const n = ac.createBufferSource(), q = filt(type, 400, .8), v = ac.createGain(), o = ac.createOscillator(), m = ac.createGain(); n.buffer = b; n.loop = true; v.gain.value = 0; o.frequency.value = lf; m.gain.value = 0; o.connect(m); m.connect(q.frequency); o.start(); n.connect(q); q.connect(v); v.connect(amb); n.start(); return { q, v, m }; };
    beds = { aire: bed(noise, 'bandpass', .09), rumor: bed(brown, 'lowpass', .23), siseo: bed(noise, 'bandpass', .31) }; beds.z = -2;
    S.volume(vm, vs, va);
  };
  const filt = (type, f, q = .7) => { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
  S.volume = (m, s, a = va) => { vm = m; vs = s; va = a; if (!ac) return; const t = ac.currentTime; for (const [g, v] of [[mus, m * .9], [musR, m * .8], [sfx, s * .9], [sfxR, s * .8], [amb, a * .9]]) g.gain.setTargetAtTime(v, t, .06); };
  S.hold = h => { S.held = h; if (ac) h ? ac.suspend() : ac.resume(); };
  const on = () => ac && (ac.state === 'running' || S.prueba);
  const vivo = (o, t, d) => { vivas++; o.onended = () => { vivas--; }; o.start(t); o.stop(t + d); };
  const casa = (g, to) => { for (const x of to) g.connect(x); };
  // ---------- Herramientas ----------
  const tone = (f, t, dur, type, v, to, slide, a = .008) => {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(a, dur * .5)); g.gain.exponentialRampToValueAtTime(.0004, t + dur); o.connect(g); casa(g, to); vivo(o, t, dur + .02);
  };
  const hiss = (t, dur, f0, f1, v, q = .8, to = [sfx], a = 0, b = noise) => {
    const n = ac.createBufferSource(), f = filt('bandpass', f0, q), g = ac.createGain(); n.buffer = b; n.loop = true; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    if (a) { g.gain.setValueAtTime(.0004, t); g.gain.exponentialRampToValueAtTime(v, t + a); } else g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0004, t + dur); n.connect(f); f.connect(g); casa(g, to); n.loopStart = 0; vivas++; n.onended = () => { vivas--; }; n.start(t, Math.random()); n.stop(t + dur);
  };
  // metal: parciales que no cuadran entre sí
  const metal = (t, f, dur, v, to = [sfx], k = [1, 2.76, 5.4]) => k.forEach((m, i) => tone(f * m, t, dur / (i * .8 + 1), 'sine', v / (i * .9 + 1), to));
  const golpe = (t, f, dur, v, to = [sfx]) => tone(f, t, dur, 'sine', v, to, f * .32, .004);
  const clics = (t, n, gap, f, v, to = [sfx]) => { for (let i = 0; i < n; i++) hiss(t + i * gap * R(.8, 1.2), .022, f * R(.85, 1.2), f * .7, v * R(.6, 1), 5, to); };
  // garganta: una onda y algo de soplo que pasan por dos o tres cavidades. f = tonos por los que pasa, F = cavidades, ron = ronquera, vib = temblor
  const garganta = (t, o, to) => {
    const { f, d = .4, w = 'sawtooth', F = [600, 1200], q = 5, v = .3, n = 0, ron = 0, vib = 0, a = .02 } = o, g = ac.createGain(), mix = ac.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(a, d * .4)); g.gain.setValueAtTime(v, t + d * .45); g.gain.exponentialRampToValueAtTime(.0004, t + d); casa(g, to);
    const s = ac.createOscillator(); s.type = w; s.frequency.setValueAtTime(f[0], t); f.slice(1).forEach((x, i) => s.frequency.exponentialRampToValueAtTime(Math.max(20, x), t + d * (i + 1) / (f.length - 1))); s.connect(mix); vivo(s, t, d + .02);
    if (vib) { const l = ac.createOscillator(), m = ac.createGain(); l.frequency.value = vib[0]; m.gain.value = vib[1]; l.connect(m); m.connect(s.frequency); vivo(l, t, d + .02); }
    if (n) { const z = ac.createBufferSource(), m = ac.createGain(); z.buffer = noise; z.loop = true; m.gain.value = n; z.connect(m); m.connect(mix); vivas++; z.onended = () => { vivas--; }; z.start(t, Math.random()); z.stop(t + d + .02); }
    let src = mix; if (ron) { const l = ac.createOscillator(), m = ac.createGain(), r = ac.createGain(); l.type = 'square'; l.frequency.value = ron; m.gain.value = .45; r.gain.value = .55; l.connect(m); m.connect(r.gain); mix.connect(r); src = r; vivo(l, t, d + .02); }
    F.forEach((x, i) => { const b = filt('bandpass', x, q), m = ac.createGain(); m.gain.value = 1.6 / (i * .6 + 1); src.connect(b); b.connect(m); m.connect(g); });
  };
  // salida hacia un lado, con eco y, si está lejos, tapada
  const lado = (pan, v = 1, eco = 0, tapa = 0) => {
    const g = ac.createGain(); g.gain.value = v; let n = g; if (tapa) { const f = filt('lowpass', tapa); n.connect(f); n = f; }
    if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); n.connect(p); n = p; }
    n.connect(sfx); if (eco) { const e = ac.createGain(); e.gain.value = eco; n.connect(e); e.connect(sfxR); } return [g];
  };

  // ---------- Voces de los enemigos ----------
  // x(t, to, acto) añade lo que no es garganta: dientes, cadenas, alas...
  const VOCES = {
    acechador: { f: [64, 92, 58], F: [380, 900, 2300], n: 1, d: .75, ron: 23, v: .34 },
    polilla: { f: [330, 410, 300], w: 'triangle', F: [3200, 6200], q: 2, n: 1.4, d: .34, ron: 27, v: .2 },
    muerto: { f: [104, 92, 70], F: [520, 980], n: .12, d: .8, ron: 9, v: .4 },
    mimico: { f: [150, 88, 64], F: [310, 1500], q: 3, n: .35, d: .5, ron: 31, v: .4, x: (t, to) => clics(t, 5, .05, 1900, .5, to) },
    monja: { f: [392, 415, 370], w: 'triangle', F: [800, 1150, 2900], q: 8, n: .1, d: 1.1, vib: [5.5, 9], v: .42, a: .18 },
    sepulturero: { f: [128, 96], F: [430, 860], n: .2, d: .42, ron: 15, v: .42, x: (t, to, k) => k === 've' && hiss(t + .1, .22, 2600, 4200, .22, 3, to) },
    craneo: { f: [262, 310, 220], w: 'sawtooth', F: [760, 1500], q: 7, d: .6, ron: 8, v: .4, x: (t, to) => clics(t, 6, .045, 2500, .42, to) },
    ladrona: { f: [520, 640, 470], w: 'triangle', F: [1000, 2400], q: 4, n: .1, d: .1, v: .5, x: (t, to) => { for (let i = 1; i < 4; i++) garganta(t + i * .1, { f: [560 - i * 40, 660 - i * 60], w: 'triangle', F: [1000, 2400], q: 4, d: .09, v: .46 }, to); } },
    sanguijuela: { f: [90, 210, 120], w: 'sine', F: [300, 900], q: 3, n: .5, d: .36, ron: 19, v: .4 },
    recaudador: { f: [170, 190, 150, 175], F: [700, 1700], q: 7, d: .6, ron: 6, v: .34, x: (t, to) => { metal(t + .1, 2300, .12, .05, to); metal(t + .19, 2700, .12, .04, to); } },
    rata: { f: [1900, 2700, 2100], w: 'triangle', F: [2400, 3600], q: 3, n: .15, d: .1, v: .6, x: (t, to) => tone(2300, t + .12, .07, 'triangle', .14, to, 3000) },
    murcielago: { f: [5200, 3200], w: 'sine', F: [4200, 5600], q: 2, d: .05, v: .3, x: (t, to) => { for (let i = 1; i < 5; i++) tone(5200 - i * 300, t + i * .055, .035, 'sine', .11, to, 3100); } },
    grumo: { f: [120, 260, 110], w: 'sine', F: [240, 620], q: 2, n: .2, d: .34, v: .32, x: (t, to) => tone(180, t + .16, .12, 'sine', .14, to, 420) },
    arana: { f: [300, 240], F: [2800, 5200], q: 6, n: 1.2, d: .3, ron: 40, v: .4, x: (t, to) => clics(t, 7, .03, 3900, .3, to) },
    fantasma: { f: [330, 520, 392, 294], w: 'sine', F: [420, 900], q: 2, n: .05, d: 1.1, vib: [5, 16], v: .13, a: .2 },
    gargola: { f: [58, 46], w: 'square', F: [180, 420], q: 2, n: 1.4, d: .6, ron: 27, v: .42 },
    mano: { f: [84, 70], F: [500, 1600], q: 3, n: 1, d: .3, ron: 36, v: .5, x: (t, to) => clics(t, 5, .04, 1300, .8, to) },
    monaguillo: { f: [620, 860], w: 'triangle', F: [950, 2700], q: 6, n: .2, d: .34, vib: [9, 18], v: .32, x: (t, to, k) => k === 've' && hiss(t, .55, 3800, 7000, .2, 1, to, .1) },
    becario: { f: [186, 208, 176, 198], F: [460, 1900], q: 7, n: .1, d: .7, ron: 7, v: .36 },
    llorona: { f: [620, 700, 520, 560, 390], w: 'triangle', F: [820, 1250, 2800], q: 6, n: .08, d: 1, vib: [6.5, 22], v: .4, a: .08 },
    armadura: { f: [92, 74], w: 'square', F: [260, 1100], q: 4, n: .3, d: .36, v: .3, x: (t, to) => { metal(t, 410, .4, .16, to, [1, 1.52, 2.9, 4.1]); metal(t + .09, 520, .25, .08, to); } },
    verdugo: { f: [76, 62, 50], F: [280, 640], q: 3, n: .5, d: .85, ron: 17, v: .5, x: (t, to) => { for (let i = 0; i < 3; i++) metal(t + .1 + i * .09, 900 + i * 130, .12, .06, to); } },
    reflejo: { f: [210, 330], F: [800, 1700, 3100], q: 7, n: .2, d: .34, v: .32, x: (t, to) => metal(t, 1700, .5, .06, to, [1, 1.34, 2.2]) },
    enterrador: { f: [78, 66, 52], F: [330, 720], q: 3, n: .3, d: 1, ron: 13, v: .62, x: (t, to, k) => { if (k === 've') hiss(t, .35, 1500, 3800, .2, 3, to, .1); } },
    reyrata: { f: [190, 420, 260, 120], F: [900, 2100], q: 3, n: .5, d: .8, ron: 26, v: .5, x: (t, to) => tone(1700, t + .1, .3, 'triangle', .08, to, 2600) },
    abadesa: { f: [277, 294, 262], F: [750, 1100, 2700], q: 9, n: .15, d: 1.3, vib: [5, 7], v: .62, a: .15, x: (t, to) => garganta(t + .04, { f: [392, 415, 370], F: [750, 1200], q: 9, d: 1.2, v: .3, a: .2 }, to) },
    organista: { f: [147, 147], w: 'square', F: [500, 1000, 2000], q: 2, d: .8, v: .22, x: (t, to) => [220, 262, 311].forEach(f => tone(f, t, .8, 'square', .05, to, 0, .03)) },
    cerero: { f: [96, 130, 74], F: [300, 560], q: 3, n: .25, d: .9, ron: 10, v: .6, x: (t, to) => { for (let i = 0; i < 4; i++) tone(R(130, 210), t + i * .11, .12, 'sine', .12, to, R(300, 480)); } },
    primero: { f: [165, 147, 110], F: [560, 1250], q: 5, n: .35, d: .7, v: .5, x: (t, to) => tone(880, t, .7, 'sine', .05, to, 830) },
    // pisos 11 al 20
    picapedrero: { f: [112, 132, 84], F: [640, 1250], q: 4, n: .25, d: .5, ron: 12, v: .42, x: (t, to, k) => { metal(t + .08, 1750, .16, .1, to, [1, 1.7, 2.6]); if (k === 've') metal(t + .3, 1900, .12, .07, to, [1, 1.7, 2.6]); } },
    vagoneta: { f: [340, 420, 300], w: 'square', F: [1500, 2700], q: 9, n: .6, d: .7, ron: 52, v: .2, x: (t, to) => { for (let i = 0; i < 5; i++) { metal(t + i * .11, 310, .09, .08, to, [1, 2.3]); golpe(t + i * .11, 95, .06, .16, to); } } },
    sereno: { f: [220, 247, 247, 196], F: [520, 1000], q: 8, n: .06, d: 1, vib: [4.5, 5], v: .46, a: .06, x: (t, to, k) => { if (k !== 've') tone(1480, t + .5, .5, 'sine', .07, to, 1470); } },
    chinchinero: { f: [290, 390, 330], w: 'square', F: [900, 1900], q: 6, d: .22, v: .24, x: (t, to) => { golpe(t, 88, .2, .4, to); hiss(t + .14, .1, 7600, 6200, .22, .8, to); golpe(t + .28, 88, .2, .3, to); } },
    hoyo: { f: [46, 74, 38], w: 'sine', F: [150, 340], q: 1.5, n: 1.2, d: 1, vib: [3, 9], v: .6, a: .2, x: (t, to) => clics(t + .3, 4, .08, 620, .5, to) },
    ciego: { f: [240, 180, 260, 160], F: [1300, 3600], q: 3, n: 2.2, d: .55, ron: 14, v: .34, x: (t, to) => { for (let i = 0; i < 3; i++) hiss(t + i * .13, .08, 1900, 3400, .2, 3, to, .03); } },
    capataz: { f: [118, 150, 138, 96], F: [620, 1180, 2500], q: 5, n: .22, d: .8, ron: 11, v: .62, x: (t, to, k) => { if (k === 'grito') for (const x of [0, .3]) { tone(2350, t + x, .22, 'square', .05, to, 2500); tone(2410, t + x, .22, 'sine', .09, to, 2560); } } },
    casera: { f: [330, 440, 392, 300], F: [860, 1650, 2900], q: 7, n: .14, d: .7, vib: [8, 24], v: .5, x: (t, to) => { for (let i = 0; i < 4; i++) metal(t + i * .06, 2500 + i * 170, .1, .045, to); } },
    cava: { f: [62, 55, 49], F: [260, 540, 1100], q: 4, n: .3, d: 1.5, ron: 6, v: .7, a: .15, x: (t, to) => { hiss(t + .2, .5, 900, 2600, .14, 2.5, to, .15); golpe(t + .7, 60, .4, .3, to); } }
  };
  // acto: 've' se prepara, 'ay' le duele, 'fin' muere, 'grito' aparece, 'lejos' se le oye en lo oscuro
  const ACTO = { ve: [1, .8, .8], ay: [1.22, .42, .8], fin: [.86, 1.35, 1], grito: [.94, 1.6, 1.3], lejos: [1, 1, .55] };
  S.voz = (k, act, pan = 0, cerca = 1) => {
    const V = VOCES[k]; if (!V || !on() || vs <= 0 || vivas > (act === 'fin' || act === 'grito' ? 56 : 40)) return false; const t = ac.currentTime, id = k + act; if (t - (ult[id] ?? -9) < (act === 'ay' ? .22 : .3) || act !== 'grito' && t - (ult.voz ?? -9) < .045) return false; ult[id] = ult.voz = t;
    const [p, d, v] = ACTO[act], j = p * R(.94, 1.07), f = V.f.map((x, i) => x * j * (act === 'fin' && i && i === V.f.length - 1 ? .6 : 1)); if (act === 've' && f.length > 1 && f[f.length - 1] < f[0]) f.reverse();
    const jefe = act === 'grito' || FOES[k] && FOES[k].boss, to = lado(pan, v * (act === 'lejos' ? cerca : .5 + .5 * cerca), jefe ? .5 : act === 'lejos' ? .8 : .12, act === 'lejos' ? 700 + 1500 * cerca : 0);
    garganta(t, { ...V, f, d: V.d * d }, to); if (V.x && act !== 'ay') V.x(t, to, act); if (act === 'grito') { garganta(t, { f: f.map(x => x * .5), F: [180, 420], q: 2, n: .6, d: V.d * d, ron: 21, v: .45 }, to); hiss(t, .9, 420, 110, .35, .8, to); } return true;
  };
  // La vela habla en murmullos: sílabas cortas con el tono de su humor
  const HUMOR = { normal: [330, 40, .078], feliz: [430, 90, .07], enojo: [300, 50, .058], susto: [540, 130, .05], triste: [255, -50, .11] }, VOCAL = [[700, 1200], [480, 1900], [300, 2300], [520, 920], [330, 800]];
  S.habla = (mood, largo = 30) => {
    if (!on() || vs <= 0) return; const [f, sube, paso] = HUMOR[mood] || HUMOR.normal, n = Math.max(3, Math.min(11, 2 + largo / 9 | 0)), t = ac.currentTime + .01;
    for (let i = 0; i < n; i++) { if (i && Math.random() < .14) continue; const q = f + sube * i / n + R(-32, 32), e = i === n - 1 ? (mood === 'enojo' || mood === 'triste' ? .82 : 1.14) : R(.95, 1.06); garganta(t + i * paso * 1.25, { f: [q, q * e], w: mood === 'enojo' ? 'sawtooth' : 'triangle', F: al(VOCAL), q: 4, n: .04, d: paso * (i === n - 1 ? 1.7 : 1.05), v: mood === 'enojo' ? .09 : .17, a: .008 }, [sfx]); }
  };

  // ---------- Armas ----------
  // p = peso de 0 a 1, m = tono del metal, filo = corta, seco = madera o hueso
  const ARMAS = {
    pala: { p: .45, m: 620 }, atizador: { p: .35, m: 930, fuego: 1 }, hueso: { p: .22, seco: 1 }, candelabro: { p: .5, m: 1150 }, campana: { p: .7, bronce: 1 }, cuchillo: { p: .04, m: 2400, filo: 1 }, hoz: { p: .18, m: 2850, filo: 1, tajo: 1 }, guadana: { p: .72, m: 1300, filo: 1 },
    latigo: { p: .1, latigo: 1 }, antorcha: { p: .35, seco: 1, fuego: 1 }, cetro: { p: .35, seco: 1, magia: 1 }, ballesta: { p: .2, cuerda: 1 }, tridente: { p: .42, m: 1500, filo: 1, puntas: 1 }, martillo: { p: 1, m: 230 }, sierra: { p: .1, sierra: 1 }, mandoble: { p: .92, m: 760, filo: 1 }, cuchara: { p: 0, m: 3100 }
  };
  S.arma = id => {      // el aire que corta
    if (!on() || vs <= 0 || vivas > 44) return; const A = ARMAS[id] || ARMAS.pala, t = ac.currentTime, p = A.p;
    if (A.cuerda) { tone(190, t, .14, 'triangle', .22, [sfx], 90); hiss(t, .05, 2600, 900, .3); return; } if (A.sierra) { garganta(t, { f: [130, 150], F: [1500, 3200], q: 2, n: .8, d: .13, ron: 55, v: .1 }, [sfx]); return; }
    if (A.latigo) { hiss(t, .13, 700, 3400, .1, 2, [sfx], .08); return; } hiss(t, .07 + .17 * p, 2300 - 1500 * p, 4300 - 2700 * p, .1 + .09 * p, .9, [sfx], .02 + .05 * p); if (p > .6) hiss(t, .26, 260, 620, .22, 1, [sfx], .08); if (A.fuego) hiss(t, .2, 380, 900, .16);
  };
  S.golpe = id => {      // el golpe al dar
    if (!on() || vs <= 0 || vivas > 48) return; const A = ARMAS[id] || ARMAS.pala, t = ac.currentTime, p = A.p, to = [sfx]; if (t - (ult.golpe ?? -9) < .03) return; ult.golpe = t; const j = R(.95, 1.06);
    if (A.sierra) { garganta(t, { f: [95 * j, 120], F: [900, 2600], q: 2, n: 1, d: .15, ron: 48, v: .2 }, to); golpe(t, 150, .07, .1); return; } if (A.latigo) { hiss(t, .04, 6400, 3000, .6, .6); tone(2600, t, .03, 'square', .07, to, 700); return; }
    golpe(t, (240 - 150 * p) * j, .1 + .17 * p, .2 + .34 * p); hiss(t, .05 + .08 * p, 1100 - 600 * p, 420 - 250 * p, .24 + .2 * p);
    if (A.m) metal(t, A.m * j, .1 + .3 * p, .05 + .03 * p); if (A.filo) hiss(t, .075, 6200, 1900, .2, 1.4); if (A.tajo) hiss(t + .02, .2, 7200, 2600, .3, 2.2); if (A.puntas) for (let i = 1; i < 3; i++) { golpe(t + i * .045, 260 + i * 70, .05, .2); metal(t + i * .045, (1500 + i * 520) * j, .14, .05); } if (A.seco) { tone(430 * j, t, .05, 'triangle', .2, to, 260); hiss(t, .03, 1700, 1200, .25, 3); }
    if (A.fuego) hiss(t, .3, 260, 900, A.seco ? .5 : .22, .8, to, 0, A.seco ? brown : noise); if (A.magia) tone(1250 * j, t, .2, 'sine', .07, [sfx, sfxR], 620); if (A.bronce) metal(t, 330 * j, 1.1, .13, [sfx, sfxR], [1, 1.48, 2.36, 3.3]); if (A.cuerda) { golpe(t, 300, .06, .2); hiss(t, .04, 1500, 700, .4); }
    if (p > .85) golpe(t + .01, 52, .34, .5);
  };

  // ---------- Poderes: una firma corta encima de su efecto ----------
  const nota = (t, l, gap, d, w, v, k = 1) => l.forEach((f, i) => tone(f * k, t + i * gap, d, w, v, [sfx, sfxR]));
  const HECHIZO = {
    rayo: t => { clics(t, 5, .03, 5200, .4); tone(2100, t, .12, 'sawtooth', .06, [sfx], 300); }, mano: t => garganta(t, { f: [180, 120], w: 'sine', F: [400, 900], n: .4, d: .5, vib: [6, 20], v: .4 }, [sfx, sfxR]), puas: t => { for (let i = 0; i < 5; i++) { hiss(t + i * .04, .05, 1500 + i * 300, 800, .25, 3); golpe(t + i * .04, 170 + i * 20, .06, .12); } },
    lapida: t => { hiss(t, .4, 1400, 300, .15, 1, [sfx], .2); golpe(t + .38, 62, .5, .5); }, paso: t => { hiss(t, .22, 500, 4200, .2, 1.5, [sfx], .12); tone(700, t, .2, 'sine', .07, [sfx, sfxR], 1500); }, campana: t => metal(t, 130, 2.4, .2, [sfx, sfxR], [1, 2, 2.4, 3, 4.5]), esbirro: t => { clics(t, 9, .05, 1700, .4); garganta(t + .1, { ...VOCES.muerto, f: [80, 120], d: .5, v: .3 }, [sfx, sfxR]); },
    enjambre: t => garganta(t, { f: [300, 420, 340], w: 'triangle', F: [1200, 3000], n: .9, d: .6, ron: 31, v: .2 }, [sfx]), arena: t => { hiss(t, 1, 6200, 2600, .16, 1, [sfx], .1); nota(t, [880, 740, 622, 523], .12, .5, 'sine', .07); }, senuelo: t => nota(t, [523, 659, 622], .07, .2, 'triangle', .1), lluvia: t => { for (let i = 0; i < 7; i++) tone(R(500, 1100), t + i * .07, .1, 'sine', .07, [sfx, sfxR], R(200, 420)); },
    costra: t => { metal(t, 480, .5, .08, [sfx, sfxR], [1, 1.5, 2]); hiss(t, .3, 900, 2200, .1, 2, [sfx], .1); }, mordisco: t => { clics(t, 2, .09, 1500, .7); garganta(t, { f: [90, 150, 80], F: [500, 1500], n: .5, d: .3, ron: 28, v: .45 }, [sfx]); }, cuchillas: t => { for (let i = 0; i < 4; i++) metal(t + i * .06, 2200 + i * 320, .18, .05); }, grito: t => garganta(t, { f: [420, 760, 640, 380], F: [900, 1500, 3000], q: 4, n: .2, d: .8, vib: [8, 30], v: .55 }, [sfx, sfxR]),
    frasco: t => { clics(t + .12, 6, .018, 4200, .4); hiss(t + .14, .5, 300, 1300, .35); }, fosa: t => { tone(150, t, 1, 'sine', .28, [sfx, sfxR], 34); garganta(t, { f: [60, 90, 50], F: [200, 500], n: 1, d: 1, v: .35, a: .3 }, [sfx]); }, doble: t => nota(t, [392, 587, 392, 587], .06, .24, 'triangle', .09), soborno: t => { for (let i = 0; i < 5; i++) metal(t + i * .045, 1900 + R(0, 900), .12, .05); }, aliento: t => hiss(t, .8, 240, 1100, .4, .7, [sfx], .1)
  };
  S.poder = id => { if (on() && vs > 0 && vivas < 56 && HECHIZO[id]) HECHIZO[id](ac.currentTime); };

  // ---------- Efectos sueltos ----------
  const FX = {
    blaze: t => { hiss(t, .55, 260, 1900, .62); hiss(t, .7, 150, 420, .5, .8, [sfx], 0, brown); tone(130, t, .4, 'sawtooth', .13, [sfx], 48); clics(t + .12, 5, .06, 2600, .2); },
    swing: t => hiss(t, .1, 1500, 3600, .12), rodar: t => { hiss(t, .26, 420, 1300, .2, .8, [sfx], .08); hiss(t + .2, .08, 700, 300, .16); }, hit: t => S.golpe('pala'),
    block: t => { tone(880, t, .16, 'square', .07, [sfx], 420); metal(t, 1320, .3, .1); hiss(t, .06, 3000, 1500, .3); }, perfecto: t => { metal(t, 1760, .9, .12, [sfx, sfxR], [1, 1.5, 2.01, 3]); hiss(t, .05, 5000, 2500, .35); tone(2637, t + .05, .5, 'sine', .05, [sfx, sfxR]); }, escudo: t => { metal(t, 520, .22, .14, [sfx], [1, 1.5, 2.8]); hiss(t, .03, 2400, 1500, .3); },
    hurt: t => { golpe(t, 150, .3, .42); tone(150, t, .32, 'sawtooth', .17, [sfx], 45); hiss(t, .25, 700, 160, .42); garganta(t + .02, { f: [210, 250, 150], F: [700, 1150], n: .2, d: .22, v: .3 }, [sfx]); },
    coin: t => { const k = R(.97, 1.05); metal(t, 2100 * k, .14, .05); tone(1180 * k, t, .09, 'square', .035, [sfx]); tone(1760 * k, t + .06, .16, 'square', .035, [sfx]); },
    cabo: t => [523, 659, 880].forEach((f, i) => tone(f, t + i * .07, .28, 'triangle', .14, [sfx, sfxR])),
    die: t => { hiss(t, .5, 2400, 200, .2); tone(330, t, .4, 'triangle', .07, [sfx], 60); clics(t + .05, 6, .05, 1500, .16); }, diejefe: t => { golpe(t, 70, 1.6, .7, [sfx, sfxR]); hiss(t, 1.6, 900, 90, .5); for (let i = 0; i < 9; i++) golpe(t + .15 + i * .13, R(90, 170), .2, .22); [1, 1.5, 2.02].forEach(k => tone(98 * k, t + .3, 2.6, 'triangle', .1, [sfx, sfxR], 49 * k)); },
    chest: t => { garganta(t, { f: [70, 130, 110], w: 'square', F: [700, 1900], q: 6, d: .3, ron: 38, v: .16 }, [sfx]); golpe(t + .2, 130, .1, .2); [660, 880, 1320].forEach((f, i) => tone(f, t + .24 + i * .06, .25, 'triangle', .1, [sfx, sfxR])); },
    warn: t => { tone(740, t, .34, 'sawtooth', .055, [sfx], 1100); tone(784, t, .34, 'sawtooth', .055, [sfx], 1180); }, stairs: t => [0, 1, 2, 3].forEach(i => { hiss(t + i * .16, .1, 420 - i * 60, 200, .4); tone(120 - i * 14, t + i * .16, .12, 'sine', .25, [sfx, sfxR], 60); }),
    roar: t => { tone(95, t, 1.1, 'sawtooth', .2, [sfx, sfxR], 34); tone(101, t, 1.1, 'square', .09, [sfx], 38); hiss(t, .9, 500, 120, .4); }, boom: t => { tone(80, t, .6, 'sine', .55, [sfx], 26); hiss(t, .5, 600, 90, .55); clics(t + .1, 5, .06, 900, .18); },
    trueno: t => { const v = R(.5, 1); hiss(t, .12, 2600, 500, .3 * v); hiss(t + .05, 2.4, 190, 60, 1.1 * v, .6, [sfx, sfxR], .12, brown); hiss(t + .5, 1.9, 130, 48, .8 * v, .6, [sfx], .3, brown); }, dark: t => { tone(420, t, 1.1, 'sine', .14, [sfx, sfxR], 60); hiss(t, .8, 2200, 140, .3); },
    out: t => { hiss(t, 1.4, 1700, 110, .45); tone(220, t, 1.6, 'sine', .2, [sfx, sfxR], 30); [587, 554, 523, 494].forEach((f, i) => tone(f, t + .25 + i * .24, .5, 'triangle', .07, [sfx, sfxR])); }, sing: t => [392, 415, 587].forEach(f => tone(f, t, .7, 'triangle', .06, [sfx, sfxR])),
    organo: t => [147, 294, 349, 440].forEach(f => tone(f, t, .5, 'square', .035, [sfx, sfxR], 0, .02)), ui: t => { tone(330, t, .05, 'square', .04, [sfx]); hiss(t, .02, 2200, 1500, .08); }, buy: t => { metal(t, 2300, .14, .05); [392, 523, 784].forEach((f, i) => tone(f, t + i * .05, .2, 'square', .045, [sfx])); }, no: t => tone(110, t, .18, 'square', .08, [sfx], 80),
    zap: t => { hiss(t, .22, 5200, 900, .35, .5); tone(1500, t, .18, 'sawtooth', .1, [sfx], 180); tone(90, t + .03, .25, 'square', .08, [sfx], 40); }, gong: t => { [1, 1.48, 2.36, 3.1].forEach((k, i) => tone(196 * k, t, 2.2 / (i + 1), 'sine', .28 / (i + 1), [sfx, sfxR])); hiss(t, .12, 2600, 900, .3); },
    win: t => [262, 311, 392, 523, 622].forEach((f, i) => tone(f, t + i * .13, .9, 'triangle', .12, [sfx, sfxR])), logro: t => [392, 494, 587, 784].forEach((f, i) => { tone(f, t + i * .09, .6, 'triangle', .1, [sfx, sfxR]); tone(f * 2, t + i * .09, .3, 'sine', .04, [sfx, sfxR]); }),
    // pisos 11 al 20
    pico: t => { metal(t, 1820, .3, .13, [sfx, sfxR], [1, 1.7, 2.6]); golpe(t, 120, .16, .4); clics(t + .05, 7, .035, 1100, .35); }, piedra: t => { golpe(t, R(95, 140), .16, .26); hiss(t, .12, 900, 260, .3); clics(t + .04, 3, .04, 1300, .25); }, pala: t => { hiss(t, .2, 1900, 4400, .2, 3, [sfx, sfxR], .05); metal(t + .05, 480, .5, .1, [sfx, sfxR]); golpe(t + .05, 58, .8, .6, [sfx, sfxR]); clics(t + .2, 9, .05, 800, .3); },
    riel: t => { for (let i = 0; i < 6; i++) { metal(t + i * .07, 290 + i * 12, .08, .06, [sfx], [1, 2.3, 3.9]); golpe(t + i * .07, 90, .05, .16); } hiss(t, .5, 2600, 3600, .09, 5, [sfx], .1); }, bombo: t => { tone(105, t, .34, 'sine', .5, [sfx], 40, .003); hiss(t, .03, 900, 400, .2); hiss(t + .02, .12, 8200, 6200, .1, .8); },
    hoyo: t => { hiss(t, 1.3, 240, 1100, .34, 1.4, [sfx, sfxR], .3); tone(120, t, 1.3, 'sine', .22, [sfx], 42); }, muerde: t => { clics(t, 3, .05, 1300, .8); golpe(t + .02, 105, .18, .42); }, silbato: t => { for (const [x, d] of [[0, .16], [.22, .42]]) { tone(2480, t + x, d, 'square', .03, [sfx, sfxR], 2560); tone(2540, t + x, d, 'sine', .075, [sfx, sfxR], 2620); hiss(t + x, d, 2700, 2500, .08, 8); } },
    silbido: t => { tone(1180, t, .2, 'sine', .12, [sfx, sfxR], 1760, .02); tone(1760, t + .22, .5, 'sine', .12, [sfx, sfxR], 1120, .02); }, ladrido: t => { for (const x of [0, .2]) garganta(t + x, { f: [330, 520, 240], F: [720, 1500], q: 4, n: .5, d: .14, ron: 30, v: .5 }, [sfx, sfxR]); }, llaves: t => { for (let i = 0; i < 6; i++) metal(t + i * .03, R(2200, 3400), .12, .05); hiss(t, .12, 1600, 3800, .12); },
    portazo: t => { golpe(t, 88, .45, .7, [sfx, sfxR]); hiss(t, .1, 1400, 400, .5); clics(t + .06, 4, .05, 700, .3); }, chancla: t => { hiss(t, .3, 600, 2800, .24, 1.5, [sfx], .1); hiss(t + .28, .05, 2600, 900, .5); }, escoba: t => hiss(t, .24, 3800, 1500, .28, .8, [sfx], .05),
    step: (t, wet) => { const z = wet ? 'agua' : (zona() || ZONAS[1]).paso, k = R(.85, 1.15); PASO[z](t, k); }, murmur: () => S.habla('normal', 10), tic: t => { tone(1400, t, .03, 'square', .07, [sfx]); tone(700, t + .002, .04, 'sine', .1, [sfx]); },
    // secretos
    grieta: t => { hiss(t, .9, 900, 150, .7, .7, [sfx, sfxR]); golpe(t, 75, .5, .5); clics(t + .1, 12, .06, 700, .4); }, hueco: t => { hiss(t, .5, 200, 900, .2, 1, [sfx, sfxR], .25); tone(98, t, .7, 'sine', .2, [sfx, sfxR], 60); }, secreto: t => [587, 740, 698, 880, 1109].forEach((f, i) => tone(f, t + i * .11, .8, 'sine', .1, [sfx, sfxR])),
    pagina: t => { hiss(t, .16, 2600, 5200, .22, 1, [sfx], .06); hiss(t + .17, .12, 4200, 2200, .18); [440, 523, 659].forEach((f, i) => tone(f, t + .3 + i * .1, .7, 'triangle', .07, [sfx, sfxR])); }, reto: t => { [294, 294, 392, 494, 587].forEach((f, i) => { const x = t + [0, .12, .24, .42, .6][i]; tone(f, x, .5, 'sawtooth', .07, [sfx, sfxR]); tone(f * 1.5, x, .5, 'triangle', .06, [sfx, sfxR]); }); golpe(t + .6, 80, .6, .4); }
  };
  const PASO = { piedra: (t, k) => { hiss(t, .035, 420 * k, 240, .24); hiss(t, .012, 2400 * k, 1800, .11, 2); }, hierba: (t, k) => hiss(t, .07, 2600 * k, 1500, .1, .8, [sfx], .02), madera: (t, k) => { tone(150 * k, t, .05, 'triangle', .15, [sfx], 90); hiss(t, .02, 700, 500, .14); }, nieve: (t, k) => { hiss(t, .06, 3400 * k, 2200, .13, 2); hiss(t + .03, .05, 2600 * k, 1700, .1, 2); }, metal: (t, k) => { metal(t, 640 * k, .07, .035); hiss(t, .03, 420, 240, .2); }, cera: (t, k) => { tone(170 * k, t, .06, 'sine', .14, [sfx], 320); hiss(t, .03, 500, 300, .11); }, agua: (t, k) => { hiss(t, .14, 900 * k, 2200, .13, 1, [sfx], .03); tone(380 * k, t + .03, .07, 'sine', .05, [sfx], 800); } };
  S.play = (n, o) => { if (!on() || vs <= 0) return; const t = ac.currentTime; if (t - (ult[n] ?? -9) < .024 || vivas > 60) return; ult[n] = t; FX[n](t, o); };

  // ---------- Ambiente de cada zona, en el orden de THEMES ----------
  const suelto = (v = 1, eco = .6) => { const g = ac.createGain(); g.gain.value = v; const p = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain(); if (p.pan) p.pan.value = R(-.8, .8); g.connect(p); p.connect(amb); const e = ac.createGain(); e.gain.value = eco * va; p.connect(e); e.connect(rev); return [g]; };
  const UNO = {
    gota: t => { const to = suelto(R(.3, .9), 1), f = R(700, 1300); tone(f, t, .07, 'sine', .12, to, f * 1.9); if (Math.random() < .4) tone(f * 1.2, t + R(.1, .2), .06, 'sine', .06, to, f * 2.1); }, cuervo: t => { const to = suelto(R(.3, .6), .8); for (let i = 0, n = 1 + Math.random() * 3 | 0; i < n; i++) garganta(t + i * .32, { f: [520, 460, 380], F: [1100, 2000], q: 4, n: .5, d: .24, ron: 46, v: .2 }, to); }, buho: t => { const to = suelto(R(.3, .6), 1); for (const [x, d] of [[0, .22], [.34, .14], [.52, .5]]) tone(370, t + x, d, 'sine', .11, to, 340, .05); },
    grillo: t => { const to = suelto(R(.15, .4), .2), f = R(4100, 4700); for (let i = 0; i < 9; i++) tone(f, t + i * .055, .035, 'sine', .05, to); }, huesos: t => clics(t, 3 + Math.random() * 5 | 0, .07, 1600, .22, suelto(.5, 1)), gemido: t => { const f = R(110, 170); garganta(t, { f: [f, f * 1.15, f * .8], F: [480, 900], n: .2, d: R(1.2, 2.2), ron: 5, v: .16, a: .4 }, suelto(R(.3, .7), 1.4)); }, campana: t => metal(t, al([196, 220, 262]), 3.2, .07, suelto(.7, 1.4), [1, 2, 2.4, 3.01, 4.5]),
    madera: t => garganta(t, { f: [R(60, 90), R(110, 150)], w: 'square', F: [600, 1500], q: 7, d: R(.3, .7), ron: R(18, 34), v: .07 }, suelto(R(.4, .9), .7)), burbuja: t => { const to = suelto(R(.4, 1), .4); for (let i = 0, n = 1 + Math.random() * 4 | 0; i < n; i++) { const f = R(120, 320); tone(f, t + i * R(.07, .16), .1, 'sine', .14, to, f * R(1.8, 2.6)); } }, hoja: t => { const to = suelto(R(.4, .9), .4); hiss(t, R(.14, .3), 2200, 4800, .09, 1, to, .08); }, susurro: t => { const to = suelto(R(.3, .7), 1); for (let i = 0; i < 5; i++) hiss(t + i * .12, .11, R(1800, 4200), R(1800, 4200), .06, 4, to, .04); },
    hielo: t => { const to = suelto(R(.3, .8), 1); hiss(t, .05, 5200, 2200, .2, 2, to); metal(t, R(1500, 2600), .5, .05, to, [1, 1.34, 2.1]); }, racha: t => hiss(t, R(1.8, 3), R(300, 500), R(600, 900), .12, 2.5, suelto(1, .3), .9), ratas: t => { const to = suelto(R(.3, .6), .5); clics(t, 9, .05, 2600, .1, to); tone(2300, t + .3, .06, 'triangle', .05, to, 3000); }, mosca: t => garganta(t, { f: [190, 220, 180, 205], F: [900, 2200], q: 2, d: R(.7, 1.4), v: .045, a: .3 }, suelto(R(.4, .9), 0)), crepita: t => { const to = suelto(R(.4, 1), .1); clics(t, 2 + Math.random() * 5 | 0, .05, R(1800, 4200), .2, to); },
    vapor: t => hiss(t, R(.5, 1.2), 4200, 2600, .09, .8, suelto(R(.4, .9), .5), .15), plancha: t => { const to = suelto(R(.3, .7), 1.3); metal(t, R(130, 260), 1, .13, to, [1, 1.7, 2.9, 4.3]); golpe(t, 90, .2, .15, to); }, latido: t => { const to = suelto(.8, .2); golpe(t, 62, .22, .3, to); golpe(t + .24, 54, .26, .22, to); }, coro: t => { const r = S.theme.root * 4; for (const k of [0, 7, al([3, 10, 12])]) garganta(t + R(0, .3), { f: [r * st(k), r * st(k) * 1.004], F: [620, 1050], q: 6, d: R(2.6, 3.8), v: .05, a: 1.1 }, suelto(.8, 1.4)); }, cadena: t => { const to = suelto(R(.3, .7), .8); for (let i = 0; i < 5; i++) metal(t + i * .07, R(800, 1300), .1, .04, to); },
    picos: t => { const to = suelto(R(.25, .6), 1.2), n = 2 + Math.random() * 3 | 0; for (let i = 0; i < n; i++) { metal(t + i * .55, R(1500, 1900), .18, .07, to, [1, 1.7, 2.6]); golpe(t + i * .55, 120, .08, .1, to); } }, puerta: t => { const to = suelto(R(.3, .7), .9); garganta(t, { f: [140, 230, 170], w: 'square', F: [900, 2100], q: 9, d: .7, ron: 26, v: .05 }, to); golpe(t + .8, 105, .18, .22, to); }, organillo: t => { const to = suelto(R(.25, .5), 1), r = S.theme.root * 8; [0, 3, 7, 8, 7, 3, 2, 0].forEach((n, i) => tone(r * st(n), t + i * .21, .2, 'square', .016, to)); },
    palada: t => { const to = suelto(R(.35, .7), 1.5); hiss(t, .26, 1500, 3900, .1, 3, to, .08); hiss(t + .75, .3, 800, 300, .16, 1, to, .02); }, llama: t => { const to = suelto(R(.2, .45), 1.6); tone(1180, t, .18, 'sine', .09, to, 1700, .02); tone(1700, t + .2, .5, 'sine', .09, to, 1120, .02); }
  };
  // aire / rumor / siseo = [tono, cierre, volumen, vaivén]; uno = ruidos sueltos [nombre, cada tantos segundos de media]
  const ZONAS = [
    { paso: 'hierba', aire: [420, .8, .035, 190], rumor: [150, .7, .05, 40], siseo: [5200, .5, .05, 500], uno: [['cuervo', 13], ['buho', 17], ['racha', 9]], ins: 'campana' },                 // Cementerio: lluvia y viento
    { paso: 'piedra', aire: [260, 1, .02, 90], rumor: [110, .7, .11, 30], siseo: [3000, 1, 0, 0], uno: [['gota', 5], ['huesos', 11], ['gemido', 14]], ins: 'cristal' },                        // Catacumbas
    { paso: 'piedra', aire: [320, 1.4, .022, 130], rumor: [130, .7, .07, 30], siseo: [3000, 1, 0, 0], uno: [['coro', 11], ['campana', 15], ['madera', 9]], ins: 'organo' },                     // Capilla hundida
    { paso: 'piedra', aire: [620, 1.1, .03, 260], rumor: [240, .8, .09, 110], siseo: [1900, .7, .016, 700], uno: [['gota', 1.3], ['burbuja', 7], ['gemido', 18]], ins: 'gota' },              // Osario inundado
    { paso: 'cera', aire: [240, 1, .016, 60], rumor: [95, .9, .2, 35], siseo: [3600, .8, .004, 900], uno: [['latido', 2.6], ['burbuja', 3.5], ['crepita', 3]], ins: 'cuerda' },                // Corazón de cera
    { paso: 'hierba', aire: [360, .9, .045, 170], rumor: [140, .7, .05, 30], siseo: [4300, .9, .007, 400], uno: [['grillo', 2.8], ['cuervo', 12], ['madera', 9], ['racha', 11]], ins: 'caja' }, // Huerto de calabazas
    { paso: 'madera', aire: [1100, 1.6, .012, 300], rumor: [210, .8, .035, 20], siseo: [5600, .6, .016, 1200], uno: [['hoja', 2.2], ['madera', 6], ['susurro', 5]], ins: 'caja' },                            // Biblioteca prohibida
    { paso: 'nieve', aire: [780, 2.6, .05, 320], rumor: [130, .7, .05, 30], siseo: [6200, 1, .006, 800], uno: [['hielo', 5], ['racha', 6]], ins: 'cristal' },                                  // Cripta helada
    { paso: 'piedra', aire: [720, .9, .05, 220], rumor: [330, .8, .12, 120], siseo: [2400, .7, .024, 600], uno: [['gota', 1.6], ['ratas', 9], ['mosca', 10], ['burbuja', 6]], ins: 'metal' }, // Alcantarillas
    { paso: 'metal', aire: [300, 1, .016, 90], rumor: [170, .9, .3, 70], siseo: [3900, .8, .007, 900], uno: [['crepita', 1.1], ['vapor', 6], ['plancha', 9], ['cadena', 13]], ins: 'metal' },  // Las calderas
    { paso: 'madera', aire: [340, 1, .03, 150], rumor: [120, .7, .1, 40], siseo: [3400, .9, .008, 700], uno: [['picos', 5], ['madera', 5], ['cadena', 11], ['huesos', 15]], ins: 'pizz' },                  // Las obras
    { paso: 'piedra', aire: [480, 1.2, .028, 160], rumor: [170, .8, .05, 30], siseo: [4600, .8, .006, 500], uno: [['puerta', 7], ['organillo', 13], ['susurro', 8], ['campana', 19]], ins: 'violin' },         // El barrio enterrado
    { paso: 'hierba', aire: [200, 1.8, .06, 110], rumor: [75, .9, .2, 20], siseo: [2600, 1, 0, 0], uno: [['palada', 3.6], ['llama', 14], ['gemido', 16], ['racha', 10]], ins: 'coro' }                          // El fondo
  ];
  const zona = () => S.theme && ZONAS[THEMES.indexOf(S.theme)];
  S.zonas = ZONAS; let sigue = {};
  const ambiente = t => {
    const i = S.vals ? -1 : THEMES.indexOf(S.theme), Z = ZONAS[i]; if (beds.z !== i) { beds.z = i; sigue = {}; for (const k of ['aire', 'rumor', 'siseo']) { const [f, q, v, m] = Z ? Z[k] : [300, 1, k === 'aire' ? .02 : 0, 90], b = beds[k]; b.q.frequency.setTargetAtTime(f, t, .9); b.q.Q.setTargetAtTime(q, t, .9); b.v.gain.setTargetAtTime(v, t, .9); b.m.gain.setTargetAtTime(Math.min(m, f * .7), t, .9); } }
    if (Z && va > 0) for (const [n, cada] of Z.uno) { if (sigue[n] === undefined) sigue[n] = t + R(.3, cada); if (t > sigue[n]) { sigue[n] = t + cada * R(.4, 1.7); if (vivas < 36) UNO[n](t + .02); } }
  };

  // ---------- Música ----------
  const INS = {      // instrumento(tono, cuándo, duración, volumen)
    campana: (f, t, d, v) => [1, 2.76, 5.4].forEach((k, i) => tone(f * k, t, Math.max(1.4, d * 2.4) / (i + 1), 'sine', v / (i * 1.6 + 1), [mus, musR])), cristal: (f, t, d, v) => { tone(f * 2, t, Math.max(.9, d * 2), 'sine', v * .8, [mus, musR]); tone(f * 5.02, t, .3, 'sine', v * .18, [musR]); },
    caja: (f, t, d, v) => { tone(f * 2, t, Math.max(.5, d * 1.5), 'triangle', v * .75, [mus, musR], 0, .003); tone(f * 6, t, .09, 'sine', v * .3, [mus]); }, gota: (f, t, d, v) => tone(f * 1.94, t, Math.max(.3, d), 'sine', v, [mus, musR], f * 2, .004), metal: (f, t, d, v) => [1, 1.5, 2.7].forEach((k, i) => tone(f * k, t, Math.max(.6, d) / (i + 1), 'triangle', v * .6 / (i + 1), [mus, musR])),
    organo: (f, t, d, v) => [1, 2, 3, 4].forEach((k, i) => tone(f * k, t, d * 1.15, i ? 'sine' : 'triangle', v * [.7, .5, .22, .18][i], [mus, musR], 0, .02)), cuerda: (f, t, d, v) => garganta(t, { f: [f * .995, f], F: [f * 2, 1500], q: 1.2, d: d * 1.3, vib: [5.5, f * .007], v: v * .8, a: d * .25 }, [mus, musR]),
    coro: (f, t, d, v) => garganta(t, { f: [f, f * 1.003], F: [620, 1080], q: 5, d: d * 1.1, vib: [4.6, f * .008], v, a: d * .3 }, [mus, musR]), bajo: (f, t, d, v) => { tone(f, t, d, 'sawtooth', v * .5, [mus], 0, .005); tone(f, t, d * 1.1, 'sine', v * .8, [mus], 0, .005); }, tuba: (f, t, d, v) => { tone(f, t, d, 'triangle', v, [mus, musR], 0, .03); tone(f * 2, t, d * .7, 'square', v * .14, [mus], 0, .03); }, pizz: (f, t, d, v) => tone(f, t, Math.min(.2, d + .08), 'triangle', v, [mus, musR], 0, .003), violin: (f, t, d, v) => tone(f, t, d * 1.05, 'sawtooth', v * .3, [mus, musR], 0, .012)
  };
  const BAT = { bombo: (t, v) => tone(115, t, .28, 'sine', .42 * v, [mus], 38, .003), caja: (t, v) => { hiss(t, .11, 2300, 1300, .12 * v, .7, [mus]); tone(190, t, .07, 'triangle', .1 * v, [mus], 120); }, platillo: (t, v) => hiss(t, .035, 7800, 6800, .05 * v, .8, [mus]), pala: (t, v) => { hiss(t, .16, 2300, 4600, .09 * v, 3, [mus, musR], .05); metal(t + .02, 560, .25, .06 * v, [mus, musR]); }, hueso: (t, v) => hiss(t, .025, 1900, 1300, .2 * v, 5, [mus]), gong: (t, v) => metal(t, 98, 2.6, .13 * v, [mus, musR], [1, 1.48, 2.36, 3.1]), burbuja: (t, v) => tone(R(130, 190), t, .13, 'sine', .15 * v, [mus], R(330, 460)), aliento: (t, v) => hiss(t, .7, 1500, 2700, .05 * v, 2, [mus, musR], .35) };
  // El vals de la vela: [semitono, tiempos]; r = bajo de cada compás. También es, cambiado, el tema del Primer Ladrón
  const VALS = [[7, 2], [8, 1], [7, 1], [5, 1], [3, 1], [2, 2], [3, 1], [0, 3], [3, 2], [5, 1], [7, 1], [8, 1], [10, 1], [11, 2], [8, 1], [7, 3], [12, 2], [11, 1], [12, 1], [8, 1], [7, 1], [8, 2], [7, 1], [5, 3], [7, 2], [5, 1], [3, 1], [2, 1], [3, 1], [2, 1], [-1, 1], [2, 1], [0, 3]], VBAJO = [0, 0, 7, 0, 3, 8, 7, 7, 8, 8, 5, 5, 0, 0, 7, 0], TRIADA = { 0: [0, 3, 7], 5: [5, 8, 12], 3: [3, 7, 10], 7: [7, 11, 14], 8: [8, 12, 15] };
  const vmel = []; { let b = 0; for (const [n, d] of VALS) { vmel[b] = [n, d]; b += d; } }
  // «x» = golpe; en las melodías cada hueco es una semicorchea y «.» sostiene la nota anterior
  const mel = s => { const l = s.trim().split(/\s+/), o = []; l.forEach((c, i) => { if (c === '.') return; let d = 1; while (l[i + d] === '.') d++; if (c !== '-') o[i] = [+c, d]; }); o.n = l.length; return o; };
  const TEMAS = {
    enterrador: { bpm: 92, root: 73.4, bat: { bombo: 'x.......x.....x.', pala: '....x.......x...' }, voces: [['tuba', 0, .3, mel('0 . . . . . 0 . 0 . . . 3 . . . 2 . . . . 2 0 . 0 . . . -1 . . .')], ['tuba', 12, .17, mel('- . . . 7 . . . 6 . . . 7 . 8 . 7 . . . . . . . 3 . 2 . 2 . . .')]], rabia: [['campana', 24, .05, mel('0 . . . 3 . . . 2 . . . -1 . . .')]] },
    reyrata: { bpm: 168, root: 82.4, bat: { bombo: 'x...x.x.......', hueso: '.xx..x.xx.xx.x', platillo: 'x.x.x.x.x.x.x.' }, voces: [['bajo', 0, .2, mel('0 . 0 . 3 . 0 0 . 6 . 5 . 3 0 . 0 . 3 . 0 0 . 7 . 6 . 5')], ['violin', 24, .2, mel('0 1 0 . 3 . 0 1 0 . 6 . 5 3 0 1 0 . 3 . 0 7 . 6 5 . 3 1')]], rabia: [['violin', 31, .15, mel('0 1 0 . 3 . 0 1 0 . 6 . 5 3 0 1 0 . 3 . 0 7 . 6 5 . 3 1')]] },
    abadesa: { bpm: 74, root: 69.3, bat: { bombo: 'x..x............', aliento: '........x.......' , gong: 'x...............................' }, voces: [['coro', 12, .2, mel('0 . . . . . . . 1 . . . . . . . 0 . . . . . . . -2 . . . . . . .')], ['coro', 19, .16, mel('0 . . . . . . . 1 . . . . . . . -1 . . . . . . . 0 . . . . . . .')], ['campana', 24, .05, mel('- . . . 7 . . . - . . . 8 . . . - . . . 6 . . . - . 3 . 2 . . .')]], rabia: [['bajo', 0, .2, mel('0 . 0 . 0 . 0 . 1 . 1 . 1 . 1 . 0 . 0 . 0 . 0 . -2 . -2 . -2 . -2 .')]] },
    organista: { bpm: 122, root: 73.4, bat: { bombo: 'x.......x.......' }, voces: [['organo', 12, .15, mel('7 5 7 . . . . . 5 3 2 0 -1 . 0 . 0 3 7 3 0 3 7 3 0 3 8 3 0 3 8 3 -1 2 5 2 -1 2 5 2 -1 2 7 2 5 3 2 -1 0 3 7 12 7 3 0 3 7 5 3 2 0 . . .')], ['organo', 0, .17, mel('0 . . . . . . . . . . . . . . . 0 . . . . . . . 8 . . . . . . . 7 . . . . . . . 7 . . . . . . . 0 . . . . . . . 7 . . . 0 . . .')]], rabia: [['organo', 24, .09, mel('0 . 3 . 7 . 3 . 0 . 3 . 8 . 3 .')]] },
    cerero: { bpm: 104, root: 49, bat: { bombo: 'x...........', caja: '....x...x...', burbuja: '......x....x' }, voces: [['tuba', 0, .36, mel('0 . . . - . . . - . . . 0 . . . - . . . - . . . 7 . . . - . . . - . . . 6 . . . - . . . 7 . . .')], ['tuba', 24, .15, mel('0 . . . -1 . 0 . 3 . 2 . 0 . . . . . . . -1 . 0 . 2 . . . 1 . 2 . 5 . 3 . 2 . . . . . -1 . . . . .')]], rabia: [['violin', 36, .12, mel('0 . . . 3 . . . 7 . . . 6 . . . 3 . . . 0 . . .')]] },
    primero: { bpm: 136, root: 73.4, bat: { bombo: 'x...x...x...x...', caja: '....x.......x..x', platillo: '..x...x...x...x.' }, voces: [['bajo', 0, .2, mel('0 . 0 0 . 0 0 . 0 . 0 0 . 0 1 . 3 . 3 3 . 3 3 . 2 . 2 2 . 2 -1 .')], ['caja', 24, .2, mel('7 . . . . . 8 . 7 . 5 . 3 . . . 2 . . . . . 3 . 0 . . . . . . . 3 . . . . . 5 . 7 . 8 . 10 . . . 11 . . . . . 8 . 7 . . . . . . .')]], rabia: [['violin', 24, .17, mel('7 . . . . . 8 . 7 . 5 . 3 . . . 2 . . . . . 3 . 0 . . . . . . . 3 . . . . . 5 . 7 . 8 . 10 . . . 11 . . . . . 8 . 7 . . . . . . .')]] },
    // canto de trabajo, tango de arriendo atrasado y nana para quien no está
    capataz: { bpm: 108, root: 65.4, bat: { bombo: 'x.......x.......', pala: '....x.......x...', hueso: '..x...x...x..xx.' }, voces: [['bajo', 0, .2, mel('0 . . 0 . . 3 . 5 . . 5 . . 3 . 0 . . 0 . . 3 . 7 . 6 . 5 . 3 .')], ['coro', 12, .24, mel('7 . . 7 5 . 3 . 0 . . . - . . . 7 . . 7 5 . 3 . 5 . . . - . . . 10 . . 10 7 . 5 . 3 . . . - . . . 5 . 3 . 0 . -2 . 0 . . . - . . .')]], rabia: [['tuba', 12, .14, mel('- . . . . . . . 0 . 3 . 5 . 3 . - . . . . . . . 0 . 3 . 0 . . .')]] },
    casera: { bpm: 126, root: 73.4, bat: { bombo: 'x..x..x.x...x...', platillo: '..x...x...x...x.', caja: '..............xx' }, voces: [['pizz', 0, .3, mel('0 . . 7 . . 12 . 0 . . 7 . . 3 . -1 . . 5 . . 11 . -1 . . 5 . . 2 .')], ['caja', 24, .26, mel('7 8 7 . . 3 . . 0 . . . 2 . 3 . 5 . 3 2 . . -1 . . . . . 2 . 5 . 8 7 5 . . 2 . . -1 . . . 5 . 7 . 3 . 2 0 . . . . . . . . - . . .')]], rabia: [['coro', 12, .12, mel('0 . . . 3 . . . 7 . . . 3 . . . -1 . . . 2 . . . 5 . . . 2 . . .')], ['metal', 36, .07, mel('0 . 7 . 3 . 7 . 0 . 7 . 3 . 7 . -1 . 5 . 2 . 5 . -1 . 5 . 2 . 5 .')]] },
    cava: { bpm: 82, root: 55, bat: { pala: 'x.......x...x...', bombo: 'x...........x...', gong: 'x...............................................................' }, voces: [['bajo', 0, .2, mel('0 . . . . . 0 . 0 . . . 0 . . . -4 . . . . . -4 . -4 . . . -4 . . . -2 . . . . . -2 . -2 . . . -2 . . . 0 . . . . . 0 . 0 . 0 . 0 . 0 .')], ['caja', 24, .2, mel('7 . . . 3 . 5 . 7 . . . . . . . 8 . . . 7 . 5 . 3 . . . . . . . 5 . . . 2 . 3 . 5 . . . 7 . 5 . 3 . . . . . . . - . . . . . . .')], ['coro', 12, .13, mel('0 . . . . . . . . . . . . . . . -4 . . . . . . . . . . . . . . . -2 . . . . . . . . . . . . . . . 0 . . . . . . . . . . . . . . .')]], rabia: [['violin', 24, .13, mel('0 . 3 . 7 . 3 . 0 . 3 . 7 . 3 . 0 . 3 . 8 . 3 . 0 . 3 . 8 . 3 . -2 . 2 . 5 . 2 . -2 . 2 . 5 . 2 . 0 . 3 . 7 . 3 . 0 . 3 . 7 . 10 .')]] }
  };
  S.temas = TEMAS; S.voces = VOCES; S.armas = ARMAS; S.hechizos = HECHIZO; S.efectos = FX;
  let paso = 0, next = 0, modo = null, frase = 0, latido = 0;
  const jefe = (t, T, rabia) => {      // un paso del tema del jefe
    const dt = 15 / (T.bpm * (rabia ? 1.09 : 1)); for (const k in T.bat) { const s = T.bat[k]; if (s[paso % s.length] === 'x') BAT[k](t, 1); } if (rabia && paso % 2) BAT.platillo(t, 1);
    for (const [ins, sube, v, m] of rabia ? [...T.voces, ...T.rabia] : T.voces) { const n = m[paso % m.n]; if (n) INS[ins](T.root * st(n[0] + sube), t, n[1] * dt, v); } return dt;
  };
  const vals = (t, k) => {      // un tiempo del vals: caja de música y bajo de acordeón
    const b = paso % 48, c = VBAJO[b / 3 | 0], r = 73.4, dt = 60 / (104 * k), n = vmel[b], v = paso < 48 ? .85 : 1; if (n) { INS.caja(r * 2 * st(n[0]), t, n[1] * dt * .9, .15 * v); if (paso >= 48 && (paso / 48 | 0) % 2) INS.cuerda(r * 2 * st(n[0]), t, n[1] * dt * .95, .05); }
    if (b % 3 === 0) INS.tuba(r * st(c > 7 ? c - 12 : c), t, dt * 1.2, .14); else for (const q of TRIADA[c]) tone(r * 2 * st(q), t, dt * .45, 'triangle', .026, [mus, musR], 0, .02); return dt;
  };
  S.tick = () => {
    if (!on() || !S.theme) return; const t = ac.currentTime, T = S.tension, r = S.theme.root, Z = zona(), B = S.boss && (TEMAS[S.jefe] || TEMAS.enterrador);
    drone.forEach(o => o.frequency.setTargetAtTime((B ? B.root * (B.root > 60 ? .5 : 1) * 1.5 : r) * o.k * (B && o.k === 1.5 ? .94 : 1), t, 1.5)); drone.f.frequency.setTargetAtTime(170 + T * 420, t, .8); drone.g.gain.setTargetAtTime(S.vals ? .02 : B ? .06 : .12, t, .8);
    dread.forEach(o => o.frequency.setTargetAtTime(r * o.k, t, .8)); dread.g.gain.setTargetAtTime(S.vals || B ? 0 : T * T * .07, t, .6); ambiente(t);
    const m = B ? 'j' + S.jefe : S.vals ? 'vals' : null; if (m !== modo) { modo = m; paso = 0; next = t + .12; frase = t + R(1, 3); } if (next < t - .3) next = t + .05;      // tras una pausa no se amontona lo atrasado
    if (vm <= 0) { next = t + .1; return; } if (m) { let n = 0; while (next < t + .16 && n++ < 8) { next += B ? jefe(next, B, S.boss > 1) : vals(next, S.vals); paso++; } return; }
    if (t > frase) {                                // frase corta con el instrumento de la zona
      const N = S.theme.notes, n = 2 + Math.random() * 4 | 0, oct = al([4, 8, 8]), dt = al([.24, .32, .46]), v = (oct > 4 ? .055 : .07) * (1 - T * .4); let i = Math.random() * N.length | 0, x = t + .05;
      for (let q = 0; q < n; q++) { const d = dt * al([1, 1, 2]); INS[Z ? Z.ins : 'campana'](r * oct * st(N[i]), x, d, v * R(.7, 1)); x += d; i = Math.max(0, Math.min(N.length - 1, i + al([-2, -1, -1, 1, 1, 2]))); } frase = x + 1.6 + Math.random() * (5.5 - T * 3);
    }
    if (T > .35 && t > latido) { golpe(t, 62, .2, .3 * T, [mus]); golpe(t + .19, 56, .22, .22 * T, [mus]); if (T > .6) BAT.hueso(t + .4, .5); latido = t + 1.15 - T * .55; }
  };
  return S;
})();
