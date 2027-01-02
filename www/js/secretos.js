// Retos, salas secretas, diario, finales y lo que la vela comenta de tu partida. Los textos están en data3.js.
'use strict';

// ---------- Dibujos ----------
ART.more(({ prop }) => {
  // pared hueca: grieta con aire, y el boquete después de la llamarada. Ocupa justo una cara de muro
  prop('grieta', 12, 8, (B, f) => {
    if (!f) { B.l('#0a070c', 3.4, 'M24 4L19 15L27 24L21 35L28 44L24 54'); B.l('#0a070c', 2, 'M19 15L9 20M27 24L38 21L42 27M21 35L10 41M28 44L37 49'); B.l('#9fb8d8', 1.2, 'M26 8L22 16L29 24L24 34L30 43'); return; }
    B.p('#3a3038', 'M4 55L6 34Q4 14 17 8L25 3L36 9Q46 18 43 36L46 55Z'); B.p('#08060b', 'M9 55L11 36Q9 19 19 13L26 9L34 14Q41 22 38 37L40 55Z'); B.p('#6e6270', 'M4 55L6 46L13 44L16 55ZM35 55L37 47L44 48L46 55Z'); B.p('#938594', 'M6 47L13 44L12 48ZM37 47L44 48L41 50Z'); B.e(24, 53, 5, 3, '#6e6270'); B.E(() => B.e(25, 30, 3, 5, '#3a5a8a'));
  }, 2);
  prop('pagina', 8, 6, B => { B.p('#c9b27c', 'M5 9L25 5L28 32L8 37Z'); B.p('#f6ead0', 'M5 9L25 5L26 12L21 30L8 34Z'); B.p('#a98f58', 'M21 30L28 32L8 37L8 34Z'); B.E(() => B.l('#ffb0d0', 1.9, 'M9 14L21 11.6M10 19L22 16.6M10.6 24L18 22.6')); });
});
ART.ARMS.cuchara = B => { B.l('#aab4c4', 4, 'M-10 0L24 0'); B.e(34, 0, 10, 7, '#dfe8f4'); B.e(35, 1, 6.5, 4, '#7c889a'); B.e(-10, 0, 3, 3, '#dfe8f4'); };
ART.armas.D.cuchara = B => { B.l('#3c434e', 5.4, 'M-13 0L23 0'); B.l('#7e8997', 3, 'M-13 -.6L23 -.6'); B.l('#c3ccd6', 1.2, 'M-10 -1.6L20 -1.6'); B.e(-14, 0, 4, 3.6, '#3c434e'); B.e(-14, -.6, 2.8, 2.2, '#a9b3bf'); B.p('#3c434e', 'M20 -2.6Q24 -9 34 -9Q46 -8 47 0Q46 8 34 9Q24 9 20 2.6Z'); B.p('#98a3b0', 'M22 -2Q26 -7 34 -7.2Q44 -6.4 45 0Q44 5.4 34 6.6Q26 7 22 2Z'); B.p('#2a3039', 'M27 0Q29 -4 35 -4.4Q41 -4 42 0Q41 4 35 4.6Q29 4.4 27 0Z'); B.l('#eef4fa', 1.5, 'M26 -5Q32 -7.4 40 -5'); B.e(38, 2, 2, 1.3, '#7f1a24'); };
ART.ladron.KITS.campeon = {
  roll: '#7a5a1e', cloth: '#6e4f1a', len: -8, robe: 74, rag: 2, hide: '#3b2716', sleeve: '#553d18', glove: '#7d2430', scarf: '#8e2430', boot: '#47301c',
  chest: (B, k) => { B.p(k.c, 'M26 36L43 36L44 62L24 62Z'); B.p(k.dk, 'M24 36L30 36L30 62L23 62Z'); B.l('#f0cc76', 1.5, 'M28 41L42 41M28 57L43 57'); B.e(38, 49, 4.4, 4.8, '#5f4318'); B.e(37.6, 48.6, 3.2, 3.6, '#f2d07a'); B.l('#8e2430', 2, 'M34 38L37 45M42 38L39 45'); },
  mantle: (B, k) => { B.p('#5a1620', 'M16 46Q17 31 31 30Q44 31 46 43L39 47L30 45L21 48Z'); B.p('#8e2430', 'M20 43Q21 33 31 32Q42 33 44 42L36 44L28 42Z'); B.l('#f2d07a', 1.8, 'M17 46L30 44.4L39 46.4L46 43'); }
};

