// Prueba el juego en un navegador. Cinco partes independientes, para lanzarlas a la vez:
// node tests/pantalla.js <vistas|cerca|aldea|poderes|guardado> <carpeta>
const { chromium } = require('playwright'), path = require('path'), [, , parte, dir = '.'] = process.argv;
let fallos = []; const ok = (c, t) => { console.log(c ? 'bien ' : 'FALLA', parte + ':', t); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ deviceScaleFactor: /vistas|cerca|aldea/.test(parte) ? 2 : 1, viewport: /vistas|cerca|aldea/.test(parte) ? { width: 1366, height: 768 } : { width: 1000, height: 620 } }), err = [];
  p.setDefaultTimeout(20000); p.on('pageerror', e => err.push(e.message)); p.on('console', c => c.type() === 'error' && err.push(c.text())); p.on('dialog', d => d.accept());
  fallos = err; const J = (f, a) => p.evaluate(f, a), foto = async n => { await J(() => { __faltan = 2; }); await p.waitForFunction(() => __faltan === 0); await p.screenshot({ path: `${dir}/${n}.png` }); },
    // Sin tarjeta gráfica cada imagen tarda mucho: el juego corre igual, pero solo se dibuja para las fotos
    frenar = () => J(() => { const r = __juego.vista.r, f = r.render.bind(r); globalThis.__faltan = 0; r.render = (...a) => { if (__faltan > 0) { f(...a); __faltan--; } }; }), hasta = h => J(h => { const m = __juego.m; do m.paso(); while (m.tick % 300 !== h); m.fx.length = 0; }, h);
  await p.goto('file://' + path.resolve(__dirname, '../mandamientos.html')); await frenar(); await p.waitForTimeout(300); if (parte === 'vistas') await foto('1-inicio');
  await p.click('#bCrear'); await p.click('#vel [data-v="0"]');
  if (parte === 'vistas') {
    for (const [o, q, c, t] of [['1', 'rezar', 'noche', '2'], ['0', 'traicion', 'siempre', '2'], ['0', 'dorado', 'siempre', '0']]) for (const [n, v] of [['orden', o], ['que', q], ['cuando', c], ['tribu', t]].concat([[null]])) n ? await p.selectOption(`[name=${n}]`, v) : await p.click('#dictar button');
    ok(await p.locator('#leyes li').count() === 3, 'se graban tres mandamientos');
    await J(() => { const m = __juego.m, f = performance.now() + 6000; while (performance.now() < f) m.paso(); }); await hasta(75);
    await J(() => { __juego.elegir(__juego.m.gente[3]); __juego.m.paso(); }); await p.waitForTimeout(700); await foto('2-dia'); ok(await p.locator('#alma .bar').count() >= 8, 'se ve la mente de la persona elegida'); await p.check('#seguir'); ok(await J(() => __juego.vista.seguir), 'la cámara sigue a la persona'); await p.click('#cerrarAlma'); ok(await p.locator('#alma').isHidden(), 'se cierra su ficha'); await foto('6-historias'); await p.click('#historias [data-alma] >> nth=0'); ok(await p.locator('#alma').isVisible() && await p.locator('#almaVida li').count() > 0, 'un nombre de la historia abre su vida'); await foto('9-ficha'); await p.click('#cerrarAlma'); await p.selectOption('#filtro', 'robo,muerte'); await p.mouse.move(600, 300); await p.waitForTimeout(400); ok(await p.locator('#historias li:not(.k-robo):not(.k-muerte)').count() <= 1, 'se filtran las historias'); await p.click('#pest [data-t=evo]'); await foto('7-evolucion'); await p.click('#bMenu'); await p.check('#ligero'); await p.waitForTimeout(400); ok(await J(() => __juego.vista.r.getPixelRatio() <= 1 && !__juego.vista.r.shadowMap.enabled), 'gráficos ligeros'); await p.uncheck('#ligero'); await p.click('#bMenu');
    await p.click('#leyes li:first-child button'); ok(await p.locator('#leyes li').count() === 2, 'se deroga un mandamiento');
  } else if (parte === 'cerca') {
    await hasta(225); await J(() => { __juego.elegir(null); const t = __juego.m.totem[0], v = __juego.vista; v.ctl.target.set(t.x - 36, 1.5, t.y - 36); v.cam.position.set(t.x - 31, 7, t.y - 23); }); await p.waitForTimeout(700); await foto('3-noche');
    await J(() => { const m = __juego.m, t = m.totem[1], v = __juego.vista; m.gente = m.gente.filter((a, i) => i < 6 || a.y < t.y + 3); for (let i = 0; i < 6; i++) { const a = m.gente[i]; a.x = a.px = t.x - 2.5 + i; a.y = a.py = t.y + 5; a.vx = undefined; a.sx = a.sy = 0; a.rumbo = a.gv = 1.57; a.act = [15, 9, 13, 8, 11, 16][i]; } v.ctl.target.set(t.x - 36, 1.4, t.y - 32); v.cam.position.set(t.x - 36, 5, t.y - 23.5); m.tick += 150; }); await p.waitForTimeout(700); await foto('5-cerca'); ok(await J(() => __juego.vista.cabeza.count === __juego.m.gente.length), 'se dibuja a todos');
  } else if (parte === 'aldea') {
    await J(() => { const m = __juego.m, f = performance.now() + 14000; m.infinito = true; while (performance.now() < f) m.paso(); }); await hasta(70);
    await J(() => { const m = __juego.m, t = m.casas.filter(c => c.t === 0).length > m.casas.length / 2 ? 0 : 1; m.epoca[t] = Math.max(3, m.epoca[t]); const C = m.casas.filter(c => c.t === t), q = C[0] || m.totem[t], v = __juego.vista; C.slice(0, 3).forEach((c, i) => { c.n = i + 1; }); const o = m.totem[t], x = (q.x + o.x) / 2 - 36, y = (q.y + o.y) / 2 - 36; v.ctl.target.set(x, 1, y); v.cam.position.set(x, 11, y + 16); }); await p.waitForTimeout(300);
    await J(() => { const m = __juego.m, v = __juego.vista, c = [v.ctl.target.x + 36, v.ctl.target.z + 36], L = m.gente.filter(a => !a.cria).sort((a, b) => Math.hypot(a.x - c[0], a.y - c[1]) - Math.hypot(b.x - c[0], b.y - c[1])).slice(0, 2); L.forEach((a, i) => { a.x = a.px = c[0] + i; a.y = a.py = c[1] + 2; a.act = 20; a.bolsa = { baya: 0, trigo: i ? 2 : 0, madera: i ? 0 : 3, piedra: 0 }; a.pausa = 0; a.al = L[1 - i]; a.socio = L[1 - i]; }); m.trocar(L[0]); });
    await p.waitForTimeout(500); ok(await p.locator('.glo').count() > 0, 'el trueque se cuenta en un globo'); ok(await p.locator('.rot:not([hidden])').count() > 0, 'se ven los nombres'); ok(await J(() => __juego.m.casas.length > 0), 'hay casas'); await foto('8-aldea');
    // Un grupo con todos los oficios, de frente
    await J(() => { const m = __juego.m, v = __juego.vista, K = Object.keys(DIOS.OFICIOS), L = m.gente.filter(a => !a.cria).slice(0, 8), t = m.totem[1]; m.gente = L; m.plantas = []; m.casas = []; m.nodos = []; m.suelto = []; L.forEach((a, i) => { a.oficio = K[i]; a.mal = 0; a.x = a.px = t.x - 3.3 + (i % 4) * 2.2; a.y = a.py = t.y + 4.6 + (i >> 2) * 2; a.vx = undefined; a.sx = a.sy = 0; a.edad = 600; a.rumbo = a.gv = 1.57; a.act = [3, 8, 3, 20, 15, 3, 3, 13][i] === 8 ? 3 : [3, 3, 3, 20, 3, 3, 3, 13][i]; }); v.ctl.target.set(t.x - 36, 1.2, t.y - 30.5); v.cam.position.set(t.x - 36, 7.5, t.y - 16); });
    await p.waitForTimeout(900); ok(await J(() => Object.values(__juego.vista.oficios).every(o => o.count === 1)), 'cada oficio tiene su accesorio'); await J(() => __juego.elegir(__juego.m.gente[3])); await p.waitForTimeout(500); ok(/Oficio: comercio/i.test(await p.locator('#almaDatos').innerText()), 'la ficha dice el oficio'); await foto('10-oficios');
  } else if (parte === 'poderes') {
    await J(() => { const v = __juego.vista; v.ctl.target.set(0, 0, 0); v.cam.position.set(0, 26, 30); __juego.m.infinito = true; }); await hasta(60);
    const foto0 = () => J(() => { const m = __juego.m; return JSON.stringify([m.terr, m.gente.map(a => [a.hp, a.r, a.mal, a.fe]), m.plantas.length, m.plantas.filter(p => p.o).length, m.lobos.length, m.lluvias.length]); });
    for (const k of ['lluvia', 'brote', 'dorado', 'alma', 'premiar', 'castigar', 'lobos', 'peste', 'alzar', 'hundir', 'rayo', 'meteoro']) {
      await p.click(`#poderes [data-p=${k}]`);
      const q = await J(k => { if (k === 'brote') __juego.m.plantas.length = 0; const a = __juego.m.gente[0]; a.x = a.px = a.y = a.py = 36; a.mal = 0; const v = __juego.vista, z = v.cam.position.clone().set(0, Math.max(0, __juego.m.alt(36, 36)), 0).project(v.cam); return [(z.x + 1) / 2 * innerWidth, (1 - z.y) / 2 * innerHeight]; }, k);
      const antes = await foto0(); await p.mouse.click(...q); ok(antes !== await foto0(), 'poder ' + k); if (k === 'meteoro') { await p.waitForTimeout(600); await foto('4-poderes'); }
    }
    await J(() => { __juego.m.infinito = false; __juego.m.poder = 1; }); const g = await J(() => __juego.m.gente.length); await p.click('#poderes [data-p=alma]'); await p.mouse.click(500, 300); ok(await J(() => __juego.m.gente.length) === g, 'sin poder no hay milagro');
  } else {
    await hasta(299); const a = await J(() => [__juego.m.tick, __juego.m.gente.length]), f = dir + '/mundo.json';
    await p.click('#bMenu'); const [d] = await Promise.all([p.waitForEvent('download'), p.click('#bGuardar')]); await d.saveAs(f);
    await p.reload(); await frenar(); await p.click('#bSeguir'); await p.click('#vel [data-v="0"]'); const c = await J(() => [__juego.m.tick, __juego.m.gente.length]); ok(c[0] >= a[0] && c[0] - a[0] < 60, `al reabrir continúa el mundo ${a} → ${c}`);
    await p.click('#bMenu'); await p.setInputFiles('#archivo', f); await p.waitForTimeout(500); ok(await J(() => __juego.m.tick) === a[0], 'se abre el archivo guardado');
    await p.click('#vel [data-v="4"]'); const t0 = await J(() => __juego.m.tick); await p.waitForTimeout(3000); ok(await J(() => __juego.m.tick) - t0 > 20, 'la velocidad máxima avanza');
  }
  await foto('fin-' + parte); ok(!err.length, 'sin errores ' + err.slice(0, 3).join(' | ')); await b.close();
})().catch(e => { console.log('FALLA', parte, e.message.split('\n')[0], fallos.slice(0, 2).join(' | ')); process.exit(1); });
