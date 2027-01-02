// Comprueba en muchos pisos al azar que se pueda llegar a la escalera y a cada objeto, contando columnas.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage(); await p.goto('file://' + path.resolve(__dirname, '../www/index.html')); await p.waitForSelector('[data-a=jugar]');
  console.log(await p.evaluate(() => {
    let n = 0, sec = 0, badG = 0, badS = 0, badI = 0, it = 0; const Q = 1.5;
    for (let k = 0; k < 420; k++) { const L = LEVEL.make(1 + k % 30), W = Math.ceil(LW * TW / Q), H = Math.ceil(LH * TH / Q), seen = new Uint8Array(W * H), wall = (x, y) => L.t[(y / TH | 0) * LW + (x / TW | 0)];
      const ok = (x, y) => !wall(x - 3.4, y) && !wall(x + 3.4, y) && !wall(x - 3.4, y - 2.4) && !wall(x + 3.4, y - 2.4) && !L.cols.some(c => Math.hypot(x - c.x, (y - c.y) * 1.25) < 6.3);
      const g = L.props.find(u => u.k === 'grieta' && !u.sale), st = [Math.round(L.start.y / Q) * W + Math.round(L.start.x / Q)]; seen[st[0]] = 1; if (g) { st.push(Math.round(g.to.y / Q) * W + Math.round(g.to.x / Q)); seen[st[1]] = 1; } while (st.length) { const c = st.pop(), x = c % W, y = c / W | 0; for (const [a, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const m = (y + d) * W + x + a; if (!seen[m] && ok((x + a) * Q, (y + d) * Q)) { seen[m] = 1; st.push(m); } } }
      const near = (o, r) => { for (let y = -r; y <= r; y += Q) for (let x = -r; x <= r; x += Q) if (Math.hypot(x, y) < r && seen[Math.round((o.y + y) / Q) * W + Math.round((o.x + x) / Q)]) return true; return false; };
      n++; if (g) { sec++; if (!near({ x: g.x, y: g.y + 7 }, 6)) badG++; } if (!near(L.stairs, 8)) badS++; for (const i of L.items) { it++; if (!near(i, i.k === 'cofre' ? 12 : 7)) badI++; } }
    return `pisos ${n}, escaleras inalcanzables ${badS}, objetos ${it}, inalcanzables ${badI}, salas secretas ${sec}, grietas inalcanzables ${badG}`;
  })); await b.close();
})();
