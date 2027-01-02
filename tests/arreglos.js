// Una prueba por cada fallo corregido, la práctica completa y todos los favores. Uso: node tests/arreglos.js
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage({ viewport: { width: 200, height: 400 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.stack)); await p.addInitScript(() => { window.requestAnimationFrame = () => 0; }); const url = 'file://' + path.resolve(__dirname, '../www/index.html'); await p.goto(url);
  const r = await p.evaluate(() => {
    const G = GAME, out = [], ok = (n, v) => out.push([n, !!v]), run = (s, f) => { for (let i = 0; i < s * 60; i++) { if (f) f(); if (G.offer) return; if (UI.talking) { UI.talking = 1; UI.unhold(); } if (G.mode !== 'play') return; G.tick(1 / 60); } };
    const pickAll = () => { while (G.offer || G.swap2) { if (G.offer) G.choose(0); else G.trade(-1); } }, go = f => { UI.hide(); G.start(f); pickAll(); if (G.L) G.L.foes = G.L.foes.filter(e => e.T.boss); }; SAVE.practica = 1; for (const k in FOES) SAVE.visto[k] = 1;
    // práctica entera, haciendo de verdad lo que pide
    SAVE.practica = 0; UI.hide(); G.start(0); let t = 0; const seen = new Set();
    while (G.mode !== 'over' && t++ < 9000) {
      if (UI.talking) { UI.talking = 1; UI.unhold(); } const P = G.P, L = G.L, q = G.prac, e = L.foes.find(e => !e.dead); seen.add(q.i); let to = { x: 155, y: 178 }; const I = G.input; I.block = false;
      if (q.i === 0 && Math.abs(P.x - 160) > 3) to = { x: 160, y: P.y }; if (q.i === 1 && e) to = e; if ([2, 3, 4].includes(q.i) && e) to = P.y > 0 ? P : e;
      if (q.i === 2 && e && e.st === 'swing' && e.t < .2) I.dodge = { x: 1, y: 0 }; if (q.i === 3 && e) I.block = e.st === 'swing'; if (q.i === 4 && e) I.block = e.st === 'swing' && e.t < .15;
      if (q.i === 5) { const z = L.props.find(b => b.brz); to = { x: z.x + 12, y: z.y + 8 }; if (Math.hypot(z.x - P.x, z.y - P.y) < 26) I.blaze = true; } const it = L.items.find(i => !i.open && i.k !== 'moneda'); if (q.i > 5 && it) to = it; if (q.i === 9) to = L.stairs; if (q.i === 6 && t % 20 === 0) I.pow = 0;
      const dx = to.x - P.x, dy = to.y - P.y, m = Math.hypot(dx, dy); I.x = m > 1 ? dx / m : 0; I.y = m > 1 ? dy / m : 0; G.tick(1 / 60);
    }
    ok('práctica: se completa haciendo los 10 pasos (quedó en ' + G.prac.i + ')', UI.open === 'practica' && seen.size === 11); ok('práctica: da el premio una vez', SAVE.practica === 1 && SAVE.logros.alumno); const oro = SAVE.oro; G.input.block = false; G.input.x = G.input.y = 0;
    UI.hide(); G.start(0); t = 0; while (G.mode !== 'over' && G.prac.i < 9 && t++ < 3000) { if (UI.talking) { UI.talking = 1; UI.unhold(); } G.prac.skip = true; G.tick(1 / 60); } ok('práctica: se pueden saltar los pasos', G.prac.i === 9 && SAVE.oro === oro);
    // partidas que contaminaban a la siguiente
    go(10); G.kill(G.L.foes[0]); G.tick(1 / 60); G.finish('muerte'); go(1); run(5); ok('abandonar tras el jefe final no termina la partida siguiente', G.mode === 'play' && G.floor === 1);
    go(1); G.P.wax = .01; run(.5); G.finish('muerte'); go(1); run(4); ok('abandonar al apagarse no mata en la siguiente', G.mode === 'play'); G.cause = 'x'; G.finish('muerte'); go(1); ok('la causa de muerte no se arrastra', G.cause === null);
    go(2); G.P.leech = { dead: false }; G.enter(3); ok('la sanguijuela no sigue pegada al bajar', !G.P.leech);
    // jefe vencido encima de la escalera
    go(3); const L = G.L; G.P.x = L.stairs.x; G.P.y = L.stairs.y; G.kill(L.foes[0]); run(1); ok('vencer sobre la escalera no te baja sin querer', G.floor === 3 && G.mode === 'play'); G.P.y += 26; run(.2); G.P.x = L.stairs.x; G.P.y = L.stairs.y; run(1.2); ok('al volver a la escalera sí bajas', G.floor === 4); ok('ofrece tres favores distintos', G.offer && new Set(G.offer.map(f => f.id)).size === 3);
    G.choose(0); pickAll(); ok('elegir sigue la partida', G.mode === 'play' && !G.offer); go(3); G.kill(G.L.foes[0]); const D = G.L.door; ok('la puerta azul no pisa un brasero', G.L.cols.every(c => Math.hypot(c.x - D.x, c.y - D.y) > 14)); G.P.x = D.x; G.P.y = D.y + 24; run(.1); G.P.y = D.y; run(.2); ok('salir por la puerta azul', UI.open === 'fin' && SAVE.logros.escape);
    // combate
    go(1); { const P = G.P, e = G.foe('acechador', P.x + 9, P.y); e.st = 'rush'; e.t = 2; G.L.foes = [e]; P.roll = .38; P.told = 0; P.dx = 0; P.dy = 0; const w = P.wax; run(.3); ok('rodar frena la embestida del Acechador', e.st === 'flee' && w - P.wax < 1); }
    go(1); { const P = G.P, w = P.wax, e = G.foe('muerto', P.x, P.y); P.guard = 1; G.input.block = true; G.shots.push({ k: 'tierra', x: P.x + 2, y: P.y, vx: 0, vy: 0, t: 1, e }); G.tick(1 / 60); G.input.block = false; ok('bloquear tierra no ensucia la luz', !(G.dirt > 0) && P.wax < w); }
    go(8); { const e = G.foe('recaudador', G.P.x + 10, G.P.y); e.st = 'calm'; e.see = true; G.L.foes.push(e); G.gold = 100; run(.2); const c = e.cost; G.gold = 300; run(.1); G.act(); ok('el Recaudador cobra lo que pidió', G.gold === 300 - c && SAVE.logros.impuesto); }
    const tax = gold => { go(8); G.gold = gold; const e = G.foe('recaudador', G.P.x + 10, G.P.y); e.st = 'calm'; e.see = true; G.L.foes = [e]; run(.2); return e; };
    { const e = tax(0); G.act(); ok('sin oro, el Recaudador te perdona', e.dead && G.gold === 0); }
    { const e = tax(100); G.P.x += 90; run(1); ok('alejarse no enfada al Recaudador', e.st === 'calm'); }
    { const e = tax(100); e.t = -1; G.P.cd = 99; run(.1); const t = G.action && G.action(); ok('enfadado acepta el pago con recargo', e.mad && G.tax === e && e.cost === 45); G.act(); ok('pagar con recargo lo calma', e.dead && G.gold === 55); }
    { const e = tax(100); e.mad = 1; e.st = 'chase'; e.t = -1; e.hp = 1; G.tax = e; G.kill(e); ok('si muere, el botón de pagar desaparece', !G.tax); }
    // ventana de esquive: en qué momentos, respecto al golpe, sirve pulsar Esquivar
    for (const [k, st, T, d] of [['muerto', 'swing', .6, 12], ['monja', 'swing', .5, 12], ['enterrador', 'swing', .65, 15], ['recaudador', 'swing', .75, 12], ['acechador', 'rush', 2.4, 34]]) {
      const good = []; for (let at = 0, tries = 0; at < 60; at++) { go(1); const P = G.P, e = G.foe(k, P.x, P.y - d); e.st = st; e.t = T; e.see = true; e.hp = e.max = 9999; P.cd = 99; P.A.spd = 1; G.L.foes = [e]; const w = P.wax; let red = -1, hitAt = -1, pressed = false; for (let i = 0; i < 90; i++) { if (red < 0 && e.now) red = i; if (red >= 0 && i === red + at - 6) { G.input.dodge = { x: 0, y: 1 }; pressed = true; } G.tick(1 / 60); if (P.hurt > .2) { hitAt = i; break; } } if (red < 0 && tries++ < 40) { at--; continue; } if (hitAt < 0 && pressed) good.push(at - 6); }      // si una pared del nivel lo atrapa y no ataca, se repite

      const a = good[0] / 60, z = good[good.length - 1] / 60; out.push([`${k}: sirve esquivar entre ${a.toFixed(2)} y ${z.toFixed(2)} s después del «!» rojo`, a <= 0 && z >= .3]);
    }
    // altar y sepulcro
    go(4); { const u = { k: 'altar', use: 'altar', x: G.P.x, y: G.P.y - 6 }; G.L.props.push(u); run(.1); ok('el altar muestra su botón', !document.getElementById('tax').hidden); const w = G.P.wax; G.act(); ok('altar: cobra 25 s y ofrece favor', Math.abs(w - G.P.wax - 25) < .5 && G.offer); G.choose(1); pickAll(); run(.1); ok('el altar se usa una vez', !G.use); }
    let foes = 0; for (let i = 0; i < 30; i++) { go(2); G.L.props.push({ k: 'sepulcro', use: 'sepulcro', x: G.P.x, y: G.P.y - 6 }); run(.05); G.act(); foes += G.L.foes.some(e => !e.dead); } ok(`sepulcro: a veces sale alguien (${foes} de 30)`, foes > 3 && foes < 27); ok('logro por profanar', SAVE.logros.profano);
    // favores: todos, hasta su máximo
    go(1); for (const f of FAVORES) for (let i = 0; i < Math.min(f.m, 3); i++) f.f(G.P, (k, h) => (G.P.on[k] = G.P.on[k] || []).push(h)); run(3, () => { G.input.x = Math.sin(G.time * 3); if (Math.random() < .1) G.input.dodge = { x: 1, y: 0 }; if (Math.random() < .05) G.input.blaze = true; }); ok('todos los favores a la vez', G.mode === 'play' && isFinite(G.P.wax) && G.P.A.def < .7); go(1); ok('los favores no pasan a la partida siguiente', G.P.A.def === 0 && G.P.W.dmg === 2 && ITEMS.arma[0].dmg === 2 && !ITEMS.equipable[0].gold);
    // cada piso arranca
    for (let f = 1; f < 26; f++) { G.enter(f); pickAll(); } ok('25 pisos cargan', G.floor === 25);
    go(2); G.gold = 90; run(5); G.gold = 90; return [out, SAVE.oro, SAVE.curso];
  }).catch(e => { errs.push(String(e)); return [[]]; });
  if (r.length > 1) { await p.reload(); r[0].push(['si el móvil cierra el juego, salvas la mitad', await p.evaluate(o => SAVE.oro === o + 45 && SAVE.curso === 0, r[1])]); await p.evaluate(() => { localStorage.setItem(SAVE_KEY, '{"usa":{"arma":"noexiste"},"inicio":7}'); }); await p.reload(); r[0].push(['un guardado dañado no rompe el juego', await p.evaluate(() => { SAVE.saltada = 1; UI.hide(); GAME.start(SAVE.inicio); return GAME.floor === 1 && GAME.P.W.dmg === 2; })]); }
  for (const [n, v] of r[0]) { console.log(v ? 'bien ' : 'MAL  ', n); if (!v) process.exitCode = 1; } console.log(errs.length ? 'ERRORES ' + errs.slice(0, 3).join('\n') : 'sin errores'); if (errs.length) process.exitCode = 1; await b.close();
})();
