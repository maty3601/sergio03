// Dibujo por código: telas, figura y vestidos. Unidades en cm, figura centrada en x = 0, cabeza en y = 0 y suelo en y = 170.
'use strict';
const color = id => (COLORES.find(c => c.id === id) || COLORES[0]).hex;
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mez = (a, b, t) => { const A = rgb(a), B = rgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const osc = (h, t) => mez(h, '#1A1030', t), cla = (h, t) => mez(h, '#FFFFFF', t);
const luz = h => { const c = rgb(h); return (c[0] * .3 + c[1] * .59 + c[2] * .11) / 255; };
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, sua = t => { t = lim(t, 0, 1); return t * t * (3 - 2 * t); };
const azar = s => { let x = s | 0 || 1; return () => { x = Math.imul(x ^ x >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0; let y = x ^ x >>> 13; y = Math.imul(y, 0x297a2d39); return ((y ^ y >>> 16) >>> 0) / 4294967296; }; };

const TINTA = '#1C2344';
const PIELES = ['#F7D3BD', '#EBB794', '#CF9068', '#9C6241', '#6B402C'];

/** Curva suave que pasa por los puntos. */
function curva(g, p, sigue) {
  sigue ? g.lineTo(p[0][0], p[0][1]) : g.moveTo(p[0][0], p[0][1]);
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c;
    g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
  }
}
const espejo = p => p.map(([x, y]) => [-x, y]);
function caja(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }


/* ---------- Telas ---------- */
const PPC = 12, LADO = 24 * PPC, telas = new Map();
/** Trozo de tela de 24 × 24 cm que se repite sin cortes. */
function trozo(d) {
  const k = [d.tela, d.est, d.c1, d.c2].join(); if (telas.has(k)) return telas.get(k);
  if (telas.size > 60) telas.delete(telas.keys().next().value);
  const c = document.createElement('canvas'); c.width = c.height = LADO; const g = c.getContext('2d'), A = color(d.c1), B = color(d.c2), L = 192, r = azar(7);
  g.scale(LADO / L, LADO / L); g.fillStyle = A; g.fillRect(0, 0, L, L);
  const rep = (x, y, f) => { for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) { g.save(); g.translate(x * L + i * L, y * L + j * L); f(); g.restore(); } };
  g.fillStyle = g.strokeStyle = B;
  if (d.est === 'lunares') for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) rep((i + (j % 2) / 2) / 4, (j + .5) / 4, () => { g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill(); });
  if (d.est === 'rayas') for (let i = 0; i < 6; i++) g.fillRect(i * L / 6 + 5, 0, 13, L);
  if (d.est === 'cuadros') { g.globalAlpha = .5; for (let i = 0; i < 6; i++) { g.fillRect(i * L / 6, 0, L / 12, L); g.fillRect(0, i * L / 6, L, L / 12); } g.globalAlpha = 1; }
  if (d.est === 'rombos') for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const x = (i + .5) * L / 3, y = (j + .5) * L / 2; g.beginPath(); g.moveTo(x, y - L / 4); g.lineTo(x + L / 6, y); g.lineTo(x, y + L / 4); g.lineTo(x - L / 6, y); g.fill(); g.strokeStyle = cla(A, .45); g.lineWidth = 1.5; g.beginPath(); g.moveTo(i * L / 3, j * L / 2); g.lineTo((i + 1) * L / 3, (j + 1) * L / 2); g.moveTo((i + 1) * L / 3, j * L / 2); g.lineTo(i * L / 3, (j + 1) * L / 2); g.stroke(); }
  if (d.est === 'flores') for (const [x, y, s, a] of [[.2, .2, 1, 0], [.7, .12, .7, 1], [.5, .5, 1.1, 2], [.05, .66, .75, .5], [.85, .55, .85, 3], [.28, .87, .85, 1.5], [.72, .86, 1, .3]]) rep(x, y, () => {
    g.rotate(a); g.scale(s, s); g.fillStyle = luz(A) > .5 ? '#3E7A4C' : '#8CC08F'; for (const q of [2.2, 4.4]) { g.save(); g.rotate(q); g.beginPath(); g.ellipse(24, 0, 9, 4, .3, 0, 7); g.fill(); g.restore(); }
    g.fillStyle = B; for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * 1.2566); g.beginPath(); g.ellipse(10, 0, 9, 7, 0, 0, 7); g.fill(); g.restore(); } g.fillStyle = luz(B) > .72 ? '#E9A62B' : '#FBE08A'; g.beginPath(); g.arc(0, 0, 5, 0, 7); g.fill(); });
  if (d.est === 'limones') for (const [x, y, a] of [[.22, .2, .5], [.7, .3, 2.4], [.3, .7, 3.8], [.8, .8, 5.4]]) rep(x, y, () => {
    g.rotate(a); g.fillStyle = luz(A) > .5 ? '#3F8650' : '#8CC891'; g.beginPath(); g.ellipse(-20, -13, 14, 6, .5, 0, 7); g.fill(); g.fillStyle = B; g.beginPath(); g.ellipse(0, 0, 19, 13, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(18, 0, 6, 4.5, 0, 0, 7); g.fill(); g.strokeStyle = cla(B, .6); g.lineWidth = 2.5; g.beginPath(); g.arc(0, 2, 11, 3.7, 5.2); g.stroke(); });
  if (d.est === 'hojas') for (const [x, y, a] of [[.15, .2, .6], [.6, .15, 2], [.4, .5, 5.5], [.9, .55, .9], [.15, .8, 2.6], [.65, .85, .2]]) rep(x, y, () => { g.rotate(a); g.fillStyle = B; g.beginPath(); g.moveTo(-26, 0); g.quadraticCurveTo(0, -17, 26, 0); g.quadraticCurveTo(0, 17, -26, 0); g.fill(); g.strokeStyle = A; g.lineWidth = 2; g.beginPath(); g.moveTo(-26, 0); g.lineTo(18, 0); for (const q of [-10, 0, 9]) { g.moveTo(q, 0); g.lineTo(q + 7, -6); g.moveTo(q, 0); g.lineTo(q + 7, 6); } g.stroke(); });
  if (d.est === 'estrellas') for (const [x, y, s, a] of [[.2, .22, 1, .2], [.68, .15, .6, .8], [.5, .55, 1.15, .4], [.9, .5, .55, 0], [.12, .75, .65, .5], [.8, .85, .95, .1], [.4, .93, .45, 0]]) rep(x, y, () => { g.rotate(a); g.fillStyle = B; g.beginPath(); for (let i = 0; i < 10; i++) { const R = (i % 2 ? 7 : 17) * s; g.lineTo(Math.sin(i * .6283) * R, -Math.cos(i * .6283) * R); } g.fill(); });
  if (d.est === 'cerezas') for (const [x, y, a] of [[.2, .22, 0], [.7, .16, .5], [.45, .6, -.4], [.92, .66, .2], [.12, .82, .4], [.68, .9, -.2]]) rep(x, y, () => { g.rotate(a); const v = luz(A) > .5 ? '#3E7A4C' : '#8CC08F'; g.strokeStyle = v; g.lineWidth = 2; g.beginPath(); g.moveTo(-8, 8); g.quadraticCurveTo(-4, -8, 4, -14); g.quadraticCurveTo(8, -4, 9, 6); g.stroke(); g.fillStyle = v; g.beginPath(); g.ellipse(12, -14, 9, 4, .3, 0, 7); g.fill(); for (const [u, w] of [[-9, 12], [9, 10]]) { g.fillStyle = B; g.beginPath(); g.arc(u, w, 8, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.65)'; g.beginPath(); g.ellipse(u - 2.6, w - 3, 2.2, 1.4, -.6, 0, 7); g.fill(); } });
  if (d.est === 'gallo') { const u = 6; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) rep(i / 4, j / 4, () => { g.fillRect(0, 0, 4 * u, 4 * u); for (const [x, y] of [[4, 0], [0, 4]]) for (let q = 0; q < 2; q++) { g.beginPath(); const X = (x + (x ? q * 2 : 0)) * u, Y = (y + (y ? q * 2 : 0)) * u; if (x) { g.moveTo(X, u * 2); g.lineTo(X + 2 * u, 0); g.lineTo(X + 2 * u, 2 * u); g.lineTo(X, 4 * u); } else { g.moveTo(u * 2, Y); g.lineTo(4 * u, Y); g.lineTo(2 * u, Y + 2 * u); g.lineTo(0, Y + 2 * u); } if (!q) g.fill(); } }); }
  if (d.est === 'tartan') { const C = luz(B) > .55 ? osc(A, .5) : cla(B, .75), f = (x, w, q, a) => { g.globalAlpha = a; g.fillStyle = q; for (const o of [0, 96]) { g.fillRect(x + o, 0, w, L); g.fillRect(0, x + o, L, w); } }; f(8, 34, B, .5); f(56, 8, B, .5); f(70, 8, B, .5); f(23, 3, C, .9); f(84, 3, C, .75); g.globalAlpha = .1; g.strokeStyle = '#000'; g.lineWidth = 1; g.beginPath(); for (let i = -L; i < L; i += 4) { g.moveTo(i, L); g.lineTo(i + L, 0); } g.stroke(); g.globalAlpha = 1; }
  if (d.est === 'cachemir') for (const [x, y, a, s] of [[.22, .25, .3, 1], [.72, .2, 2.6, .9], [.46, .62, 5.2, 1.05], [.95, .7, 1.2, .85], [.16, .88, 3.6, .75]]) rep(x, y, () => { g.rotate(a); g.scale(s, s); const got = k => { g.beginPath(); g.moveTo(0, -30 * k); g.bezierCurveTo(26 * k, -22 * k, 26 * k, 22 * k, 0, 22 * k); g.bezierCurveTo(-22 * k, 22 * k, -20 * k, -6 * k, -4 * k, -8 * k); g.bezierCurveTo(8 * k, -12 * k, 6 * k, -24 * k, 0, -30 * k); }; got(1); g.fillStyle = B; g.fill(); g.save(); g.translate(0, 3); got(.72); g.fillStyle = mez(A, B, .35); g.fill(); g.translate(0, 2); got(.42); g.fillStyle = luz(B) > .6 ? '#C9483F' : '#F3D28A'; g.fill(); g.restore(); g.fillStyle = B; for (let i = 0; i < 9; i++) { const q = i * .62 - .9; g.beginPath(); g.arc(Math.cos(q) * 23 + 1, Math.sin(q) * 26 + 1, 1.9, 0, 7); g.fill(); } });
  if (d.est === 'leopardo') { const q = azar(21); for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const R = 9 + q() * 4, ro = q() * 6, h = q(); rep((i + (j % 2) * .5 + q() * .25) / 6, (j + q() * .3) / 6, () => { g.rotate(ro); g.scale(1, .78); g.fillStyle = mez(A, B, .32); g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.strokeStyle = B; g.lineWidth = 5; for (const [a, b] of [[.2, 1.7], [2.2, 3.7 + h], [5, 5.9]]) { g.beginPath(); g.arc(0, 0, R, a, b); g.stroke(); } }); } }
  if (d.est === 'deco') { g.lineWidth = 2.6; for (let j = 7; j >= -1; j--) for (let i = -1; i < 5; i++) { const x = (i + (j & 1) * .5) * 48, y = j * 24 + 24; g.fillStyle = A; g.beginPath(); g.arc(x, y, 24, 3.1416, 0); g.closePath(); g.fill(); for (const R of [23, 16.5, 10]) { g.beginPath(); g.arc(x, y, R, 3.1416, 0); g.stroke(); } g.fillStyle = B; g.beginPath(); g.arc(x, y, 4.6, 3.1416, 0); g.fill(); } }
  // trama propia de cada tela
  const lin = (c, a, w, f) => { g.strokeStyle = c; g.globalAlpha = a; g.lineWidth = w; g.beginPath(); f(); g.stroke(); g.globalAlpha = 1; }, red = (p, o = 0) => { for (let i = 0; i < L; i += p) { g.moveTo(i + o, 0); g.lineTo(i + o, L); g.moveTo(0, i + o); g.lineTo(L, i + o); } };
  const grano = (n, a, w, h, cs) => { for (let i = 0; i < n; i++) { g.globalAlpha = a; g.fillStyle = cs[Math.floor(r() * cs.length)]; g.fillRect(r() * L, r() * L, w, h); } g.globalAlpha = 1; };
  if (d.tela === 'algodon') { lin('#fff', .09, .8, () => red(3)); lin('#201030', .06, .8, () => red(3, 1.5)); }
  if (d.tela === 'lino') for (let i = 0; i < L; i += 2.4) for (const v of [0, 1]) lin(r() > .5 ? '#fff' : '#2A1A00', .04 + r() * .13, 1 + r() * 1.2, () => { v ? (g.moveTo(i, 0), g.lineTo(i, L)) : (g.moveTo(0, i), g.lineTo(L, i)); });
  if (d.tela === 'vaquera') { lin('#fff', .26, 1.2, () => { for (let i = -L; i < L; i += 4) { g.moveTo(i, L); g.lineTo(i + L, 0); } }); grano(700, .1, 1.2, 5, ['#fff', '#0A1030']); }
  if (d.tela === 'lana') grano(3200, .1, 1.6, 2.6, ['#fff', '#100820']);
  if (d.tela === 'terciopelo') grano(2600, .07, .9, 4, ['#100018', '#100018', '#fff']);
  if (d.tela === 'crepe') grano(4200, .07, 1.3, 1, ['#fff', '#100820']);
  if (d.tela === 'punto') { lin('#fff', .13, 1, () => { for (let i = 0; i < L; i += 4) for (let j = 0; j < L; j += 4) { g.moveTo(i, j); g.lineTo(i + 2, j + 3); g.lineTo(i + 4, j); } }); lin('#100820', .1, 1, () => { for (let i = 0; i < L; i += 4) { g.moveTo(i, 0); g.lineTo(i, L); } }); }
  if (d.tela === 'tweed') { lin('#100820', .16, 1.4, () => { for (let j = 0; j < 8; j++) for (let i = -24; i < L; i += 6) { const y = j * 24; g.moveTo(i + (j % 2 ? 24 : 0), y); g.lineTo(i + (j % 2 ? 0 : 24), y + 24); } }); grano(2600, .5, 2.6, 1.6, [cla(A, .4), osc(A, .4), cla(A, .2), osc(A, .2), B, '#C98F4A', '#EDE6D6']); }
  if (d.tela === 'tafetan') { lin('#fff', .1, .8, () => { for (let i = 0; i < L; i += 3) { g.moveTo(0, i); g.lineTo(L, i); } }); lin('#100820', .07, .8, () => { for (let i = 0; i < L; i += 3) { g.moveTo(i, 0); g.lineTo(i, L); } }); }
  if (d.tela === 'seda' || d.tela === 'saten') lin('#fff', .05, .8, () => { for (let i = -L; i < L; i += 3) { g.moveTo(i, L); g.lineTo(i + L, 0); } });
  if (d.tela === 'gasa' || d.tela === 'organza') lin('#fff', .16, .8, () => red(3));
  if (d.tela === 'tul') { lin(cla(A, .6), .4, .9, () => { for (let j = 0; j < 24; j++) for (let i = 0; i < 24; i++) { const x = i * 8 + (j % 2) * 4, y = j * 8; g.moveTo(x + 3, y); g.arc(x, y, 3.4, 0, 6.3); } }); }
  if (d.tela === 'brocado') { const cl = luz(A) > .5 ? osc(A, .2) : cla(A, .28); for (const [x, y, q] of [[.25, .25, 1], [.75, .75, 1], [.75, .25, .55], [.25, .75, .55]]) rep(x, y, () => { g.scale(q, q); g.globalAlpha = .75; g.fillStyle = cl; for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * 1.5708); g.beginPath(); g.moveTo(0, -6); g.bezierCurveTo(18, -16, 14, -34, 0, -42); g.bezierCurveTo(-14, -34, -18, -16, 0, -6); g.fill(); g.rotate(.785); g.beginPath(); g.ellipse(0, -26, 4, 12, 0, 0, 7); g.fill(); g.strokeStyle = cl; g.lineWidth = 3; g.beginPath(); g.arc(9, -36, 7, 2.5, 6.6); g.stroke(); g.restore(); } g.fillStyle = A; g.beginPath(); g.arc(0, 0, 5, 0, 7); g.fill(); }); g.globalAlpha = 1; lin('#fff', .12, .9, () => { for (let i = 0; i < L; i += 3) { g.moveTo(0, i); g.lineTo(L, i); } }); }
  if (d.tela === 'encaje') { const cl = luz(A) > .45 ? osc(A, .32) : cla(A, .42); lin(cl, .28, .8, () => { for (let i = -L; i < L; i += 6) { g.moveTo(i, L); g.lineTo(i + L, 0); g.moveTo(i, 0); g.lineTo(i + L, L); } }); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) rep((i + (j % 2) / 2) / 4, (j + .5) / 4, () => { g.fillStyle = A; g.beginPath(); g.arc(0, 0, 16, 0, 7); g.fill(); g.fillStyle = cl; g.globalAlpha = .62; for (let q = 0; q < 6; q++) { g.save(); g.rotate(q * 1.0472 + j); g.beginPath(); g.ellipse(9, 0, 6.6, 3.4, 0, 0, 7); g.fill(); g.restore(); } g.globalAlpha = 1; g.fillStyle = A; g.beginPath(); g.arc(0, 0, 2.6, 0, 7); g.fill(); lin(cl, .7, 1.3, () => { g.moveTo(18.5, 0); g.arc(0, 0, 18.5, 0, 6.3); }); }); }
  if (d.tela === 'lentejuelas') { const im = d.est !== 'liso' ? g.getImageData(0, 0, LADO, LADO).data : null; for (let j = 0; j < 32; j++) for (let i = 0; i < 24; i++) { const x = i * 8 + (j % 2) * 4, y = j * 6; let q = A; if (im) { const o = ((Math.floor(y * LADO / L) % LADO) * LADO + Math.floor(x * LADO / L) % LADO) * 4; q = '#' + [0, 1, 2].map(k => im[o + k].toString(16).padStart(2, '0')).join(''); } const b = r(); q = b > .86 ? cla(q, .75) : b > .6 ? cla(q, .28) : b < .3 ? osc(q, .34) : q; for (const dy of j ? [0] : [0, L]) for (const dx of [0, L]) { if (dx && i) continue; g.fillStyle = q; g.beginPath(); g.arc(x + dx, y + dy, 4.7, 0, 7); g.fill(); g.strokeStyle = 'rgba(20,8,36,.35)'; g.lineWidth = .7; g.stroke(); } } }
  telas.set(k, c); return c;
}
function tela(g, d, ang = 0, ox = 0, oy = 0, esc = 1) { const p = g.createPattern(trozo(d), 'repeat'); p.setTransform(new DOMMatrix().translateSelf(ox, oy).rotateSelf(ang * 57.2958).scaleSelf(esc / PPC)); return p; }

