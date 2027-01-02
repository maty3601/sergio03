// Lámina con los dibujos que se pidan. Uso: node tests/lamina.js <salida.png> nombre[:cuadro,cuadro] ...
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'), [, , out, ...names] = process.argv;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage(); p.on('pageerror', e => console.log('ERROR', e.stack)); await p.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  const t0 = Date.now(); await p.goto('file://' + path.resolve(__dirname, '../www/index.html')); await p.waitForFunction(() => ART.ready); const t1 = Date.now();
  const r = await p.evaluate(names => { const t = performance.now(); while (ART.work(1e9)); const ms = Math.round(performance.now() - t), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1800; c.height = 1500; x.fillStyle = '#1a1620'; x.fillRect(0, 0, 1800, 1500); x.font = '700 9px "DejaVu Sans Mono",monospace'; const D = ART.data, W = 5, H = 9; let X = 4, Y = 4, mh = 0;
    const put = s => { if (X + s.w * W > 1796) { X = 4; Y += mh + 6; mh = 0; } for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) { const o = ((s.v + j) * 1024 + s.u + i) * 4, g = D[o + 3] & 127; if (!g) continue; x.fillStyle = `rgb(${D[o] * .32},${D[o + 1] * .32},${D[o + 2] * .32})`; x.fillRect(X + i * W, Y + j * H, W, H); x.fillStyle = `rgb(${D[o]},${D[o + 1]},${D[o + 2]})`; x.fillText(String.fromCharCode(g + 31), X + i * W, Y + j * H + 7.5); } X += s.w * W + 6; mh = Math.max(mh, s.h * H); };
    for (const q of names) { const [n, f] = q.split(':'); let a = ART.S[n]; if (!a) { console.log('falta ' + n); continue; } if (Array.isArray(a[0])) a = a[0]; if (!Array.isArray(a)) a = [a]; (f ? f.split(',').map(i => a[i]) : a).forEach(put); }
    return { url: c.toDataURL(), used: ART.used, ms }; }, names);
  fs.writeFileSync(out, Buffer.from(r.url.split(',')[1], 'base64')); console.log(`abrir ${t1 - t0} ms, resto ${r.ms} ms, lámina ${r.used} de 2048`); await b.close();
})().catch(e => { console.log('MAL', e.message.slice(0, 500)); process.exit(1); });
