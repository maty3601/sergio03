// Abre el juego en un móvil simulado y guarda capturas. Uso: node tests/shots.js <carpeta>
const { chromium, devices } = require('playwright'); const path = require('path'), out = process.argv[2] || '.';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] });
  const p = await (await b.newContext({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 2, hasTouch: true })).newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); });
  await p.goto('file://' + path.resolve(__dirname, '../www/index.html')); await p.waitForTimeout(2500);
  const s = n => p.screenshot({ path: `${out}/${n}.png` }); await s('portada');
  for (const f of [1, 3, 5, 6, 7, 9, 10]) {
    await p.evaluate(f => { SAVE.practica = 1; for (const k in FOES) SAVE.visto[k] = 1; UI.hide(); GAME.start(f); GAME.L.seen.fill(1); const P = GAME.P, L = GAME.L; let i = 0; if (!L.boss) for (const k of ['acechador', 'muerto', 'monja', 'recaudador'].slice(0, 3)) { const e = GAME.foe(k, P.x + [-17, 17, 2][i], P.y + [-4, 2, 16][i++]); e.stun = 99; e.see = 1; L.foes.push(e); } else { P.x = 155; P.y = 160; } }, f);
    await p.waitForTimeout(2600); await s('piso' + f);
  }
  console.log('atlas', await p.evaluate(() => ART.used), 'errores', errs.length, errs.slice(0, 5).join('\n')); await b.close();
})();
