// Poderes de la partida, favores nuevos, acompañantes, encuentros y los efectos que comparten con los enemigos.
'use strict';
const PODERES = [];
GAME.more(A => {
  const { G, S, near, dist, clamp, move, los, wallAt, part, burst, punch, popup, strike, summon, loot, foe, buzz, MIND, DIE, USE, HID, emit, IN, count } = { ...A, G: GAME, S: A.S };
  const ang = (a, b) => Math.atan2(b.y - a.y, b.x - a.x), tau = Math.PI * 2, rot = (x, y, a, d) => [x + Math.cos(a) * d, y + Math.sin(a) * d];
  let later = [];
  G.soon = (t, f) => later.push({ t, f, L: A.L });                    // algo que pasa dentro de un momento, si sigues en el mismo piso
  // Charcos: queman a quien los pisa. own = tuyos
  G.zone = z => { if (G.zones.length > 40) G.zones.shift(); G.zones.push({ tk: .3, t0: z.t, s: rnd(99), ...z }); return z; };
  // Círculos que avisan y luego golpean. own = tuyos; f = lo que hacen al estallar
  G.mark = m => { m = { t0: m.t, s: rnd(9), ...m }; G.marks.push(m); return m; };
  const ring = (x, y, r, c, d = .45) => G.fx.push({ k: 'ring', x, y, r: 0, max: r, t: 0, d, c });
  // Golpe en un círculo a los enemigos
  const boom = (x, y, r, dmg, o = {}) => {
    ring(x, y, r, o.c || [1, .7, .35], .35); burst({ x, y }, o.n || 14, o.c || [1, .7, .35], true, 16, o.ch || '*#%@+'); if (!o.quiet) { SND.play('boom'); G.shake = Math.max(G.shake, .35); }
    for (const e of near(r, { x, y }, false)) { if (o.stun) e.stun = Math.max(e.stun, o.stun * (e.T.boss ? .35 : 1)); if (o.toxic) e.toxic = 4; if (o.ice) e.ice = 1; strike(e, dmg, false, o.src || 'poder'); }
  };
  const pw = k => (k * (1 + (G.floor - 1) * .16) + A.P.W.dmg * .35) * A.P.pdm, heal = v => { const P = A.P; if (G.out) return; P.wax = Math.min(P.max, P.wax + v); popup(P.x, P.y - 24, '+' + Math.round(v) + 's', [.6, 1, .6]); };
  // rayo que salta de un enemigo a otro
  const chain = (from, n, dmg, c, src) => { let at = from, hit = new Set(), pts = [[from.x, from.y - 6]]; for (let i = 0; i < n; i++) { const e = near(i ? 46 : 72, at, i < 1).find(e => !hit.has(e)); if (!e) break; hit.add(e); pts.push([e.x, e.y - 6]); at = e; } if (!hit.size) return 0; G.fx.push({ k: 'rayo', pts, t: 0, d: .32, c, x: pts[1][0], y: pts[1][1] }); for (const e of hit) { e.stun = Math.max(e.stun, e.T.boss ? 0 : .25); strike(e, dmg, false, src); } return hit.size; };
  const aim = r => { const P = A.P, e = near(r)[0]; return e ? ang(P, e) : Math.hypot(IN.x, IN.y) > .2 ? Math.atan2(IN.y, IN.x) : P.face > 0 ? 0 : Math.PI; };
  const open = (x, y) => !wallAt(x - 3.4, y) && !wallAt(x + 3.4, y) && !wallAt(x - 3.4, y - 2.4) && !wallAt(x + 3.4, y - 2.4);

  // ---------- Poderes: cd = recarga, w = cera que gastan. f devuelve false si no hay a quién ----------
  PODERES.push(
    { id: 'rayo', s: 'Rayo', i: '/\\/', n: 'Rayo de velorio', c: [.65, .85, 1], cd: 6, w: 2, d: ['Salta entre 3 enemigos.', 'Salta entre 5 enemigos y pega más.', 'Salta entre 8 y cae dos veces.'], f: (P, v) => { const go = () => chain(P, [3, 5, 8][v - 1], pw([7, 9, 10][v - 1]), [.65, .85, 1], 'poder'); const n = go(); if (n && v > 2) G.soon(.3, go); if (n) SND.play('zap'); return !!n; } },
    { id: 'mano', s: 'Mano', i: '}{', n: 'Mano espectral', c: [.5, 1, .8], cd: 6, w: 2, d: ['Agarra al enemigo más cercano, lo trae hasta ti y lo aturde.', 'Agarra a dos y aprieta más.', 'Agarra a cuatro a la vez.'], f: (P, v) => { const l = near(80).slice(0, [1, 2, 4][v - 1]); for (const e of l) { const a = ang(e, P), d = Math.max(0, dist(e, P) - 11); G.fx.push({ k: 'brazo', x: e.x, y: e.y, t: 0, d: .35, c: [.5, 1, .8] }); strike(e, pw([7, 10, 12][v - 1]), false, 'poder'); if (!e.T.boss) { e.kx = Math.cos(a) * d * 9; e.ky = Math.sin(a) * d * 9; } e.stun = Math.max(e.stun, e.T.boss ? .4 : 1.3); } return l.length > 0; } },
    { id: 'puas', s: 'Púas', i: '/|\\', n: 'Púas de hueso', c: [1, .95, .75], cd: 5, w: 2, d: ['Una fila de huesos brota hacia el enemigo más cercano.', 'Tres filas en abanico.', 'Cinco filas, más largas y que clavan al suelo.'], f: (P, v) => { const a = aim(70), m = v - 1, x = P.x, y = P.y; for (let j = -m; j <= m; j++) for (let i = 1; i <= 5 + v; i++) G.soon(i * .05, () => { const [X, Y] = rot(x, y, a + j * .38, 5 + i * 8); if (wallAt(X, Y)) return; G.fx.push({ k: 'pua', x: X, y: Y, t: 0, d: .5 }); if (i % 2) SND.play('hit'); for (const e of near(6, { x: X, y: Y }, false)) if (!(e.pua > G.time)) { e.pua = G.time + .25; if (v > 2 && !e.T.boss) e.stun = Math.max(e.stun, 1); strike(e, pw([9, 9, 11][v - 1]), false, 'poder'); } }); return true; } },
    { id: 'lapida', s: 'Lápida', i: '[+]', n: 'Lápida caída', c: [.8, .85, 1], cd: 8, w: 3, d: ['Cae una lápida sobre el enemigo más cercano y aturde.', 'Más grande y más pesada.', 'Caen tres seguidas.'], f: (P, v) => { const l = near(80); if (!l.length) return false; for (let i = 0; i < (v > 2 ? 3 : 1); i++) G.soon(i * .28 + .01, () => { const e = near(90, P, false)[i] || l[0], x = e.x, y = e.y; G.fx.push({ k: 'caida', x, y, t: 0, d: .5 }); G.mark({ x, y, r: [15, 20, 20][v - 1], t: .5, own: 1, c: [.7, .85, 1], f: m => boom(m.x, m.y, m.r, pw([16, 23, 23][v - 1]), { stun: 1.3, c: [.75, .8, .95], ch: '#%=+' }) }); }); return true; } },
    { id: 'paso', s: 'Paso', i: '>>', n: 'Paso de sombra', c: [.7, .5, 1], cd: 4, w: 1, d: ['Cruzas de golpe lo que tengas delante y lo hieres. Nada te toca.', 'Más lejos y más daño.', 'Si vences a alguien al cruzar, se recarga al momento.'], f: (P, v, q) => {
      let a = Math.hypot(IN.x, IN.y) > .2 ? Math.atan2(IN.y, IN.x) : aim(60), [x0, y0] = [P.x, P.y], go = [0, 0]; for (let i = 1; i <= [44, 56, 62][v - 1]; i += 2) { const [x, y] = rot(x0, y0, a, i); if (x < 9 || y < 9 || wallAt(x, y) && i > 30) break; if (open(x, y)) go = [x, y]; else if (i > 24) break; } if (!go[0]) return false;
      for (let i = 0; i < 8; i++) { const k = i / 8; G.fx.push({ k: 'ghost', x: x0 + (go[0] - x0) * k, y: y0 + (go[1] - y0) * k, s: P.spr, t: -k * .12, d: .34 }); } P.x = go[0]; P.y = go[1]; P.inv = Math.max(P.inv, .45); P.told = 0; let won = 0; const len = Math.hypot(go[0] - x0, go[1] - y0) || 1;
      for (const e of near(70, { x: (x0 + P.x) / 2, y: (y0 + P.y) / 2 }, false)) { const k = clamp(((e.x - x0) * (P.x - x0) + (e.y - y0) * (P.y - y0)) / len / len, 0, 1); if (Math.hypot(x0 + (P.x - x0) * k - e.x, y0 + (P.y - y0) * k - e.y) < 11 + e.T.w * .5) { strike(e, pw([9, 14, 17][v - 1]), true, 'poder'); if (e.dead) won = 1; } } if (won && v > 2) G.soon(.02, () => { q.cd = 0; }); SND.play('swing'); return true; } },
    { id: 'campana', s: 'Gong', i: '(O)', n: 'Última campanada', c: [1, .9, .5], cd: 11, w: 3, d: ['Aturde a todos los que te rodean.', 'Llega más lejos y dura más.', 'Medio piso se queda quieto, y borra los proyectiles.'], f: (P, v) => { const r = [44, 58, 84][v - 1]; ring(P.x, P.y, r, [1, .9, .5], .5); SND.play('gong'); G.shake = .4; for (const e of near(r, P, false)) { e.stun = Math.max(e.stun, [1.8, 2.5, 3.2][v - 1] * (e.T.boss ? .35 : 1)); strike(e, pw([4, 6, 9][v - 1]), false, 'poder'); } if (v > 2) G.shots = G.shots.filter(s => s.own); return true; } },
    { id: 'esbirro', s: 'Huesos', i: '(:)', n: 'Muerto de alquiler', c: [.9, .9, .7], cd: 16, w: 4, d: ['Un esqueleto pelea por ti 13 segundos.', 'Dos esqueletos.', 'Tres, y explotan al irse.'], f: (P, v) => { for (let i = 0; i < v; i++) G.pal('esbirro', { t: 13 * (P.osario ? 2 : 1), end: v > 2 }); SND.play('roar'); return true; } },
    { id: 'enjambre', s: 'Polillas', i: '}8{', n: 'Enjambre', c: [1, .8, 1], cd: 7, w: 2, d: ['Cinco polillas buscan enemigos solas.', 'Ocho polillas.', 'Doce, y envenenan.'], f: (P, v) => { for (let i = 0; i < [5, 8, 12][v - 1]; i++) G.soon(i * .05, () => moth(P.x, P.y, pw(3.4), v > 2)); return true; } },
    { id: 'arena', s: 'Arena', i: 'X', n: 'Arena lenta', c: [1, .85, .5], cd: 14, w: 3, d: ['Todo va lento menos tú, 4 segundos.', 'Dura 5,5 segundos.', 'Dura 7 y tus golpes salen más rápido.'], f: (P, v) => { G.slowE = [4, 5.5, 7][v - 1]; if (v > 2) P.fury = Math.max(P.fury, 7); ring(P.x, P.y, 80, [1, .85, .5], .7); SND.play('dark'); return true; } },
    { id: 'senuelo', s: 'Señuelo', i: '!?', n: 'Vela de mentira', c: [1, .75, .35], cd: 12, w: 3, d: ['Dejas una vela falsa: los enemigos van a por ella, y estalla.', 'Aguanta más y estalla más fuerte.', 'Estalla en llamas que siguen ardiendo.'], f: (P, v) => { G.decoy = { x: P.x, y: P.y, t: [3.5, 4.5, 5][v - 1], v }; burst(P, 12, [1, .8, .4], true); return true; } },
    { id: 'lluvia', s: 'Lluvia', i: ':::', n: 'Lluvia de cera', c: [1, .7, .35], cd: 12, w: 3, d: ['Cae cera hirviendo a tu alrededor durante 3 segundos.', 'Cae más, y más tiempo.', 'Cada gota deja fuego en el suelo.'], f: (P, v) => { G.rain = [3, 3.8, 4.4][v - 1]; G.rainv = v; G.raint = 0; return true; } },
    { id: 'costra', s: 'Costra', i: '{ }', n: 'Costra de mártir', c: [1, .92, .7], cd: 15, w: 4, d: ['El próximo golpe no te hace nada.', 'Los próximos dos golpes.', 'Los próximos tres, y al romperse quema.'], f: (P, v) => { P.shield = Math.max(P.shield, v); P.shv = v; burst(P, 20, [1, .9, .65], true, 20, 'o@%#'); SND.play('block'); return true; } },
    { id: 'mordisco', s: 'Mordisco', i: 'VvV', n: 'Mordisco', c: [1, .35, .4], cd: 9, w: 0, d: ['Muerde al enemigo más cercano y te devuelve 6 segundos.', 'Muerde a dos. 6 segundos por cada uno.', 'Muerde a tres, con más daño.'], f: (P, v) => { const l = near(48).slice(0, v); for (const e of l) { G.fx.push({ k: 'boca', x: e.x, y: e.y, t: 0, d: .3 }); strike(e, pw([9, 10, 15][v - 1]), true, 'poder'); } if (l.length) heal(l.length * 6); return l.length > 0; } },
    { id: 'cuchillas', s: 'Cuchillas', i: '+o+', n: 'Danza de cuchillos', c: [.8, .95, 1], cd: 12, w: 3, d: ['Tres cuchillos giran a tu alrededor 6 segundos.', 'Cuatro cuchillos, 8 segundos.', 'Seis cuchillos, más lejos.'], f: (P, v) => { G.orbs = { n: [3, 4, 6][v - 1], t: [6, 8, 9][v - 1], r: v > 2 ? 21 : 17, dmg: pw(4) }; SND.play('swing'); return true; } },
    { id: 'grito', s: 'Grito', i: '<O>', n: 'Grito de la vela', c: [1, .6, .8], cd: 9, w: 3, d: ['Empuja a todos lejos. Contra la pared duele más.', 'Más fuerte y más lejos.', 'Además los deja ardiendo.'], f: (P, v) => { const r = [42, 54, 66][v - 1]; ring(P.x, P.y, r, [1, .6, .8], .35); SND.play('roar'); G.shake = .5; for (const e of near(r, P, false)) { const a = ang(P, e); strike(e, pw([6, 9, 12][v - 1]), false, 'poder'); if (!e.T.boss) { e.kx = Math.cos(a) * 330; e.ky = Math.sin(a) * 330; e.stun = Math.max(e.stun, .7); const x = e.x, y = e.y; G.soon(.2, () => { if (!e.dead && Math.hypot(e.x - x, e.y - y) < 17) { strike(e, pw(7), true, 'poder'); burst(e, 10, [.9, .8, .7], false); } }); } if (v > 2) e.burn = 3; } G.shots = G.shots.filter(s => s.own); return true; } },
    { id: 'frasco', s: 'Frasco', i: '(~)', n: 'Frasco de aceite', c: [1, .5, .15], cd: 8, w: 2, d: ['Lanzas fuego que arde 4 segundos en el suelo.', 'El charco es más grande.', 'Lanzas tres.'], f: (P, v) => { const l = near(80), a0 = aim(80); for (let i = 0; i < (v > 2 ? 3 : 1); i++) { const e = l[i] || l[0], [x, y] = e ? [e.x + (l[i] ? 0 : rnd(-14, 14)), e.y + (l[i] ? 0 : rnd(-14, 14))] : rot(P.x, P.y, a0 + (i - 1) * .5, 30); G.fx.push({ k: 'tiro', x0: P.x, y0: P.y, x, y, t: 0, d: .32, ch: 'o', c: [1, .6, .2] }); G.soon(.32, () => { const r = [14, 19, 18][v - 1]; G.zone({ k: 'fuego', x, y, r, t: 4.5, dmg: pw(3), own: 1 }); boom(x, y, r, pw(5), { c: [1, .5, .15], ch: '*^%' }); }); } return true; } },
    { id: 'fosa', s: 'Fosa', i: '(@)', n: 'Fosa común', c: [.7, .4, 1], cd: 13, w: 4, d: ['Un agujero arrastra a los enemigos y luego estalla.', 'Arrastra desde más lejos.', 'Estalla con el doble de fuerza.'], f: (P, v) => { const e = near(80)[0], [x, y] = e ? [e.x, e.y] : rot(P.x, P.y, aim(80), 30); G.zone({ k: 'fosa', x, y, r: [34, 46, 52][v - 1], t: 2.2, own: 1, dmg: 0, end: z => boom(z.x, z.y, 20 + v * 2, pw([14, 18, 34][v - 1]), { stun: .8, c: [.7, .4, 1], ch: '@%#*' }) }); SND.play('dark'); return true; } },
    { id: 'doble', s: 'Doble', i: ':][:', n: 'Tu otro yo', c: [.5, .8, 1], cd: 17, w: 4, d: ['Una copia tuya pelea contigo 9 segundos.', 'Dura 12 segundos y pega tan fuerte como tú.', 'Son dos copias.'], f: (P, v) => { for (let i = 0; i < (v > 2 ? 2 : 1); i++) G.pal('doble', { t: v > 1 ? 12 : 9, k2: v > 1 ? 1 : .65 }); return true; } },
    { id: 'soborno', s: 'Soborno', i: '$$$', n: 'Lluvia de monedas', c: [1, .85, .3], cd: 5, w: 0, d: ['Tiras $5 y cada moneda pega fuerte.', 'Tiras $5, pero salen el doble de monedas.', 'Salen el triple y atraviesan.'], f: (P, v) => { if (G.gold < 5) { popup(P.x, P.y - 24, 'sin dinero', [1, .6, .5]); return false; } G.gold -= 5; const a = aim(80), n = 5 * v; for (let i = 0; i < n; i++) { const b = a + (i - (n - 1) / 2) * Math.min(.16, .9 / n); G.shots.push({ k: 'moneda', own: 1, pierce: v > 2, x: P.x, y: P.y, vx: Math.cos(b) * 130, vy: Math.sin(b) * 130, t: .55, hit: e => strike(e, pw(4.2), false, 'poder') }); } SND.play('coin'); return true; } },
    { id: 'aliento', s: 'Aliento', i: '=>>', n: 'Mal aliento', c: [1, .6, .2], cd: 7, w: 3, d: ['Un chorro de fuego hacia el enemigo más cercano.', 'Más ancho y más largo.', 'Dura el doble.'], f: (P, v) => { const a = aim(60), r = [36, 46, 50][v - 1], w = [.5, .7, .75][v - 1], go = () => { const [x, y] = [P.x, P.y]; for (let i = 0; i < 26; i++) { const b = a + rnd(-w, w), s = rnd(.5, 1) * r * 2.3; part(x, y, rnd(4, 9), Math.cos(b) * s, Math.sin(b) * s * .9, rnd(-4, 10), rnd(.25, .45), pick('*^%#@'), pick([[1, .6, .2], [1, .8, .35], [1, .4, .15]]), true); } for (const e of near(r)) { let q = Math.abs(ang(P, e) - a); q = Math.min(q, tau - q); if (q < w + .25) { strike(e, pw(6), false, 'poder'); e.burn = 2.2; } } SND.play('blaze'); }; for (let i = 0; i < (v > 2 ? 5 : 3); i++) G.soon(i * .14 + .01, go); return true; } });
  PODERES.forEach(p => { p.pow = 1; });
  const moth = (x, y, dmg, tox) => { const a = rnd(tau); G.shots.push({ k: 'polilla', own: 1, fly: 1, x, y, vx: Math.cos(a) * 60, vy: Math.sin(a) * 60, t: 3, c: [1, .85, 1], tail: 1, home: (s, dt) => { const e = near(70, s, false)[0]; if (e) { const b = ang(s, e), k = Math.min(1, dt * 7); s.vx += (Math.cos(b) * 95 - s.vx) * k; s.vy += (Math.sin(b) * 95 - s.vy) * k; } else { s.vx += rnd(-200, 200) * dt; s.vy += rnd(-200, 200) * dt; } }, hit: e => { strike(e, dmg, false, 'poder'); if (tox) e.toxic = 3; } }); };
  const powOf = id => PODERES.find(p => p.id === id);

  G.learn = (id, slot, lv = 1) => {                                   // aprender, o subir de nivel si ya lo llevas
    const P = A.P, q = P.pows.find(p => p && p.id === id), p = powOf(id); if (q) { q.lv = Math.min(3, Math.max(lv, q.lv + 1)); q.cd = 0; G.word = G.word || 'poderlv'; } else { if (slot < 0) slot = P.pows.indexOf(null); P.pows[slot < 0 ? 0 : slot] = { id, p, lv, cd: 0, max: 1 }; if (!G.hello) G.word = G.word || 'nuevo'; }
    if (G.prac) return; if (P.pows.some(q => q && q.lv > 2)) G.award('maestro'); if (P.pows.every(q => q && q.lv > 2)) G.award('dospoder'); UI.powers(P);
  };
  G.cast = i => {
    const P = A.P, q = P.pows[i]; if (!q || G.mode !== 'play' || G.out || G.leave || q.cd > 0) return; if (P.stuck) return; P.calmp = 0;
    if (q.p.f(P, q.lv, q) === false) { q.cd = .4; q.max = .4; G.say('vacio', { p: .6 }); return; }
    q.max = q.cd = q.p.cd * P.pcd / (G.mod.pcd || 1); if (P.echo && Math.random() < P.echo) { q.cd = q.max = .6; popup(P.x, P.y - 28, 'eco', [.8, .7, 1]); } if (P.relojero) P.pows.forEach(o => { if (o && o !== q) o.cd *= .5; });
    if (!G.prac) P.wax = Math.max(Math.min(P.wax, .5), P.wax - q.p.w * (P.Q.blaze ? Math.sqrt(P.Q.blaze) : 1)); G.flash = Math.max(G.flash, .35); buzz(18); G.n.poder = (G.n.poder || 0) + 1; if (!G.prac) { count('poder'); G.n.poder--; SAVE.sabe[q.id] = (SAVE.sabe[q.id] || 0) + 1; if (PODERES.every(p => SAVE.sabe[p.id])) G.award('grimorio'); }
    burst({ x: P.x, y: P.y }, 10, q.p.c, true, 16, '*+.'); emit('poder', q); G.say('poder', { p: .16 });
  };
  G.build = () => [...A.P.pows.filter(q => q).map(q => `${q.p.n} ${'I'.repeat(q.lv)}`), ...FAVORES.filter(f => G.favs[f.id]).map(f => f.n + (G.favs[f.id] > 1 ? ` x${G.favs[f.id]}` : ''))];

  // ---------- Cartas que se ofrecen ----------
  const RAR = ['', 'Común', 'Raro', 'Maldito', 'Fusión'];
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const powCard = (p, lv) => ({ ...p, pow: 1, lv, d: p.d[lv - 1], tag: lv > 1 ? `Poder, nivel ${lv}` : 'Poder nuevo', r: 5 });
  G.cards = (kind, skip = new Set()) => {
    const P = A.P, own = id => P.pows.find(q => q && q.id === id), pows = first => { const l = shuffle(PODERES.filter(p => !skip.has(p.id) && (!own(p.id) || own(p.id).lv < 3))); const up = l.filter(p => own(p.id)), nw = l.filter(p => !own(p.id)); return (P.pows.includes(null) || first ? (Math.random() < .5 ? [...up.slice(0, 1), ...nw] : [...nw.slice(0, 2), ...up, ...nw.slice(2)]) : [...up, ...nw]).map(p => powCard(p, own(p.id) ? own(p.id).lv + 1 : first && P.Q.pluma ? 2 : 1)); };
    if (kind === 'inicio') return pows(true).slice(0, 3); if (kind === 'poder') return pows().slice(0, 3);
    const has = id => G.favs[id] || 0, out = [], ok = f => has(f.id) < f.m && !skip.has(f.id) && (!f.need || f.need(P));
    const fus = shuffle(FAVORES.filter(f => f.r === 4 && ok(f) && f.de.every(has))); if (fus[0] && Math.random() < .75) out.push(fus[0]);
    if (kind === 'piso') { const l = pows(), up = l.filter(c => c.lv > 1); if (l.length && Math.random() < (P.pows.includes(null) ? .8 : .6)) out.push(up.length && Math.random() < .65 ? pick(up) : l[0]); }
    const luck = P.Q.luck || 1, bag = FAVORES.filter(f => (f.r || 1) < 4 && ok(f) && !(kind === 'raro' && (f.r || 1) < 2)).map(f => ({ f, w: f.r === 3 ? (G.floor > 1 ? 2.2 : 0) : f.r === 2 ? 5.5 * luck : 7 })).filter(q => q.w);
    while (out.length < 3 && bag.length) { let t = Math.random() * bag.reduce((a, q) => a + q.w, 0), i = 0; while (i < bag.length - 1 && (t -= bag[i].w) > 0) i++; out.push(bag.splice(i, 1)[0].f); }
    return shuffle(out).map(c => c.pow ? c : { ...c, r: c.r || 1, tag: RAR[c.r || 1] });
  };

  // ---------- Favores nuevos ----------
  const F = (id, r, n, d, m, f, o) => FAVORES.push({ id, r, n, d, m, f, ...o });
  FAVORES.find(f => f.id === 'estela').r = 2; FAVORES.find(f => f.id === 'espinas').f = P => { P.thorn += 2; };
  F('mango', 1, 'Mango de plomo', 'Tus golpes empujan más y hacen 12% más de daño.', 2, P => { P.W.kb = (P.W.kb || 1) * 1.6; P.W.dmg *= 1.12; });
  F('suela', 1, 'Suelas mudas', 'Los enemigos tardan un 25% más en notarte.', 2, P => { P.A.sneak = (P.A.sneak || 1) * .75; });
  F('goteo', 1, 'Goteo lento', 'La vela se gasta 10% más despacio.', 3, P => { P.drain *= .9; });
  F('bolsa', 1, 'Herencia', 'Cada vez que bajas de piso recibes un puñado de tesoro.', 2, (P, on) => on('floor', () => { const v = loot(8 + G.floor * 2); G.gold += v; }));
  F('desayuno', 1, 'Desayuno de cera', 'Recuperas 50 segundos ahora mismo.', 9, P => { P.wax = Math.min(P.max, P.wax + 50); }, { need: P => P.wax < P.max * .8 });
  F('manitas', 1, 'Dedos rápidos', 'Tus poderes se recargan 15% antes.', 3, P => { P.pcd *= .85; });
  F('tinta', 1, 'Tinta negra', 'Tus poderes hacen 25% más de daño.', 3, P => { P.pdm *= 1.25; });
  F('remate', 1, 'Golpe de gracia', '60% más de daño a quien le quede poca vida.', 2, P => { P.dm.push(e => e.hp < e.max * .35 ? 1.6 : 1); });
  F('primerg', 1, 'Mala educación', 'El primer golpe a cada enemigo hace el doble.', 1, P => { P.dm.push(e => e.hp >= e.max ? 2 : 1); });
  F('ventaja', 1, 'Juego sucio', '60% más de daño a los aturdidos, los que arden y los envenenados.', 2, P => { P.dm.push(e => e.stun > 0 || e.burn > 0 || e.toxic > 0 ? 1.6 : 1); });
  F('hornillo', 1, 'Hornillo', 'La llamarada hace 50% más de daño.', 2, P => { P.bdm = (P.bdm || 1) * 1.5; });
  F('manosl', 1, 'Manos largas', 'El tesoro cercano viene solo.', 1, P => { P.Q.mag = Math.max(P.Q.mag || 0, 30); }, { need: P => !P.Q.mag });
  // raros: cambian la forma de jugar
  F('chispa', 2, 'Chispazo', 'Cada cuarto golpe suelta un rayo que salta entre enemigos.', 2, (P, on) => { let n = 0; on('hit', e => { if (++n % 4 === 0) chain(e, 3, 2 + P.W.dmg * .6, [.65, .85, 1], 'eco'); }); });
  F('explosion', 2, 'Velorio explosivo', 'Los enemigos que vences estallan.', 2, (P, on) => on('kill', e => { if (!e.boomed) { const r = P.funeral ? 24 : 16; G.soon(.08, () => boom(e.x, e.y, r, 3 + P.W.dmg * .8 + G.floor * .7, { src: 'eco', quiet: 1, toxic: P.funeral, c: P.funeral ? [.5, 1, .35] : undefined })); } }));
  F('colmillo', 2, 'Colmillo ajeno', 'Uno de cada ocho golpes te devuelve 2 segundos.', 2, (P, on) => on('hit', () => { if (Math.random() < .125) heal(2); }));
  F('critico', 2, 'Ojo de cirujano', 'Un 12% de tus golpes hace el triple de daño.', 3, P => { P.crit += .12; });
  F('helada', 2, 'Aliento de cripta', 'Un 15% de tus golpes congela.', 2, (P, on) => on('hit', e => { if (!e.dead && Math.random() < .15) { e.ice = 1; e.stun = Math.max(e.stun, e.T.boss ? .4 : 1.5); } }));
  F('moho', 2, 'Moho', 'Tus golpes envenenan durante 4 segundos.', 1, (P, on) => on('hit', e => { e.toxic = 4; }));
  F('regalito', 2, 'Regalito', 'Al rodar dejas una bomba.', 1, (P, on) => on('dodge', () => { const x = P.x, y = P.y; G.mark({ x, y, r: 14, t: .7, own: 1, c: [1, .6, .3], f: m => boom(m.x, m.y, m.r, 4 + P.W.dmg * 1.2 + G.floor * .6, { src: 'eco' }) }); }));
  F('contra', 2, 'Revancha', 'Tras un bloqueo perfecto, tu siguiente golpe hace el cuádruple.', 1, (P, on) => on('perfect', () => { P.next = 4; }));
  F('espejada', 2, 'Tapa espejada', 'Lo que te lanzan y bloqueas vuelve a quien lo lanzó.', 1, P => { P.mirror = 1; });
  F('mecha2', 2, 'Mecha doble', 'Cada llamarada sale una segunda vez, gratis.', 1, P => { P.twin = 1; }, { need: P => !P.V.twin });
  F('brasas', 2, 'Suelo caliente', 'La llamarada deja fuego en el suelo.', 1, (P, on) => on('blaze', () => { const n = P.volcan ? 5 : 1; for (let i = 0; i < n; i++) { const [x, y] = n > 1 ? rot(P.x, P.y, i / n * tau, 20) : [P.x, P.y]; if (!wallAt(x, y)) G.zone({ k: 'fuego', x, y, r: n > 1 ? 12 : 17, t: 4, dmg: 2 + P.W.dmg * .4, own: 1 }); } }));
  F('gato', 2, 'Gato negro', 'Un gato te acompaña y ataca a quien se acerque.', 2, () => G.pal('gato'));
  F('cuervo', 2, 'Cuervo cleptómano', 'Un cuervo recoge el tesoro y picotea a los enemigos.', 1, () => G.pal('cuervo'));
  F('calavera', 2, 'Cráneo en órbita', 'Un cráneo gira a tu alrededor y golpea lo que toca.', 3, P => { P.orb = (P.orb || 0) + 1; });
  F('sed', 2, 'Sed de sebo', 'Al recoger un cabo, tus poderes quedan listos.', 1, (P, on) => on('cabo', () => P.pows.forEach(q => { if (q) q.cd = 0; })));
  F('banquete', 2, 'Banquete fúnebre', 'Cada 8 enemigos vencidos recuperas 15 segundos.', 2, (P, on) => { let n = 0; on('kill', () => { if (++n % 8 === 0) heal(15); }); });
  F('feliz', 2, 'Ladrón feliz', 'Abrir un cofre te devuelve 12 segundos.', 2, (P, on) => on('cofre', () => heal(12)));
  F('furia', 2, 'Rabieta', 'Cuando te golpean atacas casi el doble de rápido durante 5 segundos.', 1, (P, on) => on('hurt', () => { P.fury = 5; }));
  F('paciencia', 2, 'Sangre fría', 'Si llevas 6 segundos sin que te golpeen, haces 35% más de daño.', 2, P => { P.dm.push(() => P.calm > 6 ? 1.35 : 1); });
  F('huida', 2, 'Huida digna', 'Después de rodar corres 40% más durante 2 segundos.', 1, (P, on) => on('dodge', () => { P.haste = 2.4; }));
  F('eco', 2, 'Eco', 'Un 25% de las veces, tu poder se recarga al momento.', 2, P => { P.echo = (P.echo || 0) + .25; });
  F('parada', 2, 'Campana interior', 'El bloqueo perfecto aturde a todos los que te rodean.', 1, (P, on) => on('perfect', () => { ring(P.x, P.y, 34, [1, .95, .6]); for (const e of near(34, P, false)) e.stun = Math.max(e.stun, e.T.boss ? .6 : 1.6); }));
  F('aprendiz', 2, 'Recursos humanos', 'Un 35% de las veces que usas un poder aparece un esqueleto amigo.', 1, (P, on) => on('poder', () => { if (Math.random() < .35) G.pal('esbirro', { t: P.osario ? 16 : 8 }); }));
  F('ultima', 2, 'Última mecha', 'Una vez, al apagarte, vuelves a encenderte.', 1, P => { P.rev = 1; }, { need: P => !P.rev });
  F('nube', 2, 'Nube de polillas', 'Cada enemigo vencido suelta una polilla que busca a otro.', 2, (P, on) => on('kill', e => moth(e.x, e.y, 2 + P.W.dmg * .6, 0)));
  // malditos: mucho a cambio de algo
  F('pacto', 3, 'Pacto de sangre', 'Haces 60% más de daño. Los golpes te quitan 30% más.', 1, P => { P.W.dmg *= 1.6; P.soft = (P.soft || 1) * 1.3; });
  F('vidrio', 3, 'Vela de vidrio', 'Haces el doble de daño. La vela dura un 30% menos.', 1, P => { P.W.dmg *= 2; P.pdm *= 1.3; P.max *= .7; P.wax = Math.min(P.wax, P.max); });
  F('avaro', 3, 'Avaricia', 'Encuentras el doble de tesoro. La vela se gasta 15% más rápido.', 1, P => { P.Q.gold = (P.Q.gold || 1) * 2; P.drain *= 1.15; });
  F('reloj2', 3, 'Reloj roto', 'Tus poderes se recargan en la mitad de tiempo. La vela se gasta 20% más rápido.', 1, P => { P.pcd *= .5; P.drain *= 1.2; });
  F('corta', 3, 'Mecha cortada', 'La llamarada no gasta cera. Alumbras 15% menos.', 1, P => { P.Q.blaze = 0; P.lk *= .85; });
  F('peso', 3, 'Peso muerto', 'Los golpes te quitan 40% menos. Caminas 12% más lento.', 1, P => { P.soft = (P.soft || 1) * .6; P.spd *= .88; });
  F('hambre', 3, 'Hambre de muertos', 'Cada enemigo vencido te da 4 segundos. Los cabos dan la mitad.', 1, P => { P.heal += 4; P.Q.cabo = (P.Q.cabo || 1) * .5; });
  // fusiones: aparecen cuando ya tienes las dos partes
  F('tormenta', 4, 'Tormenta perfecta', 'Cada golpe crítico suelta un rayo enorme.', 1, (P, on) => on('hit', (e, c) => { if (c) chain(e, 6, 4 + P.W.dmg, [1, .9, .4], 'eco'); }), { de: ['chispa', 'critico'] });
  F('funeral', 4, 'Funeral tóxico', 'Las explosiones son más grandes y envenenan.', 1, P => { P.funeral = 1; }, { de: ['explosion', 'moho'] });
  F('jauria', 4, 'Jauría', 'Tus animales hacen el triple de daño y corren más.', 1, P => { P.jauria = 1; }, { de: ['gato', 'cuervo'] });
  F('invierno', 4, 'Invierno eterno', 'Un enemigo congelado recibe el doble, y al romperse congela a los demás.', 1, (P, on) => { P.dm.push(e => e.ice && e.stun > 0 ? 2 : 1); on('kill', e => { if (e.ice) { ring(e.x, e.y, 24, [.6, .9, 1]); for (const o of near(24, e, false)) if (!o.T.boss) { o.ice = 1; o.stun = Math.max(o.stun, 1.8); } } }); }, { de: ['helada', 'remate'] });
  F('volcan', 4, 'Volcán', 'La llamarada deja cinco charcos de fuego.', 1, P => { P.volcan = 1; }, { de: ['brasas', 'incendio'] });
  F('relojero', 4, 'Relojero', 'Usar un poder deja el otro a la mitad de su recarga.', 1, P => { P.relojero = 1; P.pcd *= .9; }, { de: ['manitas', 'eco'] });
  F('osario', 4, 'Osario propio', 'Dos cráneos más, y los esqueletos amigos duran el doble.', 1, P => { P.orb = (P.orb || 0) + 2; P.osario = 1; }, { de: ['calavera', 'aprendiz'] });
  F('pies2', 4, 'Pies en llamas', 'Mientras corres tras rodar, dejas un rastro de fuego.', 1, P => { P.llamas = 1; }, { de: ['huida', 'estela'] });
  F('muralla', 4, 'Muralla', 'Todo bloqueo cuenta casi como perfecto: hiere a todos alrededor.', 1, (P, on) => { P.pw += .15; on('block', () => boom(P.x, P.y, 26, 3 + P.W.dmg * 1.5, { src: 'eco', c: [.8, .9, 1], quiet: 1 })); }, { de: ['espinas', 'contra'] });

  // ---------- Acompañantes ----------
  const PAL = {
    gato: { spd: 66, r: 10, rate: .8, dmg: P => 2 + P.W.dmg * .4 + G.floor * .25 }, cuervo: { spd: 78, r: 9, rate: 1, fly: 1, dmg: P => 1.5 + P.W.dmg * .3 + G.floor * .2 },
    esbirro: { spd: 46, r: 13, rate: .75, dmg: () => pw(3.2) }, doble: { spd: 58, r: 15, rate: .7, dmg: (P, p) => P.W.dmg * p.k2 + 1 }
  };
  G.pal = (k, o = {}) => { const P = A.P; if (G.pals.length > 8) return; const p = { k, x: P.x + rnd(-9, 9), y: P.y + rnd(-3, 6), z: 0, t: 1e9, cd: rnd(.5), face: 1, fr: 0, rt: 0, s: rnd(9), ...o }; if (wallAt(p.x - 3, p.y) || wallAt(p.x + 3, p.y - 2)) { p.x = P.x; p.y = P.y; } G.pals.push(p); burst(p, 12, [.7, .85, 1], true, 16); return p; };
  function palStep(p, dt) {
    const P = A.P, K = PAL[p.k], an = p.k === 'gato' || p.k === 'cuervo'; p.t -= dt; p.cd -= dt; p.atk = (p.atk || 0) - dt; p.z = K.fly ? 13 + Math.sin(G.time * 4 + p.s) * 2 : 0;
    if (p.t <= 0) { burst(p, 16, [.8, .85, 1], true, 18); if (p.end) boom(p.x, p.y, 17, pw(8), { c: [.9, .9, .7] }); return false; }
    if ((p.rt -= dt) < 0) { p.rt = .25; const l = near(74); p.tg = l.sort((a, b) => dist(a, p) - dist(b, p))[0] || null; p.coin = p.k === 'cuervo' ? A.L.items.filter(i => i.k === 'moneda' && i.vz === undefined && dist(i, P) < 85).sort((a, b) => dist(a, p) - dist(b, p))[0] : null; }
    if (p.tg && (p.tg.dead || HID.has(p.tg.st))) p.tg = null; const goal = p.coin && A.L.items.includes(p.coin) ? p.coin : p.tg, far = dist(p, P); if (far > 95) { p.x = P.x; p.y = P.y; burst(p, 6, [.7, .85, 1], true, 10); }
    const to = goal || P, d = dist(p, to), stop = goal ? (goal === p.coin ? 2 : K.r - 2 + goal.T.w * .4) : 13; if (d > stop) { const a = ang(p, to), s = K.spd * (an && P.jauria ? 1.4 : 1) * (goal ? 1 : Math.min(1.2, d / 26)), dx = Math.cos(a) * s * dt, dy = Math.sin(a) * s * dt; if (K.fly) { p.x += dx; p.y += dy; } else move(p, dx, dy, 2.6); p.face = dx > 0 ? 1 : -1; p.fr += dt * s * .2; p.mt = G.time + .12; }
    if (goal && goal === p.coin && d < 6) { const i = p.coin, v = i.raw ? i.v : loot(i.v); A.L.items.splice(A.L.items.indexOf(i), 1); G.gold += v; SND.play('coin'); popup(p.x, p.y - 16, '$' + v, [1, .85, .3]); p.coin = null; }
    else if (goal && goal !== p.coin && d < K.r + goal.T.w * .6 && p.cd < 0) { p.cd = K.rate; p.atk = .22; p.face = goal.x > p.x ? 1 : -1; G.fx.push({ k: 'tajo', x: goal.x, y: goal.y, t: 0, d: .18, a: ang(p, goal), c: p.k === 'doble' ? [.5, .8, 1] : [1, .95, .8] }); strike(goal, K.dmg(P, p) * (an && P.jauria ? 3 : 1), false, 'eco'); }
    return true;
  }

  // ---------- Encuentros: t = texto del botón (y si está apagado), f = lo que hace ----------
  const done = u => { u.done = 1; SND.play('buy'); };
  USE.mercader = { t: () => ['Hablar con el mercader'], f: u => { if (!u.goods) { const k = 1 + (G.floor - 1) * .22, c = G.cards('poder')[0], v = G.cards('raro').find(f => f.r === 2), m = G.cards('raro').find(f => f.r === 3); u.goods = [{ n: 'Cirio de segunda mano', d: 'Recuperas 60 segundos de cera.', p: 18 * k, f: () => heal(60) }, c && { n: c.n, d: c.d, tag: c.tag, p: (c.lv > 1 ? 42 : 30) * k, c }, v && { n: v.n, d: v.d, tag: v.tag, p: 38 * k, c: v }, m && Math.random() < .6 && { n: m.n, d: m.d, tag: m.tag, p: 22 * k, c: m }].filter(g => g); u.goods.forEach(g => { g.p = Math.round(g.p * G.dif.gold); }); } G.shop = u; G.say('mercader', { p: .7 }); A.pause('mercader'); } };
  G.buy = i => { const u = G.shop, g = u && u.goods[i], P = A.P; if (!g || g.sold || G.gold < g.p) return false; G.gold -= g.p; g.sold = 1; SND.play('buy'); if (g.f) g.f(); else { const keep = G.shop; G.offer = [g.c]; G.shop = null; G.choose(0); if (!G.swap2) { G.shop = keep; A.pause('mercader'); } } return true; };
  G.leaveShop = () => { const u = G.shop; G.shop = null; if (u && u.goods.every(g => g.sold)) u.done = 1; G.mode = 'play'; UI.hide(); G.say('tienda', { p: .5 }); };
  const wish = () => Math.round((8 + G.floor * 2) * G.dif.gold);
  USE.pozo = { t: () => G.gold < wish() ? [`Pozo: necesitas $${wish()}`, true] : [`Tirar $${wish()} y pedir un deseo`], f: u => { G.gold -= wish(); done(u); count('pozo'); burst(u, 16, [.4, .85, 1], true, 26, 'o~*'); const q = Math.random(); if (q < .36) { heal(45); G.say('pozobien', { force: true, mood: 'feliz' }); } else if (q < .58) { G.word = 'pozobien'; G.ask('raro'); } else if (q < .78) { coins(u, loot(wish() * 2.6)); G.say('pozobien', { force: true, mood: 'feliz' }); } else { summon(u, pick(['rata', 'murcielago', 'muerto']), 3); G.say('pozomal', { force: true, mood: 'susto' }); } } };
  USE.atril = { t: () => A.P.wax > 32 ? ['Leer el libro: 20 s de cera por un poder'] : ['Libro: te falta cera', true], f: u => { done(u); A.P.wax -= 20; burst(u, 22, [.75, .45, 1], true, 26, '*?+%'); G.word = 'atril'; G.ask('poder'); } };
  USE.espejo = { t: () => ['Mirarte en el espejo'], f: u => { done(u); SND.play('dark'); burst(u, 26, [.6, .85, 1], true, 26, '/\\*+'); G.shake = .4; const P = A.P, e = foe('reflejo', u.x, u.y + 9); e.st = 'chase'; e.cd = 1; if (wallAt(e.x, e.y)) { e.x = P.x; e.y = P.y - 8; } A.L.foes.push(e); G.say('espejo', { force: true, mood: 'susto' }); } };
  USE.jaula = { t: () => ['Abrir la jaula: el ruido despertará a alguien'], f: u => { done(u); G.pal('gato'); G.award('gato'); G.alarm = Math.max(G.alarm, 5); SND.play('block'); G.say('jaula', { force: true, mood: 'feliz' }); } };
  USE.tahur = { t: () => G.gold < 6 ? ['El tahúr solo juega con dinero', true] : [`Apostar $${Math.ceil(G.gold / 2)} a doble o nada`], f: u => { done(u); const v = Math.ceil(G.gold / 2), win = Math.random() < .52; G.gold -= v; popup(u.x, u.y - 30, `${win ? 6 : 1} - ${win ? 2 : 5}`, [1, 1, 1]); if (win) { coins(u, v * 2); count('tahur'); } G.say(win ? 'tahurgana' : 'tahurpierde', { force: true, mood: win ? 'feliz' : 'enojo' }); } };
  const coins = (u, v) => { const n = Math.min(12, v); for (let i = 0; i < n; i++) { const q = Math.ceil(v / (n - i)), x = u.x + rnd(-9, 9), y = u.y + rnd(2, 10), w = wallAt(x, y); v -= q; A.L.items.push({ k: 'moneda', x: w ? u.x : x, y: w ? u.y : y, v: q, f: i, raw: 1, z: 8, vz: rnd(25, 55) }); } };
  G.grab = i => { if (i.k === 'pergamino') { SND.play('chest'); burst(i, 18, [.75, .45, 1], true, 20, '*?+'); G.word = 'pergamino'; G.ask('poder'); return; } const v = loot(i.v); G.gold += v; popup(i.x, i.y - 10, '$' + v, [1, .85, .3]); G.relic = 1; G.alarm = 12; SND.play('roar'); G.shake = .7; burst(i, 24, [1, .8, .3], true, 20, '$*+'); G.say('reliquia', { force: true, mood: 'susto' }); };
  G.prize = e => { burst(e, 26, RAROS[e.el].c, true, 26, '*+$'); const k = Math.random(); if (k < .6) A.L.items.push({ k: k < .28 ? 'pergamino' : 'cabo', x: e.x, y: e.y }); if (e.el === 'inestable') { e.boomed = 1; G.mark({ x: e.x, y: e.y, r: 18, t: .9, dmg: 16, e: { ...e, mk: null }, both: 1 }); } G.say('raro', { p: .6, mood: 'feliz' }); };

  // ---------- Paso: charcos, círculos, acompañantes, pinchos, recargas ----------
  const PINCHO = { T: { n: 'Un suelo con pinchos', dmg: 9 }, dead: true };
  const sys = G.sys = {
    step(dt, ed) {
      const P = A.P, L = A.L; later = later.filter(q => q.L === L && ((q.t -= dt) > 0 || (q.f(), false)));
      for (const q of P.pows) if (q) q.cd -= dt;
      if (G.out) return; G.pals = G.pals.filter(p => palStep(p, dt));
      // charcos
      G.zones = G.zones.filter(z => {
        z.t -= z.own ? dt : ed; if (z.t <= 0) { if (z.end) z.end(z); return false; } if (Math.random() < dt * z.r * .5) { const a = rnd(tau), d = rnd(z.r); part(z.x + Math.cos(a) * d, z.y + Math.sin(a) * d * .8, 1, 0, 0, rnd(8, 18), rnd(.3, .6), pick('*^\''), z.k === 'fosa' ? [.7, .4, 1] : z.own ? [1, .7, .3] : [1, .45, .15], true); }
        if (z.k === 'fosa') { for (const e of near(z.r, z, false)) if (!e.T.boss && dist(e, z) > 4) { const a = ang(e, z); move(e, Math.cos(a) * 62 * dt, Math.sin(a) * 62 * dt); e.stun = Math.max(e.stun, .12); } return true; }
        if ((z.tk -= dt) > 0) return true; z.tk = .45; if (z.own) for (const e of near(z.r - 2, z, false)) { strike(e, z.dmg, false, 'eco'); e.burn = Math.max(e.burn, .6); }
        else if (dist(z, P) < z.r && !(P.roll > 0) && !(P.inv > 0)) { const v = z.dmg * .45 * (1 - P.A.def) * G.dif.dmg * (P.soft || 1); P.wax -= v; popup(P.x, P.y - 20, '-' + Math.max(1, Math.round(v)) + 's', [1, .55, .3]); G.cause = z.e ? z.e.T.n : 'El fuego'; G.causeT = G.elapsed; G.clean = false; P.hurt = .12; } return true;
      });
      // círculos
      G.marks = G.marks.filter(m => {
        if (m.off || m.e && m.e.dead && !m.both) return false; m.t -= m.own ? dt : ed; if (m.t > 0) return true; if (m.e) m.e.mk = null; if (m.own) { m.f(m); return false; }
        SND.play('boom'); G.shake = Math.max(G.shake, .35); burst(m, 18, m.c || [1, .6, .3], true, 18, '*#%@'); const d = dist(m, P); let got = false; if (d < m.r + 2) { if (P.roll > 0) got = G.hurt(m.dmg, m.e, m.x, m.y); else if (P.guard > 0) got = G.hurt(m.dmg, m.e, m.x, m.y); else G.late.push({ e: m.e.dead ? { ...m.e, dead: false } : m.e, dmg: m.dmg, t: .08, land: m.land }); } else if (d < m.r + 14 && P.roll > -.3) A.dodged(); if (m.both) for (const e of near(m.r, m, false)) if (e !== m.e) strike(e, m.dmg * 1.2, false, 'eco'); if (m.f) m.f(m, got); return false;
      });
      // vela falsa, lluvia y cosas que giran
      const q = G.decoy; if (q && (q.t -= dt) <= 0) { G.decoy = null; boom(q.x, q.y, 18 + q.v * 4, pw([12, 18, 22][q.v - 1]), { c: [1, .7, .3] }); if (q.v > 2) G.zone({ k: 'fuego', x: q.x, y: q.y, r: 20, t: 4, dmg: pw(3), own: 1 }); }
      if (G.rain > 0) { G.rain -= dt; if ((G.raint -= dt) < 0) { G.raint = G.rainv > 1 ? .085 : .12; const l = near(56, P, false), e = l.length && Math.random() < .6 ? pick(l) : null, a = rnd(tau), d = rnd(8, 48), x = e ? e.x + rnd(-5, 5) : P.x + Math.cos(a) * d, y = e ? e.y + rnd(-5, 5) : P.y + Math.sin(a) * d * .8; if (!wallAt(x, y)) { G.fx.push({ k: 'gota', x, y, t: 0, d: .3 }); const v = G.rainv; G.soon(.3, () => { for (const e of near(7, { x, y }, false)) strike(e, pw(4.2), false, 'poder'); burst({ x, y }, 4, [1, .8, .45], true, 4, '*.\''); if (v > 2 && Math.random() < .4) G.zone({ k: 'fuego', x, y, r: 7, t: 2, dmg: pw(2), own: 1 }); }); } } }
      const o = G.orbs; if (o && (o.t -= dt) <= 0) G.orbs = null; for (const [n, r, dmg, k] of [o && [o.n, o.r, o.dmg, 5], P.orb && [P.orb, 24, 2 + P.W.dmg * .5 + G.floor * .3, 3.2]].filter(q => q)) for (let i = 0; i < n; i++) { const a = G.time * k + i / n * tau, at = { x: P.x + Math.cos(a) * r, y: P.y + Math.sin(a) * r * .85 }; for (const e of near(4, at, false)) if (!(e['o' + k] > G.time)) { e['o' + k] = G.time + .4; strike(e, dmg, false, 'eco'); } }
      if (P.llamas && P.haste > 0 && Math.hypot(P.vx, P.vy) > 12 && !((P.lt = (P.lt || 0) - dt) > 0)) { P.lt = .12; G.zone({ k: 'fuego', x: P.x, y: P.y, r: 6.5, t: 2.2, dmg: 2 + P.W.dmg * .35, own: 1 }); }
      if (P.slowT > 0 && Math.random() < dt * 10) part(P.x + rnd(-5, 5), P.y, rnd(2, 16), 0, 0, 0, .4, pick('#x%'), [.9, .9, 1], false);
      // pinchos: avisan, suben y bajan
      if (L.traps) for (const s of L.traps) { const was = s.up; s.t += dt; const c = s.t % 3.1; s.up = c > 2.35; s.w = c > 1.75 && !s.up; if (!s.up) continue; if (!was && dist(s, P) < 60) SND.play('swing'); if (Math.abs(s.x - P.x) < 6.5 && Math.abs(s.y + 1 - P.y) < 6) G.hurt(9, PINCHO, s.x, s.y); if (!was) for (const e of near(5, s, false)) if (!e.z && !e.T.boss) strike(e, 4 + G.floor, false, 'eco'); }
    },
    // ---------- Dibujo ----------
    flat(t, on) {
      const L = A.L; if (L.traps) for (const s of L.traps) if (on(s)) { GFX.sprite(S.pinchos[s.up ? 1 : 0], s.x, s.y + 4); if (s.w) for (let i = -1; i < 2; i++) GFX.glyph('^', s.x + i * 3, s.y + 2, [1, .45, .25], .9, true, 1, 1.4); }
      for (const z of G.zones) if (on(z)) { const n = Math.min(70, z.r * z.r * .2 + 6 | 0), a0 = Math.min(1, z.t * 1.5, (z.t0 - z.t) * 5 + .2); for (let i = 0; i < n; i++) { const a = i * 2.4 + z.s + (z.k === 'fosa' ? t * 5 + i * .05 : 0), d = Math.sqrt((i + .5) / n) * z.r * (z.k === 'fosa' ? 1 - (t * .9 + i * .13) % 1 * .6 : 1), f = Math.sin(t * 9 + i * 1.7); GFX.glyph(z.k === 'fosa' ? '@*%o'[i & 3] : '^*"\'%'[(i + (t * 8 | 0)) % 5], z.x + Math.cos(a) * d, z.y + Math.sin(a) * d * .8, z.k === 'fosa' ? [.65, .35 + f * .1, 1] : z.own ? [1, .72 + f * .15, .25] : [1, .38 + f * .14, .12], a0 * (.6 + f * .3), true, 0, 1.25); } }
      for (const m of G.marks) if (on(m)) { const lock = !m.own && m.t < .35, c = m.own ? m.c || [1, .8, .4] : lock ? [1, .22, .14] : [1, .65, .3], n = Math.max(14, m.r * 1.7 | 0), k = 1 - m.t / m.t0; for (let i = 0; i < n; i++) { const a = i / n * tau + m.s, x = Math.cos(a), y = Math.sin(a); GFX.glyph(lock && !GFX.px ? '!' : 'o', m.x + x * m.r, m.y + y * m.r * .9, c, .95, true, 0, 1.4); if (i & 1) GFX.glyph('.', m.x + x * m.r * k, m.y + y * m.r * .9 * k, c, .7, true, 0, 1.3); } }
    },
    list(list, t, on) {
      const P = A.P, T = ART.T, M = ART.F; for (const p of G.pals) list.push([p.y, () => {
        const walk = t < (p.mt || 0), d = +(p.face < 0), fade = Math.min(1, p.t * 1.2); if (p.k === 'cuervo') return GFX.sprite(S.cuervo[d][(t * 9 | 0) % 2], p.x, p.y, { z: p.z });
        if (p.k === 'doble') return GFX.sprite(S.thief[d][p.atk > 0 ? T.atk[1] : walk ? T.run[(p.fr * 2 | 0) % 8] : T.idle[(t * 3 | 0) % 4]], p.x, p.y, { a: .8 * fade, tint: [.5, .85, 1.6] });
        const s = S[p.k === 'gato' ? 'gato' : 'muerto'][d]; GFX.sprite(s[p.atk > 0 ? M.hit : walk ? M.walk + (p.fr * 2 | 0) % 8 : M.idle + (t * 3 | 0) % 4], p.x, p.y, { a: fade, tint: p.k === 'esbirro' ? [.7, 1.05, 1.35] : null });
      }]);
      const q = G.decoy; if (q) list.push([q.y, () => GFX.sprite(S.candle[2][1][t * 9 % 4 | 0], q.x, q.y, { scale: 2 + Math.sin(t * 12) * .1 })]);
      if (P.shield > 0) list.push([P.y + .2, () => { for (let i = 0; i < 22; i++) { const a = i / 22 * tau + t * .7; GFX.glyph('o0O'[i % 3], P.x + Math.cos(a) * 9, P.y - 9 + Math.sin(a) * 12, [1, .92, .68], .35 + .18 * P.shield, true, 0, 1.3); } }]);
      const o = G.orbs; for (const [n, r, k, c, ch] of [o && [o.n, o.r, 5, [.8, .95, 1], '+'], P.orb && [P.orb, 24, 3.2, [1, .95, .8], '8']].filter(q => q)) for (let i = 0; i < n; i++) { const a = t * k + i / n * tau, x = P.x + Math.cos(a) * r, y = P.y + Math.sin(a) * r * .85; list.push([y, () => { GFX.glyph(ch === '+' ? '|/-\\'[((a % Math.PI + Math.PI) % Math.PI / Math.PI * 4 | 0) % 4] : ch, x, y, c, 1, true, 8, ch === '+' ? 3.6 : 3.2); for (let j = 1; j < 4; j++) GFX.glyph('.', P.x + Math.cos(a - j * .16) * r, P.y + Math.sin(a - j * .16) * r * .85, c, .5 - j * .13, true, 8, 1.5); }]); }
    },
    shot(s, t) {
      const c = s.c || [1, .9, .6]; if (s.k === 'moneda') GFX.sprite(S.moneda[(t * 14 | 0) % 4], s.x, s.y, { z: 6 }); else if (s.k === 'polilla') { GFX.glyph((t * 16 | 0) % 2 ? 'x' : 'X', s.x, s.y, c, 1, true, 7, 1.7); } else if (s.k === 'virote') { const u = Math.hypot(s.vx, s.vy); for (let i = 0; i < 4; i++) GFX.glyph(i ? (Math.abs(s.vx) > Math.abs(s.vy) ? '-' : '|') : '*', s.x - s.vx / u * i * 1.3, s.y - s.vy / u * i * 1.3, i ? [.9, .85, .7] : [1, 1, 1], 1, true, 6, 1.6); }
      else if (s.k === 'tela') for (let i = 0; i < 5; i++) GFX.glyph('#x%*+'[i], s.x + Math.cos(t * 9 + i * 1.3) * 1.7, s.y + Math.sin(t * 9 + i * 1.3) * 1.7, [.95, .95, 1], 1, true, 6, 1.5); else if (s.k === 'nota') GFX.glyph((s.s | 0) % 2 ? 'd' : 'b', s.x, s.y, [.85, .65, 1], 1, true, 6 + Math.sin(t * 8 + s.x) * 1.2, 2.6); else GFX.glyph('@', s.x, s.y, c, 1, true, 6, 2.1);
    },
    fx: {
      rayo: (x, q) => { for (let i = 1; i < x.pts.length; i++) { const [a, b] = x.pts[i - 1], [c, d] = x.pts[i], n = Math.ceil(Math.hypot(c - a, d - b) / 1.7), nx = -(d - b), ny = c - a, l = Math.hypot(nx, ny) || 1; for (let j = 0; j <= n; j++) { const k = j / n, w = Math.sin(k * 3.14) * Math.sin(j * 1.9 + Math.floor(q * 6) * 2.1 + i) * 3.4; for (const o of [0, 1]) GFX.glyph(o ? '.' : '/\\|+'[(j + (q * 9 | 0)) % 4], a + (c - a) * k + nx / l * w + o, b + (d - b) * k + ny / l * w, o ? x.c : [1, 1, 1], (1 - q) * (o ? .8 : 1), true, 0, o ? 2.4 : 1.7); } } },
      brazo: (x, q) => { const P = A.P, n = 16; for (let i = 0; i <= n; i++) { const k = i / n * Math.min(1, 2.4 - q * 2), w = Math.sin(i * .9 + q * 9) * 1.2; GFX.glyph(i === n ? 'W' : '=~'[i & 1], P.x + (x.x - P.x) * k, P.y - 6 + (x.y - P.y) * k + w, x.c, 1 - q * .7, true, 0, i === n ? 5 : 1.9); } },
      pua: (x, q) => { const h = Math.sin(Math.min(1, q * 2.4) * 1.57) * (q > .7 ? (1 - q) / .3 : 1) * 13; for (const [o, k] of [[0, 1], [-2.4, .6], [2.4, .7]]) for (let z = 0; z < h * k; z += 1.5) GFX.glyph(z + 1.5 >= h * k ? '^' : o < 0 ? '/' : o > 0 ? '\\' : '|', x.x + o, x.y, [1, .95, .78], 1, true, z, 1.7); },
      caida: (x, q) => { const z = (1 - q * q) * 90; GFX.sprite(S.tumba ? S.tumba[0] : S.lapida0[0], x.x, x.y, { z, scale: 1.3, tint: [1.2, 1.3, 1.5] }); },
      gota: (x, q) => { for (let i = 0; i < 3; i++) GFX.glyph(i ? '|' : 'o', x.x, x.y, [1, .85, .5], 1 - i * .3, true, (1 - q) * 46 + i * 2, 1.8 - i * .3); },
      tiro: (x, q) => { const X = x.x0 + (x.x - x.x0) * q, Y = x.y0 + (x.y - x.y0) * q; GFX.glyph(x.ch, X, Y, x.c, 1, true, 8 + Math.sin(q * 3.14) * 18, 2.8); GFX.glyph('*', X, Y, [1, .9, .5], .8, true, 10 + Math.sin(q * 3.14) * 18, 1.6); },
      boca: (x, q) => { const g = (1 - Math.min(1, q * 2)) * 9 + 2; for (let i = -3; i <= 3; i++) { GFX.glyph('V', x.x + i * 2.4, x.y - 8 - g + Math.abs(i) * .5, [1, .9, .85], 1 - q * .5, true, 0, 2.3); GFX.glyph('A', x.x + i * 2.4, x.y - 8 + g - Math.abs(i) * .5, [1, .4, .4], 1 - q * .5, true, 0, 2.3); } },
      tajo: (x, q) => { for (let i = -4; i <= 4; i++) GFX.glyph(i & 1 ? '/' : '-', x.x + Math.cos(x.a + 1.57) * i * 1.5 - Math.cos(x.a) * i * i * .18, x.y - 7 + Math.sin(x.a + 1.57) * i * 1.5 - Math.sin(x.a) * i * i * .18, x.c, (1 - q) * (1 - Math.abs(i) * .14), true, 0, 1.8); }
    },
    lights(ex, fl) {
      for (const z of G.zones) if (z.r > 9) ex.push({ x: z.x, y: z.y, r: (z.r + 12) * fl, c: z.k === 'fosa' ? [.6, .3, 1] : [1, .5, .18] }); const q = G.decoy; if (q) ex.push({ x: q.x, y: q.y, r: 40 * fl, c: [1.2, .8, .4] });
      for (const x of G.fx) if (x.k === 'rayo') ex.push({ x: x.x, y: x.y, r: 42 * (1 - x.t / x.d), c: [.7, .9, 1.3] }); for (const s of G.shots) if (s.c && !s.own && ex.length < 30) ex.push({ x: s.x, y: s.y, r: 13, c: s.c });
    }
  };
  G.near = near;
});
