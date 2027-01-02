// Mide lo difícil que es cada enemigo con un jugador de reflejos humanos y el equipo normal de cada piso.
// Uso: node tests/equilibrio.js jefes|comunes [repeticiones] [dificultad 0|1|2] [solo,estos] [carpeta del proyecto]
// Del piso 11 en adelante la mitad de las veces se empieza en el atajo más cercano y la otra mitad en el piso 4
const { chromium } = require('playwright'); const path = require('path'), [, , que = 'jefes', N = 30, dif = 1, solo = '', dir = path.resolve(__dirname, '..')] = process.argv;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage({ viewport: { width: 200, height: 400 } }); p.on('pageerror', e => console.log('ERROR', e.stack.slice(0, 400))); await p.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await p.goto('file://' + path.resolve(dir) + '/www/index.html'); await p.waitForFunction(() => typeof ART !== 'undefined' && ART.used, null, { polling: 50 });
  const r = await p.evaluate(([que, N, dif, solo]) => {
    const G = GAME, IN = G.input, KIT = [[3, 'atizador,abrigo,nada,abeja'], [6, 'candelabro,peto,dedal,abeja'], [9, 'hoz,costillas,botas,iglesia'], [99, 'hoz,costillas,mecha,iglesia']], out = [];
    SAVE.practica = 1; SAVE.aj.dif = dif; for (const k in FOES) SAVE.visto[k] = 1; const mk = LEVEL.make; LEVEL.make = (f, o) => mk(f, { ...o, poco: true }); LEVEL.load = () => {};
    const casos = []; if (que === 'jefes') for (const f in JEFES) for (const k of JEFES[f]) casos.push([k, +f]); else for (const k in FOES) { if (FOES[k].boss || k === 'sanguijuela' || k === 'ladrona') continue; const pis = REPARTO.map((l, i) => l && l.includes(k) ? i : 0).filter(Boolean); casos.push([k, pis.length ? pis[pis.length >> 1] : 8]); }
    for (const [k, f] of casos) { if (solo && !solo.split(',').includes(k)) continue; let gana = 0, T = 0, H = 0, W = 0, KO = 0;
      for (let n = 0; n < N; n++) {
        KIT.find(q => f <= q[0])[1].split(',').forEach((g, i) => { SAVE.usa[Object.keys(KINDS)[i]] = g; }); const elige = () => { while (G.offer || G.swap2) { if (G.offer) G.choose(Math.random() * G.offer.length | 0); else G.trade((Math.random() * 3 | 0) - 1); } }; G.start(f); elige(); for (let i = f > 10 && n % 2 ? f < 14 ? 11 : f < 17 ? 14 : 18 : f > 3 ? 4 : 1; i < f; i++) { G.ask('piso'); elige(); } if (G.shop) G.leaveShop();
        const P = G.P, L = G.L; let e; if (FOES[k].boss) { e = L.foes.find(q => q.T.boss); if (e.k !== k) { const v = G.foe(k, e.x, e.y); L.foes[L.foes.indexOf(e)] = v; e = v; } P.x = e.x; P.y = e.y + 50; L.foes = [e]; } else { const q = L.rooms.slice().sort((a, b) => b.w * b.h - a.w * a.h)[0]; P.x = (q.x + q.w / 2) * TW; P.y = (q.y + q.h / 2) * TH; e = G.foe(k, P.x + 26, P.y); if (!['gargola', 'mano'].includes(k)) e.st = k === 'polilla' ? 'fly' : 'chase'; e.see = true; L.foes = [e]; L.traps = []; }
        P.wax = P.max * .75; const w0 = P.wax; let t = 0, was = 0, react = 0, h = 0, side = 1, gasto = 0, tope = FOES[k].boss ? 150 : 45; const dt = 1 / 30;
        for (; t < tope && !e.dead && G.mode === 'play' && !G.out; t += dt) {
          const dx = P.x - e.x, dy = P.y - e.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, prep = e.wind || ['swing', 'aim', 'throw', 'cast', 'fuse'].includes(e.st), R = (P.W.shot ? 34 : P.W.rng - 5); let mx = 0, my = 0; if (Math.random() < dt * .4) side *= -1;
          const k0 = prep && e.t < .45 ? .9 : d > R ? -1 : d < R - 6 ? .5 : 0; mx = ux * k0 - uy * side * .5; my = uy * k0 + ux * side * .5; if (e.st === 'under') { mx = -uy * side; my = ux * side; }
          if (k === 'abadesa') { const bz = L.props.filter(b => b.brz).sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y))[0]; if (bz && !bz.lit) { const q = Math.hypot(bz.x - P.x, bz.y - P.y) || 1; if (q > 20) { mx = (bz.x - P.x) / q; my = (bz.y - P.y) / q; } else if (P.wax > 20) IN.blaze = true; } }
          for (const m of G.marks) if (!m.own && m.t < .65 && Math.hypot(m.x - P.x, m.y - P.y) < m.r + 7) { const q = Math.hypot(m.x - P.x, m.y - P.y) || 1; mx = (P.x - m.x) / q; my = (P.y - m.y) / q; }
          for (const z of G.zones) if (!z.own && z.k === 'fuego' && Math.hypot(z.x - P.x, z.y - P.y) < z.r + 4) { const q = Math.hypot(z.x - P.x, z.y - P.y) || 1; mx = (P.x - z.x) / q; my = (P.y - z.y) / q; }
          for (const s of G.shots) { const q = Math.hypot(s.x - P.x, s.y - P.y); if (q < 20 && (P.x - s.x) * s.vx + (P.y - s.y) * s.vy > 0) { const v = Math.hypot(s.vx, s.vy) || 1, c = Math.sign((P.x - s.x) * -s.vy + (P.y - s.y) * s.vx) || 1; mx = -s.vy / v * c; my = s.vx / v * c; } }
          for (const x of G.fx) if (x.k === 'ring' && x.foe && !x.foe.dead) { const q = Math.hypot(x.x - P.x, x.y - P.y) - x.r; if (q > 0 && q < 9 && !x.vio) { x.vio = 1; if (Math.random() < .7) react = Math.max(.01, q / (x.max / x.d) - .12); } }
          if (e.now && !was) react = Math.random() < .68 ? .12 + Math.random() * .12 : 0; was = e.now; IN.x = mx; IN.y = my; if (react > 0 && (react -= dt) <= 0) { react = 0; IN.dodge = { x: ux * .4 - uy * side, y: uy * .4 + ux * side }; }
          if (d < 50 && !prep) P.pows.forEach((q, i) => { if (q && q.cd <= 0 && Math.random() < .04) IN.pow = i; }); if (d < 26 && P.wax > P.max * .35 && !prep && Math.random() < .012) IN.blaze = true;
          const a = P.hurt; G.tick(dt); if (UI.talking) { UI.talking = 1; UI.unhold(); } if (G.offer || G.swap2) elige(); if (P.hurt > .25 && a <= .25) h++; }
        if (e.dead) { gana++; T += t; } else if (G.mode !== 'play' || G.out) KO++; H += h; W += Math.max(0, w0 - P.wax); }
      out.push(`${k.padEnd(12)} piso ${String(f).padStart(2)}  gana ${String(Math.round(gana / N * 100)).padStart(3)}%  tarda ${(T / Math.max(1, gana)).toFixed(0).padStart(3)} s  golpes ${(H / N).toFixed(1).padStart(4)}  cera ${(W / N).toFixed(0).padStart(3)} s  muere ${Math.round(KO / N * 100)}%`); }
    return out; }, [que, +N, +dif, solo]); console.log(`${path.basename(path.resolve(dir))} ${que} dificultad ${dif}\n` + r.join('\n')); await b.close();
})().catch(e => { console.log('MAL', e.message.slice(0, 600)); process.exit(1); });