/* ---------- Luz ----------
   Cada pieza se describe como una altura en cm; de su pendiente sale la luz, con una lámpara arriba a la izquierda. */
const LUZ = (v => { const n = Math.hypot(...v); return v.map(x => x / n); })([-.5, -.5, .75]), MED = (v => { const n = Math.hypot(...v); return v.map(x => x / n); })([LUZ[0], LUZ[1], LUZ[2] + 1]);
let hojaLuz = null;
/** Sombrea lo que haya recortado. z: caja [x0, y0, x1, y1]; alt(x, y): altura; M: material. */
let FINO = 1;   // detalle de la luz: se baja para las miniaturas
function relieve(g, z, alt, M, R = 3) {
  R *= FINO;
  const [x0, y0, x1, y1] = z, W = Math.max(2, Math.ceil((x1 - x0) * R)), H = Math.max(2, Math.ceil((y1 - y0) * R)), S = W + 2, h = new Float32Array(S * (H + 2));
  for (let j = 0; j < H + 2; j++) { const y = y0 + (j - .5) / R; for (let i = 0; i < S; i++) h[j * S + i] = alt(x0 + (i - .5) / R, y); }
  const im = new ImageData(W, H), D = im.data, [sr, sg, sb] = rgb(M.sombra), [lr, lg, lb] = rgb(M.clara), k = R / 2;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const o = (j + 1) * S + i + 1; let nx = (h[o - 1] - h[o + 1]) * k, ny = (h[o - S] - h[o + S]) * k; const q = 1 / Math.sqrt(nx * nx + ny * ny + 1); nx *= q; ny *= q;
    const f = nx * LUZ[0] + ny * LUZ[1] + q * LUZ[2], e = Math.max(0, nx * MED[0] + ny * MED[1] + q * MED[2]);
    let v = f < LUZ[2] ? -(LUZ[2] - f) / LUZ[2] * M.som : (f - LUZ[2]) / (1 - LUZ[2]) * M.luz; v += Math.pow(e, M.exp) * M.esp + (M.borde ? Math.pow(1 - q, 1.6) * M.borde : 0) - M.esp * M.base - (M.ao || 0) * Math.pow(1 - q, 1.5);
    const p = (j * W + i) * 4; if (v < 0) { D[p] = sr; D[p + 1] = sg; D[p + 2] = sb; D[p + 3] = Math.min(.82, -v) * 255; } else { D[p] = lr; D[p + 1] = lg; D[p + 2] = lb; D[p + 3] = Math.min(.9, v) * 255; }
  }
  const c = hojaLuz || (hojaLuz = document.createElement('canvas')); c.width = W; c.height = H; c.getContext('2d').putImageData(im, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(c, x0, y0, x1 - x0, y1 - y0);
}
/** Cómo responde a la luz cada tela. */
function material(d) {
  const T = CAT.tela[d.tela], A = color(d.c1), n = luz(A), o = 1 + Math.max(0, .45 - n) * 1.1;
  return { sombra: osc(mez(A, '#3A0E5C', .22), .62), clara: cla(A, d.tela === 'terciopelo' ? .5 : .82), som: (d.tela === 'terciopelo' ? 1.05 : .78) * (n > .85 ? .72 : 1), luz: (.1 + T.lus * .28) * o, esp: T.lus * .8 * o, exp: d.tela === 'saten' ? 14 : d.tela === 'tafetan' ? 22 : d.tela === 'lentejuelas' ? 9 : 16, base: .32, borde: d.tela === 'terciopelo' ? .55 * o : 0, rig: T.rig, tr: T.tr, ao: d.tela === 'terciopelo' ? 0 : .42 };
}
const arruga = (x, y) => Math.sin(x * .9 + Math.sin(y * .7) * 2.1) * Math.sin(y * 1.05 + Math.sin(x * .5) * 1.7);
const esfera = u => Math.sqrt(Math.max(0, 1 - u * u));
const sombraDe = (g, cm, a = .4) => { const e = g.getTransform().a; g.shadowColor = `rgba(20,8,40,${a})`; g.shadowBlur = cm * e; g.shadowOffsetX = cm * .35 * e; g.shadowOffsetY = cm * .5 * e; };
/** Dibuja en una hoja aparte y la posa con transparencia. */
function capa(g, alfa, fn) { const c = document.createElement('canvas'); c.width = g.canvas.width; c.height = g.canvas.height; const h = c.getContext('2d'); h.setTransform(g.getTransform()); fn(h); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = alfa; g.drawImage(c, 0, 0); g.restore(); }

