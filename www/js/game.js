// Partida: movimiento, enemigos, jefes, luz y dibujo de cada cuadro.
'use strict';
const SAVE_KEY = 'laultimavela.v1';
const SAVE = (() => {
  const base = { oro: 0, tengo: ['pala', 'harapos', 'nada', 'sebo'], usa: { arma: 'pala', armadura: 'harapos', equipable: 'nada', vela: 'sebo' }, atajos: [1], retos: {}, hoy: '', diario: 0, ulti: null, dia: '', toques: 0, opciones: [], record: 0, partidas: 0, fin: {}, visto: {}, muertes: {}, uso: {}, mata: {}, est: {}, tutor2: 0, practica: 0, saltada: 0, logros: {}, cuenta: {}, curso: 0, elige: 0, inicio: 1, sabe: {}, gracia: {},
    aj: { musica: 7, efectos: 8, ambiente: 6, vibra: true, brillo: 5, parpadeo: true, control: 'libre', toque: false, frases: 'normal', zurdo: false, sens: 5, dif: 1, calidad: 'auto', tope: true, estilo: 'pixel', tubo: 6, fps: false, e_sombra: true, e_oclusion: true, e_niebla: true, e_relieve: true, e_borde: true, e_cera: true, e_agua: true, e_halo: true, e_cine: true } };
  let d = {}; try { d = JSON.parse(localStorage.getItem(SAVE_KEY)) || {}; } catch (e) { }
  const s = { ...JSON.parse(JSON.stringify(base)), ...d, usa: { ...base.usa, ...d.usa }, aj: { ...base.aj, ...d.aj }, cuenta: { ...d.cuenta }, logros: { ...d.logros } };
  for (const k in ITEMS) if (!ITEMS[k].some(i => i.id === s.usa[k])) s.usa[k] = base.usa[k];      // guardado dañado o de otra versión
  if (!s.atajos.includes(s.inicio)) s.inicio = 1;
  s.save = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch (e) { } };
  s.wipe = () => { const aj = s.aj; Object.assign(s, JSON.parse(JSON.stringify(base)), { aj }); s.save(); };
  return s;
})();
const DIF = [{ n: 'Fácil', drain: .75, dmg: .7, hp: .85, gold: .9 }, { n: 'Normal', drain: 1, dmg: 1, hp: 1, gold: 1 }, { n: 'Difícil', drain: 1.2, dmg: 1.35, hp: 1.25, gold: 1.35 }];

