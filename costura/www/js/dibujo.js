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
const PPC = 8, LADO = 24 * PPC, telas = {};
/** Trozo de tela de 24 × 24 cm que se repite sin cortes. */
function trozo(d) {
  const k = [d.tela, d.est, d.c1, d.c2].join(); if (telas[k]) return telas[k];
  const ks = Object.keys(telas); if (ks.length > 90) delete telas[ks[0]];
  const c = document.createElement('canvas'); c.width = c.height = LADO; const g = c.getContext('2d'), A = color(d.c1), B = color(d.c2), L = LADO, r = azar(7);
  g.fillStyle = A; g.fillRect(0, 0, L, L);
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
  // trama propia de cada tela
  const lin = (c, a, w, f) => { g.strokeStyle = c; g.globalAlpha = a; g.lineWidth = w; g.beginPath(); f(); g.stroke(); g.globalAlpha = 1; };
  if (d.tela === 'algodon') lin('#fff', .1, 1, () => { for (let i = 0; i < L; i += 4) { g.moveTo(i, 0); g.lineTo(i, L); } });
  if (d.tela === 'lino') { for (let i = 0; i < L; i += 3) { lin(r() > .5 ? '#fff' : '#2A1A00', .05 + r() * .13, 1.6, () => { g.moveTo(i, 0); g.lineTo(i, L); }); lin(r() > .5 ? '#fff' : '#2A1A00', .05 + r() * .13, 1.6, () => { g.moveTo(0, i); g.lineTo(L, i); }); } }
  if (d.tela === 'vaquera') lin('#fff', .22, 1.4, () => { for (let i = -L; i < L; i += 6) { g.moveTo(i, L); g.lineTo(i + L, 0); } });
  if (d.tela === 'lana') for (let i = 0; i < 1500; i++) { g.globalAlpha = .13; g.fillStyle = r() > .5 ? '#fff' : '#100820'; g.beginPath(); g.arc(r() * L, r() * L, 1.2 + r() * 1.6, 0, 7); g.fill(); }
  if (d.tela === 'terciopelo') for (let i = 0; i < 1600; i++) { g.globalAlpha = .1; g.fillStyle = r() > .4 ? '#100018' : '#fff'; g.fillRect(r() * L, r() * L, 1.5, 6); }
  if (d.tela === 'gasa') lin('#fff', .2, 1, () => { for (let i = 0; i < L; i += 4) { g.moveTo(i, 0); g.lineTo(i, L); g.moveTo(0, i); g.lineTo(L, i); } });
  if (d.tela === 'encaje') { const cl = luz(A) > .45 ? osc(A, .3) : cla(A, .4); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) rep((i + (j % 2) / 2) / 4, (j + .5) / 4, () => { lin(cl, .6, 1.5, () => { for (let q = 0; q < 6; q++) { const a = q * 1.0472; g.moveTo(0, 0); g.ellipse(Math.cos(a) * 9, Math.sin(a) * 9, 8, 4, a, a + 3.14, a + 9.4); } }); lin(cl, .4, 1, () => { g.moveTo(22, 0); g.arc(0, 0, 22, 0, 6.3); }); }); }
  g.globalAlpha = 1; return telas[k] = c;
}
function tela(g, d, ang = 0, ox = 0, oy = 0, esc = 1) { const p = g.createPattern(trozo(d), 'repeat'); p.setTransform(new DOMMatrix().translateSelf(ox, oy).rotateSelf(ang * 57.2958).scaleSelf(esc / PPC)); return p; }

/* ---------- Cuerpo ---------- */
// de contorno en cm a medio ancho visto de frente
const medio = c => c * .176;
const cuerpo = m => ({ b: medio(m[0]), w: medio(m[1]), h: medio(m[2]) });
const CINT = 68;
/** Medio ancho del cuerpo a la altura y. */
function ancho(m, y) {
  const p = [[34, 15.5], [46, m.b * .95], [51, m.b], [59, mix(m.b, m.w, .62)], [CINT, m.w], [78, mix(m.w, m.h, .66)], [90, m.h], [104, m.h * .96], [120, m.h * .84]];
  for (let i = 1; i < p.length; i++) if (y <= p[i][0]) return mix(p[i - 1][1], p[i][1], sua((y - p[i - 1][0]) / (p[i][0] - p[i - 1][0])));
  return m.h * .84;
}
// brazo derecho: eje y grosor
function brazo(t) { const a = [16, 36], b = [22.5, 65], c = [27, 93]; const u = t * 2; const p = t < .5 ? [mix(a[0], b[0], u), mix(a[1], b[1], u)] : [mix(b[0], c[0], u - 1), mix(b[1], c[1], u - 1)]; p[0] += Math.sin(t * 3.14) * 1.2; return p; }
const NBR = [.972, -.235];
function tubo(t0, t1, f, n = 12) { const a = [], b = []; for (let i = 0; i <= n; i++) { const t = mix(t0, t1, i / n), p = brazo(t), w = f((t - t0) / (t1 - t0), t); a.push([p[0] + NBR[0] * w, p[1] + NBR[1] * w]); b.unshift([p[0] - NBR[0] * w, p[1] - NBR[1] * w]); } return [a, b]; }

