// Un robot juega partidas aceleradas para buscar errores y medir dificultad.
// Uso: node tests/bot.js <pisoInicial|reto:id> <partidas> [arma,armadura,equipable,vela] [dificultad]
const { chromium } = require('playwright'); const path = require('path'); const [, , from = 1, n = 12, gear = '', dif = 1] = process.argv;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage({ viewport: { width: 200, height: 400 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.stack)); await p.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await p.goto('file://' + path.resolve(__dirname, '../www/index.html'));
  const r = await p.evaluate(([from, n, gear, dif]) => {
    const G = GAME, res = []; if (gear) gear.split(',').forEach((g, i) => SAVE.usa[Object.keys(KINDS)[i]] = g); SAVE.practica = 1; for (const k in FOES) SAVE.visto[k] = 1;
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    for (let k = 0; k < n; k++) {
      const rt = String(from).startsWith('reto:') ? G.retoDe(from.slice(5)) : null; SAVE.aj.dif = dif; G.start(rt ? 1 : +from, rt); const bad = new Set(); let tt = 0, t = 0, path = null, pt = 0, stuck = 0, tgt, lx = 0, ly = 0, floors = [], fl = G.floor, ft = 0, hurt = {}, lw = G.P.wax;
      let sec = 0; while ((G.mode === 'play' || UI.open === 'pagina' || UI.open === 'fondo' || G.offer || G.swap2 || G.shop) && t < 900) {
        if (UI.open === 'pagina') { G.leido(); continue; } if (UI.open === 'fondo') { if (Math.random() < .5) G.sigue(); else G.tapa(); continue; } if (G.offer) { if (Math.random() < .1) G.reroll(); G.choose(Math.random() * G.offer.length | 0); continue; } if (G.swap2) { G.trade((Math.random() * 3 | 0) - 1); continue; } if (G.shop) { G.shop.goods.forEach((g, i) => { if (G.shop) G.buy(i); }); if (G.shop) G.leaveShop(); continue; }
        const P = G.P, L = G.L; if (fl !== G.floor) { floors.push(Math.round(t - ft)); ft = t; fl = G.floor; path = null; pt = 0; }
        if ((pt -= 1 / 30) < 0) { pt = .5; if (tgt && tgt.sec && !L.dentro) tgt = null; const wantC = P.wax < P.max * .75; const keep = tgt && tgt !== L.stairs && L.items.includes(tgt) && !tgt.open && t - tt < 25; if (!keep) tt = t; const it = keep ? [0, tgt] : null; const it2 = L.items.filter(i => !i.sec === !L.dentro && !i.open && !bad.has(i) && (i.k !== 'cabo' || wantC)).map(i => [dist(i, P) * (i.k === 'cabo' ? .5 : 1), i]).filter(q => q[0] < (P.wax > P.max * .4 ? 130 : 40) || (q[1].k === 'cabo' && P.wax < P.max * .5)).sort((a, b) => a[0] - b[0])[0]; if (!keep && it2 && it2[1] === tgt) bad.add(tgt); const go = it || (it2 && !bad.has(it2[1]) ? it2 : null); tgt = go ? go[1] : L.dentro ? L.props.find(u => u.sale) : L.stairs; path = LEVEL.field(L, tgt.sale ? { x: tgt.x, y: tgt.y + 5 } : tgt); }
        const c = (P.y - 1) / TH | 0, d = P.x / TW | 0, i0 = c * LW + d; let gx = tgt.x, gy = tgt.y; if (path[i0] > 1) { let b = path[i0]; for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = path[i0 + x + y * LW]; if (v >= 0 && v < b) { b = v; gx = (d + x + .5) * TW; gy = (c + y + .62) * TH; } } }
        let dx = gx - P.x, dy = gy - P.y; const m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m;
        const foes = L.foes.filter(e => !e.dead && e.vis > .4 && !['chest', 'calm', 'hang', 'stone', 'buried'].includes(e.st)).map(e => [dist(e, P), e]).sort((a, b) => a[0] - b[0]); const f = foes[0];
        if (L.boss && f && G.boss) { const s = f[0] < 20 ? -1 : f[0] > 26 ? 1 : 0; dx = (f[1].x - P.x) / f[0] * s - (f[1].y - P.y) / f[0] * .8; dy = (f[1].y - P.y) / f[0] * s + (f[1].x - P.x) / f[0] * .8; } else if (L.boss && !G.boss) { dx = 155 - P.x > 0 ? .4 : -.4; dy = -1; if (P.y > 250) { dx = Math.sign(160 - P.x) * (Math.abs(160 - P.x) > 3 ? 1 : 0); dy = -.6; } }
        else if (f && f[0] < 15) { dx -= (f[1].x - P.x) / f[0] * .9; dy -= (f[1].y - P.y) / f[0] * .9; }
        for (const m of G.marks) if (!m.own && m.t < .5 && dist(m, P) < m.r + 5) { const q = dist(m, P) || 1; dx = (P.x - m.x) / q; dy = (P.y - m.y) / q; if (m.t < .22 && Math.random() < .3) G.input.dodge = { x: dx, y: dy }; }
        if (f && f[0] < 60) P.pows.forEach((q, i) => { if (q && q.cd <= 0 && Math.random() < .06) G.input.pow = i; }); G.input.x = dx; G.input.y = dy; G.input.blaze = !!(P.leech || (foes.filter(q => q[0] < 28).length > 1 || (f && f[0] < 22 && f[1].st === 'rush')) && P.wax > 25 && Math.random() < .12);
        if (Math.abs(P.x - lx) + Math.abs(P.y - ly) < .05) { if (++stuck > 40) { P.kx = (Math.random() - .5) * 200; P.ky = (Math.random() - .5) * 200; stuck = 0; } } else stuck = 0; lx = P.x; ly = P.y;
        if (f && f[0] < 26 && ((f[1].st === 'swing' && f[1].t < .2) || f[1].st === 'rush' || f[1].st === 'dash' && !f[1].wind) && Math.random() < .25) G.input.dodge = { x: -dy, y: dx }; for (const u of L.props) if (u.k === 'grieta' && !u.abierta && dist(u, P) < 26 && P.wax > P.max * .4) { G.input.blaze = true; } if (G.tax && G.gold > 10) G.pay(); if (G.use && (!['altar', 'atril'].includes(G.use.use) || P.wax > P.max * .6) && !((G.use.goods || G.use.k === 'grieta') && G.use.t2 > t)) { const u = G.use; u.t2 = t + 20; G.act(); if (u.k === 'grieta' && (u.abierta || !u.sale)) { path = null; pt = 0; tgt = null; for (const q of L.props) if (q.k === 'grieta') q.t2 = t + (L.dentro && q.sale ? 2 : 999); if (L.dentro) sec++; } if (G.mode !== 'play') continue; } lw = P.wax; G.tick(1 / 30); if (lw - P.wax > 3 && P.hurt > .25) hurt[G.cause] = (hurt[G.cause] || 0) + 1; t += 1 / 30;
        if (!isFinite(P.x + P.wax)) throw Error('NaN');
      }
      res.push({ fin: UI.open, piso: G.floor, t: Math.round(t), oro: G.gold, v: G.kills, pisos: floors.join(','), jefe: G.boss ? G.boss.hp + '/' + G.boss.max : '', golpes: JSON.stringify(hurt), sec });
    } return res;
  }, [from, +n, gear, +dif]).catch(e => errs.push(String(e)) && []);
  console.log(`desde ${from} ${gear}`); if (r.length) for (const x of r) console.log(Object.values(x).join(' | ')); if (errs.length) console.log('ERRORES', errs.slice(0, 3)); await b.close();
})();