const GAME = (() => {
  const G = { mode: 'title', time: 0, parts: [], fx: [], shots: [] };
  const IN = G.input = { x: 0, y: 0, act: false, pulse: false, blaze: false, dodge: null, block: false, pow: -1 };
  let L, P, E, field, fT = 0, seenT = 0, slow = 0, frames = 0, ql = 3, sayT = 0, deck = {};
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const INICIO = { arma: 'pala', armadura: 'harapos', equipable: 'nada', vela: 'sebo' }, puesto = () => G.rg.viejo ? INICIO : SAVE.usa, eq = k => ITEMS[k].find(i => i.id === puesto()[k]); G.rg = {}; G.reto = null;
  const SPR = { ladrona: 'sombra', primero: 'primer', reflejo: 'primer', mimico: 'cofre' }, MIND = {}, DIE = {}, USE = {};      // conductas, muertes y encuentros que se añaden desde otros archivos
  const HID = new Set(['chest', 'calm', 'hang', 'under', 'stuck', 'fall', 'stone', 'buried']);      // a estos no se les puede golpear
  const emit = (k, ...a) => { const h = P.on[k]; if (h) for (const f of h) f(...a); };      // favores que se disparan con algo
  const near = (r, o = P, see = true) => L.foes.filter(e => !e.dead && !HID.has(e.st) && dist(e, o) < r + e.T.w * .6 && (!see || e.T.ghost || los(o, e))).sort((a, b) => dist(a, o) - dist(b, o));
  const S = ART.S, buzz = ms => { if (SAVE.aj.vibra && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) { } };

  const PREP = new Set(['swing', 'aim', 'throw', 'cast', 'fuse', 'play']), voz = (e, act) => { const d = dist(e, P); return SND.voz(e.k, act, clamp((e.x - P.x) / 75, -.85, .85), clamp(1.15 - d / 130, .12, 1)); };      // cada enemigo suena desde su lado

  // ---------- Voz de la vela ----------
  G.say = (key, o = {}) => {
    if (G.mode !== 'play' && !o.force || G.out) return; if (sayT > 0 && !o.force) return; if (o.p && Math.random() > o.p) return;
    let s = o.text; if (!s) { if (!deck[key] || !deck[key].length) deck[key] = [...SAY[key]].sort(() => Math.random() - .5); s = deck[key].pop(); }
    s = s.replaceAll('{n}', G.nick); sayT = UI.say(s, o.mood || 'normal', { force: o.force, hold: o.hold }) + 4;
  };

  // ---------- Partida nueva y pisos ----------
  G.start = (floor, reto) => {      // reto: una entrada de RETOS, o nada
    G.reto = reto || null; G.rg = reto ? reto.r : {}; E = { ...eq('arma'), id: 0, uid: puesto().arma }; const A = { ...eq('armadura') }, Q = { ...eq('equipable') }, V = eq('vela');
    G.nick = pick(INSULTS); G.dif = DIF[SAVE.aj.dif]; ART.all();
    ART.thief(A.c, A.id); ART.candle(V.c, V.w); ART.weapon(E.uid);
    G.prox = null; G.prac = floor ? null : { i: -1, t: .4 }; G.out = 0; G.cause = null; G.causeT = -99; G.favs = {}; G.offer = null; G.n = {}; G.bolt = 0; SAVE.curso = 0;
    IN.dodge = null; IN.block = IN.blaze = IN.act = IN.pulse = false; IN.pow = -1; G.late = []; G.pend = []; G.swap2 = null; G.shop = null; G.pals = []; G.mod = {}; G.rolls = 0; G.multi = []; G.themes = [0, 1, 2, 3, 4].map(i => THEMES[i + (Math.random() < .5 ? 5 : 0)]); P = G.P = { on: {}, dm: [], pows: [null, null], pdm: V.pdm || 1, pcd: (A.pcd || 1) * (Q.pcd || 1), crit: Q.crit || 0, drain: Q.drain || 1, shield: 0, fury: 0, haste: 0, slowT: 0, root: 0, next: 0, calm: 0, lk: 1, heal: (Q.heal || 0) + (V.heal || 0), thorn: A.thorn || 0, trail: 0, rc: .85 * (Q.rc || 1) * (A.rc || 1), pw: .35 + (Q.pw || 0), blk: Q.blk ?? .25, blr: 1, roll: 0, rcd: 0, guard: 0, gcd: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, walk: 0, max: V.t, wax: V.t, inv: 0, cd: 0, bcd: 0, kx: 0, ky: 0, still: 0, W: E, A, Q, V, spd: 43 * (A.spd || 1) * (Q.spd || 1), hurt: 0, rev: Q.rev };
    G.gold = 0; G.kills = 0; G.elapsed = 0; G.from = floor; G.tut = SAVE.tutor2 || SAVE.practica || G.prac || reto ? 99 : 0; deck = {};
    if (A.sneak && Q.sneak) A.sneak *= Q.sneak; else A.sneak = A.sneak || Q.sneak; Q.gold = (Q.gold || 1) * (A.gold || 1); if (A.chill) (P.on.hurt = P.on.hurt || []).push(e => { if (e && !e.dead && !e.T.boss) e.stun = Math.max(e.stun, A.chill); }); if (Q.contra) (P.on.perfect = P.on.perfect || []).push(() => { P.next = Math.max(P.next, 3); });
    G.reglas(); if (!G.prac) SAVE.partidas++; SAVE.save(); G.enter(floor); G.mode = 'play'; if (Q.cat) G.pal('gato');
    sayT = 0; if (G.prac) return; G.hello = { text: G.tut ? G.saludo(V) : 'Hola, {n}. Soy tu vela. Si me apago, te mueres. Sin presión.', force: true, hold: !G.tut };
    G.ask('inicio'); if (V.gift) G.ask('raro'); if (G.rg.manso) G.ask('poder'); if (G.rg.jefes) { G.ask('piso'); G.ask('raro'); } for (let i = 4; i <= Math.min(floor, 10); i += 3) G.ask(floor > 16 && i > 8 ? 'raro' : 'piso'); for (let i = 14; i <= floor; i += 4) G.ask('raro');      // los atajos no te dejan sin favores
  };
  const modo = floor => {
    const r = G.rg; if (r.jefes) return { jefe: r.jefes[floor - 1] }; const m = floor > 1 && !LEVEL.bossOf(floor) && Math.random() < .55 ? pick(MODOS.filter(m => m.id !== G.lastMod)) : {};
    return r.masa || r.raros || r.luz ? { ...m, foes: (m.foes || 1) * (r.masa || 1), elite: (m.elite || 0) + (r.raros || 0), light: (m.light || 1) * (r.luz || 1), tope: r.masa ? 20 : 12 } : m;
  };
  // El piso siguiente se va haciendo a ratos mientras se juega en este, para que bajar no se trabe. Solo en píxel: el ASCII se pinta en un momento
  const prepara = ms => {
    if (!GFX.px || G.prac || G.out || G.floor === 10 || G.mode === 'play' && G.born < 1.2) return;
    if (!G.prox) { const floor = G.floor + 1, mod = modo(floor), themes = G.themes; G.prox = { floor, mod, themes, make: LEVEL.make, L: LEVEL.make(floor, { themes, mod, poco: true }) }; } else if (!G.prox.L.px) LEVEL.pinta(G.prox.L, ms);
  };
  G.enter = floor => {
    const x = G.prox; G.prox = null; G.floor = floor; if (x && x.floor === floor && x.themes === G.themes && x.make === LEVEL.make) { G.mod = x.mod; L = G.L = x.L; LEVEL.pinta(L); } else { G.mod = modo(floor); L = G.L = LEVEL.make(floor, { themes: G.themes, mod: G.mod }); } if (G.mod.id) G.lastMod = G.mod.id; LEVEL.load(L); G.zones = []; G.marks = []; G.decoy = null; G.slowE = 0; G.orbs = null; G.rain = 0; P.slowT = P.root = 0; P.x = L.start.x; P.y = L.start.y; P.kx = P.ky = 0;
    G.late = []; G.leave = 0; G.born = 0; G.stop = 0; G.slow = 0; G.cam = { x: P.x, y: P.y, kx: 0, ky: 0 }; P.atk = 0; P.squash = 0; G.parts = []; G.fx = []; G.shots = []; G.dirt = 0; G.dark = 0; G.blink = 0; G.blinkT = 5; G.fade = 1; G.shake = 0; G.alarm = 0; G.won = false; G.boss = null; G.tax = null; G.endT = G.doorT = 0; G.clean = true; P.leech = null; G.use = null; UI.goal(null); G.R = 60; G.flash = 0; G.lightning = rnd(6, 14);
    L.foes = L.foes.map(f => foe(f.k, f.x, f.y, f)); field = LEVEL.field(L, P); fT = 0; seenT = 0;
    SND.theme = L.th; SND.boss = 0; SND.vals = 0; G.vozT = 4; UI.floor(floor, L.th.n, G.mod); UI.boss(null); for (const p of G.pals) { p.x = P.x - 9; p.y = P.y + 2; p.tg = null; } UI.act(null); if (floor >= 15) G.award('hondo'); if (floor >= 25) G.award('infinito');
    if (floor > SAVE.record && !G.rg.jefes) { SAVE.record = floor; SAVE.save(); } emit('entra', floor);
  };
  const aire = h => h > 0 ? h * (.07 + h * .005) : 0;      // del 21 en adelante falta el aire: +8% de gasto en el 21, el doble hacia el 29
  function foe(k, x, y, o = {}) {
    let T = FOES[k]; const q = RAROS[o.el], m = G.mod, hondo = Math.max(0, G.floor - 20); if (hondo) T = { ...T, dmg: T.dmg * (1 + hondo * (.07 + hondo * .004)), spd: T.spd * (1 + Math.min(.3, hondo * .015)) }; if (q || m.spd && !T.boss) T = { ...T, spd: T.spd * (q && q.spd || 1) * (m.spd || 1), dmg: T.dmg * (q && q.dmg || 1), gold: T.gold * (q ? 2.2 * (q.gold || 1) : 1), n: q ? `${T.n} ${q.n}` : T.n };
    const hp = Math.round(T.hp * (q && q.hp || 1) * (T.boss ? (G.floor > 10 ? 1.2 + (G.floor - 10) * .12 : G.floor > 9 || k === 'primero' ? 1.2 : 1.4) : 1 + (G.floor - 1) * .17) * (1 + hondo * .05) * G.dif.hp);
    return { k, T, x, y, hp, max: hp, st: 'idle', t: rnd(1, 4), face: 1, fr: rnd(4), vis: 0, hurt: 0, stun: 0, burn: 0, kx: 0, ky: 0, cd: 0, grp: o.grp, el: o.el, sc: q && q.sc || 1, side: Math.random() < .5 ? 1 : -1, z: 0, dis: 0 };
  }
  // ---------- Logros y favores ----------
  G.award = id => { if (SAVE.logros[id] || G.prac && id !== 'alumno') return; const l = LOGROS.find(l => l.id === id); SAVE.logros[id] = 1; SAVE.oro += l.p; SAVE.save(); UI.toast(`Logro: ${l.n} (+$${l.p})`); SND.play('logro'); };
  const count = (k, id, n) => { G.n[k] = (G.n[k] || 0) + 1; if (G.prac) return; SAVE.cuenta[k] = (SAVE.cuenta[k] || 0) + 1; if (id && SAVE.cuenta[k] >= n) G.award(id); for (const l of LOGROS) if (l.c && l.c[0] === k && SAVE.cuenta[k] >= l.c[1]) G.award(l.id); };
  // Ofertas: favores y poderes. Se piden en fila con G.ask y se contestan de una en una.
  const pause = v => { G.mode = 'pause'; IN.x = IN.y = 0; IN.block = false; UI.show(v); };
  const pump = () => {
    while (G.pend.length) { const k = G.pend.shift(); G.rolls = 0; const o = G.cards(k); if (!o.length) continue; G.offer = o; G.kind = k; pause('favor'); return true; }
    if (G.mode === 'pause') { G.mode = 'play'; UI.hide(); } const h = G.hello; G.hello = null; if (h) G.say(0, h); else if (G.word) G.say(G.word, { force: true }); G.word = null; return false;
  };
  G.ask = kind => { G.pend.push(kind); if (!G.offer && !G.swap2 && G.mode !== 'over') pump(); return !!G.offer; };
  G.choose = i => {
    const c = G.offer && G.offer[i]; if (!c) return; G.offer = null; SND.play('cabo');
    if (c.pow) { const q = P.pows.find(p => p && p.id === c.id), k = P.pows.indexOf(null); if (!q && k < 0) { G.swap2 = c; pause('cambio'); return; } G.learn(c.id, k, c.lv); } else { c.f(P, (k, f) => (P.on[k] = P.on[k] || []).push(f)); G.favs[c.id] = (G.favs[c.id] || 0) + 1; SAVE.gracia[c.id] = 1; if (c.r === 3) G.award('maldito'); if (c.r === 4) { G.award('fusion'); G.word = 'fusion'; } if (Object.values(G.favs).reduce((a, b) => a + b, 0) >= 8) G.award('favores'); }
    pump();
  };
  G.trade = i => { const c = G.swap2; if (!c) return; G.swap2 = null; if (i >= 0) G.learn(c.id, i, c.lv); pump(); };      // cambiar un poder por otro, o quedarse como estaba
  G.skip = () => { if (!G.offer) return; G.offer = null; P.wax = Math.min(P.max, P.wax + 15); popup(P.x, P.y - 24, '+15s', [.6, 1, .6]); G.word = G.word || 'saltar'; pump(); };
  G.rollCost = () => P.Q.dado && !G.rolls ? 0 : Math.round((8 + G.floor * 3) * (1 + G.rolls));
  G.reroll = () => { const c = G.rollCost(); if (!G.offer || G.gold < c) return false; G.gold -= c; const was = new Set(G.offer.map(o => o.id)); G.rolls++; const o = G.cards(G.kind, was); if (o.length) G.offer = o; SND.play('coin'); UI.show('favor'); return true; };
  const next = () => {
    if (G.prac) { G.finish('practica'); return; } if (G.clean) G.award('intacto'); emit('baja'); if (G.reto && G.floor >= G.reto.meta) { G.finish('reto'); return; } const th = L.th; G.word = G.floor === 1 || G.floor === 9 ? 'spare' : 'down'; if (P.A.regen) P.wax = Math.min(P.max, P.wax + P.A.regen); P.wax = Math.min(P.max, P.wax + 8 + (P.V.floor || 0)); if (G.relic) { G.relic = 0; G.award('reliquia'); } emit('floor'); G.enter(G.floor + 1); if (G.palabra) G.word = G.palabra; else if (L.th !== th && Math.random() < .7) G.word = 'zona' + THEMES.indexOf(L.th); G.palabra = null; G.ask('piso');
  };
  const loot = v => Math.max(1, Math.round(v * (P.Q.gold || 1) * G.dif.gold * (G.mod.gold || 1)));

  G.keep = () => P && P.Q.keep || .5;
  G.finish = how => {                              // 'muerte' | 'escape' | 'final' | 'practica'
    if (how === 'practica') { const first = !SAVE.practica; SAVE.practica = 1; SAVE.save(); G.mode = 'over'; SND.tension = 0; UI.show('practica', first); G.award('alumno'); return; }
    if (how === 'final') { for (const i of L.items) if (i.k === 'moneda') G.gold += i.raw ? i.v : loot(i.v); if (G.reto) how = 'reto'; else { SAVE.opciones = G.opciones(); SAVE.elige = 1; } }      // nada se queda en el suelo
    const keep = how === 'muerte' ? Math.floor(G.gold * G.keep()) : G.gold; SAVE.oro += keep; SAVE.curso = 0; SAVE.save(); G.mode = 'over'; G.pend = []; G.offer = G.swap2 = G.shop = G.hello = null; if (G.elapsed - G.causeT > 9) G.cause = null; G.out = 0; SND.boss = 0; SND.tension = 0; SND.vals = how === 'escape' ? 1.12 : .78; UI.boss(null); UI.act(null);
    G.recuerda(how); if (how === 'escape') G.award('escape'); if (keep >= 400) G.award('rico'); const solo = G.solo(how, keep), premio = how === 'reto' ? G.premio() : null; if (solo) G.acaba(solo); SAVE.save(); if (premio) { SND.vals = 1.12; SND.play('reto'); }
    UI.show(how === 'final' ? 'final' : how === 'fondo' ? 'hueso' : how === 'reto' ? 'reto' : solo || 'fin', { reto: G.reto, premio, how, keep, gold: G.gold, floor: G.floor, kills: G.kills, time: G.elapsed, cause: G.cause, build: G.build() });
  };

  // ---------- Física ----------
  const wallAt = (x, y) => { const i = x / TW | 0, j = y / TH | 0; return x < 0 || y < 0 || i >= LW || j >= LH || L.t[j * LW + i]; };
  function move(e, dx, dy, w = 3.4) {
    const ok = (x, y) => !wallAt(x - w, y) && !wallAt(x + w, y) && !wallAt(x - w, y - 2.4) && !wallAt(x + w, y - 2.4); let hit = false;
    if (ok(e.x + dx, e.y)) e.x += dx; else hit = true; if (ok(e.x, e.y + dy)) e.y += dy; else hit = true;
    for (const c of L.cols) { const ax = e.x - c.x, ay = (e.y - c.y) * 1.25, d = Math.hypot(ax, ay), m = 4.6 + w * .5; if (d < m && d > .01) { const nx = c.x + ax / d * m, ny = c.y + ay / d * m / 1.25; if (ok(nx, ny)) { e.x = nx; e.y = ny; } } }
    return hit;
  }
  function los(a, b) { const d = dist(a, b), n = Math.ceil(d / 3); for (let i = 1; i < n; i++) if (wallAt(a.x + (b.x - a.x) * i / n, a.y - 1 + (b.y - a.y) * i / n)) return false; return true; }
  // dirección hacia el jugador, rodeando paredes
  function toward(e, away) {
    let dx = P.x - e.x, dy = P.y - e.y;
    if (!e.see || away) {
      const x = e.x / TW | 0, y = (e.y - 1) / TH | 0, c = y * LW + x; let best = away ? field[c] : 1e9, bi = -1;
      for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = c + i + j * LW, v = field[n]; if (v < 0 || v === undefined) continue; if (away ? v > best : v < best) { best = v; bi = n; } }
      if (bi >= 0) { dx = (bi % LW + .5) * TW - e.x; dy = ((bi / LW | 0) + .62) * TH - e.y; } else if (away) { dx = -dx; dy = -dy; }
    }
    const d = Math.hypot(dx, dy) || 1; return [dx / d, dy / d];
  }
  const go = (e, s, dt, away) => { const [x, y] = toward(e, away); if (Math.abs(x) > .2) e.face = x > 0 ? 1 : -1; e.fr += dt * s * .18; return move(e, x * s * dt, y * s * dt); };

  // ---------- Partículas ----------
  const part = (x, y, z, vx, vy, vz, life, ch, c, em, sz) => { if (G.parts.length < (ql > 1 ? 560 : 220)) G.parts.push({ x, y, z, vx, vy, vz, life, max: life, ch, c, em, k: sz || (em && life < 1.4 ? rnd(.9, 2.9) : rnd(.9, 1.9)) }); };
  const burst = (e, n, c, em, h = 14, chars = '#@%&*+=/\\|()oxVW') => { for (let i = 0; i < n; i++) { const a = rnd(6.28), s = rnd(4, 26); part(e.x + rnd(-6, 6), e.y, rnd(1, h), Math.cos(a) * s, Math.sin(a) * s * .7, rnd(0, 34), rnd(.5, 1.3), pick(chars), c, em); } };
  // La figura se rompe en las letras de las que está hecha
  const shatter = (e, n, pow = 1, a) => {
    const s = e.spr, D = ART.data; if (!s) return burst(e, n / 3, [.95, .9, .75], false, 22); if (ql < 2) n /= 2;
    if (GFX.px) {
      for (let q = 0; q < n * 1.6 && n > 0; q++) { const i = Math.random() * s.pw | 0, j = Math.random() * s.ph | 0, o = ((s.v + j) * D.w + s.u + i) * 4; if (D[o + 3] < 9 || D[o] + D[o + 1] + D[o + 2] < 60) continue; n--; const b = a === undefined ? rnd(6.28) : a + rnd(-.8, .8), v = rnd(4, 30) * pow; part(e.x + (i + s.tx - s.fw / 2) / 2.6, e.y + rnd(-1, 1), (s.fh - s.ty - j) / 2.6 + (e.z || 0), Math.cos(b) * v, Math.sin(b) * v * .7, rnd(0, 32) * pow, rnd(.6, 1.5), '#', [D[o] / 235, D[o + 1] / 235, D[o + 2] / 235], false); }
      return;
    }
    for (let q = 0; q < n * 2 && n > 0; q++) {
      const i = Math.random() * s.w | 0, j = Math.random() * s.h | 0, o = ((s.v + j) * 1024 + s.u + i) * 4, g = D[o + 3] & 127; if (g < 2) continue; n--;
      const b = a === undefined ? rnd(6.28) : a + rnd(-.8, .8), v = rnd(4, 30) * pow; part(e.x + (i - s.w / 2) / DEN, e.y + rnd(-1, 1), (s.h - j) * ASP / DEN + (e.z || 0), Math.cos(b) * v, Math.sin(b) * v * .7, rnd(0, 32) * pow, rnd(.6, 1.5), String.fromCharCode(g + 31), [D[o] / 235, D[o + 1] / 235, D[o + 2] / 235], false);
    }
  };
  const punch = (a, f) => { G.cam.kx += Math.cos(a) * f; G.cam.ky += Math.sin(a) * f; };      // empujón de cámara
  const popup = (x, y, s, c) => { s = String(s); for (const f of G.fx) if (f.k === 'txt' && f.t < .45 && Math.abs(f.x - x) < 3 + (f.s.length + s.length) * .8 && Math.abs(f.y - f.t * 11 - y) < 4) y = f.y - f.t * 11 - 4.5; G.fx.push({ k: 'txt', x, y, s, c, t: 0, d: .8 }); };      // si hay otro letrero ahí, sube un poco

  // ---------- Daño ----------
  G.hurt = (sec, e, kx, ky) => {
    if (P.inv > 0 || G.mode !== 'play' || G.out || G.endT > 0) return false;
    if (P.roll > 0 || e && e.safe > G.elapsed) { dodged(); return false; }
    if (P.shield > 0) { P.shield--; P.inv = .7; punch(Math.atan2(P.y - ky, P.x - kx), 2); SND.play('block'); buzz(20); popup(P.x, P.y - 24, 'costra', [1, .9, .6]); burst(P, 16, [1, .9, .65], false, 16, 'o%*.'); return false; }
    if (P.guard > 0) {                               // bloqueo: perfecto si se levanta justo a tiempo
      const good = P.guard < P.pw, a = Math.atan2(P.y - ky, P.x - kx); P.inv = .45; P.bump = .14; punch(a, good ? 3 : 2); G.stop = good ? .09 : .04; SND.play(good ? 'perfecto' : 'block'); buzz(good ? 35 : 20); burst({ x: P.x + P.face * 7, y: P.y }, good ? 18 : 7, [.8, .9, 1], true, 14, '*+x/');
      count('block'); if (e && !e.dead && P.thorn) strike(e, P.W.dmg * P.thorn, false, 'eco'); emit('block', e, good);
      if (good) { count('perfect', 'perfecto', 10); popup(P.x, P.y - 24, 'perfecto', [1, .95, .5]); G.flash = .5; if (e && !e.dead) { e.stun = Math.max(e.stun, e.T.boss ? .9 : 1.6); if (!e.T.boss) { e.kx = -Math.cos(a) * 80; e.ky = -Math.sin(a) * 80; } } emit('perfect', e); G.say('perfect', { p: .4, mood: 'feliz' }); return false; }
      if (!P.blk) return true; const v = sec * P.blk * (1 - P.A.def) * G.dif.dmg; P.wax -= v; G.cause = e ? e.T.n : null; G.causeT = G.elapsed; P.kx = Math.cos(a) * 45; P.ky = Math.sin(a) * 45; popup(P.x, P.y - 24, '-' + Math.max(1, Math.round(v)) + 's', [.8, .85, 1]); return true;
    }
    if (P.A.dodge && Math.random() < P.A.dodge) { P.inv = .6; popup(P.x, P.y - 24, 'esquivo', [.7, .6, 1]); return false; }
    const v = sec * (1 - P.A.def) * G.dif.dmg * (P.soft || 1); P.wax -= v; P.calm = 0; if (e && !e.dead) { if (e.el === 'sediento') { e.hp = Math.min(e.max, e.hp + e.max * .25); popup(e.x, e.y - 24, '+', [1, .3, .4]); } if (P.A.thorn) strike(e, P.W.dmg * P.A.thorn, false, 'eco'); } emit('hurt', e, v); P.inv = 1; P.hurt = .3; G.shake = .5; G.clean = false; G.cause = e ? e.T.n : null; G.causeT = G.elapsed; const a = Math.atan2(P.y - ky, P.x - kx); P.kx = Math.cos(a) * 90; P.ky = Math.sin(a) * 90;
    popup(P.x, P.y - 24, '-' + Math.round(v) + 's', [1, .35, .3]); burst(P, 14, [1, .9, .65], false, 12, 'o.,*'); punch(a, 4); G.stop = .06; UI.ouch(); SND.play('hurt'); buzz(60); G.say('hit', { p: .7, mood: 'enojo' }); return true;
  };
  const dodged = () => { if (P.told) return; P.told = 1; popup(P.x, P.y - 24, 'esquivado', [.6, .95, 1]); count('dodge', 'esquivo', 25); emit('evade'); };
  // golpe anunciado con «!»: acierta si sigues cerca; si acabas de rodar, cuenta como esquivado
  // y durante una décima todavía puedes salvarte: el dedo y la pantalla siempre llegan un poco tarde
  const blow = (e, r) => { SND.play('swing'); const d = dist(e, P); if (d < r) { if (P.roll > 0 || P.guard > 0 || e.safe > G.elapsed) G.hurt(e.T.dmg, e, e.x, e.y); else G.late.push({ e, t: .1 }); } else if (d < 60 && P.roll > -.35) dodged(); };
  // segundos que faltan para que este enemigo te golpee (null si no está atacando)
  const threat = e => {
    if (e.dead || e.stun > 0) return null; const d = dist(e, P); if (e.mk) return dist(e.mk, P) < e.mk.r + 7 ? e.mk.t : null; if (['swing', 'throw', 'under'].includes(e.st)) return e.t; if (e.st === 'aim') return 1;
    if (e.st === 'rush') return Math.max(0, d - 12) / 55; if (e.wind) return e.st === 'dash' ? e.t + Math.max(0, d - 12) / 130 : e.t; if (e.st === 'dash') return 0;
    if (e.k === 'mimico' && e.st === 'chase' && d < 34) return e.hop > 0 ? 0 : Math.max(0, e.t); return null;
  };
  // src: 'arma', 'fuego', 'poder' o 'eco' (daño que provoca otro daño y no debe encadenarse)
  function strike(e, dmg, crit, src = 'arma') {
    if (e.dead) return 0; if (e.st === 'chest') wake(e); if (e.st === 'calm' || e.st === 'stone' || e.st === 'buried') return 0;
    if (e.T.shield && e.st === 'chase' && src === 'arma') { dmg *= .2; if (!(e.clk > G.time)) { e.clk = G.time + .7; popup(e.x, e.y - 30, 'escudo', [.7, .85, 1]); SND.play('escudo'); } }
    if (e.T.ghost) dmg *= src === 'arma' ? .5 : 1.5; if (e.el && RAROS[e.el].arm) dmg *= RAROS[e.el].arm; if (e.T.boss && src !== 'arma') dmg *= .8;
    e.hp -= dmg; e.hurt = .16; if (G.fx.length < 70) popup(e.x + rnd(-3, 3), e.y - (e.T.boss ? 40 : 22), dmg < 1 ? dmg.toFixed(1) : Math.round(dmg), crit ? [1, .7, .2] : src === 'poder' ? [.85, .75, 1] : src === 'fuego' ? [1, .75, .45] : [1, 1, 1]); const sa = Math.atan2(e.y - P.y, e.x - P.x); for (let i = 0; i < (G.parts.length > 300 ? 2 : 7); i++) { const q = sa + rnd(-.6, .6), v = rnd(25, 70); part(e.x, e.y, rnd(5, 15), Math.cos(q) * v, Math.sin(q) * v * .7, rnd(-5, 20), rnd(.12, .32), pick('*+x-/\\'), pick([[1, .95, .7], [1, .7, .3]]), true); } if (G.parts.length < 350) shatter(e, 5, 1.2, sa);
    if (!e.T.boss && src !== 'eco' && e.k !== 'verdugo') { const a = Math.atan2(e.y - P.y, e.x - P.x), q = src === 'arma' ? 46 : 20; e.kx = Math.cos(a) * q; e.ky = Math.sin(a) * q; } if (e.hp <= 0) kill(e); else if (src !== 'eco') voz(e, 'ay'); return dmg;
  }
  // golpe del arma, con todo lo que le suman los favores
  function hit(e, k = 1) {
    const W = P.W; let m = k * (e.weak ? 2 : 1), c = e.weak; if (P.crit && Math.random() < P.crit) { m *= 3; c = true; } if (P.next) { m *= P.next; P.next = 0; c = true; } for (const f of P.dm) m *= f(e);
    strike(e, W.dmg * m, c, 'arma'); if (W.burn) e.burn = 2.1; if (W.stun && !e.T.boss) e.stun = Math.max(e.stun, W.stun); if (W.kb && !e.T.boss) { e.kx *= W.kb; e.ky *= W.kb; } if (W.pcr) for (const q of P.pows) if (q) q.cd -= W.pcr; emit('hit', e, c);
  }
  function kill(e) {
    e.dead = true; e.dis = .01; e.st = 'dead'; e.stun = 0; if (G.tax === e) G.tax = null; G.kills++; { const h = P.heal + (G.mod.heal || 0); if (h && !G.out) P.wax = Math.min(P.max, P.wax + h); } if (e.mk) e.mk.off = 1; count('total'); G.multi = G.multi.filter(t => G.elapsed - t < 2); if (G.multi.push(G.elapsed) >= 5) G.award('masacre'); if (e.el) count('raro'); G.award('primero'); SAVE.muertes[e.k] = (SAVE.muertes[e.k] || 0) + 1; SND.play(e.T.boss ? 'diejefe' : 'die'); voz(e, 'fin');
    shatter(e, e.T.boss ? 240 : 85, e.T.boss ? 1.5 : 1); G.stop = Math.max(G.stop, e.T.boss ? .16 : .05); if (e.T.boss) { G.slow = 1.1; G.flash = 1; G.fx.push({ k: 'ring', x: e.x, y: e.y, r: 0, max: 60, t: 0, d: .8, c: [1, .85, .5] }); }
    let v = loot(e.T.gold * (1 + (G.floor - 1) * .15)) + Math.round((e.stole || 0) * 1.5); const n = Math.min(12, Math.ceil(v / 4));
    for (let i = 0; i < n; i++) { const q = Math.ceil(v / (n - i)); v -= q; const x = e.x + rnd(-9, 9), y = e.y + rnd(-7, 7); L.items.push({ k: 'moneda', x: wallAt(x, y) ? e.x : x, y: wallAt(x, y) ? e.y : y, v: q, f: i, raw: 1, z: rnd(4, 12), vz: rnd(20, 46) }); }
    if (DIE[e.k] && !G.won) DIE[e.k](e); if (e.el) G.prize(e); emit('kill', e);
    if (e.T.boss) {
      G.marks = []; G.zones = G.zones.filter(z => z.own); if (Object.keys(FOES).every(k => !FOES[k].boss || SAVE.muertes[k])) G.award('jefes'); if (G.floor === 10 && SAVE.aj.dif === 2) G.award('dificil');
      G.shake = 1.2; SND.boss = 0; SND.play('win'); UI.boss(null); G.won = true; L.stairs.open = true; G.shots = []; L.foes.forEach(o => { if (!o.dead && o !== e) { o.hp = 0; kill(o); } });
      const nx = { 3: 4, 6: 7, 10: 11, 13: 14, 16: 17, 20: 21 }[G.floor]; if (nx && !G.rg.jefes && !SAVE.atajos.includes(nx)) { SAVE.atajos.push(nx); SAVE.atajos.sort((a, b) => a - b); UI.toast(nx === 11 ? 'Hay algo más abajo: piso 11 abierto' : nx === 21 ? 'Descenso infinito abierto' : 'Atajo abierto: piso ' + nx); } SAVE.save(); if (nx && !G.rg.jefes) G.award('jefe' + G.floor);
      P.wax = Math.min(P.max, P.wax + 40); L.stairs.arm = dist(L.stairs, P) > 15; { const free = (x, y) => [-6, 0, 6].every(o => !wallAt(x + o, y) && !wallAt(x + o, y + 8)) ? Math.min(40, ...L.cols.map(c => Math.hypot(c.x - x, c.y - y))) : -1, at = [[22, 0], [-22, 0], [26, 10], [-26, 10], [22, -10], [-22, -10], [0, 26], [32, 0], [-32, 0]].map(([x, y]) => ({ x: L.stairs.x + x, y: L.stairs.y + y })); L.door = at.find(q => free(q.x, q.y) > 15) || at.sort((a, b) => free(b.x, b.y) - free(a.x, a.y))[0]; } L.door.arm = dist(L.door, P) > 16; if (G.floor === 10 || G.floor === 20) { G.endT = G.floor === 10 ? 3 : 4; if (G.floor === 20) L.door = null; return; }
      G.say('bosswin', { force: true, mood: 'susto' }); if (G.reto) L.door = null; else G.doorT = 5;
    } else G.say('kill', { p: .35, mood: 'feliz' });
  }
  const wake = e => { if (e.st === 'chest') { e.st = 'chase'; voz(e, 'grito'); G.say(0, { text: 'Lo sabía. ¡Lo SABÍA! ¡Corre!', force: true, mood: 'susto' }); } };

  // ---------- Esquivar ----------
  G.dodge = d => {
    if (P.rcd > 0 || G.out || P.root > 0) return; for (const e of L.foes) { const h = threat(e); if (h !== null && h < .6 && dist(e, P) < 50) { e.safe = G.elapsed + h + .2; if (e.st === 'rush') { e.safe = G.elapsed + 1; e.t = Math.min(e.t, .6); } } }      // rodar un poco pronto también vale
    let x = d.x, y = d.y; if (Math.hypot(x, y) < .2) { x = IN.x; y = IN.y; } if (Math.hypot(x, y) < .2) { x = P.face; y = 0; }
    const m = Math.hypot(x, y); P.roll = .42; P.rcd = P.rc; P.dx = x / m; P.dy = y / m; P.told = 0; P.guard = 0; if (Math.abs(x) > .1) P.face = x > 0 ? 1 : -1; SND.play('rodar'); buzz(12); emit('dodge');
  };
  // ---------- Llamarada ----------
  G.blaze = free => {
    if (G.mode !== 'play' || !free && P.bcd > 0 || G.out) return; const V = P.V, r = 33 * P.blr * (free ? .85 : 1); if (!free) { P.bcd = .75; P.wax = Math.max(Math.min(P.wax, .5), P.wax - 6 * (P.Q.blaze ?? 1)); if (V.twin || P.twin) G.soon(.45, () => G.blaze(true)); }
    G.fx.push({ k: 'ring', x: P.x, y: P.y, r: 0, max: r, t: 0, d: .4, c: hex(V.c).map(c => c / 255) }); G.flash = 1; G.shake = Math.max(G.shake, .22); SND.play('blaze'); buzz(25); let n = 0;
    for (let i = 0; i < 26; i++) { const a = i / 26 * 6.28; part(P.x, P.y, 7, Math.cos(a) * rnd(40, 75), Math.sin(a) * rnd(40, 75) * .85, rnd(0, 14), rnd(.25, .55), pick('*^"+\'('), hex(V.c).map(c => c / 255 * rnd(.75, 1.1)), true); }
    for (const e of L.foes) {
      if (e.dead) continue; if (e.st === 'stuck') { n++; strike(e, 99, false, 'fuego'); P.leech = null; continue; }
      if (['under', 'hang', 'buried', 'stone'].includes(e.st) || dist(e, P) > r + e.T.w || !e.T.ghost && !los(P, e)) continue; n++; strike(e, (6 + P.W.dmg * .6) * (V.fire || 1) * (P.bdm || 1) * (free ? .6 : 1), true, 'fuego'); if (V.toxic && !e.dead) e.toxic = 4;
      if (V.freeze) e.stun = Math.max(e.stun, V.freeze * (e.T.boss ? .35 : 1)); if (e.k === 'acechador' && !e.dead) { e.st = 'flee'; e.t = 2.6; }
    }
    for (const b of L.props) if (b.brz && !b.lit && dist(b, P) < r + 8) { b.lit = true; n++; G.n.brz = 1; burst(b, 14, [1, .7, .3], true, 24, '*^+'); }
    emit('blaze', r, free); G.say(n ? 'blaze' : 'miss', { p: .3 });
  };

  // ---------- Enemigos ----------
  function think(e, dt) {
    const T = e.T, d = dist(e, P); e.t -= dt; e.cd -= dt; e.hurt -= dt; e.see = d < 95 && (e.T.ghost || los(e, P));
    e.vis += ((e.see ? 1 : 0) - e.vis) * Math.min(1, dt * 7);
    if (e.dead) { e.dis += dt * (e.T.boss ? 1.6 : 4); return; }
    if (e.see && d < G.R * .9 && !SAVE.visto[e.k] && !['chest', 'hang', 'stone', 'buried'].includes(e.st)) { if (!G.prac) { SAVE.visto[e.k] = 1; SAVE.save(); if (Object.keys(FOES).every(k => SAVE.visto[k])) G.award('bestias'); G.say(0, { text: TIPS[e.k], force: true, hold: true }); } }
    if (e.burn > 0) { e.burn -= dt; e.bt = (e.bt || 0) + dt; if (e.bt > .5) { e.bt = 0; strike(e, (1 + P.W.dmg * .25) * (P.burnk || 1), false, 'fuego'); if (e.dead) return; } if (Math.random() < dt * 14) part(e.x + rnd(-4, 4), e.y, rnd(4, 16), 0, 0, 12, .5, pick('*^\''), [1, .6, .2], true); }
    if (e.kx || e.ky) { move(e, e.kx * dt, e.ky * dt); e.kx *= Math.exp(-dt * 9); e.ky *= Math.exp(-dt * 9); if (Math.abs(e.kx) + Math.abs(e.ky) < 1) e.kx = e.ky = 0; }
    if (e.toxic > 0) { e.toxic -= dt; e.tt = (e.tt || 0) + dt; if (e.tt > .5) { e.tt = 0; strike(e, (.8 + P.W.dmg * .18) * (1 + (G.floor - 1) * .08), false, 'eco'); if (e.dead) return; } if (Math.random() < dt * 9) part(e.x + rnd(-4, 4), e.y, rnd(3, 15), 0, 0, 9, .6, pick('o.%'), [.55, 1, .35], true); }
    if (e.stun > 0) { e.stun -= dt; return; }
    if (e.el === 'ardiente' && !HID.has(e.st) && e.st !== 'idle' && !((e.ft = (e.ft || 0) - dt) > 0)) { e.ft = .55; G.zone({ k: 'fuego', x: e.x, y: e.y, r: 5.5, t: 2, dmg: 3, e }); }
    if (G.decoy && !T.boss && !HID.has(e.st) && dist(e, G.decoy) < 78 && !['idle', 'swing', 'throw', 'stuck', 'dash'].includes(e.st)) { const q = G.decoy, a = Math.atan2(q.y - e.y, q.x - e.x); if (dist(e, q) > 10) { move(e, Math.cos(a) * T.spd * dt, Math.sin(a) * T.spd * dt); e.fr += dt * T.spd * .18; } e.face = q.x > e.x ? 1 : -1; return; }
    const lit = e.see && d < G.R * .62, sneak = P.A.sneak || 1, wake0 = G.alarm > 0 || (e.see && d < 62 * sneak), f = P.wax / P.max;
    const touch = (r = T.w + 5) => { if (d < r && G.hurt(T.dmg, e, e.x, e.y)) return true; };
    switch (e.k) {
      case 'acechador': {
        if (e.st === 'idle') { if (d < 90 * sneak || G.alarm > 0 || G.elapsed > 25) { e.st = 'lurk'; e.t = rnd(3, 6); if (e.see) G.say('dark', { p: .6, mood: 'susto' }); } break; }
        if (e.st === 'lurk') {
          const ring = G.R * .82; if (d > ring + 8) go(e, T.spd * (d > 110 ? 1.35 : 1), dt); else if (d < ring - 6) go(e, T.spd * .9, dt, true);
          else { const [x, y] = toward(e); if (move(e, -y * e.side * 22 * dt, x * e.side * 22 * dt)) e.side *= -1; e.face = x > 0 ? 1 : -1; e.fr += dt * 3; }
          if (e.t < 0 && e.see) { e.st = 'aim'; e.t = P.V.warn ? 1.1 : .75; if (P.V.warn) G.say('warn', { force: true, mood: 'susto' }); }
        } else if (e.st === 'aim') { if (e.t < 0) { e.st = 'rush'; e.t = 2.4; } }
        else if (e.st === 'rush') { go(e, T.spd * (lit ? .95 : 1.7) * (1.25 - f * .35), dt); if (d < T.w + 5) { touch(); e.st = 'flee'; e.t = 1.6; } else if (e.t < 0) { e.st = 'flee'; e.t = 1.6; } }
        else { go(e, T.spd * 1.2, dt, true); if (e.t < 0) { e.st = 'lurk'; e.t = 2 + f * 5 + rnd(2); } } break;
      }
      case 'polilla': if (e.st === 'idle') { if (d < G.R * 1.5 || G.alarm > 0) e.st = 'fly'; break; }
        e.z = 9 + Math.sin(G.time * 5 + e.side) * 3; { const [x, y] = toward(e), w = Math.sin(G.time * 3.1 + e.max * e.side) * .9; e.face = x > 0 ? 1 : -1; e.fr += dt * 16; const s = T.spd * (e.t > 0 && e.back ? -1 : 1); move(e, (x - y * w) * s * dt, (y + x * w) * s * dt); if (touch(8)) { e.back = 1; e.t = 1.2; } } break;
      case 'muerto': if (e.st === 'idle') { if (wake0) e.st = 'chase'; break; } if (e.st === 'swing') { if (e.t < 0) { blow(e, 17); e.st = 'chase'; e.cd = G.prac ? 1.6 : .9; } break; } if (d < 14 && e.cd < 0) { e.st = 'swing'; e.t = G.prac ? .95 : .6; break; } if (d > 10) go(e, T.spd * (1 + (1 - e.hp / e.max) * .6), dt); break;
      case 'mimico': if (e.st === 'idle') e.st = 'chest'; if (e.st === 'chest') { if (d < 30 && !e.told) { e.told = 1; G.say('mimic', { p: P.V.warn || P.Q.see ? 1 : .5 }); } if (d < 14) wake(e); break; }
        if (e.t < 0) { e.t = .75; e.hop = .45; const [x, y] = toward(e); e.hx = x; e.hy = y; e.face = x > 0 ? 1 : -1; } if (e.hop > 0) { e.hop -= dt; e.z = Math.sin(e.hop / .45 * 3.14) * 7; move(e, e.hx * T.spd * 1.9 * dt, e.hy * T.spd * 1.9 * dt); } e.fr += dt * 6; touch(); break;
      case 'monja': if (e.st === 'idle') { if (d < 85 * sneak || G.alarm > 0) { e.st = 'hunt'; G.say('monja', { p: .8, mood: 'susto' }); } break; }
        if (e.st === 'swing') { if (e.t < 0) { blow(e, 18); e.st = 'away'; e.t = 3; } break; }
        if (e.st === 'hunt') { if (d < G.R * 1.3) G.near = 1; if (!lit) { go(e, T.spd, dt); if (d < 14) { e.st = 'swing'; e.t = .5; } } } else { if (!lit || e.t > 1.4) go(e, T.spd * 1.3, dt, true); if (e.t < 0) e.st = 'hunt'; } break;
      case 'sepulturero': if (e.st === 'idle') { if (wake0) { e.st = 'chase'; e.t = 1; } break; }
        if (e.st === 'throw') { if (e.t < 0) { const a = Math.atan2(P.y - e.y, P.x - e.x); for (const o of [-.18, .18, 0]) G.shots.push({ k: 'tierra', x: e.x, y: e.y - 2, vx: Math.cos(a + o) * 62, vy: Math.sin(a + o) * 62, t: 1.5, e }); SND.play('swing'); e.st = 'chase'; e.t = rnd(2.4, 3.6); } break; }
        if (d > 46 || !e.see) go(e, T.spd, dt); else if (d < 26) go(e, T.spd, dt, true); else e.face = P.x > e.x ? 1 : -1;
        if (e.t < 0) { if (e.see && d < 70) { e.st = 'throw'; e.t = .55; } else e.t = .5; if (L.holes.length < 6 && Math.random() < .5) L.holes.push({ x: e.x, y: e.y, t: 14 }); } touch(); break;
      case 'craneo': e.z = 8 + Math.sin(G.time * 2.4 + e.x) * 2; if (e.st === 'idle') { if (wake0) { L.foes.forEach(o => { if (o.k === e.k && o.grp === e.grp && !o.dead) { o.st = 'sing'; o.t = 7; } }); G.say('craneo', { force: true, mood: 'susto' }); } break; }
        e.fr += dt * 5; if (e.st === 'sing') { if (e.cd < 0) { e.cd = 1.1; SND.play('sing'); part(e.x, e.y, 20, rnd(-6, 6), 0, 9, 1.2, pick('dbPq'), [.8, 1, .9], true); } if (d < 60 && d > 20) go(e, T.spd * .5, dt, true); if (e.t < 0) { e.st = 'fly'; if (!(G.alarm > 0)) { G.alarm = 12; SND.play('roar'); G.shake = .5; G.say('alarm', { force: true, mood: 'enojo' }); } } } else go(e, T.spd * 1.7, dt); touch(9); break;
      case 'ladrona': if (e.st === 'idle') { if (d < 80 * sneak && G.gold > 0) e.st = 'chase'; break; }
        if (e.st === 'chase') { go(e, T.spd, dt); if (d < 9 && !(P.roll > 0) && !(P.guard > 0)) { if (G.gold < 1) { e.st = 'run'; e.t = 6; break; } e.stole = Math.ceil(G.gold * .35); G.gold -= e.stole; e.st = 'run'; e.t = 16; popup(P.x, P.y - 24, '-$' + e.stole, [1, .8, .3]); SND.play('hurt'); buzz(40); G.say('ladrona', { force: true, mood: 'enojo' }); } }
        else { if (d < 70) go(e, T.spd * .74, dt, true); if (Math.random() < dt * 5) part(e.x, e.y, 8, rnd(-8, 8), 0, 8, .6, '$', [1, .8, .3], true); if (e.t < 0) { e.dead = true; e.dis = .01; } } break;
      case 'sanguijuela': if (e.st === 'idle') { e.st = 'hang'; } if (e.st === 'hang') { e.z = 60; if (P.Q.see && Math.random() < dt * 3) part(e.x, e.y, 22, 0, 0, -26, .7, '|', [1, .9, .6], true); if (Math.random() < dt * 1.2) part(e.x, e.y, 26, 0, 0, -30, .8, '.', [1, .85, .6], true); if (d < 9 * (P.Q.see ? .6 : 1)) { e.st = 'fall'; e.z = 34; } break; }
        if (e.st === 'fall') { e.z -= 95 * dt; if (e.z <= 0) { e.z = 0; if (d < 11 && !P.leech) { e.st = 'stuck'; P.leech = e; SND.play('hurt'); buzz(50); G.say('leech', { force: true, mood: 'susto' }); } else { e.st = 'crawl'; } } break; }
        if (e.st === 'stuck') { e.x = P.x - P.face * 2; e.y = P.y + .1; e.z = 8; e.fr += dt * 5; P.wax -= dt * 3.2 * (1 - P.A.def) * G.dif.dmg; G.cause = T.n; G.causeT = G.elapsed; } else { go(e, 12, dt); if (d < 7 && !P.leech) { e.st = 'stuck'; P.leech = e; G.say('leech', { mood: 'susto' }); } } break;
      case 'recaudador': if (e.st === 'idle') { if (d < 60 && e.see) e.st = 'calm'; break; }
        if (e.st === 'calm') {                         // te sigue con la cuenta en la mano; alejarse no lo enfada, solo que se acabe el plazo
          if (d > 24) go(e, T.spd, dt); else e.face = P.x > e.x ? 1 : -1;
          if (!e.ask) { if (d <= 24) { e.ask = 1; e.t = 15; G.tax = e; e.cost = Math.min(G.gold, Math.max(5, Math.ceil(G.gold * .3))); G.say('tax', { force: true }); } }
          else if (e.t < 0) { e.mad = 1; G.tax = null; e.st = 'chase'; e.cd = .8; voz(e, 'grito'); G.say('evade', { force: true, mood: 'susto' }); } break; }
        // enfadado aún acepta el pago, con recargo
        if (d < 48 && G.gold >= 5) { if (G.tax !== e) { G.tax = e; e.cost = Math.ceil(G.gold * .45); } else e.cost = Math.min(e.cost, G.gold); } else if (G.tax === e) G.tax = null;
        if (e.st === 'swing') { if (e.t < 0) { blow(e, 18); e.st = 'tired'; e.t = 1.4; } break; }
        if (e.st === 'tired') { if (e.t < 0) e.st = 'chase'; break; }
        if (d < 15 && e.cd < 0) { e.st = 'swing'; e.t = .75; break; } if (d > 11) go(e, T.spd, dt); break;
      case 'enterrador': bossDigger(e, d, dt); break; case 'abadesa': bossAbbess(e, d, dt); break; case 'primero': bossThief(e, d, dt); break;
      default: MIND[e.k](e, d, dt, { T, lit, wake0, f, sneak, touch });
    }
  }
  G.pay = () => { const e = G.tax; if (!e) return; const c = e.cost; if (G.gold < c) return; if (c) G.award('impuesto'); G.gold -= c; e.dead = true; e.dis = .01; e.st = 'dead'; G.tax = null; SND.play('buy'); if (c && !e.mad) { P.wax = Math.min(P.max, P.wax + 25); popup(P.x, P.y - 24, '+25s', [.6, 1, .6]); } G.say(c ? 'paid' : 'poor', { force: true }); };
  // Botón de acción: pagar, ofrendar o profanar, según lo que tengas cerca
  const useText = () => {
    if (G.tax) { const q = G.tax, s = q.mad ? '' : ` (${Math.max(0, Math.ceil(q.t))} s)`; return G.gold < q.cost ? [`Pide $${q.cost} y no te alcanza`, true] : [q.mad ? `Pagar con recargo $${q.cost}` : q.cost ? `Pagar $${q.cost}${s}` : `Enseñar los bolsillos vacíos${s}`]; } const u = G.use; if (!u) return null; if (USE[u.use]) return USE[u.use].t(u);
    return u.use === 'altar' ? P.wax > 35 ? ['Ofrendar 25 s por un favor'] : ['Altar: te falta cera', true] : ['Profanar el sepulcro'];
  };
  G.act = () => {
    if (G.mode !== 'play' || G.out) return; if (G.tax) { G.pay(); return; } const u = G.use; if (!u || u.done) return; if (USE[u.use]) { if (!USE[u.use].t(u)[1]) USE[u.use].f(u); return; }
    if (u.use === 'altar') { if (P.wax <= 35) return; u.done = 1; P.wax -= 25; burst(u, 24, [1, .8, .4], true, 24, '*+^'); count('altar', 'devoto', 5); G.word = 'altar'; if (!G.ask('altar')) P.wax += 25; return; }
    u.done = 1; SND.play('boom'); G.shake = .4; count('tomb', 'profano', 5); const bad = Math.random() < .45, v = loot((bad ? 12 : 26) * (1 + (G.floor - 1) * .28));
    for (let i = 0; i < 5; i++) { const x = u.x + rnd(-9, 9), y = u.y + rnd(2, 9), w = wallAt(x, y); L.items.push({ k: 'moneda', x: w ? u.x : x, y: w ? u.y : y, v: Math.ceil(v / 5), f: i, raw: 1, z: 6, vz: rnd(25, 50) }); }
    if (bad) summon(u, 'muerto', G.floor > 4 ? 3 : 2); G.say(bad ? 'tombbad' : 'tomb', { force: true, mood: bad ? 'susto' : 'feliz' });
  };
  function bossIn(e, d) { if (e.st !== 'idle') return false; if (d < 66 && e.see) { e.st = 'walk'; e.t = 2; G.boss = e; SND.jefe = e.k; SND.boss = 1; voz(e, 'grito'); G.shake = .8; UI.boss(e.T.n, 1); G.say(e.k, { force: true, mood: 'susto' }); } return true; }
  const summon = (e, k, n) => { for (let i = 0; i < n; i++) { const a = rnd(6.28), x = e.x + Math.cos(a) * 24, y = e.y + Math.sin(a) * 20; if (wallAt(x, y) || wallAt(x + 4, y - 3)) continue; const o = foe(k, x, y); o.st = k === 'polilla' ? 'fly' : 'chase'; o.hp = o.max = Math.ceil(o.hp * .5); L.foes.push(o); burst(o, 8, [.7, .6, .5], false, 10); } };
  function bossDigger(e, d, dt) {
    if (bossIn(e, d)) return; const rage = e.hp < e.max / 2;
    if (e.st === 'walk') { if (d > 15) go(e, e.T.spd * (rage ? 1.35 : 1), dt); if (d < 23 && e.cd < 0) { e.st = 'swing'; e.t = .65; } else if (d > 38 && e.see && e.cd < 0) { e.st = 'throw'; e.t = .6; } else if (e.t < -2.2) { e.st = 'dig'; e.t = .8; e.n = rage ? 2 : 1; } }
    else if (e.st === 'swing') { if (e.t < 0) { G.shake = .35; blow(e, 27); e.cd = 1.6; e.st = 'walk'; e.t = Math.min(e.t, rnd(0, 1)); } }
    else if (e.st === 'throw') { if (e.t < 0) { const a = Math.atan2(P.y - e.y, P.x - e.x); for (const o of rage ? [-.36, -.18, 0, .18, .36] : [-.2, 0, .2]) G.shots.push({ k: 'tierra', x: e.x, y: e.y - 4, vx: Math.cos(a + o) * 66, vy: Math.sin(a + o) * 66, t: 1.6, e }); SND.play('swing'); e.cd = 2.4; e.st = 'walk'; e.t = Math.min(e.t, rnd(-1, .5)); } }
    else if (e.st === 'dig') { e.dis = clamp(1 - e.t / .8, 0, .97); if (Math.random() < .5) burst(e, 1, [.6, .45, .3], false, 6, '.:,o'); if (e.t < 0) { e.st = 'under'; e.t = 2; } }
    else if (e.st === 'under') { e.dis = 1; if (e.t > .45) { const s = 46 * dt, a = Math.atan2(P.y - e.y, P.x - e.x); if (d > 2) move(e, Math.cos(a) * s, Math.sin(a) * s); } else G.shake = Math.max(G.shake, .25); if (Math.random() < .7) burst(e, 1, [.65, .48, .3], false, 5, '.:,o%');
      if (e.t < 0) { SND.play('boom'); G.shake = 1; e.dis = 0; burst(e, 30, [.65, .48, .3], false, 20, '.:,o%#'); blow(e, 18); if (--e.n > 0) { e.st = 'dig'; e.t = .5; } else { e.st = 'tired'; e.t = 2; if (rage && L.foes.filter(o => !o.dead).length < 4) summon(e, 'muerto', 1); } } }
    else if (e.t < 0) { e.st = 'walk'; e.t = 1.6; }
  }
  function bossAbbess(e, d, dt) {
    if (bossIn(e, d)) return; const brz = L.props.some(b => b.brz && b.lit && dist(b, e) < 36), lit = brz || (e.see && d < G.R * .5); e.weak = brz;
    if (e.st === 'walk') {
      if (!lit) { go(e, e.T.spd * (G.dark > 0 ? 1 : .55), dt); if (d < 19) { e.st = 'swing'; e.t = .6; return; } }
      if (e.t < -5) { e.st = 'snuff'; e.t = 1; SND.play('dark'); }
    } else if (e.st === 'swing') { if (e.t < 0) { blow(e, 24); e.st = 'away'; e.t = 1.6; } }
    else if (e.st === 'snuff') { if (Math.random() < .6) part(e.x + rnd(-16, 16), e.y, rnd(5, 40), 0, 0, 16, .8, '~', [.6, .4, 1], true); if (e.t < 0) { L.props.forEach(b => { if (b.brz && b.lit) { b.lit = false; burst(b, 10, [.5, .5, .55], false, 24, '~*.'); } }); G.dark = e.hp < e.max / 2 ? 5.5 : 4.2; G.shake = .5; SND.play('out'); G.say('abadesa', { force: true, mood: 'susto' }); e.st = 'walk'; e.t = 1.5 + rnd(2); if (e.hp < e.max / 2) summon(e, 'polilla', 2); } }
    else { go(e, e.T.spd, dt, true); if (e.t < 0) { e.st = 'walk'; e.t = 1; } }
  }
  function bossThief(e, d, dt) {
    if (bossIn(e, d)) return; const rage = e.hp < e.max / 2;
    if (e.st === 'walk') { if (d > 40) go(e, e.T.spd, dt); else if (d < 24) go(e, e.T.spd * .8, dt, true); else { const [x, y] = toward(e); if (move(e, -y * e.side * 30 * dt, x * e.side * 30 * dt)) e.side *= -1; e.face = x > 0 ? 1 : -1; e.fr += dt * 6; }
      if (e.t < 0) { if ((e.n = (e.n || 0) + 1) > 4) { e.n = 0; e.st = 'tired'; e.t = 1; part(e.x, e.y, 20, 0, 0, 6, .8, '~', [.5, .7, .9], false); return; } e.st = e.ult = pick(['dash', 'ring', 'fan', 'dash'].filter(s => s !== e.ult)); e.t = e.st === 'ring' ? .8 : .55; e.wind = 1; } return; }
    if (e.wind) { if (Math.random() < .7) part(e.x + rnd(-7, 7), e.y, rnd(2, 20), 0, 0, 14, .4, '*', [.4, .8, 1], true); if (e.t < 0) { e.wind = 0; const a = Math.atan2(P.y - e.y, P.x - e.x);
      if (e.st === 'dash') { e.t = .4; e.hx = Math.cos(a) * 130; e.hy = Math.sin(a) * 130; e.face = e.hx > 0 ? 1 : -1; SND.play('swing'); }
      else if (e.st === 'ring') { G.fx.push({ k: 'ring', x: e.x, y: e.y, r: 0, max: 46, t: 0, d: 1, c: [.4, .75, 1], foe: e }); SND.play('blaze'); e.t = .8; }
      else { const n = rage ? 3 : 2; for (let i = -n; i <= n; i++) G.shots.push({ k: 'fuego', x: e.x, y: e.y - 2, vx: Math.cos(a + i * .3) * 52, vy: Math.sin(a + i * .3) * 52, t: 2.2, e }); SND.play('blaze'); e.t = .5; } } return; }
    if (e.st === 'dash') { move(e, e.hx * dt, e.hy * dt); e.fr += dt * 16; part(e.x, e.y, rnd(2, 18), 0, 0, 0, .3, pick('=-~'), [.4, .8, 1], true); if (d < 12) G.hurt(e.T.dmg, e, e.x, e.y); }
    if (e.t < 0) { e.st = 'walk'; e.t = rnd(.8, 1.6) * (rage ? .6 : 1); if (rage && !e.sum) { e.sum = 1; summon(e, 'ladrona', 1); summon(e, 'polilla', 3); G.say(0, { text: 'Cuando me apagué, él siguió bajando. No me preguntes más.', force: true, mood: 'triste' }); } }
  }

  // ---------- Un paso de juego ----------
  // Práctica guiada
  function practice(dt) {
    const q = G.prac, n = G.n; P.wax = Math.max(P.wax, P.max * .35); if (q.quiet) P.cd = .3; const c = { x: 155, y: 178 }, gone = () => L.foes.forEach(e => { if (!e.dead) { e.dead = true; e.dis = .01; } });
    const done = q.i < 0 || [() => P.y < 17 * TH, () => G.kills > 0, () => n.dodge > 0, () => n.block > 0, () => n.perfect > 0, () => n.brz, () => n.poder > 0, () => n.cabo > 0, () => n.cofre > 0, () => false][q.i]() || q.skip;
    if (done && !q.wait) { q.wait = q.i < 0 ? .3 : .9; if (q.i >= 0) SND.play('cabo'); }
    if (q.wait && (q.wait -= dt) <= 0) {
      q.wait = 0; q.skip = false; q.i++; n.dodge = n.block = n.perfect = 0; const s = PRACTICA[q.i], add = (o, x, y) => { const e = foe('muerto', x, y); Object.assign(e, { st: 'chase', cd: 1.5 }, o); L.foes.push(e); burst(e, 12, [.7, .6, .5], false, 14); };
      if (q.i === 1) add({ cd: 999, hp: 8, max: 8 }, c.x, c.y - 30); if (q.i === 2) { q.quiet = true; add({ hp: 999, max: 999 }, c.x, c.y - 45); }
      if (q.i === 5) { gone(); q.quiet = false; n.brz = 0; L.props.forEach(b => { if (b.brz) b.lit = false; }); } if (q.i === 6) { n.poder = 0; G.learn('rayo', 0, 1); add({ cd: 999, hp: 14, max: 14 }, c.x, c.y - 34); } if (q.i === 7) { gone(); P.wax = Math.min(P.wax, P.max * .5); L.items.push({ k: 'cabo', x: c.x - 28, y: c.y - 10 }); } if (q.i === 8) L.items.push({ k: 'cofre', x: c.x + 28, y: c.y - 14, v: 30 }); if (q.i === 9) { L.stairs.open = true; L.stairs.arm = dist(L.stairs, P) > 15; }
      UI.goal(`${q.i + 1}/${PRACTICA.length}  ${s.g}`); G.say(0, { text: s.s, force: true, hold: true });
    }
  }
  function step(dt) {
    if (G.prac) practice(dt);
    G.elapsed += dt; sayT -= dt; G.near = 0; const f0 = P.wax / P.max;
    // tutorial
    if (G.tut < TUTOR.length && G.elapsed > TUTOR[G.tut].t && !G.out && !L.foes.some(e => !e.dead && ['aim', 'rush', 'swing'].includes(e.st))) { G.say(0, { text: TUTOR[G.tut].s, force: true, hold: true }); if (++G.tut === TUTOR.length) { SAVE.tutor2 = 1; SAVE.save(); } }
    // jugador
    const m = Math.hypot(IN.x, IN.y), mv = m > .12 && !G.out && !G.leave; let hole = false; L.holes = L.holes.filter(h => (h.t -= dt) > 0); for (const h of L.holes) if (dist(h, P) < 8) hole = true;
    const wet = L.wet[(P.y / TH | 0) * LW + (P.x / TW | 0)], sp = (P.root > 0 ? 0 : P.spd) * (P.guard > 0 ? .45 : 1) * (hole ? .45 : wet ? .84 : 1) * (P.slowT > 0 ? .5 : 1) * (P.haste > 0 ? 1.4 : 1) * (G.mod.slow || 1) * Math.min(1, m), k = 1 - Math.exp(-dt * 24);
    P.vx += ((mv ? IN.x / m * sp : 0) - P.vx) * k; P.vy += ((mv ? IN.y / m * sp : 0) - P.vy) * k; move(P, (P.vx + P.kx) * dt, (P.vy + P.ky) * dt); if (P.roll > .1) { move(P, P.dx * 118 * dt, P.dy * 118 * dt); if (Math.random() < .8) part(P.x, P.y, rnd(2, 16), -P.dx * 10, -P.dy * 10, 0, .35, pick(P.trail ? '*^' : '=-~:'), P.trail ? [1, .6, .2] : [.75, .9, 1], !!P.trail); if (!((P.gh = (P.gh || 0) - dt) > 0)) { P.gh = .045; if (P.spr) G.fx.push({ k: 'ghost', x: P.x, y: P.y, s: P.spr, t: 0, d: .26 }); } if (P.trail) for (const e of L.foes) if (!e.dead && !(e.burn > 0) && !HID.has(e.st) && dist(e, P) < 11 + e.T.w * .5) { strike(e, P.W.dmg, false, 'fuego'); e.burn = 1.6; } } P.kx *= Math.exp(-dt * 8); P.ky *= Math.exp(-dt * 8);
    if (mv) { const w = P.walk | 0; P.walk += dt * 9; P.still = 0; if (Math.abs(IN.x) > .15) P.face = IN.x > 0 ? 1 : -1; if ((P.walk | 0) !== w && (P.walk | 0) % 2) { SND.play('step', wet); if (wet) { burst(P, 3, [.5, .8, .9], false, 2, '~.-'); G.fx.push({ k: 'onda', x: P.x, y: P.y, t: 0, d: .9 }); } else for (let i = 0; i < 2; i++) part(P.x - P.face * 3 + rnd(-2, 2), P.y, 1, -P.vx * .12 + rnd(-3, 3), rnd(-3, 1), rnd(4, 9), rnd(.25, .5), pick('.,:'), [.5, .45, .4], false); } } else { P.walk = 0; P.still += dt; if (P.still > 9) { P.still = 0; G.say('idle'); } }
    P.atk -= dt; P.bump = (P.bump || 0) - dt; P.inv -= dt; P.hurt -= dt; P.cd -= dt; P.bcd -= dt; P.roll -= dt; P.rcd -= dt; P.gcd -= dt; P.fury -= dt; P.haste -= dt; P.slowT -= dt; P.root -= dt; P.calm += dt; if (IN.dodge && !(P.rcd > 0 && P.rcd < .25)) { G.dodge(IN.dodge); IN.dodge = null; }      // si falta poco para recargar, el gesto espera
    if (IN.pulse) { IN.pulse = false; P.tap = .22; } P.tap -= dt;                              // un toque breve también cubre
    if ((IN.block || P.tap > 0) && !(P.roll > 0) && !G.out && (P.guard > 0 || P.gcd <= 0)) P.guard += dt; else { if (P.guard > 0) P.gcd = .2; P.guard = 0; }
    G.late = G.late.filter(h => { if (h.e.dead) return false; if (P.roll > 0) { P.told = 0; dodged(); return false; } if (P.guard > 0 || (h.t -= dt) <= 0) { if (G.hurt(h.dmg || h.e.T.dmg, h.e, h.e.x, h.e.y) && h.land && !(P.guard > 0)) h.land(); return false; } return true; });
     if (IN.blaze) { IN.blaze = false; if (!P.guard) G.blaze(); } if (IN.pow >= 0) { const i = IN.pow; IN.pow = -1; if (!P.guard) G.cast(i); }
    // cera y luz
    G.dirt -= dt; G.dark -= dt; G.alarm -= dt; if (!G.out && !G.won && !G.prac) P.wax -= dt * G.dif.drain * P.drain * (G.mod.drain || 1) * (1 + aire(G.floor - 20));
    const f = Math.max(0, P.wax / P.max); if (G.near) { G.blinkT -= dt; if (G.blinkT < 0) { G.blink = .8; G.blinkT = rnd(5, 9); } } G.blink -= dt;
    const goal = (25 + 34 * Math.sqrt(f)) * (P.V.light || 1) * (P.W.lk || 1) * (G.mod.light || 1) * P.lk * (G.dirt > 0 ? .62 : 1) * (G.dark > 0 ? .5 : 1) * (G.blink > 0 ? .5 : 1) * (G.out ? 0.02 : 1); G.born += dt; G.R += (goal - G.R) * Math.min(1, dt * 7);
    if (f < .3 && f0 >= .3) G.say('low', { force: true, mood: 'triste' }); if (f < .12 && f0 >= .12) G.say('crit', { force: true, mood: 'susto' });
    if (P.wax <= 0 && !G.out) { if (P.rev) { P.rev = 0; P.wax = P.max * .35; G.flash = 1; P.inv = 2; SND.play('win'); G.say('revive', { force: true }); } else { P.wax = 0; G.out = 2.8; SND.play('out'); buzz(200); UI.hush(); } }
    if (G.out) { G.out -= dt; if (G.out <= 0) { G.out = 0; G.finish('muerte'); return; } }
    if ((G.saveT = (G.saveT || 0) - dt) < 0) { G.saveT = 4; const v = G.prac ? 0 : Math.floor(G.gold * G.keep()); if (v !== SAVE.curso) { SAVE.curso = v; SAVE.save(); } }      // por si el móvil cierra el juego
    if (G.endT > 0) { G.endT -= dt; if (G.endT <= 0) { if (G.floor === 20) G.fondo(); else G.finish('final'); return; } } if (G.doorT > 0) { G.doorT -= dt; if (G.doorT <= 0) G.say('door', { force: true }); }
    // memoria del mapa y caminos
    if ((fT -= dt) < 0) { fT = .22; field = LEVEL.field(L, P); }
    if ((seenT -= dt) < 0) { seenT = .15; let ch = false; const px = P.x / TW | 0, py = P.y / TH | 0; for (let y = Math.max(0, py - 5); y <= Math.min(LH - 1, py + 5); y++) for (let x = Math.max(0, px - 6); x <= Math.min(LW - 1, px + 6); x++) { const i = y * LW + x; if (L.seen[i]) continue; const c = { x: (x + .5) * TW, y: (y + .6) * TH }; if (dist(c, P) < G.R * .85 && (L.t[i] ? [[0, 1], [1, 0], [-1, 0], [0, -1]].some(([a, b]) => L.seen[i + a + b * LW] && !L.t[i + a + b * LW]) : los(P, c))) { L.seen[i] = 1; L.map[i * 4 + 1] = 255; ch = true; } } if (ch) GFX.setMap(LW, LH, L.map); }
    // arma automática
    if (P.cd < 0 && !P.manso && !G.out && !P.guard && !(P.roll > 0)) {
      const W = P.W, list = near(W.rng);
      if (list.length) {
        const f0 = list[0], a = Math.atan2(f0.y - P.y, f0.x - P.x), v = P.fury > 0 ? .55 : 1; P.cd = W.rate * v; P.atk = P.atkD = Math.min(.24, W.rate * .7); P.atkA = a; P.atkW = W.all ? 6.28 : W.line || W.shot ? .4 : 2.5; P.sw = -(P.sw || 1);
        if (Math.abs(Math.cos(a)) > .3) P.face = Math.cos(a) > 0 ? 1 : -1; SND.arma(W.uid); emit('swing', a, f0);
        if (W.shot) G.shots.push({ k: 'virote', own: 1, x: P.x + Math.cos(a) * 6, y: P.y + Math.sin(a) * 6, vx: Math.cos(a) * 175, vy: Math.sin(a) * 175, t: .6, a, hit: e => { SND.golpe(W.uid); hit(e); } });
        else {
          G.fx.push({ k: 'slash', a, r: W.rng * (W.line ? .95 : .8), all: W.all, w: W.line ? .55 : 0, t: 0, d: P.atkD, c: W.c, s: P.sw }); punch(a, W.rate < .3 ? .4 : 1.1); G.stop = Math.max(G.stop, Math.min(.035, W.rate * .05)); SND.golpe(W.uid);
          (W.all ? list : W.line ? list.filter(e => { const q = Math.abs(Math.atan2(e.y - P.y, e.x - P.x) - a); return Math.min(q, 6.283 - q) < .45; }) : [f0]).forEach(e => hit(e));
        }
      }
    }
    // recoger
    const mag = G.rg.moneda ? 0 : G.won ? 400 : P.Q.mag || 0;
    L.items = L.items.filter(i => {
      if (i.sec && !L.dentro) return true;
      if (i.vz !== undefined) { i.z += i.vz * dt; i.vz -= 130 * dt; if (i.z < 0) { i.z = 0; if (Math.abs(i.vz) < 14) delete i.vz; else i.vz *= -.5; } }      // las monedas saltan y rebotan
      const d = dist(i, P); if (i.k === 'moneda') { if (mag && d < mag) { i.x += (P.x - i.x) * dt * 6; i.y += (P.y - i.y) * dt * 6; } if (d < 8) { const v = i.raw ? i.v : loot(i.v); G.gold += v; SND.play('coin'); popup(i.x, i.y - 6, '$' + v, [1, .85, .3]); emit('moneda', v); G.say('gold', { p: .1 }); return false; } }
      else if (i.k === 'cabo') { if (d < 9) { const v = 26 * (P.Q.cabo || 1); P.wax = Math.min(P.max, P.wax + v); count('cabo'); SND.play('cabo'); popup(i.x, i.y - 10, '+' + Math.round(v) + 's', [1, .95, .6]); burst(i, 10, [1, .8, .4], true, 10, '*+.'); emit('cabo'); G.say('cabo', { p: .75, mood: 'feliz' }); return false; } }
      else if (i.k === 'pergamino' || i.k === 'reliquia' || i.k === 'pagina') { if (d < 9) { G.grab(i); return false; } }
      else if (!i.open && d < 13) { i.open = 1; if (P.Q.llave) { i.v *= 1.5; P.wax = Math.min(P.max, P.wax + 8); } emit('cofre'); count('cofre'); SND.play('chest'); buzz(20); const v = loot(i.v); G.gold += v; popup(i.x, i.y - 18, '$' + v, [1, .85, .3]); burst(i, 16, [1, .8, .3], true, 14, '$*+'); G.say('gold', { p: .5, mood: 'feliz' }); } return true;
    });
    G.slowE -= dt; const ed = G.slowE > 0 ? dt * .35 : dt; L.foes.forEach(e => { think(e, e.dead ? dt : ed); const h = threat(e), now = h !== null && h < .32 && e.vis > .3; if (now && !e.now && e.k !== 'mimico') SND.play('warn'); e.now = now; const pre = !e.dead && (e.wind || PREP.has(e.st)); if (pre && !e.pre && e.vis > .3) voz(e, 've'); e.pre = pre; });
    if ((G.vozT -= dt) < 0) { G.vozT = rnd(3, 7); const l = L.foes.filter(e => !e.dead && !e.T.boss && !['hang', 'buried', 'stone'].includes(e.st) && e.vis < .4 && dist(e, P) < 125); if (l.length) voz(pick(l), 'lejos'); }      // se les oye antes de verlos
    L.foes = L.foes.filter(e => e.dis < 1.02 || (!e.dead)); if (P.leech && P.leech.dead) P.leech = null; if (G.boss) { if (!G.boss.dead) { UI.boss(G.boss.T.n, G.boss.hp / G.boss.max); SND.boss = G.boss.hp < G.boss.max / 2 ? 2 : 1; } }
    G.use = L.props.find(p => p.use && !p.done && dist(p, P) < 16) || null; UI.act(G.out ? null : useText()); if (IN.act) { IN.act = false; G.act(); if (G.mode !== 'play') return; }
    // que no se amontonen
    for (let i = 0; i < L.foes.length; i++) for (let j = i + 1; j < L.foes.length; j++) { const a = L.foes[i], b = L.foes[j]; if (a.dead || b.dead || ['chest', 'hang', 'stuck', 'under', 'stone', 'buried'].some(s => s === a.st || s === b.st)) continue; const d = dist(a, b); if (d < 9 && d > .1) { const q = (9 - d) * dt * 3, x = (a.x - b.x) / d * q, y = (a.y - b.y) / d * q; move(a, x, y); move(b, -x, -y); } }
    G.shots = G.shots.filter(s => {
      const q = s.own ? dt : ed; if (s.home) s.home(s, q); s.x += s.vx * q; s.y += s.vy * q; s.t -= q; if (s.k === 'fuego' && Math.random() < .5) part(s.x, s.y, 6, 0, 0, 5, .35, '*', [.4, .8, 1], true); if (s.tail && Math.random() < .5) part(s.x, s.y, 6, 0, 0, 0, .25, '.', s.c, true);
      if (!s.fly && wallAt(s.x, s.y)) { burst(s, 5, s.c || (s.k === 'tierra' ? [.6, .45, .3] : [.4, .8, 1]), s.k !== 'tierra', 6, '.:*'); return false; }
      if (s.own) { const e = L.foes.find(e => !e.dead && !HID.has(e.st) && !(s.seen && s.seen.has(e)) && Math.hypot(s.x - e.x, (s.y - e.y) * .8) < e.T.w + 2.5); if (e) { s.hit(e, s); if (!s.pierce) return false; (s.seen = s.seen || new Set()).add(e); } return s.t > 0; }
      if (Math.hypot(s.x - P.x, s.y - P.y) < (s.r || 7) && !(P.roll > 0)) {
        if (P.guard > 0 && P.mirror && !s.paso) { const a = Math.atan2(-s.vy, -s.vx); Object.assign(s, { own: 1, vx: Math.cos(a) * 130, vy: Math.sin(a) * 130, t: 1, home: null, hit: e => strike(e, 5 + P.W.dmg * 1.5, true, 'poder') }); SND.play('block'); popup(P.x, P.y - 24, 'devuelto', [.8, .95, 1]); return true; }
        const got = G.hurt(s.dmg ?? (s.k === 'tierra' ? s.e.T.dmg * .5 : 16), s.e, s.x, s.y); if (got && !(P.guard > 0)) { if (s.k === 'tierra') { G.dirt = 4; G.say('tierra', { force: true, mood: 'enojo' }); } if (s.land) s.land(); } return s.paso ? s.t > 0 : false;
      } return s.t > 0;
    });
    G.sys.step(dt, ed);
    // motas en el aire: luciérnagas, polvo, ceniza o brasas según el lugar
    { const q = L.th.mote; if (Math.random() < dt * q[3] * (ql > 1 ? 1 : .4)) { const a = rnd(6.28), r = rnd(12, G.R * .85); part(P.x + Math.cos(a) * r, P.y + Math.sin(a) * r, rnd(2, 26), rnd(-4, 4), rnd(-2, 2), q[2], rnd(1.6, 3.4), q[0], q[1], true); } if (L.th.water && Math.random() < dt * 1.6) { const x = P.x + rnd(-50, 50), y = P.y + rnd(-45, 45); if (L.wet[(y / TH | 0) * LW + (x / TW | 0)]) G.fx.push({ k: 'onda', x, y, t: 0, d: 1.2 }); } }
    // chispas hacia la escalera, humo, lluvia
    if (!G.out && Math.random() < dt * 9) { const c = (P.y / TH | 0) * LW + (P.x / TW | 0); let bx = 0, by = 0, b = L.down[c]; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = L.down[c + i + j * LW]; if (v >= 0 && v < b) { b = v; bx = i; by = j; } } part(P.x + P.face * 5, P.y, 16 + f * 4, bx * 17 + rnd(-3, 3), by * 13 + rnd(-2, 2), rnd(5, 12), rnd(.7, 1.3), pick('*.\'+'), P.V.l, true); }
    if (f < .28 && Math.random() < dt * 8) part(P.x + P.face * 5, P.y, 16, rnd(-3, 3), 0, rnd(9, 15), 1.3, pick('~()'), [.5, .5, .55], false);
    if (L.th === THEMES[0] || L.th.grass) { for (let i = 0; i < (ql > 1 ? 3 : 1); i++) part(P.x + rnd(-GFX.vw * .7, GFX.vw * .7), P.y + rnd(-60, 70), 60, -9, 0, -130, .46, '/', [.5, .62, .85], false); G.lightning -= dt; if (G.lightning < 0) { G.lightning = rnd(9, 20); G.bolt = SAVE.aj.parpadeo ? 1 : .3; SND.play('trueno'); G.say('storm', { p: .4 }); } }
    G.bolt = Math.max(0, (G.bolt || 0) - dt * 2.4);
    if (Math.random() < dt * .02 && !G.boss) G.say('dark', { mood: 'susto' });
    // salidas
    for (const [x, r] of [[L.stairs, 15], [L.door, 16]]) if (x && !x.arm && dist(x, P) > r) x.arm = true;      // no bajar sin querer al vencer a un jefe
    if (L.stairs.open && L.stairs.arm && dist(L.stairs, P) < 9 && !G.out && !G.leave && !(G.endT > 0)) { G.leave = .55; P.inv = 2; SND.play('stairs'); UI.act(null); }
    if (G.leave) { P.x += (L.stairs.x - P.x) * Math.min(1, dt * 9); P.y += (L.stairs.y + 2 - P.y) * Math.min(1, dt * 9); if ((G.leave -= dt) <= 0) { G.leave = 0; next(); return; } } if (L.door && L.door.arm && !G.out && G.floor !== 10 && dist(L.door, P) < 11) { SND.play('win'); G.finish('escape'); return; }
    let T = 0; for (const e of L.foes) if (!e.dead && e.vis > .3 && !['idle', 'chest', 'hang', 'calm', 'stone', 'buried'].includes(e.st)) T = Math.max(T, (1 - dist(e, P) / 90) * (e.st === 'rush' || e.st === 'aim' || e.k === 'monja' ? 1 : .6)); SND.tension += (Math.max(T, f < .25 ? .9 - f * 2 : 0) - SND.tension) * dt * 1.5;
  }

  // ---------- Dibujo ----------
  const CERA = { grumo: .95, cerero: .8, fantasma: .7, monaguillo: .45, polilla: .55, murcielago: .5, sanguijuela: .6, mano: .4, reyrata: .25, rata: .3 };      // por dónde se cuela la luz
  function drawFoe(e) {
    if (e.vis < .03 || e.st === 'hang' && e.z > 40 || e.st === 'buried') return; const up = e.k === 'mimico' && e.st !== 'chest' && S.mimico, n = up ? 'mimico' : SPR[e.k] || (e.st === 'stone' ? 'gargolaPiedra' : e.k), set = S[n], dir = +(e.face < 0), t = G.time, T = ART.T, Q = ART.F, thief = n === 'sombra' || n === 'primer'; let f, sh = 0;
    if (e.fr !== e.lf) { e.lf = e.fr; e.mt = t + .14; } const walk = t < (e.mt || 0), wind = e.wind || ['aim', 'swing', 'throw', 'cast', 'fuse', 'play'].includes(e.st), hit = e.now && wind || e.st === 'rush' || e.st === 'dash' && !e.wind || e.st === 'leap' || e.st === 'play' && (t * 3 | 0) % 2 || up && e.hop > 0, ouch = e.hurt > 0 || e.stun > .3 && !P.V.freeze;
    if (e.k === 'polilla') f = [0, 1, 2, 3, 2, 4][(e.fr * 1.4 | 0) % 6]; else if (e.k === 'mimico' && !up) f = e.st === 'chest' ? 0 : 2 + (e.fr & 1); else if (e.k === 'craneo') f = e.st === 'idle' ? 0 : [0, 1, 2, 1][(e.fr * 1.6 | 0) % 4]; else if (e.k === 'sanguijuela') f = (e.fr * 1.5 | 0) % 4; else if (e.k === 'murcielago') f = (t * 11 + e.max | 0) % 4; else if (e.st === 'stone') f = 0;
    else if (thief) f = ouch ? T.hurt : hit ? T.atk[1] : wind ? T.atk[0] : walk ? T.run[(e.fr * 2 | 0) % 8] : T.idle[(t * 3 + e.max | 0) % 4];
    else f = ouch && !e.T.boss ? Q.hurt : e.st === 'tired' ? Q.wind : hit ? Q.hit : wind ? Q.wind : walk ? Q.walk + (e.fr * 2 | 0) % 8 : Q.idle + (t * 3.2 + e.max * .37 | 0) % 4;
    if (GFX.px && !thief && set[dir].length > Q.dolor) {      // los cuadros de paso: agacharse antes de alzar el arma, estirarse al golpear y recogerse después
      const m = f === Q.wind && e.st !== 'tired' ? 1 : f === Q.hit ? 2 : f === Q.hurt ? 3 : 0; if (m !== e.am) { e.ab = e.am; e.am = m; e.a0 = t; } const d = t - e.a0;
      if (m === 1 && d < .09) f = Q.alza; else if (m === 2 && d < .1) f = Q.salta; else if (m === 3 && d < .07) f = Q.dolor; else if (!m && e.ab === 2 && d < .14 && e.st !== 'tired') f = Q.recoge;
    }
    if (hit) sh = e.face * 1.5; else if (wind) sh = -e.face * 1.2 + Math.sin(t * 50) * .35; e.spr = set[dir][f];
    const ice = e.stun > .3 && (P.V.freeze || e.ice), sc = e.sc, top = (GFX.px ? (set[0][0].fh - set[0][0].ty) / 2 : set[0][0].h * ASP) / DEN * sc, rc = e.el && RAROS[e.el].c, o = { a: e.vis * (e.al ?? 1), z: e.z, dis: e.dis, scale: sc, tint: e.hurt > 0 ? [2.6, 1.6, 1.4] : ice ? [.6, .95, 1.5] : e.toxic > 0 ? [.75, 1.25, .6] : e.weak ? [1.5, 1.2, .9] : rc ? rc.map(c => .55 + c * .65) : null };
    if (P.Q.see && e.st === 'chest') o.tint = [1.5, .6, .7];
    o.sh = !e.dead && e.st !== 'under' && e.st !== 'hang' && e.k !== 'hoyo'; o.wax = CERA[e.k] || 0; GFX.sprite(set[dir][f], e.x + sh, e.y, o); if (ql > 1 && L.th.water) GFX.sprite(set[dir][f], e.x, e.y, { mode: 2, a: e.vis, scale: sc });
    if (rc && e.vis > .4 && !e.dead) for (let i = 0; i < 3; i++) { const a = t * 2.6 + i * 2.1; GFX.glyph('*', e.x + Math.cos(a) * 7 * sc, e.y, rc, .9, true, top + 3 + Math.sin(a) * 1.6, 1.6); }
    if (e.stun > .3 && !ice && !e.dead) for (let i = 0; i < 3; i++) { const a = t * 6 + i * 2.1; GFX.glyph('+', e.x + Math.cos(a) * 5, e.y, [1, .95, .5], .9, true, top + 1 + Math.sin(a) * 1.3, 1.3); }
    const ey = S[n + 'Ojos']; if (ey && GFX.px && hit && e.dis < .3) for (const k of [1, 2]) GFX.sprite(ey[dir][ey[dir].length > 1 ? f : 0], e.x + sh - e.face * k * 1.3, e.y, { a: e.vis * (.55 - k * .17), z: (e.z || 0) + k * .35, scale: sc, tint: [1, .16, .06] });      // estela de brasa
    if (ey && e.dis < .3 && (G.time * .37 + e.max) % 1 > .05) GFX.sprite(ey[dir][ey[dir].length > 1 ? f : 0], e.x + sh, e.y, { a: e.vis, z: e.z, scale: sc, tint: e.now || e.st === 'rush' || e.st === 'chase' ? [1, .22, .12] : e.k === 'craneo' ? [.5, 1, .8] : GFX.px ? [1, .6, .16] : [1, .85, .3] });
    if ((e.now || ['aim', 'swing', 'throw', 'cast', 'fuse'].includes(e.st) || e.wind) && e.vis > .4 && e.st !== 'under' && !e.dead) {      // tenue: se prepara; rojo: ¡ahora!
      // el aviso nunca queda detrás de la barra del jefe
      const y = Math.max(e.y - top - 3 - (e.z || 0), UI.low ? G.cam.y - 6 + (UI.low - .53) * GFX.vh + 7 : -1e9) - (e.now ? Math.abs(Math.sin(t * 18)) * 2 : 0); if (e.now) for (const o of GFX.px ? [0] : [0, 1.3]) GFX.glyph('!', e.x + o, y, [1, .25, .15], 1, true, 0, GFX.px && e.T.boss ? 6 : 4.2); else GFX.glyph('.', e.x, y, [1, .8, .4], .8, true, 0, 2.4);
    }
    if (e.k === 'primero' && !e.dead) { const k = hit ? (e.face > 0 ? 0 : 8) : (e.face > 0 ? 10 : 14); GFX.sprite(S.armaAzul[k], e.x + e.face * (hit ? 7 : 0), e.y, { z: 9, ay: .5, a: e.vis, tint: [.7, 1, 1.4] }); GFX.sprite(S.velaAzul[Math.max(0, e.hp / e.max * 2.99) | 0][walk ? 1 - e.face : 1][t * 10 % 4 | 0], e.x + e.face * 4.8, e.y + .01, { z: 9.5, a: e.vis, dis: e.dis }); }
  }
  const arm = (a, d, z) => GFX.sprite(S.arma[Math.round(a / 6.2832 * 16) & 15], P.x + Math.cos(a) * d, P.y + .01, { z: z - Math.sin(a) * d * .8, ay: .5 });
  const HOLD = [[[4.8, 9], [2, 9], [3.5, 9], [4.8, 9]], ART.ladron.HOLD];      // dónde va la vela: en ASCII y en píxel (ver ladron.js)
  function drawPlayer() {
    const t = G.time, T = ART.T, d = +(P.face < 0), F = P.face, blink = P.inv > 0 && P.inv < .9 && !G.leave && (t * 14 | 0) % 2, roll = P.roll > 0, atk = P.atk > 0, q = atk ? 1 - P.atk / P.atkD : 0;
    let f; if (G.out) f = T.fall[Math.min(2, (2.8 - G.out) * 5 | 0)]; else if (roll) f = T.roll[Math.min(5, (1 - P.roll / .42) * 6 | 0)]; else if (P.hurt > .08) f = T.hurt; else if (P.guard > 0) f = T.guard; else if (atk) f = GFX.px ? T[P.sw * F > 0 ? 'baja' : 'sube'][ART.TAJOS.findIndex(c => q <= c)] : T.atk[q < .15 ? 0 : q < .6 ? 1 : 2]; else if (P.walk) f = T.run[(P.walk * 2 | 0) % 8]; else f = (t * .31) % 1 > .965 ? T.blink : T.idle[t * 3 % 4 | 0];
    P.spr = S.thief[d][f]; if (blink && SAVE.aj.parpadeo && !roll) return; const go = G.leave ? G.leave / .55 : 1, bx = P.bump > 0 ? -F * P.bump * 14 : 0, bob = P.walk && !atk ? Math.abs(Math.sin((P.walk * 2 | 0) * Math.PI / 4)) * .9 : f < 4 ? [0, .2, .4, .2][f] : 0;
    const o = { a: go, scale: .55 + .45 * go, tint: P.hurt > 0 ? [2.2, .9, .8] : null, sh: !roll || P.roll < .3, me: 1 }, held0 = !G.out && !G.leave, held = !roll && held0;
    // el arma: al hombro, barriendo o cruzada para bloquear
    const e = 1 - (1 - Math.min(1, q * 1.5)) ** 3, wa = atk ? P.atkA + (e - .5) * P.atkW * P.sw : 0, front = atk && Math.sin(wa) > -.2;
    if (held && !atk && !(P.guard > 0)) arm(F > 0 ? -2.2 : -.94, 1, 8.5 + bob); if (held && atk && !front) arm(wa, 6, 9);
    const flame = lv => GFX.sprite(S.candle[lv][F > 0 ? 0 : 2][t * 14 % 4 | 0], P.x, P.y + .01, { z: GFX.px ? 2 + lv * 1.5 : 9, wax: 1 });      // al rodar; en píxel va abrazada, detrás del ovillo
    if (roll && GFX.px && held0) flame(Math.min(2, P.wax / P.max * 3 | 0));
    GFX.sprite(P.spr, P.x + bx, P.y, o); if (ql > 1 && L.th.water) GFX.sprite(P.spr, P.x, P.y, { mode: 2 });
    if (held && front) arm(wa, 6, 9);
    if (P.guard > 0) { arm(F > 0 ? -1.2 : -1.95, 0, 6); const pf = P.guard < P.pw, w = pf ? 1 : .8 + Math.sin(t * 8) * .15; for (let i = -5; i <= 5; i++) for (const k of [0, 1, 2]) GFX.glyph('#+'[k] || (F > 0 ? ')' : '('), P.x + bx + F * (12.5 - i * i * .2 - k * 1.5), P.y - 9 + i * 1.8, pf ? [1, .95, .55] : [.5, .7, 1], w * (1 - k * .28), true, 0, 1.5); }
    if (!G.out && !G.leave) { const lv = Math.min(2, P.wax / P.max * 3 | 0), ln = P.vx > 14 ? 0 : P.vx < -14 ? 2 : 1; if (roll) { if (!GFX.px) flame(lv); } else { const [h, z] = HOLD[+GFX.px][f === T.guard ? 1 : f === T.hurt ? 2 : f > T.blink ? 3 : 0]; GFX.sprite(S.candle[lv][ln][t * 11 % 4 | 0], P.x + bx + F * h, P.y + .01, { z: z + bob, wax: 1 }); } }
  }
  function draw() {
    const sh = G.shake * (SAVE.aj.parpadeo ? 1 : .35), F = SAVE.aj.parpadeo ? 1 : .15, t = G.time, V = P.V, fl = 1 + (Math.sin(t * 11) * .025 + Math.sin(t * 27.3) * .02 + Math.sin(t * 5.1) * .025) * F;
    GFX.camera(G.cam.x + G.cam.kx + Math.sin(t * 71) * sh * 2, G.cam.y + G.cam.ky - 6 + Math.cos(t * 83) * sh * 2); GFX.begin();
    const on = o => (!o.sec || L.dentro) && Math.abs(o.x - P.x) < GFX.vw * .5 + 20 && Math.abs(o.y - P.y) < GFX.vh * .55 + 40;
    // cosas planas
    L.holes.forEach(h => GFX.sprite(S.agujero[0], h.x, h.y + 5)); GFX.sprite(S[L.stairs.open ? 'escalera' : 'tapa'][0], L.stairs.x, L.stairs.y + 6);
    G.sys.flat(t, on); for (const e of L.foes) if (e.st === 'under') { const lock = e.t < .4, n = 26; for (let i = 0; i < n; i++) { const a = i / n * 6.28 + t; GFX.glyph(lock && !GFX.px ? '!' : '.', e.x + Math.cos(a) * 18, e.y + Math.sin(a) * 18, lock ? [1, .25, .15] : [1, .7, .35], .95, true, 0, 1.6); } }
    const cast = GFX.fine() && ql > 1 && ACABADO.k.sombra;      // con el acabado nuevo la sombra la pone él
    // sombra de contacto: aleja un poco de la vela y se encoge si vuelan
    const foot = (o, k, a, z = 0) => { if (cast) return; const d = dist(o, P) || 1, m = o === P ? 0 : Math.min(2.4, d * .05); GFX.sprite(S.pie[k], o.x + (o.x - P.x) / d * m, o.y + (GFX.px ? -.6 : 1.6) + (o.y - P.y) / d * m * (GFX.px ? .5 : 1), { ay: .5, a: a * Math.max(.25, 1 - z / 40), scale: Math.max(.6, 1 - z / 60) }); };
    if (!G.leave) foot(P, P.roll > 0 ? 1 : 0, .55); for (const e of L.foes) if (on(e) && !e.dead && !['under', 'hang', 'stuck', 'buried', 'stone'].includes(e.st) && e.k !== 'hoyo') foot(e, e.T.boss && e.k !== 'primero' ? 2 : ['polilla', 'craneo', 'sanguijuela', 'murcielago', 'rata'].includes(e.k) ? 0 : e.k === 'vagoneta' ? 2 : 1, .5 * e.vis, e.z); for (const p of G.pals) foot(p, p.k === 'cuervo' || p.k === 'gato' ? 0 : 1, .45, p.z); for (const i of L.items) if (on(i) && i.k === 'cabo') foot(i, 0, .35);
    for (const x of G.fx) if (x.k === 'onda') { const q = x.t / x.d; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28, r = 1.5 + q * 9; GFX.glyph('~', x.x + Math.cos(a) * r, x.y + Math.sin(a) * r * .55, [.6, .95, 1], (1 - q) * .55, false); } }
    // en píxel, lo alto se vuelve translúcido cuando tapa al ladrón, a un enemigo a la vista o a un objeto cercano
    const tras = GFX.px ? [P, ...L.items.filter(i => dist(i, P) < G.R), ...L.foes.filter(e => !e.dead && (e.k === 'mimico' && e.st === 'chest' ? dist(e, P) < G.R : e.vis > .3 && !['hang', 'under', 'buried'].includes(e.st)))] : [];
    const vela = (p, s) => { const h = (s.fh - s.ty) / 2 / DEN, w = s.pw / 4 / DEN; if (h < 17) return 1; const k = tras.some(e => p.y - e.y > .5 && p.y - e.y < h - 3 && Math.abs(e.x - p.x) < w * .75 + 3), d = Math.min(.1, t - (p.vt ?? t)); p.vt = t; return p.va = clamp((p.va ?? 1) + (k ? -d : d) * 5, p.use || h < 26 ? .78 : .46, 1); };
    const list = []; for (const p of L.props) if (on(p)) list.push([p.y, () => { const a = S[GFX.px && p.k === 'arbol' && L.th.grass ? 'arbolOtono' : p.k], f = p.use ? +!!(p.done || p.abierta) : p.brz ? (p.lit ? (t * 9 + p.x) % 3 | 0 : 3) : p.k === 'corazon' ? +(Math.sin(t * 3) > .3) : (t * 7 + (p.f || 0)) % a.length | 0; GFX.sprite(a[f], p.x, p.y + 1, { sh: 1, a: GFX.px ? vela(p, a[f]) : 1, wax: p.k === 'corazon' ? .8 : 0 }); if (ql > 1 && L.th.water) GFX.sprite(a[f], p.x, p.y + 1, { mode: 2 }); }]);
    for (const i of L.items) if (on(i)) list.push([i.y, () => { if (i.k === 'cofre') GFX.sprite(S.cofre[0][i.open ? 1 : 0], i.x, i.y, { sh: 1 }); else { GFX.sprite(S[i.k][i.k === 'moneda' ? (t * 7 + i.f) % 4 | 0 : 0], i.x, i.y, { z: i.z || (i.k !== 'moneda' ? 1.2 + Math.sin(t * 2.6 + i.x) * .9 : 0), wax: i.k === 'cabo' ? 1 : 0 }); if ((t * .8 + i.x * .13) % 1 < .16) GFX.glyph('*', i.x + 1, i.y - 4, i.k === 'cabo' ? [1, .95, .7] : [1, .85, .35], .8, true); } }]);
    if (L.door && G.floor !== 10) list.push([L.door.y, () => GFX.sprite(S.puerta[0], L.door.x, L.door.y)]);
    for (const e of L.foes) if (on(e)) list.push([e.k === 'hoyo' ? e.y - 14 : e.y, () => drawFoe(e)]);      // el hoyo está en el suelo: todo se dibuja encima
    list.push([P.y, drawPlayer]); G.sys.list(list, t, on);
    for (const s of G.shots) list.push([s.y, () => s.k === 'tierra' ? GFX.sprite(S.tierra[0], s.x, s.y, { z: 6 }) : s.k === 'fuego' ? GFX.glyph('@', s.x, s.y, [.5, .85, 1], 1, true, 6, 2) : G.sys.shot(s, t)]);
    list.sort((a, b) => a[0] - b[0]).forEach(l => l[1]());
    for (const p of G.parts) if (GFX.px) { const q = p.life / p.max; GFX.glyph(p.ch, p.x, p.y, p.c, Math.min(1, q * 2.4), p.em, p.z, Math.max(1, p.k * Math.min(1, q * 1.5))); } else GFX.glyph(p.ch, p.x, p.y, p.c, Math.min(1, p.life / p.max * 1.6), p.em, p.z);
    for (const x of G.fx) {
      const q = x.t / x.d;
      if (x.k === 'txt') GFX.text(x.s, x.x, x.y - q * 9, x.c, 1 - q * q);
      else if (x.k === 'ghost') GFX.sprite(x.s, x.x, x.y, { a: (1 - q) * .4, tint: P.trail ? [2, .9, .3] : [.5, .9, 1.7] });
      else if (x.k === 'onda') continue; else if (G.sys.fx[x.k]) G.sys.fx[x.k](x, q, t);
      else if (x.k === 'slash') {                      // estela en media luna: brilla en el filo y se afina hacia atrás
        const w = x.w || (x.all ? 6.28 : 2.5), h = 1 - (1 - Math.min(1, q * 1.5)) ** 3, px = GFX.px, n = Math.ceil(w * 13 * (px ? Math.max(1, x.r / 15) : 1)), fade = q < .6 ? 1 : (1 - q) / .4;
        for (let i = 0; i <= n; i++) { const k = i / n; if (k > h) break; const tail = Math.max(0, 1 - (h - k) * (x.all ? 1.5 : 1.15)); if (tail < .05) continue; const a = x.a + (k - .5) * w * x.s, th = tail * (px ? Math.min(5, x.r / 5.2) * Math.min(1, .25 + (h - k) * w / .7) : 5);      // en píxel la punta se afina para que se vea el arma, y las cortas no tapan la cara
          for (let j = 0; j < th; j++) { const r = x.r + 2 - j * 1.35, c = Math.cos(a), v = Math.sin(a); GFX.glyph(GFX.px ? '#' : j ? '=+:.'[Math.min(3, j - 1)] : Math.abs(c) > .8 ? '|' : Math.abs(v) > .8 ? '-' : v * c > 0 ? '/' : '\\', P.x + c * r, P.y - 6 + v * r * .85, j ? x.c : [1, 1, .95], GFX.px ? (tail * fade > .3 ? 1 - j * .12 : .55) * Math.min(1, fade * 1.5) : tail * fade * (1 - j * .15), true, 0, GFX.px ? 3.8 - j * .3 : 1.5 - j * .12); } } }
      else if (GFX.px) { if (x.foe) { GFX.disc(4, x.x, x.y, x.r + 1, x.c, 1, .35); GFX.disc(4, x.x, x.y, x.r - 2.5, [1, 1, 1], .5, .9); } else if (x.c[0] > x.c[2] * 1.9 && !x.soft) GFX.disc(10, x.x, x.y - 2, x.r + 4, x.c, 1, q); else GFX.disc(4, x.x, x.y - 2, x.r, x.c, 1 - q * .4, q); }
      else { const n = Math.min(54, 6 + x.r * 1.5 | 0); for (let i = 0; i < n; i++) { const a = i / n * 6.28 + t; for (let j = 0; j < 5; j++) { const r = x.r - j * 2.6 + Math.sin(i * 2.4 + t * 30) * 1.3; if (r > 0) GFX.glyph('@#%*^'[j], x.x + Math.cos(a) * r, x.y - 3 + Math.sin(a) * r * .9, j > 1 ? x.c : j ? x.c.map(c => (c + 1) / 2) : [1, .97, .82], (1 - q * q * .8) * (1 - j * .16), true, 0, (2 - j * .2) * (GFX.px ? 1.5 : 1)); } } }
    }
    if (G.out) { const q = 1 - G.out / 2.8; for (let i = 0; i < 9; i++) { const a = i * .7 + 2.1 * (i % 3), r = 62 * (1 - q) + 9, ex = P.x + Math.cos(a) * r, ey = P.y - 8 + Math.sin(a) * r; if (q * 9 > i * .8) for (const o of [-1.6, 1.6]) GFX.glyph(q > .8 ? '@' : 'o', ex + o, ey, [1, .2, .12], 1, true, 0, 1.5 + q); } }
    // luces
    const iris = (.1 + .9 * Math.min(1, G.born / .9) ** 2) * (G.leave ? .12 + .88 * (G.leave / .55) ** 2 : 1);      // al llegar y al irse la luz se abre y se cierra; solo es dibujo
    const lights = [{ x: P.x, y: P.y - 1, r: Math.max(5, G.R * fl * iris) * (1 + G.flash * .35), c: V.l.map((c, i) => c * (1.75 + G.flash * 1.2) * fl * (GFX.px ? [.9, 1.02, 1.3][i] : 1)), shadow: true }], ex = [];
    for (const p of L.props) { if (p.sec && !L.dentro) continue; if (p.brz && p.lit) ex.push({ x: p.x, y: p.y, r: 42 * fl, c: [1.15, .55, .2] }); else if (p.use && p.use !== 'sepulcro' && !p.done && p.lc !== null) ex.push({ x: p.x, y: p.y, r: 26 * fl, c: p.lc || [1, .65, .3] }); else if (p.glow) ex.push({ x: p.x, y: p.y, r: 25 * fl, c: p.glow.map(c => c * .85) }); }
    for (const i of L.items) if ((i.k === 'pergamino' || i.k === 'reliquia' || i.k === 'pagina') && (!i.sec || L.dentro)) ex.push({ x: i.x, y: i.y, r: 20, c: i.k === 'reliquia' ? [1, .8, .3] : i.k === 'pagina' ? [1, .6, .75] : [.7, .4, 1.1] }); G.sys.lights(ex, fl); if (L.door) ex.push({ x: L.door.x, y: L.door.y + 2, r: 40, c: [.4, .8, 1.2] }); if (L.stairs.open) ex.push({ x: L.stairs.x, y: L.stairs.y, r: 26, c: [.32, .38, .62] });
    for (const e of L.foes) if (e.k === 'primero' && !e.dead) ex.unshift({ x: e.x, y: e.y - 1, r: 44 * fl, c: [.3, .75, 1.2] }); for (const s of G.shots) if (s.k === 'fuego') ex.push({ x: s.x, y: s.y, r: 14, c: [.3, .7, 1.1] }); for (const i of L.items) if (i.open && i.k === 'cofre') ex.push({ x: i.x, y: i.y, r: 16, c: [.7, .5, .15] });
    for (const x of G.fx) if (x.k === 'ring' && x.foe) ex.unshift({ x: x.x, y: x.y, r: x.r + 16, c: [.4, .9, 1.4] });
    lights.push(...ex.filter(on).sort((a, b) => dist(a, P) - dist(b, P)).slice(0, MAXL - 1));
    const dk = 1 - G.fade, b = G.bolt || 0, noche = GFX.px ? ESCENA.noche(L.th) : L.th.amb.map(c => c * 1.5), amb = noche.map((c, i) => c * (G.out ? .2 : 1) + b * [.5, .6, .9][i]);
    const mov = [[P.x, P.y, .75, 20], ...L.foes.filter(e => !e.dead && e.st !== 'hang' && on(e)).slice(0, 7).map(e => [e.x, e.y, .4, 11])];
    GFX.render({ time: t, bright: (.6 + SAVE.aj.brillo * .08) * dk, lights, amb, soft: ql > 1, fog: ql > 2 || ql > 1 && GFX.fine() ? { c: L.th.fog[0], d: L.th.fog[1] } : null, movers: mov, bloom: ql > 0 ? .8 : .5, hand: [P.x + P.face * HOLD[+GFX.px][0][0], P.y + 2.5] });
  }
  // Portada: la vela gigante y lo que mira desde lo oscuro
  function drawTitle() {
    const t = G.time, F = SAVE.aj.parpadeo ? 1 : .15, fl = 1 + (Math.sin(t * 9) * .03 + Math.sin(t * 23) * .025) * F, vh = GFX.vh, dim = G.mode === 'title' && !UI.open ? 1 : .32;
    GFX.camera(0, 0); GFX.begin(); const top = -vh * .53, cy = top + 48 + 53 + Math.min(16, Math.max(0, vh * .1 - 4));
    for (let i = 0; i < 7; i++) { const s = Math.sin(i * 91.7) * .5 + .5, x = (i % 2 ? 1 : -1) * (22 + s * (GFX.vw * .5 - 26)), y = top + 40 + ((i * 37) % 89) / 89 * (vh * .6), b = (t * .16 + s * 3) % 1; if (b > .1 && b < .72) for (const o of [-1.7, 1.7]) GFX.glyph(b > .68 || b < .13 ? '-' : 'o', x + o + Math.sin(t * .4 + i) * 1.5, y, i % 3 ? [1, .8, .3] : [1, .25, .15], .85, true, 0, 1.5); }
    const look = (t * .23) % 1 > .965 ? 1 : Math.sin(t * .5) > .55 ? 2 : 0, br = Math.max(0, 1 - t / 1.3); GFX.sprite(S.velon[look][t * 8 % 4 | 0], 0, cy, { fy: cy - 40, dis: br, wax: .5 }); if (!UI.open) GFX.sprite(S.titulo, 0, top + 46 + Math.sin(t * .9) * .5, { fy: top + 60, dis: Math.max(0, 1 - (t - .3) / 1.4) });
    if (Math.random() < .012) part(17, cy - 26, 0, 0, 7, 0, 3, 'o', [1, .93, .75], true);
    if (Math.random() < .25) part(rnd(-4, 4), cy - 62, 0, rnd(-5, 5), rnd(-16, -8), 0, 1.8, pick('*.\'+'), [1, .7, .3], true); for (const p of G.parts) GFX.glyph(p.ch, p.x, p.y, p.c, Math.min(1, p.life / p.max * 1.6), true);
    GFX.render({ time: t, bright: (.6 + SAVE.aj.brillo * .08) * dim, lights: [{ x: 0, y: cy - 52, r: 92 * fl, c: [1.35 * fl, 1 * fl, .62 * fl] }], amb: [.05, .045, .08], soft: false, fog: null, movers: [], bloom: 1 });
  }

  // ---------- Bucle ----------
  let last = 0, acc = 0; G.title = () => { G.mode = 'title'; G.parts = []; G.out = 0; GFX.setLevel(1, 1, new Uint8Array(4)); GFX.setMap(1, 1, new Uint8Array(4)); SND.theme = THEMES[1]; SND.tension = 0; SND.boss = 0; SND.vals = 1; };
  // nivel de dibujo: 3 máxima, 2 media, 1 ahorro. Al bajar también baja la finura de la pantalla, que es lo que más cuesta
  const level = n => { ql = n; ACABADO.set(SAVE.aj, n); const d = [2, 2, 2.5, 3][n]; if (GFX.px && GFX.maxDpr !== d) { const was = Math.min(devicePixelRatio || 1, GFX.maxDpr || 3); GFX.maxDpr = d; if (Math.min(devicePixelRatio || 1, d) !== was) GFX.resize(); } };
  G.quality = () => { level({ auto: 3, alta: 3, media: 2, ahorro: 1 }[SAVE.aj.calidad] || 3); slow = frames = 0; };
  let fn = 0, ft = 0, fw = 0; const meter = s => { fn++; ft += s; fw = Math.max(fw, s); if (ft < .5) return; UI.fps(Math.round(fn / ft), Math.round(1 / fw), ql); fn = ft = fw = 0; };
  // Límite de 60: en pantallas de 90, 120 o 144 Hz deja pasar solo los cuadros que tocan; en las de 60 no se salta ninguno
  let due = 0; const turno60 = now => { if (now < due - 4 && due - now < 40) return false; due = Math.abs(now - due) < 2 ? now + 1000 / 60 : Math.max(due + 1000 / 60, now + 8); return true; };
  G.frame = now => {
    requestAnimationFrame(G.frame); if (SAVE.aj.calidad === 'ahorro' && now - last < 31) return; if (SAVE.aj.tope && !turno60(now)) return; const raw = (now - last) / 1000; last = now; const dt = Math.min(.05, raw || .016); if (document.hidden) return; if (SAVE.aj.fps) meter(raw);
    if (SAVE.aj.calidad === 'auto' && G.mode === 'play') { frames++; if (raw > (SAVE.aj.tope ? .0245 : .021) && raw < .3) slow++; if (frames > 150) { if (slow > 70 && ql > 1) level(ql - 1); frames = slow = 0; } } G.ql = ql;
    G.time += G.mode === 'pause' ? 0 : dt; if ((acc += dt) > .05) { acc = 0; SND.tick(); }
    if (G.mode === 'title' || G.mode === 'over') { ART.work(5); G.parts = G.parts.filter(p => { p.x += p.vx * dt; p.y += p.vy * dt; return (p.life -= dt) > 0; }); if (G.mode === 'over' && !G.swap) { G.swap = 1; GFX.setLevel(1, 1, new Uint8Array(4)); GFX.setMap(1, 1, new Uint8Array(4)); G.parts = []; } drawTitle(); return; }
    G.swap = 0;
    if (G.mode === 'play') G.tick(dt);
    if (G.mode === 'play' || G.mode === 'pause') { draw(); prepara(G.leave || G.mode === 'pause' ? 6 : raw > .021 ? 1 : 2); }
  };
  G.tick = dt => {
      if (G.stop > 0) { G.stop -= dt; return; }                       // el golpe pesa: un instante congelado
      if (G.slow > 0) { G.slow -= dt; dt *= .35; }                      // cámara lenta al caer un jefe
      { const c = G.cam, k = 1 - Math.exp(-dt * 7); c.x += (P.x + P.vx * .16 - c.x) * k; c.y += (P.y + P.vy * .13 - c.y) * k; c.kx *= Math.exp(-dt * 14); c.ky *= Math.exp(-dt * 14); }
      G.fade = Math.max(0, G.fade - dt * 1.6); G.shake = Math.max(0, G.shake - dt * 2.2); G.flash = Math.max(0, G.flash - dt * 3);
      G.parts = G.parts.filter(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (!p.em && p.vz > -100) p.vz -= 60 * dt; if (p.z < 0) { p.z = 0; p.vz *= -.3; p.vx *= .5; p.vy *= .5; } return (p.life -= dt) > 0; });
      G.fx = G.fx.filter(x => { x.t += dt; if (x.k === 'ring') { x.r = x.max * Math.min(1, x.t / x.d); if (x.foe && !x.foe.dead && Math.abs(Math.hypot(x.x - P.x, x.y - P.y) - x.r) < 4 && (x.foe.T.boss || los(x, P))) G.hurt(x.dmg || 20, x.foe, x.x, x.y); } return x.t < x.d; });
      step(dt); if (G.mode === 'play') UI.hud(P.wax, P.max, G.gold, G.floor && G.cartel()); UI.tick(dt, P);
  };
  G.pause = on => { if (on && G.mode === 'play') { G.mode = 'pause'; IN.x = IN.y = 0; IN.block = false; UI.show('pausa'); } else if (!on && G.mode === 'pause') { G.mode = 'play'; IN.x = IN.y = 0; UI.hide(); } };
  // la vela habla y el juego espera
  G.hold = on => { if (on && G.mode === 'play') { G.mode = 'pause'; G.fade = 0; IN.x = IN.y = 0; IN.pulse = false; IN.block = false; UI.hud(P.wax, P.max, G.gold, G.floor && G.cartel()); } else if (!on && G.mode === 'pause') G.mode = 'play'; };
  G.threat = threat; G.kill = kill; G.foe = foe;
  // Lo que usan los archivos de poderes y enemigos
  G.api = { get P() { return P; }, get L() { return L; }, get ql() { return ql; }, IN, S, MIND, DIE, USE, HID, emit, near, dist, clamp, move, go, toward, los, wallAt, part, burst, shatter, punch, popup, strike, hit, kill, wake, voz, summon, blow, bossIn, loot, foe, dodged, count, pause, buzz, next };
  G.more = f => f(G.api); return G;
})();
