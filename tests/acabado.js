// Acabado visual: que no cambie la partida, que se pueda apagar y que un móvil sin soporte siga jugando. Uso: node tests/acabado.js
const { chromium } = require('playwright'), path = require('path'); let mal = 0; const ok = (n, v, x = '') => { if (!v) mal++; console.log((v ? 'bien  ' : 'MAL   ') + n + (x !== '' ? ': ' + x : '')); };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const abrir = async (roto, aj = {}) => {
    const c = await b.newContext({ viewport: { width: 240, height: 420 }, deviceScaleFactor: 1 }), p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
    await p.addInitScript(([roto, aj]) => {
      window.requestAnimationFrame = f => { window.paso = f; return 0; }; Math.random = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(4711); localStorage.setItem('laultimavela.v1', JSON.stringify({ practica: 1, aj }));
      const P = WebGL2RenderingContext.prototype, src = P.shaderSource, uni = P.uniform2i; let n = 0;
      if (roto === 'lienzo') P.checkFramebufferStatus = () => 1; if (roto === 'sombreador') P.shaderSource = function (h, t) { return src.call(this, h, t.includes('caus(') ? t + ' roto' : t); }; if (roto === 'en marcha') P.uniform2i = function (...a) { if (++n > 6) this.enable(1); return uni.apply(this, a); };
    }, [roto, aj]);
    await p.goto('file://' + path.resolve(__dirname, '../www/index.html')); await p.waitForFunction(() => window.paso); return p;
  };
  // misma semilla y mismos mandos: la huella de la partida, cuadro a cuadro
  const jugar = (p, n) => p.evaluate(n => {
    for (const k in FOES) SAVE.visto[k] = 1; UI.hide(); GAME.start(4); const G = GAME, IN = G.api.IN; let t = 5000, h = 0; const mix = v => { h = Math.imul(h ^ Math.round(v * 1e6) | 0, 16777619) >>> 0; };
    for (let i = 0; i < n; i++) { while (G.offer || G.swap2) G.offer ? G.choose(0) : G.trade(-1); if (UI.talking) { UI.talking = 1; UI.unhold(); } const a = Math.sin(i * .013) * 3 + i * .004; IN.x = Math.cos(a); IN.y = Math.sin(a); if (i % 90 === 40) IN.pulse = true; if (i % 130 === 70) IN.dodge = true; window.paso(t += 16.7); const P = G.P; if (!P || G.mode === 'over') break; [P.x, P.y, P.wax, G.gold, G.parts.length].forEach(mix); for (const e of G.L.foes) { mix(e.x); mix(e.y); mix(e.hp); } }
    mix(Math.random()); return [h.toString(16), GFX.fine(), GFX.why || '', document.getElementById('gl').getContext('webgl2').getError()];
  }, n);
  const KS = ['sombra', 'oclusion', 'niebla', 'relieve', 'borde', 'cera', 'agua', 'halo', 'cine'], nada = Object.fromEntries(KS.map(k => ['e_' + k, false]));
  const ps = await Promise.all([abrir(), abrir('', nada), abrir('lienzo'), abrir('sombreador'), abrir('en marcha')]); const r = await Promise.all(ps.map(p => jugar(p, 420)));
  ok('con el acabado puesto se dibuja sin fallos', r[0][1] && !r[0][3] && !ps[0].errs.length, ps[0].errs[0] || ''); ok('todo apagado usa el dibujo de siempre', !r[1][1] && !r[1][2]);
  ['lienzo', 'sombreador', 'en marcha'].forEach((n, i) => ok('fallo de ' + n + ': sigue jugando con el dibujo de siempre', !r[i + 2][1] && r[i + 2][2] && !ps[i + 2].errs.length, r[i + 2][2].trim().slice(0, 60)));
  ok('la partida es idéntica en los cinco casos', r.every(q => q[0] === r[0][0]), r.map(q => q[0]).join(' '));
  const p = ps[0], uno = []; for (const k of KS) uno.push(await p.evaluate(k => { SAVE.aj['e_' + k] = false; SAVE.aj.tope = false; GAME.quality(); window.paso(99000); const v = ACABADO.k[k] === 0 && GFX.fine() && !document.getElementById('gl').getContext('webgl2').getError(); SAVE.aj['e_' + k] = true; GAME.quality(); return v; }, k)); ok('cada efecto se apaga por separado', uno.every(Boolean), uno.length);
  const q = await p.evaluate(() => ['alta', 'media', 'ahorro', 'auto'].map(c => { SAVE.aj.calidad = c; GAME.quality(); return ACABADO.level; }).join('')); ok('calidades', q === '3213', q);
  const baja = await p.evaluate(() => { SAVE.aj.calidad = 'auto'; GAME.quality(); GAME.mode = 'play'; let t = 2e5; const v = []; for (let i = 0; i < 480; i++) { const P = GAME.P; P.wax = P.max; P.inv = 9; while (GAME.offer || GAME.swap2) GAME.offer ? GAME.choose(0) : GAME.trade(-1); if (UI.talking) { UI.talking = 1; UI.unhold(); } window.paso(t += 40); if (i % 160 === 159) v.push(GAME.ql); } return v.join(''); }); ok('en automática baja sola si va lento y para en Ahorro', /^21.?1$/.test(baja), baja);
  const f = await p.evaluate(() => { SAVE.aj.fps = true; GAME.quality(); let t = 3e5; window.paso(t); for (let i = 0; i < 90; i++) window.paso(t += i === 70 ? 50 : 1000 / 60); return document.getElementById('fps').textContent; }); ok('el contador de FPS cuenta', /^(5\d|60) FPS, mínimo 20/.test(f), f);
  ok('sin errores', ps.every(p => !p.errs.length)); await b.close(); console.log(mal ? mal + ' MAL' : 'sin errores'); process.exit(mal ? 1 : 0);
})();