function piernas(g, m, piel, zapato) {
  const s = osc(piel, .18);
  for (const q of [-1, 1]) {
    const x = m.h * .46;
    g.beginPath(); curva(g, [[q * (m.h * .98), 92], [q * (x + 7.4), 112], [q * (x + 4.6), 128], [q * (x + 5), 139], [q * (x + 2.3), 158], [q * (x + 2.4), 163]]); curva(g, [[q * (x - 2), 163], [q * (x - 2.2), 157], [q * (x - 4), 140], [q * (x - 3.8), 128], [q * (x - 6.5), 110], [0, 95]], 1); g.closePath(); g.fillStyle = piel; g.fill();
    g.strokeStyle = s; g.lineWidth = .5; g.globalAlpha = .7; g.beginPath(); g.moveTo(q * (x - 2), 129); g.quadraticCurveTo(q * x, 131, q * (x + 2.4), 129.3); g.stroke(); g.globalAlpha = 1;
    g.fillStyle = zapato; g.beginPath(); g.moveTo(q * (x - 2.8), 161); g.quadraticCurveTo(q * (x - 3.6), 170, q * (x + 1), 170.4); g.quadraticCurveTo(q * (x + 6.5), 170.6, q * (x + 5.4), 167); g.quadraticCurveTo(q * (x + 3.6), 163, q * (x + 3), 160.8); g.quadraticCurveTo(q * (x + .4), 165, q * (x - 2.8), 161); g.fill();
  }
}
function torso(g, m, piel) {
  const R = [[4.6, 20], [4.8, 28], [8, 31.5], [15.5, 34], [17.6, 37], [16, 43], ...[48, 51, 59, CINT, 78, 90, 97].map(y => [ancho(m, y), y])];
  g.beginPath(); curva(g, R); curva(g, espejo(R).reverse(), 1); g.closePath(); g.fillStyle = piel; g.fill();
  g.strokeStyle = osc(piel, .22); g.lineWidth = .55; g.globalAlpha = .6; g.beginPath(); g.moveTo(-9, 34.6); g.quadraticCurveTo(-4, 34.5, -1.6, 36.6); g.moveTo(9, 34.6); g.quadraticCurveTo(4, 34.5, 1.6, 36.6); g.stroke(); g.globalAlpha = 1;
}
function brazos(g, piel, abre = 0) { for (const q of [1, -1]) { g.save(); g.scale(q, 1); g.translate(15.4, 38); g.rotate(-abre); g.translate(-15.4, -38); g.fillStyle = piel; g.beginPath(); g.arc(16.6, 39.2, 4.35, 0, 7); g.fill(); const [a, b] = tubo(.06, 1, (u) => mix(4.3, 2.2, Math.pow(u, .9)) + Math.sin(u * 3.1) * .3); g.fillStyle = piel; g.beginPath(); curva(g, a); curva(g, b, 1); g.closePath(); g.fill(); g.beginPath(); g.ellipse(28, 97.5, 2.8, 5.4, -.16, 0, 7); g.fill(); g.beginPath(); g.ellipse(25.4, 95.6, 1.2, 3.2, .3, 0, 7); g.fill(); g.restore(); } }