/* ---------- Cuerpo ---------- */
const medio = c => c * .176;   // de contorno en cm a medio ancho visto de frente
const FC = { b: 1.02, w: .87, h: 1.07 };   // vista de frente, la cintura se ve más estrecha y la cadera más ancha que su contorno
const cuerpo = m => ({ b: medio(m[0]) * FC.b, w: medio(m[1]) * FC.w, h: medio(m[2]) * FC.h });
const CINT = 68;
/** Medio ancho del cuerpo a la altura y. */
function ancho(m, y) {
  const p = [[34, 15.5], [46, m.b * .95], [51, m.b], [59, mix(m.b, m.w, .76)], [CINT, m.w], [78, mix(m.w, m.h, .74)], [90, m.h], [104, m.h * .98], [120, m.h * .84]];
  for (let i = 1; i < p.length; i++) if (y <= p[i][0]) return mix(p[i - 1][1], p[i][1], sua((y - p[i - 1][0]) / (p[i][0] - p[i - 1][0])));
  return m.h * .84;
}
// brazo derecho: eje y grosor
function brazo(t) { const a = [16, 36], b = [22.5, 65], c = [24.6, 93]; const u = t * 2; const p = t < .5 ? [mix(a[0], b[0], u), mix(a[1], b[1], u)] : [mix(b[0], c[0], u - 1), mix(b[1], c[1], u - 1)]; p[0] += Math.sin(t * 3.14) * 1.2; return p; }
const NBR = [.972, -.235];
function tubo(t0, t1, f, n = 20) { const a = [], b = []; for (let i = 0; i <= n; i++) { const t = mix(t0, t1, i / n), p = brazo(t), w = f((t - t0) / (t1 - t0), t); a.push([p[0] + NBR[0] * w, p[1] + NBR[1] * w]); b.unshift([p[0] - NBR[0] * w, p[1] - NBR[1] * w]); } return [a, b]; }
/** Del punto (x, y) a (avance por el brazo, distancia al eje). */
const enBrazo = (x, y) => { let t = lim((y - 36) / 57, -.1, 1.1), p = brazo(t); t = lim(t + ((y - p[1]) * .972 + (x - p[0]) * .235) / 58, -.1, 1.1); p = brazo(t); return [t, (x - p[0]) * NBR[0] + (y - p[1]) * NBR[1]]; };
const pielM = p => ({ sombra: osc(mez(p, '#A02840', .3), .42), clara: cla(p, .7), som: .74, luz: .2, esp: .2, exp: 16, base: .25, ao: .4 });