GAME.more(A => {
  const { G, IN, dist, los, part, burst, popup, loot, count, pause, USE, S } = { ...A, G: GAME, S: A.S }; let P, L;
  const on = (k, f) => (A.P.on[k] = A.P.on[k] || []).push(f), dos = n => String(n).padStart(2, '0');
  G.fecha = (d = new Date()) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
  const regala = (k, id) => { if (SAVE.tengo.includes(id)) return null; SAVE.tengo.push(id); const i = ITEMS[k].find(i => i.id === id); UI.toast(`Nuevo en la tienda: ${i.n}`); return i; };

  // ---------- Retos ----------
  G.retoDe = id => {
    if (id !== 'hoy') return RETOS.find(r => r.id === id); let h = 7; for (const c of G.fecha()) h = h * 31 + c.charCodeAt(0) >>> 0; const sig = () => (h = Math.imul(h ^ h >>> 15, 2246822519) + 101 >>> 0) / 4294967296;
    const l = RETOS.filter(r => !['prisa', 'junta', 'vieja'].includes(r.id)), a = l[sig() * l.length | 0], m = l.filter(b => b !== a && !NOCOMBINA.some(c => c.includes(a.id) && c.includes(b.id))), b = m[sig() * m.length | 0];
    return { id: 'hoy', n: 'Reto de hoy', d: `${a.d} ${b.d}`, meta: 3, p: 100, r: { ...a.r, ...b.r }, de: [a, b] };
  };
  const mmss = s => `${s / 60 | 0}:${dos(s % 60 | 0)}`;
  G.cartel = () => G.reto ? `Piso ${G.floor}/${G.reto.meta}${G.rg.reloj ? ' ' + mmss(Math.max(0, Math.ceil(G.rg.reloj - G.elapsed))) : ''}` : 'Piso ' + G.floor;
  const apaga = c => { P.rev = 0; P.wax = 0; G.cause = c; G.causeT = G.elapsed; };
  // arma nueva que conserva lo que ya le sumaron los favores
  const cambia = () => {
    const W = P.W, v = ITEMS.arma.find(i => i.id === W.uid), n = pick(ITEMS.arma.filter(i => !i.secreto && i.id !== W.uid)), N = { ...n, id: 0, uid: n.id }; for (const q of ['dmg', 'rate', 'rng']) N[q] = n[q] * W[q] / v[q]; N.kb = (W.kb || 1) / (v.kb || 1) * (n.kb || 1);
    for (const q in W) if (!(q in v) && !(q in N)) N[q] = W[q]; P.W = N; P.cd = 0; ART.weapon(n.id); UI.toast({ sign: n.n });
  };
  G.reglas = () => {      // se llama al crear la partida, antes de entrar al primer piso
    P = A.P; const r = G.rg; G.limpios = 0; G.palabra = null; G.ser = {};
    if (r.cera) P.wax = P.max = P.max * r.cera; if (r.pcd) P.pcd *= r.pcd; if (r.manso) P.manso = 1;
    if (r.cristal) { P.rev = 0; on('hurt', () => { P.wax = 0; }); on('entra', () => { P.shield = (P.shield || 0) + 1; }); } if (r.azar) on('entra', f => { if (f > 1) { cambia(); G.palabra = 'retoarma'; } });
    if (r.moneda) { on('moneda', () => { P.wax -= r.moneda; G.cause = 'La codicia'; G.causeT = G.elapsed; popup(P.x, P.y - 24, `-${r.moneda}s`, [1, .5, .3]); G.say('retomoneda', { p: .25, mood: 'enojo' }); }); on('cofre', () => { P.wax -= r.moneda * 6; G.cause = 'La codicia'; G.causeT = G.elapsed; popup(P.x, P.y - 30, `-${r.moneda * 6}s`, [1, .5, .3]); }); }
    // la cuchara coge ritmo
    P.dm.push(() => P.W.racha && G.elapsed - (P.rt || -9) < 1.6 ? 1 + Math.min(4, (P.rn || 0) * .5) : 1); on('hit', () => { if (!P.W.racha) return; P.rn = G.elapsed - (P.rt || -9) < 1.6 ? (P.rn || 0) + 1 : 1; P.rt = G.elapsed; }); on('hurt', () => { P.rn = 0; });
    on('moneda', () => { if (G.gold >= 300 && !G.ser.ricos) { G.ser.ricos = 1; G.say('ricos', { force: true, mood: 'feliz' }); } });
    on('kill', e => { if (e.T.boss && P.W.uid === 'cuchara') G.award('cuberteria'); if (G.multi.length === 4) G.say('masa', { p: .6, mood: 'feliz' }); });
    on('baja', () => { if (P.wax < 8) { G.award('apenas'); G.palabra = 'apenas'; } G.limpios = G.clean ? G.limpios + 1 : 0; if (G.limpios === 2) G.palabra = 'limpio'; if (G.limpios === 3) { G.award('racha3'); G.palabra = 'limpio3'; } });
  };
  const cartas = G.cards; G.cards = (kind, skip) => {
    if (G.rg.sinpoder) return []; if (G.rg.maldito && kind === 'piso') { const s = skip || new Set(), l = FAVORES.filter(f => f.r === 3 && !s.has(f.id) && (G.favs[f.id] || 0) < f.m && (!f.need || f.need(A.P))).sort(() => Math.random() - .5).slice(0, 3); if (l.length) return l.map(f => ({ ...f, tag: 'Maldito' })); } return cartas(kind, skip);
  };
  // premio al terminar un reto
  G.premio = () => {
    const r = G.reto, t = Math.round(G.elapsed), o = { t, gana: [] };
    if (r.id === 'hoy') { o.primera = SAVE.hoy !== G.fecha(); o.paga = o.primera ? r.p : 0; if (o.primera) { SAVE.hoy = G.fecha(); count('hoy'); } }
    else {
      const b = SAVE.retos[r.id]; o.primera = !b; o.paga = o.primera ? r.p : Math.round(r.p / 4); o.antes = b; if (!b || t < b) { SAVE.retos[r.id] = t; o.marca = !!b; }
      const n = RETOS.filter(q => SAVE.retos[q.id]).length; for (const [k, tipo, id] of PREMIOS) if (n >= k) { const i = regala(tipo, id); if (i) o.gana.push(i.n); } for (const [k, l] of [[1, 'reto1'], [6, 'reto6'], [RETOS.length, 'reto13']]) if (n >= k) G.award(l);
    }
    SAVE.oro += o.paga; return o;
  };

  // ---------- Finales ----------
  G.opciones = () => [G.gold >= 400 && 'negocio', (G.n.tomb || 0) > 1 && 'robar', SAVE.diario >= DIARIO.length && 'nombre'].filter(x => x);
  G.acaba = id => { const nuevo = !SAVE.fin[id]; SAVE.fin[id] = 1; if (id === 'nombre') regala('vela', 'reme'); if (SAVE.fin.ocupar && SAVE.fin.liberar) G.award('finales'); if (FINALES.every(f => SAVE.fin[f.id])) G.award('finales7'); SAVE.save(); return nuevo; };
  // dos finales llegan solos: uno al huir con el saco lleno y otro al caer ante el último jefe
  G.solo = (how, keep) => G.reto ? null : how === 'escape' && keep >= 300 && !SAVE.fin.jubilar ? 'jubilar' : how === 'muerte' && G.floor === 10 && G.boss && !G.boss.dead && !SAVE.fin.relevo ? 'relevo' : null;
  G.recuerda = how => { const c = G.cause; if (how !== 'muerte' || !Object.values(FOES).some(f => f.n === c)) return; const u = SAVE.ulti; SAVE.ulti = u && u.e === c ? { e: c, n: u.n + 1 } : { e: c, n: 1 }; };

  // ---------- Salas secretas ----------
  USE.grieta = {
    t: u => u.abierta ? [u.sale ? 'Volver por el hueco' : 'Entrar por el hueco'] : ['Corre aire por esta grieta', true],
    f: u => {
      P = A.P; L = A.L; P.x = u.to.x; P.y = u.to.y; P.vx = P.vy = P.kx = P.ky = 0; P.inv = Math.max(P.inv, 1); G.cam.x = P.x; G.cam.y = P.y; G.fade = .9; G.late = []; for (const p of G.pals) { p.x = P.x + 4; p.y = P.y + 3; } SND.play('hueco'); G.use = null; L.dentro = !u.sale;
      if (!u.sale && !u.visto) { u.visto = 1; G.n.secreto = 0; count('secreto', 'secreto1', 1); SND.play('secreto'); G.say(SAVE.diario >= DIARIO.length && Math.random() < .3 ? 'repetida' : 'secreto', { force: true, mood: 'feliz' }); }
    }
  };
  USE.santuario = { t: () => ['Aceptar el regalo del santuario'], f: u => { u.done = 1; burst(u, 26, [1, .85, .5], true, 26, '*+^'); SND.play('secreto'); if (!G.ask('raro')) { A.P.wax = A.P.max; popup(u.x, u.y - 20, 'cera llena', [1, .95, .6]); } } };
  const abre = r => { for (const u of A.L.props) if (u.k === 'grieta' && !u.abierta && dist(u, A.P) < r + 12) { u.abierta = 1; SND.play('grieta'); G.shake = Math.max(G.shake, .6); burst({ x: u.x, y: u.y + 3 }, 34, [.62, .55, .6], false, 20, '#%@o.'); G.say('abierta', { force: true, mood: 'feliz' }); } };
  const arde = G.blaze; G.blaze = free => { const b = G.fx.length; arde(free); if (G.fx.length !== b || G.flash === 1) abre(33 * A.P.blr); };

  // ---------- Diario ----------
  const coge = G.grab; G.grab = i => {
    if (i.k !== 'pagina') return coge(i); SND.play('pagina'); burst(i, 20, [1, .7, .85], true, 20, '*+.'); if (SAVE.diario >= DIARIO.length) { const v = loot(40); G.gold += v; popup(i.x, i.y - 10, '$' + v, [1, .85, .3]); return; }
    SAVE.diario++; if (SAVE.diario === DIARIO.length) { G.award('diario'); regala('equipable', 'medallon'); } SAVE.save(); pause('pagina');
  };
  G.leido = () => { G.mode = 'play'; UI.hide(); G.say(SAVE.diario === DIARIO.length ? 'pagina8' : 'pagina', { force: true, mood: 'triste' }); };

  // ---------- Lo que pasa a cada paso ----------
  const paso = G.sys.step; G.sys.step = (dt, ed) => {
    paso(dt, ed); P = A.P; L = A.L; if (G.out || G.prac) return; const r = G.rg, f = P.wax / P.max, b = G.boss, s = G.ser || (G.ser = {});
    for (const u of L.props) if (u.k === 'grieta' && !u.abierta) { const d = dist(u, P), v = P.Q.grieta; if (d < (v ? 90 : 46) && Math.random() < dt * (v ? 11 : 7)) part(u.x + rnd(-3, 3), u.y + 1, rnd(2, 8), rnd(-3, 3), rnd(9, 20), rnd(-2, 4), rnd(.6, 1.1), '.', v ? [1, .7, .85] : [.66, .82, 1], true); if (d < 30 && !u.dicho && !G.boss && los(P, { x: u.x, y: u.y + 5 })) { u.dicho = 1; G.say('grieta', { force: true, mood: 'susto' }); } }
    if (b && !b.dead) { const q = b.hp / b.max; if (q < .5 && b.m1 === undefined) { b.m1 = 1; G.say('mitad', { force: true, mood: 'susto', p: .75 }); } if (q < .12 && !b.m2) { b.m2 = 1; G.say('casi', { force: true, mood: 'susto' }); } }
    if (f < .08) s.apuro = 1; else if (s.apuro && f > .3) { s.apuro = 0; G.say('uf', { force: true, mood: 'susto' }); }
    if (r.reloj) { const q = r.reloj - G.elapsed; if (q < 31 && !s.reloj) { s.reloj = 1; G.say('retoreloj', { force: true, mood: 'susto' }); } if (q < 10 && Math.ceil(q) !== s.tic) { s.tic = Math.ceil(q); SND.play('tic'); } if (q <= 0) apaga('El reloj'); }
    if (r.moneda && P.wax <= 0) P.rev = 0;
  };

  // ---------- Lo primero que dice al bajar ----------
  G.saludo = V => {
    if (G.reto) return pick(SAY.reto); const q = Math.random(), u = SAVE.ulti, l = Object.values(SAVE.usa).flatMap(id => SAY_LLEVA[id] || []);
    if (u && u.n > 1 && q < .4) return pick(SAY.vengar).replaceAll('{e}', u.e).replaceAll('{c}', u.n); if (q < .62 && l.length) return pick(l); return q < .78 ? V.q : pick(SAY.start);
  };
});
