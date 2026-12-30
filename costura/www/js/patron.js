// Piezas del patrón: formas, encaje sobre la tela y colocación automática. Todo en cm.
'use strict';
const ANCHO_TELA = 140;
/** Piezas que hacen falta para un diseño. Cada una se centra en (0, 0). */
function piezas(d, med) {
  const P = [], [pe, ci, ca] = med, T = CAT.talle[d.talle || 'natural'].y, dT = T - CINT, L = CAT.largo[d.largo].y - T, add = (n, p) => { const x = p.map(q => q[0]), y = p.map(q => q[1]), cx = (Math.min(...x) + Math.max(...x)) / 2, cy = (Math.min(...y) + Math.max(...y)) / 2; P.push({ n, p: p.map(q => [q[0] - cx, q[1] - cy]) }); };
  const b = pe / 4 + 3, w = ci / 4 + 3, h = ca / 4 + 3, sim = r => [...r, ...espejo(r).reverse()];
  const cuello = { redondo: [[0, 11], [4, 10], [7, 6], [8, 0]], pico: [[0, 18], [8, 0]], cuadrado: [[0, 11], [9, 11], [9.5, 0]], camisero: [[0, 8], [4, 5], [6.5, 0]], barco: [[0, 4], [8, 3], [13, 1]], cruzado: [[0, 19], [8, 0]], alto: [[0, 7], [5, 5], [7, 0]], halter: [[0, 3], [5, 0]] }[d.escote];
  const del = cuello ? [...cuello, [18, 3], [16.5, 12], [b, 18], [w, 41 + dT]] : [[0, 14], [7, 9], [b - 3, 13], [b, 18], [w, 41 + dT]];
  add('Delantero', sim(del)); add('Espalda', sim(cuello ? [[0, 3], ...cuello.slice(-1), [18, 3], [16.5, 12], [b, 18], [w, 41 + dT]] : [[0, 14], [b - 3, 14], [b, 18], [w, 41 + dT]]));
  const recta = [[0, 0], [w, 0], [h, Math.min(20, L * .5)], [h - 2, L]], F = { abertura: recta, peplo: recta, asimetrica: [[0, 3], [w, 0], [h + 18, L * .92], [h + 6, L * .7], [0, L * .62]], princesa: [[0, 4], [w + 3, 0], [66, L - 3], [40, L + 3], [0, L + 5]], tubo: [[0, 0], [w, 0], [h, 20], [h - 2, L]], a: [[0, 0], [w, 0], [h + 8, L], [0, L + 4]], vuelo: [[0, 3], [w, 0], [h + 21, L - 2], [h + 10, L + 3], [0, L + 6]], plisada: [[0, 0], [h + 14, 0], [h + 14, L]], volantes: [[0, 0], [h + 2, 0], [h + 4, L * .45]], globo: [[0, 0], [w + 6, 0], [h + 14, L * .5], [w + 8, L]], sirena: [[0, 0], [w, 0], [h, 20], [h - 5, L * .62], [h + 14, L], [0, L + 4]] }[d.falda];
  add('Falda delante', sim(F)); add('Falda detrás', sim(d.falda === 'asimetrica' ? F.map(([x, y]) => [x, y > 10 ? y + 14 : y]) : F));
  if (d.falda === 'peplo') add('Peplo', [[-34, 0], [34, 0], [42, 20], [-42, 20]]);
  if (d.escote === 'bardot') add('Volante de hombros', [[-50, 0], [50, 0], [50, 13], [-50, 13]]);
  if (d.escote === 'alto') add('Cuello', [[-19, 0], [19, 0], [19, 8], [-19, 8]]);
  if (d.falda === 'volantes') { const a = L * .32; for (const n of ['Volante 1', 'Volante 2']) add(n, [[-58, 0], [58, 0], [58, a], [-58, a]]); }
  const M = { casquillo: [[0, 0], [10, 3], [19, 11], [0, 13]], mariposa: [[0, 0], [14, 4], [27, 20], [0, 26]], obispo: [[0, 0], [8, 3], [19, 14], [23, 50], [20, 60]], jamon: [[0, 0], [16, 4], [28, 18], [15, 34], [11, 62]], corta: [[0, 0], [8, 3], [18, 13], [16, 25]], farol: [[0, 0], [12, 3], [24, 14], [20, 30]], larga: [[0, 0], [8, 3], [18, 14], [11, 62]], campana: [[0, 0], [8, 3], [18, 14], [15, 34], [25, 62]] }[d.manga];
  if (M) { add('Manga', sim(M)); add('Manga', sim(M)); }
  if (d.escote === 'camisero') add('Cuello', [[-21, 0], [21, 0], [24, 9], [-24, 9]]);
  return P;
}
const girar = (p, a) => { const c = [1, 0, -1, 0][a & 3], s = [0, 1, 0, -1][a & 3]; return p.map(([x, y]) => [x * c - y * s, x * s + y * c]); };
/** Contorno ya colocado, con su caja. */
function puesta(z) { const p = girar(z.p, z.a).map(([x, y]) => [x + z.x, y + z.y]); return { p, c: marco(p) }; }
function marco(p) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of p) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [a, b, c, d]; }
function dentro(p, x, y) { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [c, d] = p[j]; if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) r = !r; } return r; }
const cruz = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
function chocan(A, B) {
  const a = A.c, b = B.c, e = .05; if (a[0] >= b[2] - e || b[0] >= a[2] - e || a[1] >= b[3] - e || b[1] >= a[3] - e) return false;
  const p = A.p, q = B.p;
  for (let i = 0; i < p.length; i++) for (let j = 0, u = p[i], v = p[(i + 1) % p.length]; j < q.length; j++) { const s = q[j], t = q[(j + 1) % q.length], d1 = cruz(u, v, s), d2 = cruz(u, v, t), d3 = cruz(s, t, u), d4 = cruz(s, t, v); if (d1 * d2 < -1e-6 && d3 * d4 < -1e-6) return true; }
  const m = r => { const k = marco(r); return [(k[0] + k[2]) / 2, (k[1] + k[3]) / 2]; };
  return dentro(q, ...p[0]) || dentro(p, ...q[0]) || dentro(q, ...m(p)) || dentro(p, ...m(q));
}
const cabe = c => c[0] >= -.01 && c[2] <= ANCHO_TELA + .01 && c[1] >= -.01;
/** Coloca cada pieza en el primer hueco libre. fino: prueba giros y encaja formas; si no, trabaja con cajas. */
function colocar(Z, fino) {
  const orden = Z.map((z, i) => i).sort((a, b) => { const A = marco(Z[a].p), B = marco(Z[b].p); return (B[2] - B[0]) * (B[3] - B[1]) - (A[2] - A[0]) * (A[3] - A[1]); }), hechas = [], paso = fino ? 3 : 2;
  for (const i of orden) {
    let mejor = null;
    for (const a of fino ? [0, 2, 1, 3] : [0]) {
      const p = girar(Z[i].p, a), k = marco(p), w = k[2] - k[0], h = k[3] - k[1]; if (w > ANCHO_TELA) continue;
      const caj = [[k[0], k[1]], [k[2], k[1]], [k[2], k[3]], [k[0], k[3]]];
      busca: for (let y = 0; y < 900; y += paso) { if (mejor && y + h >= mejor.fin) break; for (let x = 0; x <= ANCHO_TELA - w; x += paso) { const dx = x - k[0], dy = y - k[1], q = (fino ? p : caj).map(v => [v[0] + dx, v[1] + dy]), o = { p: q, c: [x, y, x + w, y + h] }; if (!hechas.some(z => chocan(o, z))) { mejor = { x: dx, y: dy, a, fin: y + h, o }; break busca; } } }
    }
    Object.assign(Z[i], { x: mejor.x, y: mejor.y, a: mejor.a }); hechas.push(mejor.o);
  }
  return Math.max(...hechas.map(z => z.c[3]));
}
const metros = cm => Math.ceil(cm / 10) / 10;