function piernas(g, m, piel, zapato) {
  const M = pielM(piel);
  for (const q of [-1, 1]) {
    const x = m.h * .46; g.save();
    g.beginPath(); curva(g, [[q * (m.h * .98), 92], [q * (x + 7.4), 112], [q * (x + 4.6), 128], [q * (x + 5.7), 138], [q * (x + 2.3), 158], [q * (x + 2.4), 165]]); curva(g, [[q * (x - 2), 165], [q * (x - 2.2), 157], [q * (x - 4.7), 139], [q * (x - 3.8), 128], [q * (x - 6.5), 110], [0, 95]], 1); g.closePath(); g.fillStyle = piel; g.fill(); g.clip();
    const an = y => y < 126 ? mix(m.h * .56, 4.5, Math.sin(lim((y - 92) / 34, 0, 1) * 1.57)) : mix(4.7, 2.3, sua((y - 137) / 21));
    relieve(g, [Math.min(0, q * (m.h + 2)), 92, Math.max(0, q * (m.h + 2)), 166], (X, y) => { const w = an(y), c = q * (x + mix(1.6, 0, lim((y - 92) / 36, 0, 1))); return w * esfera((X - c) / w) * 1.2 + .3 * Math.exp(-(((X - c) / 2.6) ** 2 + ((y - 129) / 3) ** 2)); }, M); g.restore();
    const G = g.createLinearGradient(0, 160, 0, 171); G.addColorStop(0, cla(zapato, .28)); G.addColorStop(1, zapato); g.fillStyle = G; g.beginPath(); g.moveTo(q * (x - 2.8), 161); g.quadraticCurveTo(q * (x - 3.8), 170, q * (x + 1), 170.5); g.quadraticCurveTo(q * (x + 6.7), 170.7, q * (x + 5.5), 167); g.quadraticCurveTo(q * (x + 3.8), 163, q * (x + 3), 160.8); g.quadraticCurveTo(q * (x + .4), 166.4, q * (x - 2.8), 161); g.fill(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = .5; g.lineCap = 'round'; g.beginPath(); g.moveTo(q * (x + 1), 167.6); g.quadraticCurveTo(q * (x + 3), 167.4, q * (x + 4), 166.4); g.stroke();
  }
}
function torso(g, m, piel, esMadera) {
  const R = [[4.5, 20], [4.7, 28], [8, 31.5], [15.5, 34], [17.6, 37], [16, 43], ...[48, 51, 59, CINT, 78, 90, 97].map(y => [ancho(m, y), y])]; g.save();
  g.beginPath(); curva(g, R); curva(g, espejo(R).reverse(), 1); g.closePath(); g.fillStyle = piel; g.fill(); g.clip();
  const c = (x, y) => .5 * Math.exp(-(((y - 34.6 - Math.abs(x) * -.03) / .8) ** 2)) * sua((Math.abs(x) - 1.5) / 2) * sua((13 - Math.abs(x)) / 5);
  relieve(g, [-m.h - 2, 19, m.h + 2, 98], (x, y) => { const w = ancho(m, Math.max(y, 40)) + 1.6, cu = 4.4 * esfera(x / 4.9), to = w * .5 * esfera(x / w); if (y < 40) return mix(cu, to, sua((y - 27) / 11)) + c(x, y); return w * mix(.5, .66, sua((y - 40) / 12)) * esfera(x / w) + (esMadera ? 1.6 : 0) * Math.exp(-(((Math.abs(x) - m.b * .47) / 5.6) ** 2) - ((y - 50.5) / 6) ** 2) + (esMadera ? 0 : c(x, y)); }, pielM(piel)); g.restore();
}
function brazos(g, piel, abre = 0) {
  const w = u => mix(3.95, 1.95, Math.pow(u, .85)) + Math.sin(u * 3.1) * .35, M = pielM(piel);
  for (const q of [1, -1]) {
    g.save(); g.scale(q, 1); g.translate(15.4, 38); g.rotate(-abre); g.translate(-15.4, -38); const [a, b] = tubo(.06, 1, w), M2 = q > 0 ? M : M;
    g.save(); g.beginPath(); for (const v of [[0, 44], [17, 44], [22, 66], [23, 92], [22, 112], [0, 112]]) g.lineTo(...v); g.clip(); g.beginPath(); curva(g, a); curva(g, b, 1); g.closePath(); g.fillStyle = piel; sombraDe(g, 2.6, .42); g.fill(); g.restore();
    g.beginPath(); g.arc(16.2, 38.8, 4, 0, 7); curva(g, a); curva(g, b, 1); g.closePath(); g.moveTo(27.6, 97); g.ellipse(24.9, 97.3, 2.6, 5.6, .02, 0, 7); g.moveTo(23.6, 95.6); g.ellipse(22.5, 95.6, 1.15, 3.2, .4, 0, 7); g.fillStyle = piel; g.fill('nonzero'); g.clip();
    // al reflejar el brazo también se refleja la luz: se corrige invirtiendo la altura en x
    relieve(g, [8, 32, 33, 105], (x, y) => { let [t, s] = enBrazo(x, y); const W = t > 1 ? 2.8 : w(lim(t, 0, 1)); if (s < 0) s *= sua((t - .02) / .2); return W * esfera(lim(s / W, -1, 1)) * 1.15 + .35 * Math.exp(-(((t - .2) / .13) ** 2)); }, M2);
    g.strokeStyle = M.sombra; g.globalAlpha = .4; g.lineWidth = .3; g.beginPath(); for (const k of [-.9, .3, 1.5]) { g.moveTo(24.5 + k, 98.4); g.lineTo(24.6 + k * 1.05, 102.4); } g.stroke(); g.restore();
  }
}

/* ---------- Cabeza ---------- */
function mechas(g, c, L, w = .5) { L.forEach((p, i) => { g.strokeStyle = i % 3 ? osc(c, .28) : cla(c, .38); g.globalAlpha = i % 3 ? .5 : .42; g.lineWidth = w * (i % 2 ? .7 : 1); g.beginPath(); g.moveTo(p[0], p[1]); g.bezierCurveTo(...p.slice(2)); g.stroke(); }); g.globalAlpha = 1; }
function pelo(g, p, detras) {
  const [t, c] = p.pelo, s = osc(c, .3), bola = L => { for (const [x, y, r] of L) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); } }, G = g.createLinearGradient(-10, -8, 8, 40); G.addColorStop(0, cla(c, .16)); G.addColorStop(.4, c); G.addColorStop(1, s);
  const rizo = L => { for (const [x, y, r] of L) { const R = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); R.addColorStop(0, cla(c, .24)); R.addColorStop(.55, c); R.addColorStop(1, s); g.fillStyle = R; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = s; g.lineWidth = .35; g.globalAlpha = .6; g.beginPath(); g.arc(x, y, r * .6, 1, 4.4); g.stroke(); g.beginPath(); g.arc(x + r * .1, y, r * .3, 3.6, 7); g.stroke(); g.globalAlpha = 1; } };
  g.save(); g.lineCap = 'round';
  if (detras) {
    if (t === 'melena') { g.beginPath(); curva(g, [[0, -2], [11, 3], [13, 16], [12.5, 30], [15, 43], [9, 45.5], [3, 41], [-3, 41], [-9, 45.5], [-15, 43], [-12.5, 30], [-13, 16], [-11, 3], [0, -2]]); g.fillStyle = s; g.fill(); g.clip(); mechas(g, c, Array.from({ length: 34 }, (_, i) => { const x = -14 + i * .85; return [x * .8, 6, x * .95, 18, x * .82, 30, x * 1.05, 46]; })); }
    if (t === 'rizos') rizo([[-11, 24, 5], [11, 24, 5], [-13.6, 18, 5], [13.6, 18, 5], [-13.8, 10, 5.2], [13.8, 10, 5.2], [-11.4, 3, 5.4], [11.4, 3, 5.4], [-6, -2, 6], [6, -2, 6], [0, -4, 6.4]]);
    if (t === 'mono') { g.beginPath(); bola([[0, -5.4, 5.6]]); g.fillStyle = G; g.fill(); g.clip(); mechas(g, c, [[-5, -5, -4, -11, 3, -11, 5, -6], [-4, -3, -3, -9, 2, -9, 4, -4], [-5, -7, -1, -12, 4, -10, 5, -3], [-3, -1, -2, -6, 1, -6, 3, -2], [-5.5, -4, -2, 0, 2, 0, 5.5, -5]], .6); }
    g.restore(); return;
  }
  g.beginPath(); g.moveTo(-9.8, 14); g.bezierCurveTo(-12.6, -5, -4, -4.2, 1, -4); g.bezierCurveTo(9.6, -3.8, 12.6, 2, 9.8, 14); g.bezierCurveTo(9.4, 8.4, 7.4, 4.8, 3, 2.6); g.bezierCurveTo(.4, 6.2, -7.8, 6.4, -9.8, 14); if (t === 'corto') { g.moveTo(-7.6, 12); g.ellipse(-9.4, 12, 1.8, 5.4, .1, 0, 7); g.moveTo(11.2, 12); g.ellipse(9.4, 12, 1.8, 5.4, -.1, 0, 7); }
  g.fillStyle = G; g.save(); g.shadowColor = 'rgba(30,8,20,.45)'; g.shadowBlur = 1.2 * g.getTransform().a; g.shadowOffsetY = .7 * g.getTransform().a; g.fill(); g.restore(); g.save(); g.clip();
  mechas(g, c, Array.from({ length: 26 }, (_, i) => { const k = i / 25; return i % 2 ? [3, 3 - k * 6, 1 - k * 2, 5 - k * 9, -7 - k * 2, 5 - k * 8, -10.2, 14 - k * 9] : [3, 3 - k * 6, 6, 3 - k * 6, 9 + k, 5 - k * 5, 9.9, 14 - k * 8]; }), .42);
  g.globalAlpha = .34; g.strokeStyle = cla(c, .8); g.lineWidth = 1.5; g.beginPath(); g.moveTo(-8.6, 2.6); g.quadraticCurveTo(-5, -2, 0, -1.8); g.stroke(); g.beginPath(); g.moveTo(5, -1.2); g.quadraticCurveTo(7.4, 0, 8.6, 3); g.stroke(); g.restore();
  if (t === 'rizos') rizo([[-9.8, 7, 3.4], [9.8, 7, 3.4], [-8.2, 1, 4.2], [8.2, 1, 4.2], [-3.2, -3, 4.5], [3.4, -3, 4.5]]);
  if (t === 'trenza') { for (let i = 0; i < 8; i++) { const x = 10.4 + Math.sin(i * .9) * .4, y = 18 + i * 4.1, r = 3.1 - i * .14, z = i % 2 ? .55 : -.55, R = g.createLinearGradient(x - r, y, x + r, y); R.addColorStop(0, i % 2 ? cla(c, .2) : s); R.addColorStop(1, i % 2 ? s : c); g.fillStyle = R; g.beginPath(); g.ellipse(x, y, r, 3.1, z, 0, 7); g.fill(); g.strokeStyle = s; g.lineWidth = .3; g.globalAlpha = .7; for (const k of [-.4, .1, .5]) { g.beginPath(); g.moveTo(x - r * .7, y + k * 3 - (i % 2 ? 1 : -1)); g.lineTo(x + r * .7, y + k * 3 + (i % 2 ? 1 : -1)); g.stroke(); } g.globalAlpha = 1; } g.fillStyle = '#C92B3E'; caja(g, 8.8, 49, 3, 1.8, .8); g.fill(); g.fillStyle = c; g.beginPath(); g.moveTo(9.2, 50.6); g.lineTo(11.4, 50.6); g.lineTo(11.6, 55); g.lineTo(9.6, 54.4); g.fill(); }
  g.restore();
}
/** gesto: -1 disgusto … 1 alegría. */
function cabeza(g, p, gesto, t) {
  const piel = PIELES[p.piel], M = pielM(piel), s = M.sombra, c = p.cara || {}, cierra = t % 3.7 < .12, rie = gesto > .8, iris = ['#4F7CA8', '#5E8052', '#6A4126', '#3E2417', '#2E1A12'][p.piel];
  g.save(); g.lineCap = 'round'; g.fillStyle = s; g.globalAlpha = .4; g.beginPath(); g.moveTo(-4.7, 21); g.quadraticCurveTo(0, 31, 4.7, 21); g.fill(); g.globalAlpha = 1;
  for (const q of [-1, 1]) { g.fillStyle = mez(piel, s, .16); g.beginPath(); g.ellipse(q * 9.2, 13.6, 1.6, 2.7, q * .1, 0, 7); g.fill(); g.strokeStyle = s; g.lineWidth = .3; g.globalAlpha = .5; g.beginPath(); g.arc(q * 9.3, 13.4, 1, -1.4, 1.6); g.stroke(); g.globalAlpha = 1; }
  g.save(); g.beginPath(); curva(g, [[0, -1], [7.6, 2.6], [9.2, 11], [7.5, 18.4], [3.2, 23.4], [0, 24.6], [-3.2, 23.4], [-7.5, 18.4], [-9.2, 11], [-7.6, 2.6], [0, -1]]); g.fillStyle = piel; g.fill(); g.clip();
  relieve(g, [-10, -2, 10, 25.5], (x, y) => 6.4 * esfera(Math.min(1, Math.hypot(x / 10.4, (y - 11) / 15.4))) + 1.05 * Math.exp(-((x / 1.15) ** 2 + ((y - 14.2) / 2.3) ** 2)) + .55 * Math.exp(-((x / 4) ** 2 + ((y - 23) / 1.6) ** 2)) - .5 * Math.exp(-(((Math.abs(x) - 3.9) / 2.4) ** 2 + ((y - 11.6) / 1.8) ** 2)), { ...M, som: .5 }, 7);
  for (const q of [-1, 1]) { const R = g.createRadialGradient(q * 5.7, 16, 0, q * 5.7, 16, 3.4), b = rgb(mez(piel, '#E0304E', .5)); R.addColorStop(0, `rgba(${b},.55)`); R.addColorStop(1, `rgba(${b},0)`); g.fillStyle = R; g.fillRect(q * 5.7 - 4, 12, 8, 8); }
  g.restore();
  if (c.pecas) { g.fillStyle = s; g.globalAlpha = .55; for (const [x, y, r] of [[-6, 14.8, .3], [-4.8, 15.7, .26], [-7, 16, .3], [-5.7, 16.7, .22], [6, 14.8, .3], [4.8, 15.7, .26], [7, 16, .3], [5.6, 16.8, .22], [-1.2, 14.2, .2], [1.3, 14, .2]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.globalAlpha = 1; }
  for (const q of [-1, 1]) {
    const x = q * 3.95, y = 12.2; g.save(); g.translate(x, y); g.scale(q, 1); g.strokeStyle = '#1E1220';
    if (cierra || rie) { g.lineWidth = .62; g.beginPath(); if (rie) { g.moveTo(-1.9, .5); g.quadraticCurveTo(0, -1.7, 1.95, .4); } else { g.moveTo(-1.9, 0); g.quadraticCurveTo(0, 1.1, 1.95, -.1); } g.stroke(); }
    else {
      const ojo = () => { g.beginPath(); g.moveTo(-1.95, .3); g.bezierCurveTo(-1.3, -1.75, 1.3, -1.9, 2.05, .05); g.bezierCurveTo(1.2, 1.5, -1, 1.5, -1.95, .3); }; g.save(); ojo(); g.fillStyle = '#FFFDFB'; g.fill(); g.clip(); const I = g.createRadialGradient(0, .1, .2, 0, 0, 1.2); I.addColorStop(0, cla(iris, .3)); I.addColorStop(1, osc(iris, .3)); g.fillStyle = I; g.beginPath(); g.arc(.05, -.06, 1.3, 0, 7); g.fill(); g.fillStyle = '#120A14'; g.beginPath(); g.arc(.05, -.06, .64, 0, 7); g.fill(); g.fillStyle = 'rgba(30,10,30,.28)'; g.fillRect(-2.2, -1.8, 4.6, .7); g.fillStyle = '#fff'; g.beginPath(); g.arc(-.36 * q, -.5, .42, 0, 7); g.fill(); g.restore();
      g.lineWidth = .52; g.beginPath(); g.moveTo(-2, .32); g.bezierCurveTo(-1.3, -1.8, 1.3, -1.95, 2.1, .02); g.lineTo(2.55, -.4); g.stroke(); g.lineWidth = .24; g.globalAlpha = .5; g.strokeStyle = s; g.beginPath(); g.moveTo(-1.4, -1.5); g.quadraticCurveTo(.1, -2.5, 1.8, -1.4); g.moveTo(-1, 1); g.quadraticCurveTo(.4, 1.5, 1.7, .5); g.stroke(); g.globalAlpha = 1;
    }
    g.restore(); // ceja
    g.fillStyle = osc(p.pelo[1], .3); if (luz(p.pelo[1]) > .7) g.fillStyle = osc(p.pelo[1], .42); const e = gesto < 0 ? .7 : -.5 - gesto * .3; g.beginPath(); g.moveTo(q * 2.1, 8.7 + e); g.quadraticCurveTo(q * 4.3, 6.9 - gesto * .4, q * 6.3, 8.9); g.quadraticCurveTo(q * 4.3, 7.75 - gesto * .4, q * 2.2, 9.4 + e); g.fill();
  }
  g.strokeStyle = s; g.lineWidth = .36; g.globalAlpha = .65; g.beginPath(); g.moveTo(-1, 15.7); g.quadraticCurveTo(0, 16.5, 1, 15.7); g.stroke(); g.globalAlpha = 1;
  const la = c.labios || mez(piel, '#B4304A', .48), k = gesto * 1.7; g.fillStyle = la;
  if (rie) { g.fillStyle = '#6E1626'; g.beginPath(); g.moveTo(-3, 18.3); g.quadraticCurveTo(0, 18.9, 3, 18.3); g.quadraticCurveTo(0, 22.8, -3, 18.3); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-2.5, 18.5); g.quadraticCurveTo(0, 19, 2.5, 18.5); g.quadraticCurveTo(0, 20.1, -2.5, 18.5); g.fill(); g.strokeStyle = la; g.lineWidth = .6; g.beginPath(); g.moveTo(-3, 18.3); g.quadraticCurveTo(0, 18.9, 3, 18.3); g.quadraticCurveTo(0, 22.8, -3, 18.3); g.stroke(); }
  else { const a = 19 - k * .4, b = 19 + k * .5; g.beginPath(); g.moveTo(-2.7, a); g.quadraticCurveTo(-1, b - 1.05, 0, b - .5); g.quadraticCurveTo(1, b - 1.05, 2.7, a); g.quadraticCurveTo(0, b + 2, -2.7, a); g.fill(); g.strokeStyle = osc(la, .4); g.lineWidth = .28; g.beginPath(); g.moveTo(-2.7, a); g.quadraticCurveTo(0, b + .45, 2.7, a); g.stroke(); g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.ellipse(-.2, b + .72, .9, .2, 0, 0, 7); g.fill(); }
  if (c.mayor) { g.strokeStyle = s; g.globalAlpha = .45; g.lineWidth = .3; g.beginPath(); for (const q of [-1, 1]) { g.moveTo(q * 2.8, 14.5); g.quadraticCurveTo(q * 4.2, 15.2, q * 5.6, 14.4); g.moveTo(q * 2.6, 16); g.quadraticCurveTo(q * 3.9, 17, q * 3.8, 18.6); g.moveTo(q * 6.9, 11.6); g.lineTo(q * 8.1, 11); g.moveTo(q * 6.9, 12.4); g.lineTo(q * 8.1, 12.6); } g.moveTo(-3, 5.6); g.quadraticCurveTo(0, 5, 3, 5.6); g.stroke(); g.globalAlpha = 1; }
  if (c.gafas) { g.lineWidth = .62; for (const q of [-1, 1]) { g.fillStyle = 'rgba(210,232,255,.16)'; g.beginPath(); g.arc(q * 4, 12.1, 3.1, 0, 7); g.fill(); g.strokeStyle = '#3A2A33'; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = .35; g.beginPath(); g.arc(q * 4, 12.1, 2.4, 3.5, 4.5); g.stroke(); g.lineWidth = .62; } g.strokeStyle = '#3A2A33'; g.beginPath(); g.moveTo(-.95, 11.8); g.quadraticCurveTo(0, 11.2, .95, 11.8); g.stroke(); }
  if (c.perlas) for (let i = 0; i <= 12; i++) { const a = i / 12 * 3.14; g.save(); g.translate(Math.cos(a) * 6.4, 28 + Math.sin(a) * 5); adorno(g, 'perla', 'crema', .85); g.restore(); }
  g.restore();
}

/* ---------- Vestido ---------- */
const PLANA = { tubo: 1, sirena: 1, abertura: 1, peplo: 1 };
const completo = d => (d.talle ? d : { ...d, talle: 'natural' });
const sinHombros = d => ['corazon', 'bardot', 'halter'].includes(d.escote);
/** Silueta de la falda: T cintura, H bajo, f(y) medio ancho, frente(u) altura del bajo. */
function perfilFalda(d0, m) {
  const d = completo(d0), T = CAT.talle[d.talle].y, H = CAT.largo[d.largo].y, rig = CAT.tela[d.tela].rig, base = y => ancho(m, y), k = y => Math.max(0, (y - T) / 70), w0 = base(T) + 1.2, hp = Math.max(m.h + 1.2, w0), c = .8 + rig * .4, F = d.talle === 'bajo' ? .72 : 1;
  const min = f => y => Math.max(y < 104 ? base(y) + 1.1 : 0, f(y)), cae = (v, p) => min(y => w0 + (hp - w0) * Math.min(1, k(y) * 2.6) + v * c * F * Math.pow(k(y), p)), recta = y => y < 90 ? base(y) + 1.2 : mix(m.h + 1.2, m.h * .9 + 1, lim((y - 90) / 50, 0, 1));
  const f = {
    tubo: recta, abertura: recta, peplo: recta, a: cae(8.5, .85), vuelo: cae(24, .6), plisada: cae(12.5, .75), volantes: cae(14, .8), asimetrica: cae(19, .65), princesa: y => Math.min(61, cae(37, .42)(y)),
    globo: y => { const u = lim((y - T) / (H - T), 0, 1); return Math.max(y < 95 ? base(y) + 1 : 0, mix(w0, m.h + 1, sua(u)) + 14 * c * Math.sin(Math.pow(u, .75) * 3.1)); },
    sirena: y => { const K = Math.min(H - 20, 122), b = y < 90 ? base(y) + 1 : mix(m.h + 1, m.h * .8, lim((y - 90) / Math.max(1, K - 90), 0, 1)); return y > K ? b + 19 * c * Math.pow((y - K) / (H - K), 1.4) : b; },
  }[d.falda];
  return { T, H, f, rig };
}
function escote(d) { // mitad derecha, del hombro al centro
  return { redondo: [[8.6, 31.6], [8, 37], [5, 41.6], [0, 43]], pico: [[8.4, 31.6], [4.4, 40], [0, 49]], cuadrado: [[9.6, 31.9], [9.4, 42], [0, 42.4]], camisero: [[6.2, 30.6], [3, 35.4], [0, 40]], barco: [[13.6, 33.3], [8, 35.6], [0, 36.6]], cruzado: [[8.2, 31.6], [4.6, 41], [0, 51]], alto: [[5.6, 30.4], [5.1, 25], [0, 26]], halter: [[5.2, 27.6], [3, 30.6], [0, 31.4]] }[d.escote] || null;
}
function bordeCorazon(m) { const p = []; for (let i = -14; i <= 14; i++) { const u = Math.abs(i / 14); p.push([i / 14 * (m.b * .98 + .5), 48 - Math.sin(Math.pow(u, .62) * 2.55) * 6]); } return p; }
function lineaEscote(g, d, m) { // traza el borde superior
  const n = escote(d); if (d.escote === 'corazon') return curva(g, bordeCorazon(m)); if (d.escote === 'bardot') { g.moveTo(-m.b, 43.4); return g.quadraticCurveTo(0, 46.4, m.b, 43.4); }
  if (d.escote === 'cuadrado' || d.escote === 'pico') { [...espejo(n), ...[...n].reverse().slice(1)].forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...q)); } else curva(g, [...espejo(n), ...[...n].reverse().slice(1)]);
}
const anchoCuerpo = (d, m, y) => d.talle === 'bajo' ? Math.max(ancho(m, y) + 1, mix(m.b, m.h, lim((y - 51) / 33, 0, 1)) * .97) : ancho(m, y) + 1;
function pathCuerpo(g, d, m) {
  const T = CAT.talle[d.talle].y, lado = [[ancho(m, 47) + .5, 46.5], ...[51, 59, 68, 76].filter(y => y < T - 2).map(y => [anchoCuerpo(d, m, y), y]), [anchoCuerpo(d, m, T) + .2, T]];
  g.beginPath();
  if (d.escote === 'corazon' || d.escote === 'bardot') { const R = [[m.b * .98 + .5, d.escote === 'bardot' ? 42.8 : 44.4], ...lado.slice(1)]; if (d.escote === 'corazon') curva(g, bordeCorazon(m)); else { g.moveTo(-R[0][0], 42.8); g.quadraticCurveTo(0, 45.6, R[0][0], 42.8); } curva(g, R, 1); curva(g, espejo(R).reverse(), 1); }
  else {
    const n = escote(d), recto = d.escote === 'cuadrado' || d.escote === 'pico', manga = d.manga !== 'sin', ho = d.escote === 'halter' ? n[0] : manga ? [17.4, 35] : [15.2, 33.6];
    const sisa = d.escote === 'halter' ? [ho, [7.4, 35], [11.5, 41.5], lado[0]] : [ho, [manga ? 17 : 14.4, 40], lado[0]];
    const ne = (p, s) => recto ? p.forEach(q => g.lineTo(q[0], q[1])) : curva(g, p, s);
    g.moveTo(...n[n.length - 1]); ne([...n].reverse(), 1); g.lineTo(ho[0], ho[1]); curva(g, sisa, 1); curva(g, lado, 1); curva(g, espejo(lado).reverse(), 1); curva(g, espejo(sisa).reverse(), 1); ne(espejo(n), 1);
  }
  g.closePath();
}
const borde = d => { const A = color(d.c1); return osc(A, luz(A) < .25 ? .6 : .4); };
/** Un paño de falda: F {T, H, f, frente}, N pliegues, s profundidad, tipo de pliegue. */
function pano(g, d, F, N, s, tipo) {
  const { T, H, f } = F, M = material(d), W = f(H - .01), pie = F.pie, X = (y, u) => u * f(Math.min(y, H - .01)), nG = N ? Math.min(10, N) : 1, P = 14;
  const cont = (a, b, e) => { g.beginPath(); for (let j = 0; j <= P; j++) { const y = mix(T, pie(a), j / P); g.lineTo(X(y, a), y); } const n = Math.max(6, Math.round((b - a) * 70)); for (let j = 1; j <= n; j++) { const u = mix(a, b, j / n), y = pie(u); g.lineTo(X(y, u) + (j === n ? e : 0), y); } for (let j = P - 1; j >= 0; j--) { const y = mix(T, pie(b), j / P); g.lineTo(X(y, b) + e, y); } g.closePath(); };
  g.lineJoin = 'round'; for (let i = 0; i < nG; i++) { const a = -1 + 2 * i / nG, b = a + 2 / nG, um = (a + b) / 2; cont(a, b, i < nG - 1 ? .25 : 0); g.fillStyle = tela(g, d, nG > 1 ? -Math.atan(um * (W - f(T)) / (H - T)) : 0, 0, CINT); g.fill(); }
  g.save(); cont(-1, 1, 0); g.clip(); const bajo = Math.max(pie(0), pie(1), pie(.5)) + 2, xm = Math.max(W, f((T + H) / 2), f(T + 20)) + 1, r3 = d.tela === 'lino' ? .16 : d.tela === 'punto' || d.tela === 'crepe' ? .03 : .07 * (1 - CAT.tela[d.tela].lus * .8);
  relieve(g, [-xm, T, xm, bajo], (x, y) => {
    const w = Math.max(1, f(Math.min(y, H - .01))), u = lim(x / w, -1, 1), v = lim((y - T) / (H - T), 0, 1); let h = w * (N ? .42 : .6) * esfera(u * .985) + arruga(x * .8, y * .6) * r3;
    if (!N) { h += 1.3 * Math.exp(-(((Math.abs(x) - w * .46) / (w * .4)) ** 2) - ((y - 93) / 15) ** 2) + .8 * Math.exp(-((x / (w * .5)) ** 2) - ((y - 80) / 8) ** 2); h += .16 * Math.sin(y * .85 + Math.abs(x) * .35) * Math.exp(-(((y - T - 7) / 6) ** 2)); if (tipo === 'sirena') { const q = sua((v - .5) / .5); h += q * w / 19 * Math.cos(u * 6 * 3.1416 + .4) * .8; } return h; }
    const ph = u * N * 3.1416 + Math.sin(u * 4.7 + 1) * .8 + Math.sin(v * 2.4 + u * 6) * .22, am = w / (N * 3.1416) * s;
    if (tipo === 'plisada') { const q = ((u * N * .5) % 1 + 1) % 1; return h + (q < .82 ? q / .82 : (1 - q) / .18) * w / N * .75 * (.45 + v * .55); }
    const on = Math.cos(ph), pl = M.rig > .7 ? Math.sign(on) * Math.pow(Math.abs(on), .75) : on;
    if (tipo === 'globo') return h + am * 1.2 * pl * (Math.pow(1 - v, 2) + Math.pow(v, 3) * 1.3);
    return h + am * pl * Math.pow(v, .55) + w / (N * 7) * .75 * Math.cos(ph * 2.3 + .7) * Math.pow(1 - v, 2.4);
  }, M);
  const G = g.createLinearGradient(0, T, 0, T + 13); G.addColorStop(0, 'rgba(26,10,52,.34)'); G.addColorStop(1, 'rgba(26,10,52,0)'); if (F.ao !== 0) { g.fillStyle = G; g.fillRect(-xm, T, xm * 2, 14); } g.restore();
  cont(-1, 1, 0); g.strokeStyle = borde(d); g.lineWidth = .34; g.globalAlpha = .75; g.stroke(); g.globalAlpha = 1;
}
const PLIEGUES = { a: 5, vuelo: 9, plisada: 18, volantes: 9, globo: 9, asimetrica: 8, princesa: 13 };
function bajoFalda(d, P) {
  const { T, H, f } = P, W = f(H - .01), N = PLIEGUES[d.falda] || 0, onda = PLANA[d.falda] || d.falda === 'globo' ? 0 : d.falda === 'plisada' ? .3 : d.falda === 'a' ? .4 : .9, c = Math.min(3.2, W * .075), n = N * (P.rig > .7 ? .8 : 1);
  if (d.falda === 'asimetrica') { const sube = Math.min(30, (H - T) * .42); return u => H + c - 3 - sube * Math.pow(1 - Math.min(1, Math.abs(u)) ** 1.7, 1.1) + Math.cos(u * N * 3.1416) * .8; }
  return u => H + (1 - u * u) * c + Math.cos(u * n * 3.1416) * onda;
}
function falda(g, d, m) {
  const P = perfilFalda(d, m), { T, H, f, rig } = P, N = Math.round((PLIEGUES[d.falda] || 0) * (d.falda === 'plisada' ? 1 : mix(1.25, .8, rig))), s = mix(.62, .85, rig), pie = P.pie = bajoFalda(d, P), W = f(H - .01), tr = CAT.tela[d.tela].tr;
  const todo = h => {
    if (d.falda === 'volantes') { const K = [0, 1, 2, 3].map(i => mix(T, H, i / 3)); for (const i of [2, 1, 0]) { const a = i ? K[i] - 3 : T, b = K[i + 1], w0 = i ? f(K[i]) * .9 : f(T), w1 = f(b) * (i === 2 ? 1 : 1.03), v = { T: a, H: b, f: y => Math.max(y < 104 ? ancho(m, y) + 1 : 0, mix(w0, w1, Math.pow(lim((y - a) / (b - a), 0, 1), .6))), ao: i ? 0 : 1 }; v.pie = i === 2 ? pie : u => b + (1 - u * u) * 2.4 + Math.cos(u * 11 * 3.1416) * .9; if (i < 2) { h.save(); sombraDe(h, 2, .5); h.fillStyle = osc(color(d.c1), .2); h.beginPath(); for (let j = 0; j <= 60; j++) { const u = -1 + j / 30; h.lineTo(u * w1 * .99, v.pie(u) - .4); } h.lineTo(0, a + 4); h.fill(); h.restore(); } pano(h, d, v, 11, .8, ''); } }
    else pano(h, d, P, N, s, d.falda);
    if (d.falda === 'peplo') { const b = T + 21, w1 = m.h + 9 + rig * 4, v = { T, H: b, f: y => mix(f(T), w1, Math.pow(lim((y - T) / 21, 0, 1), .6)) }; v.pie = u => b + (1 - u * u) * 2.6 + Math.cos(u * 9 * 3.1416) * .7; h.save(); sombraDe(h, 2.4, .5); h.fillStyle = color(d.c1); h.beginPath(); h.moveTo(-f(T), T); for (let j = 0; j <= 60; j++) { const u = -1 + j / 30; h.lineTo(u * w1 * .98, v.pie(u) - .5); } h.lineTo(f(T), T); h.fill(); h.restore(); pano(h, d, v, 9, .85, ''); }
  };
  if (d.falda === 'abertura') capa(g, 1, h => { todo(h); h.globalCompositeOperation = 'destination-out'; const x = m.h * .42, y = Math.min(T + 40, H - 14); h.beginPath(); h.moveTo(x, y); h.quadraticCurveTo(x + 1, (y + H) / 2, x - 1.5, H + 6); h.lineTo(W * .86, H + 6); h.quadraticCurveTo(x + 5, (y + H) / 2, x, y); h.fill(); });
  else if (tr) {
    const L = { T, H: Math.min(H - 9, 121), rig: .3, f: y => Math.min(f(y), ancho(m, Math.min(y, 90)) + 1.6 + (y - T) * .06) }; L.pie = u => L.H + (1 - u * u) * 1.6; pano(g, { ...d, tela: 'crepe', est: 'liso', c1: d.c1 }, L, 0, 0, '');
    if (d.tela === 'tul') capa(g, .5, h => { const v = { ...P, H: H - 5, f: y => f(y + 4) * .94, pie: u => pie(u * .9) - 5 }; pano(h, d, v, N + 3, s, ''); }); capa(g, 1 - tr, todo);
  } else todo(g);
  return { T, H, W, pie, X: u => { const y = pie(u); return u * f(Math.min(y, H - .01)); } };
}
const MANGA = {
  casquillo: [.15, u => mix(5.2, 7.2, u)], corta: [.33, u => mix(5.2, 6, u)], mariposa: [.3, u => mix(5, 11.5, Math.pow(u, .8))], farol: [.36, u => 4.8 + 4.8 * Math.sin(Math.pow(u, .8) * 3)], larga: [.94, u => mix(5.2, 3.3, Math.pow(u, .7))],
  obispo: [.95, u => u < .4 ? mix(5.2, 5.6, u / .4) : 5.6 + 3.6 * Math.sin(Math.pow((u - .4) / .6, 1.5) * 2.75) - 1.3 * Math.pow((u - .4) / .6, 5) * 1.6], jamon: [.94, u => mix(4.4, 3, u) + 6 * Math.exp(-(((u - .17) / .17) ** 2))], campana: [.92, u => u < .45 ? mix(5.2, 4.3, u / .45) : mix(4.3, 10.5, Math.pow((u - .45) / .55, 1.3))],
};
function mangas(g, d) {
  if (d.manga === 'sin') return; const M = material(d), h0 = sinHombros(d) ? .13 : -.03, [T, f] = MANGA[d.manga], tr = CAT.tela[d.tela].tr, fru = { farol: 1, obispo: 1, jamon: 1, mariposa: 2, campana: 3 }[d.manga];
  const una = (g, q) => {
    g.save(); g.scale(q, 1); const [a, b] = tubo(h0, T, f), z = b[b.length - 1], fin = brazo(T + .015), on = d.manga === 'mariposa' ? 1.6 : 0;
    const via = () => { g.beginPath(); g.moveTo(...z); g.bezierCurveTo(z[0] + 2, a[0][1] - 1.9, a[0][0] - .8, a[0][1] - 2.6, a[0][0], a[0][1]); curva(g, a, 1); const e = a[a.length - 1]; if (on) for (let i = 1; i <= 24; i++) { const u = i / 24; g.lineTo(mix(e[0], b[0][0], u), mix(e[1], b[0][1], u) + Math.sin(u * 3.14) * 2 + Math.sin(u * 25) * .7); } else g.quadraticCurveTo(fin[0], fin[1] + 1.4, b[0][0], b[0][1]); curva(g, b, 1); g.closePath(); };
    via(); g.save(); if (!tr) sombraDe(g, 1.6, .42); g.fillStyle = tela(g, d, -.23, 16, 36); g.fill(); g.restore(); g.save(); g.clip();
    relieve(g, [4, 28, 42, Math.max(fin[1], b[0][1]) + 5], (x, y) => { const [t, s] = enBrazo(x, y), u = lim((t - h0) / (T - h0), 0, 1), w = f(u), k = lim(s / w, -1, 1); let h = w * .85 * esfera(k) + arruga(x, y) * .06;
      if (T > .5) h += .3 * Math.sin(t * 62 + s * .9) * Math.exp(-(((t - .5) / .13) ** 2)) + .22 * Math.sin(t * 70 - s) * Math.exp(-(((t - .86) / .1) ** 2));
      if (fru === 1) { const e = d.manga === 'jamon' ? Math.exp(-(((u - .1) / .16) ** 2)) : d.manga === 'obispo' ? Math.exp(-(((u - .9) / .18) ** 2)) : Math.pow(Math.abs(u * 2 - 1), 1.4); h += e * w * .1 * Math.cos(k * 11); } if (fru >= 2) h += Math.pow(u, 1.5) * w * .11 * Math.cos(k * (fru === 2 ? 10 : 8) + .5);
      return h; }, M); g.restore(); via(); g.strokeStyle = borde(d); g.lineWidth = .34; g.globalAlpha = .75; g.stroke(); g.globalAlpha = 1;
    if (['farol', 'larga', 'obispo', 'jamon'].includes(d.manga)) { const [c, e] = tubo(T - .035, T + .012, () => (d.manga === 'obispo' ? 3.3 : f(1)) + .45, 2); g.beginPath(); curva(g, c); curva(g, e, 1); g.closePath(); g.fillStyle = tela(g, d, -.23); g.fill(); g.fillStyle = 'rgba(26,10,52,.2)'; g.fill(); g.lineWidth = .3; g.stroke(); }
    if ((d.remates || []).includes('vivo')) { const e = a[a.length - 1]; g.strokeStyle = color(d.cr || d.c2); g.lineWidth = .9; g.beginPath(); g.moveTo(...e); g.quadraticCurveTo(fin[0], fin[1] + 1.4, b[0][0], b[0][1]); g.stroke(); }
    g.restore();
  };
  for (const q of [1, -1]) tr ? capa(g, 1 - tr * 1.1, h => una(h, q)) : una(g, q);
}
function puntilla(g, pts, r, c) { g.save(); g.lineWidth = .3; g.fillStyle = c; g.strokeStyle = osc(c, .25); g.lineWidth = .3; for (const [x, y] of pts) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); g.save(); g.fillStyle = osc(c, .35); g.beginPath(); g.arc(x, y + r * .25, r * .3, 0, 7); g.fill(); g.restore(); } g.restore(); }
function lazo(g, r, c) { g.fillStyle = c; g.strokeStyle = osc(c, .35); g.lineWidth = r * .09; g.lineJoin = 'round'; for (const q of [-1, 1]) { g.beginPath(); g.moveTo(0, 0); g.lineTo(q * r * .75, r * 1.05); g.lineTo(q * r * .3, r * 1.1); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(q * r * .5, -r * .8, q * r * 1.15, -r * .6, q * r, 0); g.bezierCurveTo(q * r * 1.15, r * .55, q * r * .5, r * .5, 0, 0); g.fill(); g.stroke(); } g.beginPath(); g.ellipse(0, 0, r * .22, r * .27, 0, 0, 7); g.fillStyle = osc(c, .15); g.fill(); g.stroke(); }
function adorno(g, k, c0, r) {
  const c = color(c0), s = osc(c, .35); g.lineWidth = r * .1; g.strokeStyle = s; g.fillStyle = c; g.lineJoin = 'round'; g.lineCap = 'round';
  if (k === 'boton') { g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(0, 0, r * .68, 0, 7); g.stroke(); g.fillStyle = s; for (const [x, y] of [[-.24, -.24], [.24, -.24], [-.24, .24], [.24, .24]]) { g.beginPath(); g.arc(x * r, y * r, r * .13, 0, 7); g.fill(); } }
  if (k === 'lazo') lazo(g, r, c);
  if (k === 'bolsillo') { g.beginPath(); g.moveTo(-r * .8, -r * .8); g.lineTo(r * .8, -r * .8); g.lineTo(r * .78, r * .45); g.quadraticCurveTo(r * .7, r * .95, 0, r); g.quadraticCurveTo(-r * .7, r * .95, -r * .78, r * .45); g.closePath(); g.fill(); g.stroke(); g.fillStyle = osc(c, .13); g.fillRect(-r * .8, -r * .8, r * 1.6, r * .35); g.save(); g.setLineDash([r * .14, r * .1]); g.strokeStyle = cla(c, .55); g.lineWidth = r * .05; g.beginPath(); g.moveTo(-r * .66, -r * .35); g.lineTo(-r * .64, r * .4); g.quadraticCurveTo(-r * .55, r * .8, 0, r * .85); g.quadraticCurveTo(r * .55, r * .8, r * .64, r * .4); g.lineTo(r * .66, -r * .35); g.stroke(); g.restore(); }
  if (k === 'flor') { for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * 1.047 + j * .5); g.fillStyle = j ? cla(c, .18) : c; const R = r * (j ? .32 : .5); g.beginPath(); g.ellipse(R, 0, R * .95, R * .62, 0, 0, 7); g.fill(); g.lineWidth = r * .05; g.stroke(); g.restore(); } g.fillStyle = luz(c) > .75 ? '#E9A62B' : '#FBE08A'; g.beginPath(); g.arc(0, 0, r * .2, 0, 7); g.fill(); }
  if (k === 'parche') { g.beginPath(); g.moveTo(0, r * .9); g.bezierCurveTo(-r * 1.7, -r * .3, -r * .7, -r * 1.3, 0, -r * .4); g.bezierCurveTo(r * .7, -r * 1.3, r * 1.7, -r * .3, 0, r * .9); g.fill(); g.setLineDash([r * .2, r * .14]); g.strokeStyle = cla(c, .6); g.stroke(); g.setLineDash([]); }
  if (k === 'perla') { const G = g.createRadialGradient(-r * .35, -r * .35, r * .1, 0, 0, r); G.addColorStop(0, '#fff'); G.addColorStop(.5, cla(c, .3)); G.addColorStop(1, s); g.fillStyle = G; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); }
  if (k === 'mariposa') { for (const q of [-1, 1]) { g.save(); g.scale(q, 1); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(r * .3, -r * 1.2, r * 1.2, -r, r * .95, -r * .2); g.bezierCurveTo(r * .8, r * .15, r * .3, r * .1, 0, 0); g.fill(); g.stroke(); g.fillStyle = osc(c, .16); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(r * .5, r * .1, r * .9, r * .4, r * .55, r * .8); g.bezierCurveTo(r * .3, r, r * .08, r * .5, 0, 0); g.fill(); g.stroke(); g.fillStyle = cla(c, .55); g.beginPath(); g.ellipse(r * .68, -r * .5, r * .13, r * .2, .5, 0, 7); g.ellipse(r * .42, r * .5, r * .09, r * .13, -.4, 0, 7); g.fill(); g.restore(); } g.fillStyle = TINTA; g.beginPath(); g.ellipse(0, 0, r * .07, r * .42, 0, 0, 7); g.fill(); }
  if (k === 'borla') { g.lineWidth = r * .07; for (let i = -5; i <= 5; i++) { g.strokeStyle = i % 2 ? c : osc(c, .22); g.beginPath(); g.moveTo(i * r * .04, -r * .3); g.quadraticCurveTo(i * r * .1, r * .3, i * r * .085, r); g.stroke(); } g.fillStyle = c; g.strokeStyle = s; g.beginPath(); g.arc(0, -r * .5, r * .3, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#E2B443'; g.fillRect(-r * .25, -r * .27, r * .5, r * .13); g.beginPath(); g.arc(0, -r * .9, r * .13, 0, 7); g.stroke(); }
  if (k === 'camelia') { const L = [[9, .72, .36], [7, .48, .32], [5, .26, .26]]; L.forEach(([n, R, a], j) => { for (let i = 0; i < n; i++) { g.save(); g.rotate(i * 6.283 / n + j * .4); const G = g.createRadialGradient(R * r, 0, 0, R * r * .7, 0, a * r * 1.3); G.addColorStop(0, cla(c, .35)); G.addColorStop(1, osc(c, .16)); g.fillStyle = G; g.beginPath(); g.arc(R * r, 0, a * r, 0, 7); g.fill(); g.lineWidth = r * .035; g.stroke(); g.restore(); } }); g.fillStyle = osc(c, .22); g.beginPath(); g.arc(0, 0, r * .16, 0, 7); g.fill(); }
  if (k === 'cristal') { g.lineWidth = r * .06; g.strokeStyle = cla(c, .7); for (let i = 0; i < 8; i++) { const a = i * .7854 + .39, b = a + .7854; g.fillStyle = [cla(c, .85), cla(c, .5), c, osc(c, .25), osc(c, .4), osc(c, .15), cla(c, .3), cla(c, .7)][i]; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); g.lineTo(Math.cos(b) * r, Math.sin(b) * r); g.closePath(); g.fill(); g.stroke(); } g.fillStyle = cla(c, .8); g.beginPath(); g.arc(-r * .08, -r * .08, r * .42, 0, 7); g.fill(); }
  if (k === 'pluma') { g.rotate(.5); g.beginPath(); g.moveTo(0, r); g.bezierCurveTo(-r * .75, r * .2, -r * .4, -r * .9, 0, -r); g.bezierCurveTo(r * .5, -r * .7, r * .45, r * .3, 0, r); g.fill(); g.lineWidth = r * .05; g.beginPath(); g.moveTo(0, r * 1.15); g.quadraticCurveTo(r * .08, 0, 0, -r * .85); for (let i = -6; i < 7; i++) { const y = i * r * .12; g.moveTo(0, y); g.lineTo(-r * .3, y - r * .18); g.moveTo(0, y); g.lineTo(r * .27, y - r * .18); } g.globalAlpha *= .6; g.stroke(); }
  if (k === 'broche') { g.fillStyle = '#E2B443'; g.strokeStyle = '#8A6114'; for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * .785); g.beginPath(); g.arc(r * .8, 0, r * .26, 0, 7); g.fill(); g.lineWidth = r * .06; g.stroke(); g.restore(); } g.beginPath(); g.arc(0, 0, r * .72, 0, 7); g.fill(); g.stroke(); const G = g.createRadialGradient(-r * .2, -r * .25, 0, 0, 0, r * .55); G.addColorStop(0, cla(c, .75)); G.addColorStop(.5, c); G.addColorStop(1, osc(c, .4)); g.fillStyle = G; g.beginPath(); g.arc(0, 0, r * .52, 0, 7); g.fill(); }
}