function pelo(g, p, detras) {
  const [t, c] = p.pelo, s = osc(c, .25); g.fillStyle = detras ? s : c; g.strokeStyle = s; g.lineWidth = .5;
  if (detras) {
    if (t === 'melena') { g.beginPath(); curva(g, [[0, -1], [11, 3], [13, 16], [12.5, 30], [15, 42], [8, 44], [0, 40], [-8, 44], [-15, 42], [-12.5, 30], [-13, 16], [-11, 3], [0, -1]]); g.fill(); }
    if (t === 'rizos') for (const [x, y, r] of [[-11, 6, 6.5], [11, 6, 6.5], [-13, 15, 6.5], [13, 15, 6.5], [-11, 24, 6], [11, 24, 6], [0, -1, 8], [-7, 1, 7], [7, 1, 7]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    if (t === 'mono') { g.beginPath(); g.arc(0, -4.6, 5.6, 0, 7); g.fill(); }
    return;
  }
  // casquete con raya al lado
  g.beginPath(); g.moveTo(-9.6, 13.5); g.bezierCurveTo(-12, -4, -4, -3.4, 1, -3.2); g.bezierCurveTo(9, -3, 12, 2, 9.6, 13.5); g.bezierCurveTo(9.2, 8, 7, 5, 3, 3.4); g.bezierCurveTo(0, 6.4, -7.6, 6, -9.6, 13.5); g.fill();
  if (t === 'corto') { g.beginPath(); g.ellipse(-9.3, 12, 1.7, 5, .1, 0, 7); g.ellipse(9.3, 12, 1.7, 5, -.1, 0, 7); g.fill(); }
  if (t === 'rizos') for (const [x, y, r] of [[-8, 1, 4.4], [-3, -2.4, 4.6], [3, -2.4, 4.6], [8, 1, 4.4], [-10, 7, 3.6], [10, 7, 3.6]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  if (t === 'trenza') for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(10.6 + Math.sin(i) * .5, 19 + i * 4.6, 3.2 - i * .16, 3.4, i % 2 ? .5 : -.5, 0, 7); g.fillStyle = i % 2 ? c : mez(c, s, .5); g.fill(); }
  if (t === 'mono') { g.globalAlpha = .6; g.beginPath(); g.arc(0, -4.6, 3.4, 3.4, 5.4); g.stroke(); g.globalAlpha = 1; }
  g.globalAlpha = .35; g.strokeStyle = cla(c, .5); g.lineWidth = .7; g.beginPath(); g.moveTo(-6.5, 1.4); g.quadraticCurveTo(-3, -1.6, 1.5, -1.2); g.stroke(); g.globalAlpha = 1;
}
/** gesto: -1 disgusto … 1 alegría. */
function cabeza(g, p, gesto, t) {
  const piel = PIELES[p.piel], s = osc(piel, .25), c = p.cara || {}, cierra = t % 3.7 < .12;
  g.fillStyle = osc(piel, .14); g.beginPath(); g.moveTo(-4.6, 21); g.quadraticCurveTo(0, 28.5, 4.6, 21); g.fill();
  g.fillStyle = piel; g.beginPath(); g.ellipse(-9.2, 13.4, 1.6, 2.6, 0, 0, 7); g.ellipse(9.2, 13.4, 1.6, 2.6, 0, 0, 7); g.fill();
  g.beginPath(); curva(g, [[0, -1], [7.6, 2.6], [9.2, 11], [7.4, 18.6], [0, 24.4], [-7.4, 18.6], [-9.2, 11], [-7.6, 2.6], [0, -1]]); g.fill();
  g.fillStyle = mez(piel, '#E0435E', .3); g.globalAlpha = .55; g.beginPath(); g.ellipse(-5.6, 16, 2.2, 1.4, 0, 0, 7); g.ellipse(5.6, 16, 2.2, 1.4, 0, 0, 7); g.fill(); g.globalAlpha = 1;
  if (c.pecas) { g.fillStyle = s; for (const [x, y] of [[-6, 14.6], [-4.6, 15.6], [-7, 16], [6, 14.6], [4.6, 15.6], [7, 16]]) { g.beginPath(); g.arc(x, y, .32, 0, 7); g.fill(); } }
  g.fillStyle = g.strokeStyle = TINTA; g.lineCap = 'round'; g.lineWidth = .7;
  for (const q of [-1, 1]) {
    if (cierra || gesto > .8) { g.beginPath(); g.arc(q * 3.9, 12.6, 1.5, gesto > .8 ? 3.5 : .4, gesto > .8 ? 5.9 : 2.7); g.stroke(); } else { g.beginPath(); g.ellipse(q * 3.9, 12, 1, 1.45, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(q * 3.9 + .35, 11.5, .36, 0, 7); g.fill(); g.fillStyle = TINTA; }
    g.strokeStyle = osc(p.pelo[1], .35); g.lineWidth = .8; g.beginPath(); g.moveTo(q * 2.4, 8.9 - gesto * .2 + (gesto < 0 ? .8 : 0)); g.quadraticCurveTo(q * 4, 7.6 - gesto * .5, q * 5.8, 8.8); g.stroke(); g.strokeStyle = TINTA; g.lineWidth = .7;
  }
  g.strokeStyle = s; g.beginPath(); g.moveTo(.2, 12.6); g.quadraticCurveTo(1.4, 15.4, -.3, 15.6); g.stroke();
  g.strokeStyle = c.labios || osc(mez(piel, '#B02A45', .5), .15); g.lineWidth = c.labios ? 1.15 : .85; g.beginPath(); g.moveTo(-2.4, 18.9); g.quadraticCurveTo(0, 18.9 + gesto * 2.2, 2.4, 18.9); g.stroke();
  if (c.mayor) { g.strokeStyle = s; g.globalAlpha = .55; g.lineWidth = .4; g.beginPath(); for (const q of [-1, 1]) { g.moveTo(q * 3, 14.6); g.quadraticCurveTo(q * 4.2, 15.2, q * 5.2, 14.6); g.moveTo(q * 3, 16.2); g.lineTo(q * 3.9, 18.2); } g.stroke(); g.globalAlpha = 1; }
  if (c.gafas) { g.strokeStyle = '#2B2333'; g.lineWidth = .6; g.beginPath(); g.arc(-3.9, 12.1, 2.9, 0, 7); g.moveTo(6.8, 12.1); g.arc(3.9, 12.1, 2.9, 0, 7); g.moveTo(-1, 11.8); g.lineTo(1, 11.8); g.stroke(); }
  if (c.perlas) { g.fillStyle = '#FFFDF6'; for (let i = 0; i <= 10; i++) { const a = i / 10 * 3.14; g.beginPath(); g.arc(Math.cos(a) * 6.4, 28 + Math.sin(a) * 4.6, .85, 0, 7); g.fill(); } }
}

/* ---------- Vestido ---------- */
const PLANA = { tubo: 1, sirena: 1 };
function perfilFalda(d, m) {
  const H = CAT.largo[d.largo].y, base = y => ancho(m, y), k = y => (y - CINT) / 70;
  const f = {
    tubo: y => y < 90 ? base(y) + 1.2 : mix(m.h + 1.2, m.h * .9 + 1, lim((y - 90) / 50, 0, 1)),
    a: y => Math.max(base(Math.min(y, 90)) + 1.2, m.w + 1.2 + (m.h - m.w + 9) * Math.pow(k(y), .8)) ,
    vuelo: y => m.w + 1.2 + (m.h - m.w + 24) * Math.pow(k(y), .62),
    plisada: y => Math.max(base(Math.min(y, 90)) + 1, m.w + 1 + (m.h - m.w + 13) * Math.pow(k(y), .72)),
    volantes: y => { const n = 3, u = (y - CINT) / (H - CINT) * n, i = Math.min(n - 1, Math.floor(u)); return m.w + 2 + (m.h - m.w + 12) * Math.pow((i + .55) / n, .7) * (i ? 1 : .8 + .2 * Math.min(1, u)) + (u - i) * 6 - (i ? 0 : 3.4 * (1 - u)); },
    globo: y => { const u = (y - CINT) / (H - CINT); return mix(m.w + 1.2, m.h + 1, sua(u)) + 15 * Math.sin(Math.pow(u, .75) * 3.1); },
    sirena: y => { const K = Math.min(H - 24, 122); const b = y < 90 ? base(y) + 1 : mix(m.h + 1, m.h * .8, lim((y - 90) / (K - 90), 0, 1)); return y > K ? b + 18 * Math.pow((y - K) / (H - K), 1.4) : b; },
  }[d.falda];
  return { H, f };
}
function escote(d) { // mitad derecha, del hombro al centro
  return { redondo: [[8.6, 31.6], [8, 37], [5, 41.6], [0, 43]], pico: [[8.4, 31.6], [4.4, 40], [0, 49]], cuadrado: [[9.6, 31.9], [9.4, 42], [0, 42.4]], camisero: [[6.2, 30.6], [3, 35.4], [0, 40]], barco: [[13.6, 33.3], [8, 35.6], [0, 36.6]], corazon: null }[d.escote];
}
function pathCuerpo(g, d, m) {
  const lado = [[ancho(m, 47) + .5, 46.5], [m.b + 1, 51], [ancho(m, 59) + 1, 59], [m.w + 1.2, CINT]];
  g.beginPath();
  if (d.escote === 'corazon') { const R = [[m.b * .98 + .5, 44.4], [m.b + 1, 51], ...lado.slice(2)]; g.moveTo(0, 48); g.bezierCurveTo(2, 42.6, 9, 40.6, R[0][0], 44.4); curva(g, R, 1); g.lineTo(-m.w - 1.2, CINT); curva(g, espejo(R).reverse(), 1); g.bezierCurveTo(-9, 40.6, -2, 42.6, 0, 48); }
  else {
    const n = escote(d), recto = d.escote === 'cuadrado' || d.escote === 'pico', manga = d.manga !== 'sin', ho = manga ? [17.4, 35] : [15.2, 33.6];
    const sisa = [ho, [manga ? 17 : 14.4, 40], lado[0]];
    const ne = (p, s) => recto ? p.forEach(q => g.lineTo(q[0], q[1])) : curva(g, p, s);
    g.moveTo(0, n[n.length - 1][1]); ne([...n].reverse(), 1); g.lineTo(ho[0], ho[1]); curva(g, sisa, 1); curva(g, lado, 1);
    g.lineTo(-lado[3][0], CINT); curva(g, espejo(lado).reverse(), 1); curva(g, espejo(sisa).reverse(), 1); ne(espejo(n), 1);
  }
  g.closePath();
}
function brillo(g, d, x0, x1) { // sombra en los costados y lustre según la tela
  const q = { seda: [.3, .5], terciopelo: [.42, .2], gasa: [.12, .3], encaje: [.2, .1], lana: [.25, 0], vaquera: [.24, .06] }[d.tela] || [.2, .08];
  const G = g.createLinearGradient(x0, 0, x1, 0), n = 'rgba(26,12,52,', b = 'rgba(255,255,255,';
  G.addColorStop(0, n + q[0] + ')'); G.addColorStop(.22, n + '0)'); G.addColorStop(.32, b + q[1] * .8 + ')'); G.addColorStop(.45, b + '0)'); G.addColorStop(.78, n + '0)'); G.addColorStop(1, n + q[0] * 1.15 + ')'); return G;
}
function falda(g, d, m) {
  const { H, f } = perfilFalda(d, m), A = color(d.c1), W = f(H), N = PLANA[d.falda] ? 1 : { a: 6, vuelo: 10, plisada: 16, volantes: 10, globo: 8 }[d.falda], onda = { vuelo: 1, volantes: 1, a: .5, plisada: .5 }[d.falda] || 0;
  const pie = u => H + (1 - u * u) * Math.min(3.4, W * .08) + Math.cos(u * N * 3.1416) * onda;
  const ys = []; for (let i = 0; i <= 14; i++) ys.push(mix(CINT, H, i / 14));
  const X = (y, u) => u * f(Math.min(y, H - .01));
  g.lineJoin = 'round';
  for (let i = 0; i < N; i++) {
    const u0 = -1 + 2 * i / N, u1 = u0 + 2 / N, um = (u0 + u1) / 2, ang = N > 1 ? -Math.atan(um * (W - m.w) / (H - CINT)) : 0, e = i < N - 1 ? .25 : 0;
    g.beginPath(); ys.forEach((y, j) => g.lineTo(X(y, u0), j < 14 ? y : pie(u0))); for (let j = 1; j < 9; j++) { const u = mix(u0, u1, j / 8); g.lineTo(X(H, u) + (j === 8 ? e : 0), pie(u)); } for (let j = 13; j >= 0; j--) g.lineTo(X(ys[j], u1) + e, ys[j]); g.closePath();
    g.fillStyle = tela(g, d, ang, 0, CINT); g.fill();
    if (N > 1) { const x = X(H, um), w = W / N, G = g.createLinearGradient(x - w, H, x + w, H + ang * w); const k = d.falda === 'plisada' ? 1.5 : d.tela === 'seda' ? 1.3 : 1; G.addColorStop(0, `rgba(26,12,52,${.2 * k})`); G.addColorStop(.35, 'rgba(26,12,52,0)'); G.addColorStop(.6, `rgba(255,255,255,${d.tela === 'seda' ? .34 : .1})`); G.addColorStop(1, `rgba(26,12,52,${.05 * k})`); g.fillStyle = G; g.fill(); }
  }
  const borde = () => { g.beginPath(); ys.forEach((y, j) => g.lineTo(X(y, -1), j < 14 ? y : pie(-1))); for (let j = 1; j <= 120; j++) { const u = -1 + j / 60; g.lineTo(X(H, u), pie(u)); } for (let j = 13; j >= 0; j--) g.lineTo(X(ys[j], 1), ys[j]); g.closePath(); };
  borde(); g.fillStyle = brillo(g, d, -W, W); g.fill();
  const G = g.createLinearGradient(0, CINT, 0, CINT + 16); G.addColorStop(0, 'rgba(26,12,52,.25)'); G.addColorStop(1, 'rgba(26,12,52,0)'); g.fillStyle = G; g.fill();
  if (d.falda === 'volantes') for (const i of [1, 2]) { const y = mix(CINT, H, i / 3), w = f(y - .01), arco = u => y + (1 - u * u) * 2.4 + Math.cos(u * 31.4) * 1; for (const [o, c, l] of [[1.6, 'rgba(26,12,52,.3)', 2.6], [0, osc(A, .35), .5]]) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); for (let j = 0; j <= 120; j++) { const u = -1 + j / 60; g.lineTo(u * w, arco(u) + o); } g.stroke(); } }
  if (d.falda === 'globo') { g.strokeStyle = osc(A, .3); g.lineWidth = .5; g.globalAlpha = .7; for (let i = 1; i < 12; i++) { const u = -1 + i / 6; g.beginPath(); g.moveTo(u * W, pie(u)); g.lineTo(u * W * 1.12, H - 7 - (i % 3) * 2); g.stroke(); } g.globalAlpha = 1; }
  if (PLANA[d.falda]) { g.strokeStyle = osc(A, .3); g.globalAlpha = .5; g.lineWidth = .4; g.beginPath(); for (const q of [-1, 1]) { g.moveTo(q * m.w * .55, CINT); g.lineTo(q * m.w * .62, CINT + 11); } g.stroke(); if (d.falda === 'sirena') { g.lineWidth = .6; g.beginPath(); for (const u of [-.6, -.3, 0, .3, .6]) { g.moveTo(X(H, u), pie(u)); g.lineTo(X(H - 17, u * .7), H - 17); } g.stroke(); } g.globalAlpha = 1; }
  borde(); g.strokeStyle = osc(A, luz(A) < .25 ? .6 : .38); g.lineWidth = .5; g.stroke();
  return { H, W, pie, X: u => X(H, u) };
}
function mangas(g, d) {
  if (d.manga === 'sin') return; const A = color(d.c1), h0 = d.escote === 'corazon' ? .13 : -.03;
  const [T, f] = { corta: [.33, u => mix(5.2, 6, u)], farol: [.36, u => 4.6 + 4.6 * Math.sin(Math.pow(u, .8) * 3)], larga: [.94, u => mix(5.2, 3.3, Math.pow(u, .7))], campana: [.92, u => u < .45 ? mix(5.2, 4.3, u / .45) : mix(4.3, 10, Math.pow((u - .45) / .55, 1.3))] }[d.manga];
  for (const q of [1, -1]) {
    g.save(); g.scale(q, 1); const [a, b] = tubo(h0, T, f); g.beginPath(); g.moveTo(b[b.length - 1][0], b[b.length - 1][1]); g.bezierCurveTo(b[b.length - 1][0] + 2, a[0][1] - 4, a[0][0] - 1.2, a[0][1] - 4.4, a[0][0], a[0][1]); curva(g, a, 1); const fin = brazo(T + .015); g.quadraticCurveTo(fin[0], fin[1] + 1.4, b[0][0], b[0][1]); curva(g, b, 1); g.closePath();
    g.fillStyle = tela(g, d, -.23, 16, 36); g.fill(); g.fillStyle = brillo(g, d, brazo(T / 2)[0] - 7, brazo(T / 2)[0] + 7); g.fill(); g.strokeStyle = osc(A, luz(A) < .25 ? .6 : .38); g.lineWidth = .5; g.stroke();
    g.globalAlpha = .5; g.lineWidth = .4; g.beginPath(); if (d.manga === 'farol') for (const k of [-.6, -.2, .2, .6]) for (const [t, r] of [[h0, 1], [T, -1]]) { const p = brazo(t), p2 = brazo(t + r * .09); g.moveTo(p[0] + NBR[0] * 4 * k, p[1] + NBR[1] * 4 * k); g.lineTo(p2[0] + NBR[0] * 7 * k, p2[1] + NBR[1] * 7 * k); }
    if (d.manga === 'campana') for (const k of [-.5, 0, .5]) { const p = brazo(T), p2 = brazo(.55); g.moveTo(p[0] + NBR[0] * 9 * k, p[1] + NBR[1] * 9 * k); g.lineTo(p2[0] + NBR[0] * 4 * k, p2[1] + NBR[1] * 4 * k); } g.stroke(); g.globalAlpha = 1;
    if (d.manga === 'farol' || d.manga === 'larga') { const [c, e] = tubo(T - .035, T + .01, () => f(1) + .5, 2); g.beginPath(); curva(g, c); curva(g, e, 1); g.closePath(); g.fillStyle = osc(A, .14); g.fill(); g.stroke(); }
    g.restore();
  }
}
function puntilla(g, pts, r, c) { g.fillStyle = c; g.strokeStyle = osc(c, .25); g.lineWidth = .3; for (const [x, y] of pts) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); g.save(); g.fillStyle = osc(c, .35); g.beginPath(); g.arc(x, y + r * .25, r * .3, 0, 7); g.fill(); g.restore(); } }
function lazo(g, r, c) { g.fillStyle = c; g.strokeStyle = osc(c, .35); g.lineWidth = r * .09; g.lineJoin = 'round'; for (const q of [-1, 1]) { g.beginPath(); g.moveTo(0, 0); g.lineTo(q * r * .75, r * 1.05); g.lineTo(q * r * .3, r * 1.1); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(q * r * .5, -r * .8, q * r * 1.15, -r * .6, q * r, 0); g.bezierCurveTo(q * r * 1.15, r * .55, q * r * .5, r * .5, 0, 0); g.fill(); g.stroke(); } g.beginPath(); g.ellipse(0, 0, r * .22, r * .27, 0, 0, 7); g.fillStyle = osc(c, .15); g.fill(); g.stroke(); }
function adorno(g, k, c0, r) {
  const c = color(c0), s = osc(c, .35); g.lineWidth = r * .1; g.strokeStyle = s; g.fillStyle = c; g.lineJoin = 'round'; g.lineCap = 'round';
  if (k === 'boton') { g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(0, 0, r * .68, 0, 7); g.stroke(); g.fillStyle = s; for (const [x, y] of [[-.24, -.24], [.24, -.24], [-.24, .24], [.24, .24]]) { g.beginPath(); g.arc(x * r, y * r, r * .13, 0, 7); g.fill(); } }
  if (k === 'lazo') lazo(g, r, c);
  if (k === 'bolsillo') { g.beginPath(); g.moveTo(-r * .8, -r * .8); g.lineTo(r * .8, -r * .8); g.lineTo(r * .78, r * .45); g.quadraticCurveTo(r * .7, r * .95, 0, r); g.quadraticCurveTo(-r * .7, r * .95, -r * .78, r * .45); g.closePath(); g.fill(); g.stroke(); g.fillStyle = osc(c, .13); g.fillRect(-r * .8, -r * .8, r * 1.6, r * .35); g.save(); g.setLineDash([r * .14, r * .1]); g.strokeStyle = cla(c, .55); g.lineWidth = r * .05; g.beginPath(); g.moveTo(-r * .66, -r * .35); g.lineTo(-r * .64, r * .4); g.quadraticCurveTo(-r * .55, r * .8, 0, r * .85); g.quadraticCurveTo(r * .55, r * .8, r * .64, r * .4); g.lineTo(r * .66, -r * .35); g.stroke(); g.restore(); }
  if (k === 'flor') { for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * 1.047 + j * .5); g.fillStyle = j ? cla(c, .18) : c; const R = r * (j ? .32 : .5); g.beginPath(); g.ellipse(R, 0, R * .95, R * .62, 0, 0, 7); g.fill(); g.lineWidth = r * .05; g.stroke(); g.restore(); } g.fillStyle = luz(c) > .75 ? '#E9A62B' : '#FBE08A'; g.beginPath(); g.arc(0, 0, r * .2, 0, 7); g.fill(); }
  if (k === 'parche') { g.beginPath(); g.moveTo(0, r * .9); g.bezierCurveTo(-r * 1.7, -r * .3, -r * .7, -r * 1.3, 0, -r * .4); g.bezierCurveTo(r * .7, -r * 1.3, r * 1.7, -r * .3, 0, r * .9); g.fill(); g.setLineDash([r * .2, r * .14]); g.strokeStyle = cla(c, .6); g.stroke(); g.setLineDash([]); }
  if (k === 'perla') { const G = g.createRadialGradient(-r * .35, -r * .35, r * .1, 0, 0, r); G.addColorStop(0, '#fff'); G.addColorStop(.5, cla(c, .3)); G.addColorStop(1, s); g.fillStyle = G; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); }
  if (k === 'pluma') { g.rotate(.5); g.beginPath(); g.moveTo(0, r); g.bezierCurveTo(-r * .75, r * .2, -r * .4, -r * .9, 0, -r); g.bezierCurveTo(r * .5, -r * .7, r * .45, r * .3, 0, r); g.fill(); g.lineWidth = r * .05; g.beginPath(); g.moveTo(0, r * 1.15); g.quadraticCurveTo(r * .08, 0, 0, -r * .85); for (let i = -6; i < 7; i++) { const y = i * r * .12; g.moveTo(0, y); g.lineTo(-r * .3, y - r * .18); g.moveTo(0, y); g.lineTo(r * .27, y - r * .18); } g.globalAlpha *= .6; g.stroke(); }
  if (k === 'broche') { g.fillStyle = '#E2B443'; g.strokeStyle = '#8A6114'; for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * .785); g.beginPath(); g.arc(r * .8, 0, r * .26, 0, 7); g.fill(); g.lineWidth = r * .06; g.stroke(); g.restore(); } g.beginPath(); g.arc(0, 0, r * .72, 0, 7); g.fill(); g.stroke(); const G = g.createRadialGradient(-r * .2, -r * .25, 0, 0, 0, r * .55); G.addColorStop(0, cla(c, .75)); G.addColorStop(.5, c); G.addColorStop(1, osc(c, .4)); g.fillStyle = G; g.beginPath(); g.arc(0, 0, r * .52, 0, 7); g.fill(); }
}
/** d: diseño, m: medidas de la prenda (cuerpo()). alma: opacidad de la tela sobre el cuerpo. */
function vestido(g, d, m, op = {}) {
  const A = color(d.c1), B = color(d.cr || d.c2), R = d.remates || [], F = falda(g, d, m);
  if (R.includes('ribete')) { g.strokeStyle = B; g.lineWidth = 2.2; g.lineCap = 'butt'; g.beginPath(); for (let j = 0; j <= 120; j++) { const u = -1 + j / 60; g.lineTo(F.X(u) * .985, F.pie(u) - 3.4); } g.stroke(); }
  if (R.includes('puntilla')) { const p = [], n = Math.round(F.W * 1.1); for (let i = 0; i <= n; i++) { const u = -1 + 2 * i / n; p.push([F.X(u) * .985, F.pie(u) + .3]); } puntilla(g, p, 1.7, B); }
  if (op.abre) brazos(g, PIELES[op.persona.piel], op.abre);
  pathCuerpo(g, d, m); g.fillStyle = tela(g, d, 0, 0, CINT); g.fill(); g.fillStyle = brillo(g, d, -m.b - 1, m.b + 1); g.fill(); g.strokeStyle = osc(A, luz(A) < .25 ? .6 : .38); g.lineWidth = .5; g.stroke();
  g.globalAlpha = .45; g.lineWidth = .45; g.beginPath(); for (const q of [-1, 1]) { g.moveTo(q * m.w * .52, CINT); g.quadraticCurveTo(q * m.w * .5, 60, q * m.b * .5, 53.5); } g.stroke(); g.globalAlpha = 1;
  if (op.mal > .3) { g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = .5; const r = azar(5); g.beginPath(); for (const q of [-1, 1]) for (let i = 0; i < 8; i++) { const y = 50 + i * 2.3, x = q * (m.w * .8 + r() * 3 * op.mal); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 2.6, y + 1.8); } g.stroke(); }
  if (d.escote === 'camisero') { g.fillStyle = A; g.strokeStyle = osc(A, .45); g.lineWidth = .5; for (const q of [-1, 1]) { g.beginPath(); g.moveTo(q * 5.4, 29); g.lineTo(q * .3, 39.6); g.lineTo(q * 6.4, 42); g.lineTo(q * 10, 32.2); g.closePath(); g.fillStyle = tela(g, d, q * .4); g.fill(); g.fillStyle = 'rgba(255,255,255,.18)'; g.fill(); g.stroke(); } g.beginPath(); g.moveTo(0, 40); g.lineTo(0, CINT); g.stroke(); for (const y of [46, 53, 60]) { g.save(); g.translate(0, y); adorno(g, 'boton', d.cr || d.c2, 1.1); g.restore(); } }
  if (R.includes('canesu')) { const n = escote(d), p = []; if (n) { const seg = n.slice(1).reduce((a, q, i) => { const o = n[i], L = Math.hypot(q[0] - o[0], q[1] - o[1]), k = Math.max(1, Math.round(L / 2)); for (let j = 0; j < k; j++) a.push([mix(o[0], q[0], j / k), mix(o[1], q[1], j / k)]); return a; }, []); for (const q of seg) p.push([q[0] + .4, q[1] + .5], [-q[0] - .4, q[1] + .5]); p.push([0, n[n.length - 1][1] + .5]); } else for (let i = -8; i <= 8; i++) { const u = Math.abs(i / 8); p.push([i / 8 * m.b * .95, 48 - Math.sin(Math.pow(u, .6) * 2.6) * 5.6]); } puntilla(g, p, 1.35, B); }
  if (op.persona && !op.abre) brazos(g, PIELES[op.persona.piel]);
  mangas(g, d);
  const w = m.w + 1.6;
  if (R.includes('cinturon')) { g.fillStyle = B; g.strokeStyle = osc(B, .4); g.lineWidth = .4; g.beginPath(); g.moveTo(-w, 66.6); g.quadraticCurveTo(0, 68.4, w, 66.6); g.lineTo(w, 70.4); g.quadraticCurveTo(0, 72.4, -w, 70.4); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = '#E2B443'; g.lineWidth = .9; g.strokeRect(-2.6, 66.7, 5.2, 5.4); }
  if (R.includes('fajin')) { g.fillStyle = B; g.strokeStyle = osc(B, .4); g.lineWidth = .4; g.beginPath(); g.moveTo(-w, 63.8); g.quadraticCurveTo(0, 65.8, w, 63.8); g.lineTo(w + .4, 71.4); g.quadraticCurveTo(0, 73.6, -w - .4, 71.4); g.closePath(); g.fill(); g.stroke(); g.save(); g.translate(m.w * .45, 69); lazo(g, 7, B); g.restore(); }
  for (const a of d.adornos || []) { g.save(); g.translate(a.x, a.y); g.scale(a.s || 1, a.s || 1); adorno(g, a.k, a.c, CAT.adorno[a.k].r); g.restore(); }
}
/** Dibuja una persona (o maniquí) con un vestido. */
function figura(g, { persona, medidas, prenda, d, t = 0, gesto = .4, mal = 0, abre = 0 }) {
  const m = cuerpo(medidas), v = prenda ? cuerpo(prenda.map((c, i) => Math.max(c, medidas[i] - 1))) : m, H = d && CAT.largo[d.largo].y;
  g.fillStyle = 'rgba(20,12,45,.2)'; g.beginPath(); g.ellipse(0, 169.5, persona ? 26 : 22, 3.6, 0, 0, 7); g.fill();
  if (persona) pelo(g, persona, 1); else { g.strokeStyle = '#6B4630'; g.lineCap = 'round'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(0, 90); g.lineTo(0, 158); g.moveTo(0, 152); g.quadraticCurveTo(-4, 162, -15, 168); g.moveTo(0, 152); g.quadraticCurveTo(4, 162, 15, 168); g.stroke(); }
  if (d) { const f = perfilFalda(d, v).f; g.fillStyle = osc(color(d.c1), .5); g.beginPath(); g.ellipse(0, H - .5, f(H) * .97, Math.min(3, f(H) * .08), 0, 0, 7); g.fill(); }
  if (persona) { piernas(g, m, PIELES[persona.piel], persona.zapato || '#3A2433'); torso(g, m, PIELES[persona.piel]); }
  else { torso(g, m, '#E6D3B4'); g.strokeStyle = '#B99C74'; g.lineWidth = .5; g.setLineDash([1.2, .9]); g.beginPath(); g.moveTo(0, 30); g.lineTo(0, 97); g.stroke(); g.setLineDash([]); g.fillStyle = '#6B4630'; g.beginPath(); g.ellipse(0, 20, 5.2, 2.2, 0, 0, 7); g.fill(); g.beginPath(); g.arc(0, 15.6, 3, 0, 7); g.fill(); }
  if (persona && !d) brazos(g, PIELES[persona.piel]);
  if (d) vestido(g, d, v, { maniqui: !persona, persona, mal, abre });
  if (persona) { cabeza(g, persona, gesto, t); pelo(g, persona, 0); }
}

/* Las figuras son caras de dibujar: se guardan ya pintadas y solo se rehacen si algo cambia. */
const FIG = new Map();
function figuraC(g, o, esc) { // esc: píxeles reales por cm
  const cierra = !!o.persona && (o.t || 0) % 3.7 < .12, q = Math.min(esc, 8), k = JSON.stringify([o.persona && [o.persona.piel, o.persona.pelo, o.persona.cara], o.medidas, o.prenda, o.d, o.gesto, o.mal, o.abre, cierra, q.toFixed(2)]);
  let c = FIG.get(k);
  if (!c) { c = document.createElement('canvas'); c.width = Math.ceil(136 * q); c.height = Math.ceil(188 * q); const h = c.getContext('2d'); h.scale(q, q); h.translate(68, 13); figura(h, { ...o, t: cierra ? 0 : 1 }); if (FIG.size > 7) FIG.delete(FIG.keys().next().value); } else FIG.delete(k);
  FIG.set(k, c); g.drawImage(c, -68, -13, 136, 188);
}
