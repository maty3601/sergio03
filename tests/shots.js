// Abre el juego en un móvil simulado y guarda capturas de cada zona. Uso: node tests/shots.js <carpeta> [ascii] [zona,zona...]
const { chromium } = require('playwright'); const path = require('path'), out = process.argv[2] || '.', asc = process.argv[3] === 'ascii', only = (process.argv[asc ? 4 : 3] || '').split(',').filter(x => x).map(Number);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] });
  const p = await (await b.newContext({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 2, hasTouch: true })).newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning' && !/GPU stall/.test(m.text())) errs.push(m.text()); });
  const url = 'file://' + path.resolve(__dirname, '../www/index.html');
  if (asc) await p.addInitScript(() => { if (!localStorage.getItem('laultimavela.v1')) localStorage.setItem('laultimavela.v1', JSON.stringify({ aj: { estilo: 'ascii' } })); });
  await p.goto(url); await p.waitForTimeout(2500); const s = n => p.screenshot({ path: `${out}/${n}.png` }); if (!only.length) await s('portada');
  for (const z of only.length ? only : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]) {
    await p.evaluate(z => {
      SAVE.practica = 1; for (const k in FOES) SAVE.visto[k] = 1; UI.hide(); GAME.start(1); while (GAME.offer) GAME.choose(0); GAME.themes = Array(5).fill(THEMES[z]); GAME.enter(1); while (GAME.offer) GAME.choose(0);
      GAME.L.seen.fill(1); const P = GAME.P, L = GAME.L, set = [['muerto', 'murcielago', 'arana'], ['rata', 'gargola', 'monja'], ['fantasma', 'llorona', 'sepulturero'], ['grumo', 'acechador', 'muerto'], ['grumo', 'monaguillo', 'recaudador'], ['murcielago', 'muerto', 'sepulturero'], ['becario', 'fantasma', 'arana'], ['armadura', 'llorona', 'rata'], ['rata', 'arana', 'grumo'], ['verdugo', 'monaguillo', 'armadura']][z]; let i = 0;
      for (const k of set) { const e = GAME.foe(k, P.x + [-22, 22, 2][i], P.y + [-4, 2, 20][i++]); e.stun = .3; e.st = 'chase'; e.see = 1; e.think = 0; e.spd = 0; L.foes.push(e); }
    }, z);
    await p.waitForTimeout(900); await s((asc ? 'ascii' : 'zona') + z);
  }
  console.log('atlas', await p.evaluate(() => [ART.used, ART.data.w]), 'errores', errs.length, errs.slice(0, 5).join('\n')); await b.close();
})();