/** d: diseño, m: medidas de la prenda (cuerpo()). */
function vestido(g, d0, m, op = {}) {
  const d = completo(d0), A = color(d.c1), B = color(d.cr || d.c2), R = d.remates || [], F = falda(g, d, m), T = F.T, M = material(d), li = borde(d);
  const cinta = (off, w, c, fn) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'butt'; g.lineJoin = 'round'; g.beginPath(); for (let j = 0; j <= 160; j++) { const u = -1 + j / 80; g.lineTo(F.X(u) * .985, F.pie(u) + off + (fn ? fn(j) : 0)); } g.stroke(); }, pasos = p => { const n = Math.max(6, Math.round(F.W * 2 / p)); return Array.from({ length: n + 1 }, (_, i) => { const u = -1 + 2 * i / n; return [F.X(u) * .985, F.pie(u)]; }); };
  if (R.includes('bordado')) { cinta(-4, .5, B); cinta(-12, .5, B); cinta(-8, .7, luz(A) > .5 ? '#3E7A4C' : '#9BCB9C', j => Math.sin(j * .4) * 1.5); pasos(6.6).forEach(([x, y], i) => { g.save(); g.translate(x, y - 8 + (i % 2 ? 1.4 : -1.4)); adorno(g, 'flor', d.cr || d.c2, i % 2 ? 1.7 : 2.3); g.restore(); }); }
  if (R.includes('ribete')) { g.save(); sombraDe(g, .6, .35); cinta(-4, 1.5, B, j => Math.sin(j * 1.25) * 1.2); g.restore(); }
  if (R.includes('vivo')) cinta(-.5, 1, B);
  const flecos = (p, l) => { const r = azar(9); g.lineCap = 'round'; for (const [x, y] of p) for (const o of [0, .35]) { const L = l * (.92 + r() * .14), k = r(); g.strokeStyle = k > .7 ? cla(B, .3) : k > .3 ? B : osc(B, .22); g.lineWidth = .34; g.beginPath(); g.moveTo(x + o, y); g.quadraticCurveTo(x + o + (r() - .5) * .9, y + L * .5, x + o + (r() - .5) * 1.7, y + L); g.stroke(); } };
  if (R.includes('flecos')) { const alto = Math.min(9.5, 169 - F.H); if (alto > 2) flecos(pasos(.62).map(([x, y]) => [x, y - 1.4]), alto); else flecos(pasos(.62).map(([x, y]) => [x, y - 10]), 9); for (const e of [.32, .64]) if (d.talle === 'bajo' || F.H < 125) { const y = mix(T, F.H, e), w = perfilFalda(d, m).f(y), n = Math.round(w * 3); flecos(Array.from({ length: n }, (_, i) => { const u = -1 + 2 * i / (n - 1); return [u * w * .985, y + (1 - u * u) * 2]; }), (F.H - T) * .3); } }
  if (R.includes('pompones')) { cinta(-.6, .6, osc(B, .15)); for (const [x, y] of pasos(3.6)) { const G = g.createRadialGradient(x - .4, y + 1, .1, x, y + 1.5, 1.6); G.addColorStop(0, cla(B, .4)); G.addColorStop(1, osc(B, .2)); g.fillStyle = G; g.beginPath(); for (let i = 0; i < 18; i++) { const a = i * .349, r = i % 2 ? 1.5 : 1.25; g.lineTo(x + Math.cos(a) * r, y + 1.5 + Math.sin(a) * r); } g.fill(); } }
  if (R.includes('puntilla')) { puntilla(g, pasos(1.9).map(([x, y]) => [x, y + .4]), 1.7, B); cinta(-1.1, .9, cla(B, .2)); }

  if (op.abre) brazos(g, PIELES[op.persona.piel], op.abre);
  g.save(); pathCuerpo(g, d, m); g.fillStyle = tela(g, d, 0, 0, CINT); g.fill(); g.clip(); const bx = m.b * .47, tens = d.tela === 'lino' ? .2 : .07 * (1 - CAT.tela[d.tela].lus * .7);
  relieve(g, [-Math.max(m.b, m.h) - 2, 24, Math.max(m.b, m.h) + 2, T + 1], (x, y) => { const w = anchoCuerpo(d, m, Math.max(y, 44)) + .3, a = Math.abs(x), pe = lim((m.b - m.w) * .95, 2.2, 5.4) * (d.talle === 'bajo' ? .6 : 1); let h = w * .6 * esfera(lim(x / w, -1, 1)) + pe * Math.exp(-(((a - bx) / 5.6) ** 2) - ((y - 50.5) / (y > 50.5 ? 5 : 7.5)) ** 2) + arruga(x, y) * tens; if (T - y < 10) h += .13 * Math.sin(y * 1.9 + a * .5) * sua(1 - (T - y) / 10) * (a / w); if (d.talle !== 'bajo' && T > 62) h -= .2 * Math.exp(-(((a - mix(bx, m.w * .55, sua((y - 53) / 15))) / .45) ** 2)) * sua((y - 53) / 4); return h; }, M);
  if (d.escote === 'cruzado') { g.save(); sombraDe(g, 1.4, .6); g.strokeStyle = li; g.lineWidth = .5; g.beginPath(); g.moveTo(8.2, 31.6); g.quadraticCurveTo(4.6, 42, -.4, 51); g.quadraticCurveTo(-m.w * .6, 60, -m.w - 2, T - 2); g.stroke(); g.restore(); }
  g.restore(); pathCuerpo(g, d, m); g.strokeStyle = li; g.lineWidth = .34; g.globalAlpha = .75; g.stroke(); g.globalAlpha = 1;
  if (op.mal > .3) { g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = .5; const r = azar(5); g.beginPath(); for (const q of [-1, 1]) for (let i = 0; i < 8; i++) { const y = 48 + i * (T - 50) / 8, x = q * (ancho(m, y) * .8 + r() * 3 * op.mal); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 2.6, y + 1.8); } g.stroke(); }
  if (d.escote === 'cruzado') { g.save(); g.translate(-m.w * .8, T); lazo(g, 4.6, osc(A, .1)); g.restore(); }
  if (d.escote === 'alto') { g.strokeStyle = li; g.lineWidth = .4; g.globalAlpha = .5; g.beginPath(); g.moveTo(-5.3, 29.6); g.quadraticCurveTo(0, 32, 5.3, 29.6); g.stroke(); g.globalAlpha = 1; }
  if (R.includes('vivo')) { g.strokeStyle = B; g.lineWidth = .95; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); lineaEscote(g, d, m); g.stroke(); g.beginPath(); g.moveTo(-anchoCuerpo(d, m, T), T); g.lineTo(anchoCuerpo(d, m, T), T); g.stroke(); }
  if (d.escote === 'camisero') { for (const q of [-1, 1]) { g.save(); g.beginPath(); g.moveTo(q * 5.4, 29); g.lineTo(q * .3, 39.6); g.lineTo(q * 6.4, 42); g.lineTo(q * 10, 32.2); g.closePath(); g.save(); sombraDe(g, 1.2, .5); g.fillStyle = tela(g, d, q * .4); g.fill(); g.restore(); g.fillStyle = 'rgba(255,255,255,.14)'; g.fill(); g.strokeStyle = li; g.lineWidth = .35; g.stroke(); g.restore(); } g.strokeStyle = li; g.lineWidth = .4; g.beginPath(); g.moveTo(1.6, 40.6); g.lineTo(1.6, T); g.stroke(); }
  if (d.escote === 'camisero' || R.includes('botonadura')) { const n = escote(d), y0 = d.escote === 'camisero' ? 45 : n ? Math.max(n[n.length - 1][1] + 3, 33) : 51, y1 = R.includes('botonadura') ? F.pie(0) - 7 : T - 5; for (let y = y0; y <= y1; y += 6.6) if (Math.abs(y - T) > 2.6) { g.save(); g.translate(0, y); sombraDe(g, .5, .4); adorno(g, 'boton', d.cr || d.c2, 1.15); g.restore(); } }
  if (R.includes('canesu')) { const n = escote(d), p = []; if (n) { const seg = n.slice(d.escote === 'alto' || d.escote === 'halter' ? 0 : 1).reduce((a, q, i, z) => { const o = i ? z[i - 1] : n[0], L = Math.hypot(q[0] - o[0], q[1] - o[1]), k = Math.max(1, Math.round(L / 1.8)); for (let j = 0; j < k; j++) a.push([mix(o[0], q[0], j / k), mix(o[1], q[1], j / k)]); return a; }, []); for (const q of seg) p.push([q[0] + .4, q[1] + .5], [-q[0] - .4, q[1] + .5]); p.push([0, n[n.length - 1][1] + .5]); } else if (d.escote === 'corazon') p.push(...bordeCorazon(m).filter((_, i) => i % 2 === 0)); if (p.length) puntilla(g, p, 1.35, B); }
  if (op.persona && !op.abre) brazos(g, PIELES[op.persona.piel]);
  mangas(g, d);
  if (d.escote === 'bardot') { const w = 21.5, via = () => { g.beginPath(); g.moveTo(-w + 1, 38.5); g.quadraticCurveTo(0, 45.4, w - 1, 38.5); for (let i = 0; i <= 60; i++) { const u = 1 - i / 30; g.lineTo(u * (w + 1), 48 + (1 - u * u) * 5 + Math.cos(u * 34) * .55); } g.closePath(); }; via(); g.save(); sombraDe(g, 1.8, .5); g.fillStyle = tela(g, d, 0, 0, 40); g.fill(); g.restore(); g.save(); g.clip(); relieve(g, [-w - 2, 37, w + 2, 55], (x, y) => 7 * esfera(x / (w + 2)) + .42 * Math.cos(x * 1.55 + Math.sin(x) * .6) * lim((y - 39) / 9, .15, 1), M); g.restore(); via(); g.strokeStyle = li; g.lineWidth = .34; g.stroke(); if (R.includes('canesu')) puntilla(g, Array.from({ length: 23 }, (_, i) => { const u = -1 + i / 11; return [u * (w + 1), 48.4 + (1 - u * u) * 5]; }), 1.2, B); }
  const w = anchoCuerpo(d, m, T) + .7, dy = T - 68;
  if (R.includes('cinturon')) { g.save(); g.translate(0, dy); g.beginPath(); g.moveTo(-w, 66.4); g.quadraticCurveTo(0, 68.4, w, 66.4); g.lineTo(w, 70.2); g.quadraticCurveTo(0, 72.4, -w, 70.2); g.closePath(); const G = g.createLinearGradient(-w, 0, w, 0); G.addColorStop(0, osc(B, .45)); G.addColorStop(.3, cla(B, .25)); G.addColorStop(.55, B); G.addColorStop(1, osc(B, .5)); g.save(); sombraDe(g, 1.2, .5); g.fillStyle = G; g.fill(); g.restore(); g.strokeStyle = '#F0CC6A'; g.lineWidth = 1; caja(g, -2.8, 66.6, 5.6, 5.5, 1); g.stroke(); g.strokeStyle = '#9A6B14'; g.lineWidth = .3; caja(g, -3.35, 66.05, 6.7, 6.6, 1.3); g.stroke(); g.fillStyle = '#F0CC6A'; g.fillRect(-.3, 69, 3, .8); g.restore(); }
  if (R.includes('fajin')) { g.save(); g.translate(0, dy); g.beginPath(); g.moveTo(-w, 63.8); g.quadraticCurveTo(0, 65.8, w, 63.8); g.lineTo(w + .4, 71.4); g.quadraticCurveTo(0, 73.6, -w - .4, 71.4); g.closePath(); g.save(); sombraDe(g, 1.2, .5); g.fillStyle = B; g.fill(); g.restore(); g.save(); g.clip(); relieve(g, [-w - 1, 62, w + 1, 75], (x, y) => w * .4 * esfera(x / (w + 1)) + .35 * Math.sin((y + x * .04 * Math.sin(y)) * 2.6), { ...material({ ...d, tela: 'saten', c1: d.cr || d.c2 }) }); g.restore(); g.translate(m.w * .45, 69); sombraDe(g, 1, .4); lazo(g, 7, B); g.restore(); }
  for (const a of d.adornos || []) ponAdorno(g, a);
}
function ponAdorno(g, a) { g.save(); g.translate(a.x, a.y); g.scale(a.s || 1, a.s || 1); g.save(); g.globalAlpha = .3; const r = CAT.adorno[a.k].r; g.fillStyle = '#14082A'; if (!['pluma', 'borla', 'lazo', 'mariposa'].includes(a.k)) { g.beginPath(); g.arc(r * .1, r * .17, r * .95, 0, 7); g.fill(); } g.restore(); adorno(g, a.k, a.c, r); g.restore(); }

/** Dibuja una persona (o maniquí) con un vestido. */
function figura(g, { persona, medidas, prenda, d: d0, t = 0, gesto = .4, mal = 0, abre = 0 }) {
  const d = d0 && completo(d0), m = cuerpo(medidas), v = prenda ? cuerpo(prenda.map((c, i) => Math.max(c, medidas[i] - 1))) : m, P = d && perfilFalda(d, v), ws = P ? Math.max(24, P.f(P.H - .01) * .8) : 24;
  g.save(); g.translate(0, 169.5); g.scale(1, .13); const G = g.createRadialGradient(0, 0, ws * .3, 0, 0, ws * 1.25); G.addColorStop(0, 'rgba(20,8,40,.45)'); G.addColorStop(1, 'rgba(20,8,40,0)'); g.fillStyle = G; g.beginPath(); g.arc(0, 0, ws * 1.25, 0, 7); g.fill(); g.restore();
  if (persona) pelo(g, persona, 1); else { const M = g.createLinearGradient(-2, 0, 2, 0); M.addColorStop(0, '#9C6B47'); M.addColorStop(1, '#4A2C1C'); g.strokeStyle = M; g.lineCap = 'round'; g.lineWidth = 2.8; g.beginPath(); g.moveTo(0, 90); g.lineTo(0, 158); g.stroke(); g.strokeStyle = '#6B4630'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(0, 152); g.quadraticCurveTo(-4, 162, -15, 168); g.moveTo(0, 152); g.quadraticCurveTo(4, 162, 15, 168); g.stroke(); }
  if (d) { // revés de la falda, detrás de las piernas
    const f = P.f, H = P.H, x = f(H - .01); g.fillStyle = osc(color(d.c1), .52); g.globalAlpha = CAT.tela[d.tela].tr ? .45 : 1; g.beginPath(); g.ellipse(0, H - .4, x * .97, Math.min(3, x * .08), 0, 0, 7); g.fill();
    if (d.falda === 'asimetrica' || d.falda === 'abertura') { g.beginPath(); for (let i = 0; i <= 12; i++) { const y = mix(P.T + 6, H - .5, i / 12); g.lineTo(-f(y) * .97, y); } for (let i = 12; i >= 0; i--) { const y = mix(P.T + 6, H - .5, i / 12); g.lineTo(f(y) * .97, y); } g.fill(); } g.globalAlpha = 1;
  }
  if (persona) { piernas(g, m, PIELES[persona.piel], persona.zapato || '#3A2433'); torso(g, m, PIELES[persona.piel]); }
  else { torso(g, m, '#E6D3B4', 1); g.strokeStyle = '#A88A62'; g.lineWidth = .45; g.setLineDash([1.2, .9]); g.beginPath(); g.moveTo(0, 30); g.lineTo(0, 97); g.stroke(); g.setLineDash([]); g.fillStyle = '#5A3826'; g.beginPath(); g.ellipse(0, 20, 5.2, 2.2, 0, 0, 7); g.fill(); const K = g.createRadialGradient(-1, 14.6, .3, 0, 15.6, 3); K.addColorStop(0, '#C08A5E'); K.addColorStop(1, '#4A2C1C'); g.fillStyle = K; g.beginPath(); g.arc(0, 15.6, 3, 0, 7); g.fill(); }
  if (persona && !d) brazos(g, PIELES[persona.piel]);
  if (persona) { g.save(); }
  if (d) vestido(g, d, v, { maniqui: !persona, persona, mal, abre });
  if (persona) { g.restore(); cabeza(g, persona, gesto, t); if (d && (d.escote === 'alto' || d.escote === 'halter')) { g.save(); g.beginPath(); g.rect(-6, d.escote === 'alto' ? 24.6 : 27, 12, d.escote === 'alto' ? 7 : 5); g.clip(); g.beginPath(); if (d.escote === 'alto') { g.moveTo(-5.1, 25); g.quadraticCurveTo(0, 27.4, 5.1, 25); g.lineTo(5.6, 31); g.lineTo(-5.6, 31); } else { g.moveTo(-5.2, 27.4); g.quadraticCurveTo(0, 30, 5.2, 27.4); g.lineTo(5.6, 30); g.quadraticCurveTo(0, 32.8, -5.6, 30); } g.closePath(); g.fillStyle = tela(g, d); g.fill(); const Q = g.createLinearGradient(-5.4, 0, 5.4, 0); Q.addColorStop(0, 'rgba(26,10,52,.32)'); Q.addColorStop(.35, 'rgba(255,255,255,.1)'); Q.addColorStop(1, 'rgba(26,10,52,.45)'); g.fillStyle = Q; g.fill(); g.strokeStyle = borde(d); g.lineWidth = .3; g.stroke(); g.restore(); } pelo(g, persona, 0); }
}
/** Muestra de tela colgada, para ver caída y brillo. Ocupa w × h cm. */
function muestra(g, d, w, h) {
  const M = material(d), n = mix(4.2, 2, M.rig), pl = x => Math.cos(x / w * n * 6.283 + .6); g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip(); if (M.tr) { g.fillStyle = '#8FA3B5'; g.fillRect(0, 0, w, h); g.fillStyle = '#C5D3DF'; for (let i = 0; i < w; i += h / 3) g.fillRect(i, 0, h / 6, h); g.globalAlpha = 1 - M.tr; } g.fillStyle = tela(g, d); g.fillRect(0, 0, w, h); g.globalAlpha = 1;
  relieve(g, [0, 0, w, h], (x, y) => { const v = .25 + y / h * .75, q = pl(x + Math.sin(y / h * 2.4) * w * .05); return w / (n * 6.283) * mix(.95, .7, M.rig) * v * (M.rig > .7 ? Math.sign(q) * Math.pow(Math.abs(q), .7) : q) + arruga(x, y) * .05; }, M, Math.min(8, 160 / w)); g.restore();
}

/** Postura: cadera cargada a un lado, hombros al contrario. Desvío en cm a la altura y. */
const PO = [[28, 0], [40, -.9], [58, -.2], [84, 2.6], [104, 2.2], [134, .7], [164, 0]];
function postura(y) { if (y <= PO[0][0]) return 0; for (let i = 1; i < PO.length; i++) if (y <= PO[i][0]) return mix(PO[i - 1][1], PO[i][1], sua((y - PO[i - 1][0]) / (PO[i][0] - PO[i - 1][0]))); return 0; }
function posa(c, q) { const n = document.createElement('canvas'); n.width = c.width; n.height = c.height; const g = n.getContext('2d'); for (let y = 0; y < c.height; y += 2) g.drawImage(c, 0, y, c.width, 2, postura(y / q - 13) * q, y, c.width, 2); return n; }

/* Las figuras son caras de dibujar: se guardan ya pintadas y solo se rehacen si algo cambia. */
const FIG = new Map();
function figuraC(g, o, esc = g.getTransform().a) { // esc: píxeles reales por cm
  const cierra = !!o.persona && (o.t || 0) % 3.7 < .12, q = Math.min(esc, 11), k = JSON.stringify([o.persona && [o.persona.piel, o.persona.pelo, o.persona.cara], o.medidas, o.prenda, o.d, o.gesto, o.mal, o.abre, q.toFixed(2)]);
  const hacer = (z, f) => { const c = document.createElement('canvas'); c.width = Math.ceil(z[2] * q); c.height = Math.ceil(z[3] * q); const h = c.getContext('2d'); h.scale(q, q); h.translate(-z[0], -z[1]); f(h); return c; };
  let c = FIG.get(k); if (!c) { c = hacer([-68, -13, 136, 188], h => figura(h, { ...o, t: 1 })); if (o.persona && !o.abre) c = posa(c, q); if (FIG.size > 4) FIG.delete(FIG.keys().next().value); } else FIG.delete(k);
  FIG.set(k, c); g.drawImage(c, -68, -13, 136, 188);
  // el parpadeo solo rehace los ojos
  if (cierra && !(o.gesto > .8)) { const O = c.ojos || (c.ojos = hacer([-8, 9.9, 16, 4.6], h => { cabeza(h, o.persona, o.gesto === undefined ? .4 : o.gesto, 0); })); g.drawImage(O, -8, 9.9, 16, 4.6); }
}
/** Chispas de lentejuelas, cristales y broches. */
function destellos(g, d, m0, t) {
  const L = [], r = azar(33), m = cuerpo(m0); for (const a of d.adornos || []) if (['cristal', 'broche', 'perla'].includes(a.k)) L.push([a.x, a.y, 1]);
  if (d.tela === 'lentejuelas') { const P = perfilFalda(d, m); for (let i = 0; i < 16; i++) { const y = mix(46, P.H - 4, r()); L.push([(r() * 2 - 1) * (y < P.T ? ancho(m, y) : P.f(y)) * .85, y, 1]); } } else if (['saten', 'brocado', 'organza'].includes(d.tela)) return L.length && chispas(g, L, t); if (L.length) chispas(g, L, t);
}
function chispas(g, L, t) { L.forEach(([x, y], i) => { const v = Math.pow(Math.max(0, Math.sin(t * 1.7 + i * 2.4)), 14); if (v < .05) return; g.save(); g.translate(x, y); g.globalAlpha = v; g.fillStyle = '#fff'; g.beginPath(); for (let k = 0; k < 8; k++) { const R = k % 2 ? .45 : 3.4 * v; g.lineTo(Math.sin(k * .7854) * R, -Math.cos(k * .7854) * R); } g.fill(); g.restore(); }); }
