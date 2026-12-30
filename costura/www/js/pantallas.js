// Pantallas: portada, taller, medir, diseñar, patrón, coser, adornar y entrega.
'use strict';
const cv = $('#lienzo'), G = cv.getContext('2d'), V = { w: 0, h: 0, y0: 0, y1: 0, dpr: 1, cal: 1 };
let P = null, t0 = 0, reloj = 0, tAviso = 0;
const PASOS = ['medir', 'disenar', 'patron', 'coser', 'adornar', 'entrega'];

function medirVista() {
  V.dpr = Math.min(window.devicePixelRatio || 1, 3.2) * V.cal; V.w = innerWidth; V.h = innerHeight;
  const a = Math.round(V.w * V.dpr), b = Math.round(V.h * V.dpr); if (cv.width !== a || cv.height !== b) { cv.width = a; cv.height = b; }
  const p = $('#panel').getBoundingClientRect(); V.y0 = $('#barra').getBoundingClientRect().bottom + 8; V.y1 = p.height ? p.top : V.h;
  const n = $('#guia'); if (n.classList.contains('ve')) { const a = n.offsetHeight, y = V.y1 - a - 10; n.style.top = Math.max(V.y0, y) + 'px'; if (y - V.y0 > 155) V.y1 = y; }
}
function panel(h, clase = '') { const p = $('#panel'), sc = p.scrollTop, ti = [...p.querySelectorAll('.tiras,.muestras')].map(x => x.scrollLeft); p.className = h ? clase : 'nada'; p.innerHTML = h; p.scrollTop = sc; p.querySelectorAll('.tiras,.muestras').forEach((x, i) => { x.scrollLeft = ti[i] || 0; }); medirVista(); }
function barra() {
  const i = S.enc && P ? PASOS.indexOf(P.id) : -1;
  $('#barra').innerHTML = P.id === 'portada' ? '' : `<button class="ficha" data-a="menu" aria-label="Menú"><svg width="20" height="16" stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M2 2h16M2 8h16M2 14h16"/></svg></button><div class="hilo" ${i < 0 ? '' : `role="img" aria-label="Paso ${i + 1} de 6"`}>${i < 0 ? '' : PASOS.map((_, k) => `<i class="${k < i ? 'ya' : k === i ? 'es' : ''}"></i>`).join('')}</div><div class="ficha"><span class="moneda"></span>${S.oro}</div>`;
}
function ir(id, ...a) { $('#aviso').classList.remove('ve'); if (P && P.sale) P.sale(); P = PANT[id]; P.id = id; $('#panel').scrollTop = 0; $('#panel').innerHTML = ''; panel(' '); barra(); P.entra(...a); barra(); medirVista(); }
function aviso(x) { const a = $('#aviso'); a.textContent = x; a.style.top = Math.max(V.y0, V.y1 - 64) + 'px'; a.classList.add('ve'); clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove('ve'), 2300); }
function hoja(h) { $('#hoja').innerHTML = `<div class="pila">${h}</div>`; $('#hoja').classList.add('ve'); }
const cerrar = () => { $('#hoja').classList.remove('ve'); const f = P && P.luego; if (f) { P.luego = null; f(); } };
const mon = n => `<span class="moneda"></span> ${n}`;
const libreta = e => `<ul class="pide">${e.cli.pide.map(p => `<li class="${cumple(p, e.d) >= 1 ? 'si' : ''}">${textoPide(p, e.d)}</li>`).join('')}</ul>`;

/* ---------- Pintar ---------- */
function pon(o, cx, pie, esc) { G.save(); G.translate(cx, pie - 170 * esc); G.scale(esc, esc); figuraC(G, o, esc * V.dpr); if (o.d) destellos(G, o.d, o.medidas, reloj); G.restore(); }
function boton(n) { // botón de costura como puntuación
  return Array.from({ length: 5 }, (_, i) => `<svg viewBox="0 0 34 34"><circle cx="17" cy="17" r="15" fill="${i < n ? '#F6C935' : '#C3D2DF'}" stroke="${i < n ? '#C98F1E' : '#A3B5C6'}" stroke-width="2"/><circle cx="17" cy="17" r="10" fill="none" stroke="${i < n ? '#C98F1E' : '#A3B5C6'}" stroke-width="1.5"/><g fill="${i < n ? '#8A6114' : '#8FA5BD'}"><circle cx="13.5" cy="13.5" r="2"/><circle cx="20.5" cy="13.5" r="2"/><circle cx="13.5" cy="20.5" r="2"/><circle cx="20.5" cy="20.5" r="2"/></g></svg>`).join('');
}
const ROLLOS = [['algodon', 'lunares', 'rojo', 'blanco'], ['lino', 'liso', 'menta', 'blanco'], ['algodon', 'limones', 'celeste', 'amarillo'], ['lana', 'cuadros', 'mostaza', 'marron'], ['seda', 'liso', 'fucsia', 'blanco'], ['algodon', 'flores', 'crema', 'coral'], ['vaquera', 'liso', 'azul', 'blanco'], ['algodon', 'rayas', 'marino', 'blanco'], ['terciopelo', 'liso', 'verde', 'blanco'], ['algodon', 'estrellas', 'morado', 'amarillo']].map(([tela, est, c1, c2]) => ({ tela, est, c1, c2 }));
const GATO = { x: 0, y: 0, r: 0, mimo: 0 };
function gato(x, y, k, t) {
  const m = GATO.mimo > 0, g = G; g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = '#E9943F'; g.strokeStyle = '#B9661F'; g.lineWidth = 1.2; g.lineCap = 'round';
  g.save(); g.lineWidth = 5; g.strokeStyle = '#E9943F'; g.beginPath(); g.moveTo(17, -5); g.quadraticCurveTo(34, -4, 31 + Math.sin(t * 1.6) * 5, -20 + Math.cos(t * 1.6) * 2); g.stroke(); g.restore();
  g.beginPath(); g.moveTo(-15, 0); g.bezierCurveTo(-18, -22, -8, -28, 0, -28); g.bezierCurveTo(10, -28, 22, -18, 19, 0); g.closePath(); g.fill(); g.fillStyle = '#FBE9CF'; g.beginPath(); g.ellipse(-3, -8, 7, 9, 0, 0, 7); g.fill(); g.fillStyle = '#E9943F';
  g.translate(-4, -31); g.rotate(m ? Math.sin(t * 9) * .07 : Math.sin(t * .8) * .04); g.beginPath(); g.moveTo(-11, -4); g.lineTo(-10, -18); g.lineTo(-3, -11); g.lineTo(3, -11); g.lineTo(10, -18); g.lineTo(11, -4); g.fill(); g.beginPath(); g.ellipse(0, -2, 12.5, 10.5, 0, 0, 7); g.fill();
  g.beginPath(); for (const q of [-3, 0, 3]) { g.moveTo(q, -12); g.lineTo(q * .8, -8); } g.stroke(); g.fillStyle = '#FBE9CF'; g.beginPath(); g.ellipse(0, 2.4, 5.5, 4, 0, 0, 7); g.fill();
  g.strokeStyle = g.fillStyle = TINTA; g.lineWidth = 1.4; for (const q of [-5, 5]) { g.beginPath(); if (m || t % 5 < .15) g.arc(q, -2, 2.2, 3.5, 5.9); else { g.ellipse(q, -3, 1.4, 2.2, 0, 0, 7); g.fill(); } g.stroke(); } g.fillStyle = '#C25266'; g.beginPath(); g.arc(0, 1, 1.3, 0, 7); g.fill();
  g.lineWidth = .8; g.beginPath(); g.moveTo(-2.5, 4); g.quadraticCurveTo(-1, 5.5, 0, 3.5); g.quadraticCurveTo(1, 5.5, 2.5, 4); g.stroke(); g.fillStyle = '#C92B3E'; g.fillRect(-7, 7.5, 14, 3); g.fillStyle = '#F6C935'; g.beginPath(); g.arc(0, 11, 2.2, 0, 7); g.fill(); g.restore();
  if (m) { g.fillStyle = '#C92B3E'; for (let i = 0; i < 3; i++) { const u = (GATO.mimo * .8 + i / 3) % 1; g.save(); g.translate(x - 8 * k + i * 9 * k, y - (92 - u * 36) * k); g.scale(k * .55, k * .55); g.globalAlpha = Math.min(1, u * 2); g.beginPath(); g.moveTo(0, 6); g.bezierCurveTo(-13, -3, -6, -11, 0, -4); g.bezierCurveTo(6, -11, 13, -3, 0, 6); g.fill(); g.restore(); } }
}
/** Guarda un fondo ya pintado hasta que cambia el tamaño o la clave. */
const FONDO = {};
function fondo(k, clave, fn) {
  const q = Math.min(V.dpr, 2.6), id = [V.w, V.h, q.toFixed(2), clave].join(); let f = FONDO[k];
  if (!f || f.id !== id) { const c = f ? f.c : document.createElement('canvas'); c.width = Math.ceil(V.w * q); c.height = Math.ceil(V.h * q); const g = c.getContext('2d'); g.scale(q, q); fn(g, V.w, V.h); f = FONDO[k] = { id, c }; } G.drawImage(f.c, 0, 0, V.w, V.h);
}
function madera(g, x, y, w, h, c, tabla) { // tablas con veta
  const r = azar(Math.round(h + c.length)); for (let i = 0, yy = y; yy < y + h; i++) { const a = tabla * (1 + i * .22); g.fillStyle = mez(c, r() > .5 ? '#FFE0B0' : '#3A1A10', r() * .12); g.fillRect(x, yy, w, a); g.strokeStyle = osc(c, .3); g.lineWidth = .7; g.globalAlpha = .25; for (let k = 0; k < 5; k++) { const v = yy + r() * a; g.beginPath(); g.moveTo(x, v); g.bezierCurveTo(x + w * .3, v + r() * 4 - 2, x + w * .6, v + r() * 4 - 2, x + w, v); g.stroke(); } g.globalAlpha = 1; g.fillStyle = 'rgba(40,14,8,.4)'; g.fillRect(x, yy + a - 1.2, w, 1.2); const f = x + r() * w; g.fillRect(f, yy, 1.2, a); yy += a; }
}
function vineta(g, w, h, a = .38) { const R = g.createRadialGradient(w / 2, h * .38, Math.min(w, h) * .35, w / 2, h * .45, Math.max(w, h) * .72); R.addColorStop(0, 'rgba(20,10,40,0)'); R.addColorStop(1, `rgba(20,10,40,${a})`); g.fillStyle = R; g.fillRect(0, 0, w, h); }
/** El taller por dentro. suelo: altura en pantalla donde pisan los clientes. */
function taller(suelo, t, conGato) {
  const W = V.w, zoc = suelo - 34, base = Math.min(V.y0 + Math.max(54, (suelo - V.y0) * .2), zoc - 40), k = lim((suelo - base) / 330, .5, 1.5), gx = W * .85, gy = suelo - 58 * k;
  fondo('taller', [suelo, V.y0, conGato].join(), (g, w, h) => {
    const P = g.createLinearGradient(0, 0, w, zoc); P.addColorStop(0, '#5F9F9C'); P.addColorStop(.6, '#8CC4BC'); P.addColorStop(1, '#A7D3C6'); g.fillStyle = P; g.fillRect(0, 0, w, zoc); g.strokeStyle = 'rgba(255,255,255,.13)'; g.lineWidth = 1; for (let x = 12; x < w; x += 24) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, zoc); g.stroke(); g.fillStyle = 'rgba(30,80,80,.16)'; for (let y = 14; y < zoc; y += 30) { g.beginPath(); g.ellipse(x + 12, y + (x % 48 ? 15 : 0), 2, 4.4, 0, 0, 7); g.fill(); } }
    // ventana a la derecha y figurines a la izquierda
    const alto = zoc - base, vw = Math.min(112 * k, w * .3), vh = alto * .5, vx = w - vw - 10, vy = base + alto * .12;
    if (alto > 130) {
      g.save(); g.shadowColor = 'rgba(20,20,40,.4)'; g.shadowBlur = 16; g.shadowOffsetY = 5; g.fillStyle = '#F5EFE2'; g.fillRect(vx - 6, vy - 6, vw + 12, vh + 12); g.restore(); const C = g.createLinearGradient(0, vy, 0, vy + vh); C.addColorStop(0, '#7FC1EC'); C.addColorStop(.7, '#FCE9C4'); g.fillStyle = C; g.fillRect(vx, vy, vw, vh);
      g.save(); g.beginPath(); g.rect(vx, vy, vw, vh); g.clip(); const r = azar(4); for (let i = 0; i < 5; i++) { const x = vx + i * vw / 4.4 - 6, a = vh * (.28 + r() * .26); g.fillStyle = ['#D98F72', '#E8C08A', '#C97B86', '#8FA8C0', '#E0A96D'][i]; g.fillRect(x, vy + vh - a, vw / 4.2, a); g.fillStyle = '#8A4A3C'; g.beginPath(); g.moveTo(x - 2, vy + vh - a); g.lineTo(x + vw / 8.4, vy + vh - a - 9 * k); g.lineTo(x + vw / 4.2 + 2, vy + vh - a); g.fill(); g.fillStyle = '#FFF4CF'; for (let q = 0; q < 2; q++) g.fillRect(x + 5 * k + q * 9 * k, vy + vh - a + 9 * k, 4 * k, 7 * k); } g.restore();
      g.fillStyle = '#F5EFE2'; g.fillRect(vx + vw / 2 - 2, vy, 4, vh); g.fillRect(vx, vy + vh * .42, vw, 4); g.fillRect(vx - 12, vy + vh + 4, vw + 24, 8);
      for (const q of [0, 1]) { const x = q ? vx + vw + 8 : vx - 8, s = q ? -1 : 1; g.save(); g.translate(x, vy - 12); g.scale(s, 1); const T = g.createLinearGradient(0, 0, vw * .3, 0); T.addColorStop(0, '#F9DDE2'); T.addColorStop(.35, '#F0B7C2'); T.addColorStop(.6, '#FBE6EA'); T.addColorStop(1, '#E7A3B2'); g.fillStyle = T; g.globalAlpha = .93; g.beginPath(); g.moveTo(-4, 0); g.lineTo(vw * .34, 0); g.quadraticCurveTo(vw * .3, vh * .45, vw * .1, vh * .66); g.quadraticCurveTo(vw * .16, vh, vw * .13, vh + 26); g.lineTo(-4, vh + 26); g.fill(); g.restore(); } g.fillStyle = '#B9812F'; caja(g, vx - 18, vy - 16, vw + 36, 5, 2.5); g.fill();
      const F = [{ falda: 'vuelo', c1: 'coral' }, { falda: 'sirena', largo: 'larga', c1: 'marino', manga: 'sin' }]; F.forEach((d, i) => { const m = 44 * k, x = 12 + i * (m + 8), y = base + alto * .1 + i * 9 * k; if (x + m > w * .36) return; g.save(); g.shadowColor = 'rgba(20,20,40,.4)'; g.shadowBlur = 8; g.shadowOffsetY = 3; g.fillStyle = '#7A4B30'; g.fillRect(x, y, m, m * 1.3); g.restore(); g.fillStyle = '#FBF7EC'; g.fillRect(x + 4, y + 4, m - 8, m * 1.3 - 8); g.save(); g.translate(x + m / 2, y + 2); g.scale(m / 145, m / 145); FINO = .4; figura(g, { medidas: [86, 62, 90], d: { ...DISENO, ...d } }); FINO = 1; g.restore(); });
    }
    // estantería de rollos
    const n = Math.max(5, Math.round(w / 74)), a = w / n, al = base - V.y0 + 6; g.fillStyle = 'rgba(20,20,40,.2)'; g.fillRect(0, base - al * .7, w, al * .7);
    for (let i = 0; i < n; i++) { const d = ROLLOS[i % ROLLOS.length], x = i * a + 5, y = base - al + 8 + (i * 37 % 14), wd = a - 10; g.save(); g.fillStyle = '#E8D9BC'; g.beginPath(); g.ellipse(x + wd / 2, y, wd * .2, 5, 0, 0, 7); g.fill(); caja(g, x, y, wd, base - y, 7); g.save(); sombraDe(g, 5, .4); g.fillStyle = color(d.c1); g.fill(); g.restore(); g.clip(); g.translate(x, y); g.scale(2.3, 2.3); const W2 = wd / 2.3, H2 = (base - y) / 2.3; g.fillStyle = tela(g, d); g.fillRect(0, 0, W2, H2); relieve(g, [0, 0, W2, H2], (X, Y) => W2 * .5 * esfera((X - W2 / 2) / (W2 / 2)) + .5 * Math.exp(-(((X - W2 * .74 - Math.sin(Y * .12)) / .8) ** 2)), material(d)); g.restore(); }
    madera(g, 0, base, w, 11, '#9A6642', 11); g.fillStyle = 'rgba(255,235,200,.35)'; g.fillRect(0, base, w, 1.5); const O = g.createLinearGradient(0, base + 11, 0, base + 34); O.addColorStop(0, 'rgba(20,20,40,.35)'); O.addColorStop(1, 'rgba(20,20,40,0)'); g.fillStyle = O; g.fillRect(0, base + 11, w, 23);
    // suelo, alfombra y luz de la ventana
    madera(g, 0, zoc, w, h - zoc, '#A8704A', 15); g.fillStyle = '#F3ECDE'; g.fillRect(0, zoc - 14, w, 14); g.fillStyle = 'rgba(60,40,40,.25)'; g.fillRect(0, zoc - 2, w, 3); g.fillRect(0, zoc - 14, w, 1);
    g.save(); g.translate(w / 2, suelo - 1); g.scale(1, .16); const A = Math.min(w * .36, 175 * k); for (const [q, c] of [[1, '#8E2C41'], [.93, '#E9C98A'], [.88, '#A8384F'], [.55, '#C65A68'], [.5, '#A8384F']]) { g.fillStyle = c; g.beginPath(); g.arc(0, 0, A * q, 0, 7); g.fill(); } g.restore();
    if (alto > 130) { g.save(); g.globalCompositeOperation = 'soft-light'; const L = g.createLinearGradient(vx, vy, w * .1, suelo); L.addColorStop(0, 'rgba(255,240,190,.85)'); L.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = L; g.beginPath(); g.moveTo(vx, vy); g.lineTo(vx + vw, vy); g.lineTo(vx + vw * .5, h); g.lineTo(-w * .25, h); g.fill(); g.restore(); }
    vineta(g, w, h); g.save(); g.translate(w * .16, zoc + 16 - 170 * k * 1.25); g.scale(k * 1.25, k * 1.25); FINO = .8; figura(g, { medidas: [90, 70, 96], d: S.ultimo || { ...DISENO, falda: 'vuelo', c1: 'mostaza', est: 'lunares' } }); FINO = 1; g.restore();
    if (conGato) { const m = g.createLinearGradient(gx - 30 * k, 0, gx + 30 * k, 0); m.addColorStop(0, '#A8704A'); m.addColorStop(1, '#6A3F28'); g.fillStyle = 'rgba(20,8,40,.3)'; g.beginPath(); g.ellipse(gx, gy + 61 * k, 32 * k, 5 * k, 0, 0, 7); g.fill(); g.fillStyle = '#5B3B2A'; g.fillRect(gx - 24 * k, gy, 5 * k, 62 * k); g.fillRect(gx + 19 * k, gy, 5 * k, 62 * k); g.fillStyle = m; caja(g, gx - 31 * k, gy, 62 * k, 9 * k, 3); g.fill(); g.fillStyle = 'rgba(255,235,200,.4)'; g.fillRect(gx - 29 * k, gy + 1, 58 * k, 1.4); }
  });
  G.fillStyle = '#FFF6D8'; for (let i = 0; i < 12; i++) { const u = (t * .028 + i * .083) % 1, x = W * (.3 + ((i * .37) % .62)) - u * 40 + Math.sin(t * .6 + i) * 8, y = mix(base + 20, zoc, (i * .29 + u) % 1); G.globalAlpha = .5 * Math.sin(u * 3.14); G.beginPath(); G.arc(x, y, 1.1 + i % 3 * .5, 0, 7); G.fill(); } G.globalAlpha = 1;
  if (conGato) { gato(gx, gy + 1, k, t); Object.assign(GATO, { x: gx, y: gy - 24 * k, r: 40 * k }); }
}
const tapete = () => fondo('tapete', '', (g, w, h) => { g.fillStyle = '#1E6B62'; g.fillRect(0, 0, w, h); const r = azar(3); for (let i = 0; i < 1500; i++) { g.fillStyle = r() > .5 ? 'rgba(255,255,255,.03)' : 'rgba(0,20,20,.05)'; g.fillRect(r() * w, r() * h, 3, 1); } for (const [p, a] of [[12, .06], [60, .22]]) { g.strokeStyle = `rgba(226,245,232,${a})`; g.lineWidth = 1; g.beginPath(); for (let x = .5; x < w; x += p) { g.moveTo(x, 0); g.lineTo(x, h); } for (let y = .5; y < h; y += p) { g.moveTo(0, y); g.lineTo(w, y); } g.stroke(); } g.strokeStyle = 'rgba(226,245,232,.12)'; g.beginPath(); g.moveTo(0, h); g.lineTo(w, h - w); g.moveTo(0, h - 240); g.lineTo(w, h - 240 - w); g.stroke(); g.fillStyle = 'rgba(226,245,232,.4)'; g.font = '600 9px Texto'; for (let x = 60, i = 5; x < w; x += 60, i += 5) for (let y = 60; y < h; y += 240) g.fillText(i, x + 3, y - 3); vineta(g, w, h, .5); });
/** Fondo de estudio con foco, para ver la ropa. pie: altura del suelo. */
const estudio = pie => fondo('estudio', Math.round(pie), (g, w, h) => { const P = g.createLinearGradient(0, 0, 0, h); P.addColorStop(0, '#28707A'); P.addColorStop(1, '#5E9FA0'); g.fillStyle = P; g.fillRect(0, 0, w, h); const c = pie - 26, S1 = g.createLinearGradient(0, c - 40, 0, c + 60); S1.addColorStop(0, 'rgba(210,236,226,0)'); S1.addColorStop(.5, 'rgba(210,236,226,.5)'); S1.addColorStop(1, 'rgba(210,236,226,.32)'); g.fillStyle = S1; g.fillRect(0, c - 40, w, h); const R = g.createRadialGradient(w * .42, pie * .42, 10, w * .5, pie * .5, Math.max(w * .75, pie * .6)); R.addColorStop(0, 'rgba(236,250,238,.75)'); R.addColorStop(.5, 'rgba(190,228,218,.28)'); R.addColorStop(1, 'rgba(14,40,56,.4)'); g.fillStyle = R; g.fillRect(0, 0, w, h);
  const a = Math.min(w * .4, 190); for (const [dy, q, c1, c2] of [[11, 1, '#8A5A3C', '#5B3726'], [0, 1, '#F7EFDF', '#D3BFA0']]) { const m = g.createLinearGradient(w / 2 - a, 0, w / 2 + a, 0); m.addColorStop(0, c1); m.addColorStop(1, c2); g.fillStyle = m; g.beginPath(); g.ellipse(w / 2, pie + 2 + dy, a * q, a * .15, 0, 0, 7); g.fill(); } });
const clienta = (e, x = {}) => ({ persona: e.cli, medidas: e.cli.cuerpo, d: ropa(e.cli), t: reloj, ...x });
function encaja(c0, c1, margen = 14) { const esc = Math.min((V.y1 - V.y0 - margen) / (c1 - c0), V.w / 108); return { esc, cx: V.w / 2, y: V.y0 + margen / 2 + (V.y1 - V.y0 - margen - (c1 - c0) * esc) / 2 - c0 * esc }; } // muestra de c0 a c1 cm
const dibujaEn = (q, o, t) => { G.save(); G.translate(q.cx, q.y); G.scale(q.esc, q.esc); figuraC(G, o, q.esc * V.dpr); if (t && o.d) destellos(G, o.d, o.medidas, t); G.restore(); };

// las miniaturas se pintan poco a poco para no frenar la pantalla
const MINI = { cola: [], ya: new Map(), avanza(ms) { const t = performance.now(); while (this.cola.length && performance.now() - t < ms) { const { x, d, c, k } = this.cola.shift(); if (!x.isConnected) continue; const { adornos, remates, ...e } = d; delete e[c]; const id = [c, k, c === 'adorno' ? d.cr : JSON.stringify(e)].join(); let m = this.ya.get(id); if (!m) { m = document.createElement('canvas'); m.width = 136; m.height = 148; PANT.disenar.mini(m, d, c, k); if (this.ya.size > 160) this.ya.delete(this.ya.keys().next().value); this.ya.set(id, m); } x.getContext('2d').drawImage(m, 0, 0); } } };

/* ---------- Pantallas ---------- */
const PANT = {
  portada: {
    entra() {
      const e = S.enc; this.i = 0; this.L = [{ falda: 'vuelo', est: 'limones', c1: 'celeste', c2: 'amarillo', cr: 'amarillo', remates: ['ribete'], tela: 'lino' }, { falda: 'volantes', est: 'lunares', c1: 'rojo', escote: 'cuadrado', manga: 'farol' }, { falda: 'sirena', largo: 'larga', tela: 'terciopelo', c1: 'verde', manga: 'larga', escote: 'barco', cr: 'crema', remates: ['fajin'] }, { falda: 'plisada', est: 'flores', c1: 'crema', c2: 'coral', escote: 'camisero' }].map(d => ({ ...DISENO, ...d }));
      panel(`<div class="pila"><h1 class="titulo">Puntada a&nbsp;puntada</h1><button class="bt" data-a="abrir">${e ? `Seguir con ${e.cli.n}` : S.dia ? 'Abrir el taller' : 'Abrir tu taller'}</button><div class="fila"><button class="bt b" data-a="libre">Diseño libre</button><button class="bt b" data-a="album">Álbum</button><button class="bt b" data-a="coleccion">Colección</button></div></div><button class="ficha" data-a="ajustes" aria-label="Ajustes" id="aj"><svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"><path d="M3 5h7M15 5h4M3 11h2M10 11h9M3 17h9M17 17h2"/><circle cx="12.5" cy="5" r="2.2"/><circle cx="7.5" cy="11" r="2.2"/><circle cx="14.5" cy="17" r="2.2"/></svg></button>`, 'portada');
    },
    pinta(t) { // escaparate visto desde la calle
      const g = G, W = V.w, H = V.h; g.fillStyle = '#C92B3E'; g.fillRect(0, 0, W, H); const x = 22, w = W - 44, y0 = 74, y1 = V.y1 - 12; g.fillStyle = '#1C2344'; g.fillRect(x - 8, y0 - 8, w + 16, y1 - y0 + 16); g.fillStyle = '#F6D98C'; g.fillRect(x, y0, w, y1 - y0);
      const R = g.createRadialGradient(W / 2, y0 + 60, 10, W / 2, y0 + 60, w); R.addColorStop(0, '#FFF3C9'); R.addColorStop(1, '#F6D98C00'); g.fillStyle = R; g.fillRect(x, y0, w, y1 - y0); g.fillStyle = '#A9714C'; g.fillRect(x, y1 - 26, w, 26);
      const esc = Math.min((y1 - y0 - 56) / 150, w / 105), fase = t % 4, i = Math.floor(t / 4), o = { medidas: [90, 68, 98] }; g.save(); g.beginPath(); g.rect(x, y0, w, y1 - y0); g.clip();
      const mov = fase < .5 && t > 1 ? 1 - sua(fase / .5) : 0; pon({ ...o, d: this.L[i % 4] }, W / 2 + mov * w, y1 - 6, esc); if (mov) pon({ ...o, d: this.L[(i + 3) % 4] }, W / 2 - (1 - mov) * w, y1 - 6, esc);
      gato(W - 66, y1 - 8, lim(esc / 2.6, .6, 1.3), t); g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.moveTo(x + w * .1, y1); g.lineTo(x + w * .42, y0); g.lineTo(x + w * .56, y0); g.lineTo(x + w * .24, y1); g.fill(); g.restore();
      const n = 9, a = W / n; for (let j = 0; j < n; j++) { g.fillStyle = j % 2 ? '#F6F4EF' : '#1E6B62'; g.beginPath(); g.moveTo(j * a, 0); g.lineTo(j * a, 70); g.arc(j * a + a / 2, 70, a / 2, 3.1416, 0, true); g.lineTo((j + 1) * a, 0); g.fill(); } g.fillStyle = 'rgba(26,12,52,.16)'; g.fillRect(0, 58, W, 12);
    },
  },
  taller: { // llega un cliente
    entra() {
      if (!S.enc) abrirEncargo(); const e = S.enc; S.enc.paso = 'saludo'; guardar(); this.t = reloj; SON.toca('puerta');
      panel(`<div class="pila"><h2>${e.cli.n}, ${e.cli.of}</h2><p class="dice">«${e.cli.dice}»</p>${libreta(e)}<div class="fila entre"><small>Para ${e.cli.motivo}</small><b>Paga ${mon(e.cli.pago)}</b></div><button class="bt" data-a="ir:medir">Tomar medidas</button></div>`);
    },
    pinta(t) { const suelo = V.y1 - 14, u = sua((t - this.t) / .9); taller(suelo, t, 1); const esc = Math.min((suelo - V.y0) / 182, 3.4), x = mix(V.w + 80, V.w / 2, u); pon(clienta(S.enc, { gesto: .5 }), x, suelo - Math.abs(Math.sin(u * 12)) * 7 * (u < 1), esc); },
    baja(x, y) { if (Math.hypot(x - GATO.x, y - GATO.y) < GATO.r) { GATO.mimo = 1.6; SON.toca('ronron'); vibra([20, 30, 20, 30, 20]); } },
  },

  medir: {
    entra() {
      const e = S.enc; e.paso = 'medir'; e.d.adornos = []; guardar(); this.i = 0; this.r = []; this.pinzas(); this.ui();
    },
    zona() { return [['pecho', 51, 1, 'b'], ['cintura', 68, 1.2, 'w'], ['cadera', 90, 1.2, 'h']][this.i]; },
    borde() { const z = this.zona(); return cuerpo(S.enc.cli.cuerpo)[z[3]] + z[2]; },
    pinzas() { this.a = -36; this.b = 36; this.cual = 0; },
    lectura() { const z = this.zona(); return Math.max(20, Math.round(((this.b - this.a) / 2 - z[2]) / .176 / FC[z[3]])); },
    ui() { const z = this.zona(); panel(`<div class="pila"><h2>Mide ${z[0] === 'pecho' ? 'el' : 'la'} ${z[0]}</h2><p>Arrastra las dos pinzas hasta que toquen justo el borde de la tela.</p><div class="fila"><b style="font:400 34px Rotulo;min-width:112px" id="cm">${this.lectura()} cm</b><button class="bt" data-a="anotar">Anotar medida</button></div></div>`); },
    q() { return encaja(30, 112); },
    pinta() {
      tapete(); const g = G, q = this.q(), z = this.zona(), e = S.enc, sl = { ...DISENO, manga: 'sin', falda: 'tubo', largo: 'corta', c1: 'lila', tela: 'lino' }; g.save(); g.beginPath(); g.rect(0, V.y0 - 8, V.w, V.y1); g.clip(); dibujaEn(q, { ...clienta(e), d: sl, abre: .55 }); g.restore();
      const Y = q.y + z[1] * q.esc, X = c => q.cx + c * q.esc, bien = S.aj.ayuda && Math.abs(-this.a - this.borde()) < .8 && Math.abs(this.b - this.borde()) < .8;
      g.fillStyle = bien ? '#8FE0AE' : '#F6C935'; g.fillRect(X(this.a), Y - 9, X(this.b) - X(this.a), 18); g.strokeStyle = TINTA; g.lineWidth = 1.2; g.beginPath(); for (let c = Math.ceil(this.a); c <= this.b; c++) { g.moveTo(X(c), Y - 9); g.lineTo(X(c), Y - (c % 5 ? 4 : -1)); } g.stroke();
      for (const [c, s] of [[this.a, -1], [this.b, 1]]) { const x = X(c), y = Y + 52; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, Y - 26); g.lineTo(x, y - 20); g.stroke(); g.fillStyle = '#C92B3E'; g.beginPath(); g.moveTo(x, Y - 9); g.lineTo(x + s * 11, Y - 15); g.lineTo(x + s * 11, Y + 15); g.lineTo(x, Y + 9); g.fill(); g.beginPath(); g.arc(x, y, 21, 0, 7); g.fill(); g.strokeStyle = '#ffffffaa'; g.setLineDash([4, 3]); g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 16, 0, 7); g.stroke(); g.setLineDash([]); g.fillStyle = '#fff'; g.beginPath(); for (const k of [-1, 1]) { g.moveTo(x + k * 10, y); g.lineTo(x + k * 4, y - 5); g.lineTo(x + k * 4, y + 5); } g.fill(); }
    },
    baja(x, y) { const q = this.q(), Y = q.y + this.zona()[1] * q.esc; if (Math.abs(y - Y - 24) > 95) return; const A = q.cx + this.a * q.esc, B = q.cx + this.b * q.esc; this.cual = Math.abs(x - A) < Math.abs(x - B) ? 'a' : 'b'; this.dx = x; this.v = this[this.cual]; },
    mueve(x) { if (!this.cual) return; let v = this.v + (x - this.dx) / this.q().esc; const b = this.borde() * (this.cual === 'a' ? -1 : 1); if (S.aj.ayuda && Math.abs(v - b) < 1.3) v = b; this[this.cual] = this.cual === 'a' ? lim(v, -40, -6) : lim(v, 6, 40); $('#cm').textContent = this.lectura() + ' cm'; },
    sube() { this.cual = 0; },
    anotar() {
      if (this.b > 35.5 || this.a < -35.5) return aviso('Acerca las dos pinzas al cuerpo'); const b = this.borde(), err = (Math.abs(-this.a - b) + Math.abs(this.b - b)) / 2 / .176; this.r.push([this.lectura(), lim(1.08 - err / 13, 0, 1)]); SON.toca('nota'); vibra(15);
      aviso(err < 2 ? 'Medida exacta' : err < 5 ? 'Bastante bien' : 'Esa medida baila un poco'); if (++this.i < 3) { this.pinzas(); return this.ui(); }
      const e = S.enc; this.i = 2; e.med = this.r.map(x => x[0]); e.notaMed = this.r.reduce((a, x) => a + x[1], 0) / 3; ir('disenar');
    },
  },

  disenar: {
    entra() { const e = S.enc; if (e) { e.paso = 'disenar'; guardar(); } this.pes = 'escote'; this.tinte = 'c1'; this.ui(); },
    d() { return S.enc ? S.enc.d : S.libre; }, med() { return S.enc ? S.enc.med : [90, 70, 96]; },
    ui() {
      const e = S.enc, d = this.d(), T = [['escote', 'Escote'], ['manga', 'Mangas'], ['talle', 'Talle'], ['falda', 'Falda'], ['largo', 'Largo'], ['tela', 'Tela'], ['est', 'Estampado'], ['color', 'Color']]; let c = '';
      if (this.pes === 'color') c = `${d.est === 'liso' ? '' : `<div class="dos"><button class="${this.tinte === 'c1' ? 'es' : ''}" data-a="tinte:c1">Color de la tela</button><button class="${this.tinte === 'c2' ? 'es' : ''}" data-a="tinte:c2">Color del dibujo</button></div>`}<div class="muestras">${COLORES.map(k => `<button class="mu ${d[this.tinte] === k.id ? 'es' : ''}" style="background:${k.hex}" data-a="color:${k.id}" aria-label="${k.n}"></button>`).join('')}</div>`;
      else c = `<div class="tiras">${Object.keys(CAT[this.pes]).map(k => this.op(this.pes, k, d[this.pes] === k)).join('')}</div>`;
      const T1 = CAT.tela[d.tela], ba = (n, v) => `<span class="nivel">${n}<i style="--v:${lim(v, .06, 1) * 100}%"></i></span>`, f = famoso(d);
      const info = this.pes === 'tela' ? `<div class="fila entre niveles">${ba('Caída', 1 - T1.rig)}${ba('Brillo', T1.lus)}${ba('Difícil', T1.resbala * .75 + (1.1 - T1.vel) * .6)}<b>${mon(T1.m)} <small>el metro</small></b></div><small>${T1.d}</small>` : f ? `<button class="nombre" data-a="ficha:${f.id}">Esto es un ${f.n.replace(/^(Traje|Vestido|Corte)/, x => x.toLowerCase())}<u>Ver ficha</u></button>` : '';
      panel(`<div class="pila">${e ? libreta(e) : ''}<div class="tiras">${T.map(([k, n]) => `<button class="pest ${k === this.pes ? 'es' : ''}" data-a="pes:${k}">${n}</button>`).join('')}</div>${c}${info}<div class="fila">${e ? '<button class="bt b" data-a="queDijo">Qué dijo</button>' : ''}<button class="bt" data-a="${e ? 'ir:patron' : 'ir:adornar'}">${e ? 'Ir al patrón' : 'Adornar'}</button></div></div>`);
      this.minis();
    },
    op(c, k, es) { const o = CAT[c][k], t = tengo(c, k), a = alcance(c, k); return `<button class="op ${es ? 'es' : ''} ${t ? '' : 'no'}" data-a="elige:${c}:${k}"><canvas width="136" height="148" data-c="${c}" data-k="${k}"></canvas>${t ? '' : `<span class="pr">${a ? mon(o.p) : 'Nivel ' + o.niv}</span>`}${o.n}</button>`; },
    minis() { MINI.cola = [...document.querySelectorAll('.op canvas')].map(x => ({ x, d: this.d(), c: x.dataset.c, k: x.dataset.k })); MINI.avanza(14); },
    mini(x, d, c, k) {
      const g = x.getContext('2d'), q = { ...d, remates: [], adornos: [] }; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#D3E4E6'; g.fillRect(0, 0, 136, 148); if (c === 'adorno') { g.translate(68, 74); g.scale(46 / CAT.adorno[k].r, 46 / CAT.adorno[k].r); return adorno(g, k, d.cr, CAT.adorno[k].r); }
      if (c === 'remate') q.remates = [k]; else q[c] = k; if (c === 'tela' || c === 'est') { if (q.c2 === q.c1) q.c2 = 'blanco'; g.scale(5, 5); return muestra(g, q, 27.2, 29.6); }
      const T = CAT.talle[d.talle].y, H = CAT.largo[d.largo].y, z = { escote: [2.5, 24], manga: [1.75, 26], talle: [1.7, 30], falda: [1.2, 54], largo: [.98, 24], remate: ['canesu', 'vivo'].includes(k) ? [2.5, 24] : k === 'cinturon' || k === 'fajin' ? [2.2, T - 34] : k === 'botonadura' ? [1.3, 28] : [1.5, H - 88] }[c]; if (c === 'escote' || c === 'manga') { q.falda = 'a'; q.talle = 'natural'; } if (c === 'falda' && q.largo === 'mini' && k !== 'a') q.largo = 'corta';
      g.translate(68, 0); g.scale(z[0], z[0]); g.translate(0, -z[1]); FINO = .45; figura(g, { medidas: [90, 70, 96], d: q }); FINO = 1;
    },
    elige(c, k) {
      const d = this.d(), o = CAT[c][k]; if (!tengo(c, k)) { if (!alcance(c, k)) { SON.toca('mal'); return aviso(`Se desbloquea en el nivel ${o.niv}. Vas por el ${nivel()}.`); } return hoja(`<h2>${o.n}</h2><p>${S.oro >= o.p ? 'Lo compras una vez y es tuyo para siempre.' : `Te faltan ${o.p - S.oro} monedas. Entrega más encargos y vuelve a por ello.`}</p><div class="fila"><button class="bt b" data-a="cerrar">Ahora no</button>${S.oro >= o.p ? `<button class="bt" data-a="compra:${c}:${k}"><span>Comprar</span> ${mon(o.p)}</button>` : ''}</div>`); }
      SON.toca('poner'); if (c === 'remate') { const i = d.remates.indexOf(k); i < 0 ? d.remates.push(k) : d.remates.splice(i, 1); if (i < 0 && (k === 'fajin' || k === 'cinturon')) d.remates = d.remates.filter(x => x === k || (x !== 'fajin' && x !== 'cinturon')); }
      else { d[c] = k; if (c === 'est' && k !== 'liso' && d.c1 === d.c2) d.c2 = d.c1 === 'blanco' ? 'rojo' : 'blanco'; if (c === 'est') this.tinte = 'c1'; }
      if (S.enc) { S.enc.z = null; S.enc.largoVista = 0; } guardar(); P.ui();
    },
    compra(c, k) { const p = CAT[c][k].p; if (S.oro < p || tengo(c, k)) return; S.oro -= p; S.tengo[c + '.' + k] = 1; SON.toca('dinero'); cerrar(); barra(); this.elige(c, k); },
    pinta() { const q = encaja(S.enc ? -7 : 10, 175); estudio(q.y + 169 * q.esc); if (S.enc) dibujaEn(q, { ...clienta(S.enc), d: this.d(), prenda: this.med() }, reloj); else dibujaEn(q, { medidas: this.med(), d: this.d() }, reloj); },
  },

  patron: {
    entra() {
      const e = S.enc; e.paso = 'patron'; this.corte = null; this.sel = -1; this.mano = null;
      if (!e.z) { e.cortes = null; e.z = piezas(e.d, e.med).map(z => ({ ...z, x: 0, y: 0, a: 0 })); const c = e.z.map(z => ({ ...z })); e.meta = metros(colocar(c, true)); let y = 0; for (const z of e.z) { const k = marco(z.p); z.x = ANCHO_TELA / 2; z.y = y - k[1]; y += k[3] - k[1] + 1; } this.largo = y + 12; }
      else this.largo = Math.max(this.fin(), e.meta * 100) + 30; e.largoVista = this.largo = Math.max(e.largoVista || 0, this.largo); this.calc(); if (e.cortes && e.cortes.length < e.z.length) this.empieza(); else this.ui(); guardar();
    },
    fin() { return Math.max(...S.enc.z.map(z => puesta(z).c[3])); },
    calc() { const q = S.enc.z.map(puesta); this.pu = q; this.mal = q.map((a, i) => !cabe(a.c) || q.some((b, j) => i !== j && chocan(a, b))); S.enc.metros = metros(Math.max(...q.map(a => a.c[3]))); },
    ui() {
      const e = S.enc, m = this.mal.some(Boolean), c = Math.round(e.metros * CAT.tela[e.d.tela].m); const C = this.corte; if (C) return panel(`<div class="pila"><div class="fila entre"><h2>Corta: ${e.z[C.i].n.toLowerCase()}</h2><small>Pieza ${C.n + 1} de ${C.orden.length}</small></div><p>Lleva las tijeras por la línea roja con el dedo. Puedes soltar y seguir cuando quieras.</p></div>`);
      panel(`<div class="pila"><h2>Coloca las piezas</h2><p>Arrástralas para gastar menos tela. Toca una para girarla.</p><div class="fila entre"><span><b style="font:400 28px Rotulo">${e.metros.toFixed(1).replace('.', ',')} m</b> <small>se puede en ${e.meta.toFixed(1).replace('.', ',')} m</small></span><b>${mon(c)} <small>de ${e.cli.pago}</small></b></div><div class="fila"><button class="bt b" data-a="auto">Colocar solas</button><button class="bt" data-a="cortar" ${m ? 'disabled' : ''}>${m ? 'Hay piezas encima' : 'Cortar la tela'}</button></div></div>`);
    },
    q() { const esc = Math.min((V.w - 44) / ANCHO_TELA, (V.y1 - V.y0 - 14) / this.largo); return { esc, x: (V.w - ANCHO_TELA * esc) / 2, y: V.y0 + 4 }; },
    pinta(t, dt) {
      const g = G, e = S.enc, C = this.corte; tapete(); if (C && this.avanzaCorte(dt)) return; const q = C ? C.cam : this.q();
      g.save(); g.translate(q.x, q.y); g.scale(q.esc, q.esc); g.fillStyle = 'rgba(10,20,40,.3)'; g.fillRect(1.5, 1.5, ANCHO_TELA, this.largo); g.fillStyle = tela(g, e.d); g.fillRect(0, 0, ANCHO_TELA, this.largo);
      const f = e.metros * 100; g.fillStyle = 'rgba(20,30,60,.45)'; g.fillRect(0, f, ANCHO_TELA, Math.max(0, this.largo - f)); g.lineWidth = 1.6 / q.esc; g.strokeStyle = '#fff'; g.setLineDash([5, 3]); g.beginPath(); g.moveTo(0, f); g.lineTo(ANCHO_TELA, f); g.stroke(); g.setLineDash([]);
      const orden = this.pu.map((_, i) => i), arriba = C ? C.i : this.sel; if (arriba >= 0) orden.push(orden.splice(arriba, 1)[0]);
      const via = (p, x = 0, y = 0) => { g.beginPath(); p.forEach(v => g.lineTo(v[0] + x, v[1] + y)); g.closePath(); };
      for (const i of orden) {
        const { p, c } = this.pu[i], cx = (c[0] + c[2]) / 2, cy = (c[1] + c[3]) / 2, ya = C && C.orden.indexOf(i) < C.n, sube = C && i === C.i && C.pausa ? sua(1 - C.pausa / .8) : 0;
        if (ya || sube) { // pieza ya cortada: queda el hueco y la tela, sin papel
          via(p); g.fillStyle = '#134A44'; g.fill(); g.lineWidth = 3 / q.esc; g.strokeStyle = '#0E3A35'; g.stroke(); g.save(); g.translate(cx, cy - sube * 4); g.scale(1 + sube * .05, 1 + sube * .05); g.translate(-cx, -cy); via(p, (2 + sube * 9) / q.esc, (3 + sube * 14) / q.esc); g.fillStyle = 'rgba(10,8,30,.35)'; g.fill(); via(p); g.fillStyle = tela(g, e.d); g.fill(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.6 / q.esc; g.stroke(); g.restore(); continue;
        }
        const so = (i === this.sel && this.mano ? 5 : 1.6) / q.esc, otra = C && i !== C.i; via(p, so, so * 1.4); g.fillStyle = 'rgba(20,8,40,.26)'; g.fill(); via(p); g.fillStyle = this.mal[i] ? 'rgba(255,150,150,.88)' : i === this.sel ? 'rgba(255,250,225,.93)' : otra ? 'rgba(190,205,215,.7)' : 'rgba(240,246,250,.84)'; g.fill(); g.strokeStyle = this.mal[i] ? '#B01830' : TINTA; g.lineWidth = 1.5 / q.esc; g.stroke();
        g.save(); g.clip(); g.setLineDash([3 / q.esc, 3 / q.esc]); g.lineWidth = 1 / q.esc; g.globalAlpha = .6; g.beginPath(); p.forEach(v => g.lineTo(cx + (v[0] - cx) * .92, cy + (v[1] - cy) * .92)); g.closePath(); g.stroke(); g.restore();
        const h = lim((C ? 20 : 12) / q.esc, 3, 7), alto = c[3] - c[1], an = c[2] - c[0]; if (alto > h * 1.3) { g.save(); g.translate(cx, cy); g.font = `700 ${h}px Texto`; if (g.measureText(e.z[i].n).width > an * .85 && alto > an) g.rotate(-1.5708); g.fillStyle = TINTA; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e.z[i].n, 0, 0); g.restore(); }
      }
      if (C && !C.pausa) this.pintaCorte(t, q.esc);
      g.restore(); if (C) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, V.y0 - 6, V.w, 4); g.fillStyle = '#F6C935'; g.fillRect(0, V.y0 - 6, V.w * (C.n + (C.pausa ? 1 : C.u / C.L)) / C.orden.length, 4); }
    },
    // ---- corte a mano: C.u es lo cortado en cm de contorno, C.pos dónde va el dedo
    empieza() { const e = S.enc, m = i => { const c = this.pu[i].c; return c[1] + c[3] + (c[0] + c[2]) * .01; }; this.sel = -1; this.mano = null; this.corte = { orden: this.pu.map((_, i) => i).sort((a, b) => m(a) - m(b)), n: e.cortes.length, cam: { ...this.q() }, tj: 0 }; this.pieza(); },
    pieza() { const C = this.corte, p = this.pu[C.i = C.orden[C.n]].p, s = p.map((v, j) => { const w = p[(j + 1) % p.length]; return Math.hypot(w[0] - v[0], w[1] - v[1]); }); Object.assign(C, { p, s, L: s.reduce((a, b) => a + b, 0), u: 0, pos: [...p[0]], tr: [[...p[0]]], err: 0, m: 0, pausa: 0, fuera: 0, ang: Math.atan2(p[1][1] - p[0][1], p[1][0] - p[0][0]) }); this.ui(); },
    pt(u) { const { p, s } = this.corte; for (let j = 0; j < p.length; j++) { if (u <= s[j] || j === p.length - 1) { const w = p[(j + 1) % p.length], k = s[j] ? Math.min(1, u / s[j]) : 0; return [mix(p[j][0], w[0], k), mix(p[j][1], w[1], k)]; } u -= s[j]; } },
    enPantalla(d) { const C = this.corte, a = this.pt(Math.min(C.L, C.u + d)); return [C.cam.x + a[0] * C.cam.esc, C.cam.y + a[1] * C.cam.esc]; },
    camara() { const c = this.pu[this.corte.i].c, w = c[2] - c[0], h = c[3] - c[1], esc = Math.min(6, (V.w - 70) / w, (V.y1 - V.y0 - 64) / h); return { esc, x: V.w / 2 - (c[0] + c[2]) / 2 * esc, y: (V.y0 + V.y1) / 2 - (c[1] + c[3]) / 2 * esc }; },
    avanzaCorte(dt) {
      const C = this.corte, o = this.camara(), k = 1 - Math.exp(-dt * 7); for (const n of ['esc', 'x', 'y']) C.cam[n] = mix(C.cam[n], o[n], k); C.fuera = Math.max(0, C.fuera - dt);
      if (!C.pausa) return; C.pausa -= dt; if (C.pausa > 0) return; C.pausa = 0; C.n++; if (C.n < C.orden.length) { this.pieza(); return; }
      const e = S.enc; e.notaCorte = e.cortes.reduce((a, b) => a + b, 0) / e.cortes.length; e.costuras = []; this.corte = null; ir('coser'); return true;
    },
    sigue(dx, dy) { // mueve las tijeras con el dedo, a pasos cortos, sin dejar que se salten trozos
      const C = this.corte, n = Math.ceil(Math.hypot(dx, dy) / .8), e = C.cam.esc, ay = S.aj.ayuda;
      for (let i = 0; i < n && !C.pausa; i++) {
        C.pos[0] += dx / n; C.pos[1] += dy / n; let m = 1e9, b = C.u; for (let u = C.u; u <= Math.min(C.L, C.u + 5); u += .4) { const a = this.pt(u), d = Math.hypot(a[0] - C.pos[0], a[1] - C.pos[1]); if (d < m) { m = d; b = u; } }
        const a = this.pt(b), av = b - C.u, px = m * e; if (av > 0) { C.err += av * lim(1 - (px - 12) / 46, 0, 1); C.m += av; C.u = b; const g = this.pt(Math.min(C.L, b + 2)), h = Math.atan2(g[1] - a[1], g[0] - a[0]); C.ang += Math.atan2(Math.sin(h - C.ang), Math.cos(h - C.ang)) * .5; const q = Math.min(1, 7 / Math.max(1, px)) * (ay ? 0 : .8); C.tr.push([a[0] + (C.pos[0] - a[0]) * q, a[1] + (C.pos[1] - a[1]) * q]); if (C.u - C.tj > 5 || C.u < C.tj) { C.tj = C.u; SON.toca('tijera'); vibra(6); } }
        if (px > 58) { const k = 58 / px; C.pos = [a[0] + (C.pos[0] - a[0]) * k, a[1] + (C.pos[1] - a[1]) * k]; C.fuera = .5; } const q = ay ? .5 : .07; C.pos = [mix(C.pos[0], a[0], q), mix(C.pos[1], a[1], q)];
        if (C.u >= C.L - 1.2) { const v = lim(C.err / C.m * 1.04, 0, 1); S.enc.cortes.push(v); guardar(); C.pausa = .8; SON.toca('nota'); vibra([15, 30, 15]); aviso(v > .9 ? 'Corte limpio' : v > .7 ? 'Buen corte' : 'Un poco ondulado, pero sirve'); this.ui(); }
      }
    },
    pintaCorte(t, esc) {
      const g = G, C = this.corte, ahora = this.pt(C.u), k = 1 / esc; g.lineCap = 'round'; const falta = () => { g.beginPath(); g.moveTo(...ahora); let a = 0; for (let j = 0; j < C.p.length; j++) { a += C.s[j]; if (a > C.u) g.lineTo(...C.p[(j + 1) % C.p.length]); } g.stroke(); };
      g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 9 * k; falta(); g.strokeStyle = '#C92B3E'; g.lineWidth = 3.6 * k; g.setLineDash([10 * k, 8 * k]); g.lineDashOffset = (t * 14 % 18) * k; falta(); g.setLineDash([]); g.lineDashOffset = 0;
      g.strokeStyle = '#0E3A35'; g.lineWidth = 6 * k; g.beginPath(); C.tr.forEach(v => g.lineTo(...v)); g.stroke();
      const f = this.pt(Math.min(C.L, C.u + 46 * k)), f2 = this.pt(Math.min(C.L, C.u + 40 * k)); g.save(); g.translate(...f); g.rotate(Math.atan2(f[1] - f2[1], f[0] - f2[0])); g.scale(k, k); g.fillStyle = '#C92B3E'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(15, 0); g.lineTo(-6, -11); g.lineTo(-6, 11); g.closePath(); g.stroke(); g.fill(); g.restore();
      const pu = C.tr[C.tr.length - 1]; if (!C.dedo || C.fuera) { g.strokeStyle = C.fuera ? '#C92B3E' : '#F6C935'; g.lineWidth = 4 * k; g.globalAlpha = .9; g.beginPath(); g.arc(pu[0], pu[1], (34 + Math.sin(t * 5) * 5) * k, 0, 7); g.stroke(); g.globalAlpha = 1; } this.tijera(pu, C.ang, 1.45 * k, C.u * .05);
    },
    tijera([x, y], a, k, t) { const g = G, o = .25 + Math.abs(Math.sin(t * 14)) * .3; g.save(); g.translate(x, y); g.rotate(a); g.scale(k * 1.2, k * 1.2); for (const s of [-1, 1]) { g.save(); g.rotate(s * o); g.fillStyle = '#E8EDF3'; g.strokeStyle = '#4A5470'; g.lineWidth = 1; g.beginPath(); g.moveTo(-2, -2.4 * s); g.lineTo(20, 0); g.lineTo(-2, 2.4 * s); g.fill(); g.stroke(); g.strokeStyle = '#C92B3E'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(-2, 0); g.lineTo(-10, 0); g.stroke(); g.beginPath(); g.ellipse(-16, s * 1, 6, 4.4, 0, 0, 7); g.stroke(); g.restore(); } g.restore(); },
    aCm(x, y) { const q = this.q(); return [(x - q.x) / q.esc, (y - q.y) / q.esc]; },
    baja(x, y) { if (this.corte) { this.corte.dedo = [x, y]; return; } const [a, b] = this.aCm(x, y); let i = -1; if (this.sel >= 0 && dentro(this.pu[this.sel].p, a, b)) i = this.sel; else for (let j = this.pu.length - 1; j >= 0; j--) if (dentro(this.pu[j].p, a, b)) { i = j; break; } this.sel = i; if (i >= 0) { const z = S.enc.z[i]; this.mano = { a, b, x: z.x, y: z.y, m: 0 }; } },
    mueve(x, y) { const C = this.corte; if (C) { if (C.dedo) { const [a, b] = C.dedo; C.dedo = [x, y]; this.sigue((x - a) / C.cam.esc, (y - b) / C.cam.esc); } return; } const m = this.mano; if (!m) return; const [a, b] = this.aCm(x, y), z = S.enc.z[this.sel]; if (!m.m && Math.hypot(a - m.a, b - m.b) * this.q().esc < 8) return; m.m = 1; z.x = m.x + a - m.a; z.y = m.y + b - m.b; this.dentroTela(z); this.calc(); },
    dentroTela(z) { const c = puesta(z).c; if (c[0] < 0) z.x -= c[0]; else if (c[2] > ANCHO_TELA) z.x -= c[2] - ANCHO_TELA; const d = puesta(z).c; if (d[1] < 0) z.y -= d[1]; else if (d[3] > this.largo) z.y -= d[3] - this.largo; },
    sube() {
      if (this.corte) this.corte.dedo = null; const m = this.mano; if (!m) return; this.mano = null; const z = S.enc.z[this.sel]; if (!m.m) { z.a = (z.a + 1) & 3; const c = puesta(z).c; if (c[2] - c[0] > ANCHO_TELA) z.a = (z.a + 1) & 3; SON.toca('gira'); this.dentroTela(z); } else SON.toca('poner');
      this.imanta(this.sel); this.calc(); this.ui(); guardar(); vibra(8);
    },
    imanta(i) { // si pisa un poco a otra, busca el hueco libre más cercano
      const z = S.enc.z[i], otras = S.enc.z.filter((_, j) => j !== i).map(puesta), libre = () => { const a = puesta(z); return cabe(a.c) && !otras.some(b => chocan(a, b)); }; if (libre()) return; const x = z.x, y = z.y;
      for (let r = 1; r <= 12; r++) for (let k = 0; k < 16; k++) { z.x = x + Math.cos(k * .3927) * r; z.y = y + Math.sin(k * .3927) * r; if (libre()) return; } z.x = x; z.y = y;
    },
    auto() { colocar(S.enc.z, false); this.sel = -1; this.calc(); this.ui(); SON.toca('poner'); guardar(); },
    cortar() { if (this.mal.some(Boolean)) return; S.enc.cortes = []; guardar(); this.empieza(); },
  },

  coser: {
    entra() { const e = S.enc; e.paso = 'coser'; guardar(); this.L = costuras(e.d); if (e.costuras.length >= this.L.length) return ir('adornar'); this.prueba = !S.visto.coser; this.nueva(); },
    aguja() { return V.y0 + (V.y1 - V.y0) * .7; }, desvio() { return -guia(this.c, this.s) - this.x; }, maq() { return MAQUINA[S.aj.maquina || 0]; },
    nueva() { const i = S.enc.costuras.length, c = this.c = this.prueba ? { n: 'Retal de práctica', o: [[40, 640, 1.571]], largo: 1150, recto: 200 } : this.L[i]; Object.assign(this, { i, s: 0, v: 0, x: 0, dedo: 0, pts: [], uv: 0, dv: 0, golpe: 0, fin: 0, picos: 0, ag: 0, alf: (this.prueba ? [.8] : [.3, .55, .8]).map((u, k) => ({ s: c.largo * (u + (i * .037 + k * .02) % .06), y: 0 })) }); this.ui(); },
    ui() { const c = this.c; panel(this.fin ? this.res() : `<div class="pila"><div class="fila entre"><h2>${c.n}</h2><small>${this.prueba ? 'No cuenta' : `Costura ${this.i + 1} de ${this.L.length}`}</small></div><p>Mantén el dedo para coser${S.aj.ayuda ? '' : ' y mueve la tela para que la línea pase bajo la aguja'}. ${S.aj.maquina ? 'Suelta antes de cada alfiler.' : 'En los alfileres frena sola.'}</p></div>`); },
    res() { const n = Math.round(this.nota * 100), gratis = !S.aj.maquina; if (this.prueba) return `<div class="pila"><div class="fila entre"><h2>${n >= 60 ? 'Ya sabes coser' : 'Así se empieza'}</h2><b style="font:400 30px Rotulo">${n} %</b></div><p>Era un retal: ahora viene el vestido. Si quieres más reto, cambia la máquina en Ajustes.</p><div class="fila"><button class="bt b" data-a="descoser">Practicar otra vez</button><button class="bt" data-a="otra">Coser el vestido</button></div></div>`; return `<div class="pila"><div class="fila entre"><h2>${n >= 90 ? 'Costura impecable' : n >= 70 ? 'Buena costura' : n >= 45 ? 'Aguanta' : 'Está torcida'}</h2><b style="font:400 30px Rotulo">${n} %</b></div>${this.picos ? `<p>${this.picos === 1 ? 'Pisaste un alfiler' : `Pisaste ${this.picos} alfileres`} demasiado rápido.</p>` : ''}<div class="fila"><button class="bt b" data-a="descoser" ${!gratis && S.oro < 5 ? 'disabled' : ''}>${gratis ? 'Repetirla' : `Descoser ${mon(5)}`}</button><button class="bt" data-a="otra">${this.i + 1 < this.L.length ? 'Siguiente costura' : 'Quitar hilos'}</button></div></div>`; },
    pinta(t, dt) {
      const g = G, e = S.enc, T = CAT.tela[e.d.tela], c = this.c, cx = V.w / 2, ay = this.aguja(), ayu = S.aj.ayuda, K = this.maq(), max = 250 * T.vel * K.vel;
      if (!this.fin) {
        const cerca = !S.aj.maquina && this.alf.some(a => !a.y && a.s - this.s < 90 && a.s >= this.s), tope = cerca ? max * .42 : max; this.v += this.dedo && this.v <= tope ? Math.min(tope - this.v, 190 * T.vel * dt) : -640 * dt; this.v = Math.max(this.dedo ? Math.min(this.v, tope) : this.v, 0); const antes = this.s; this.s = Math.min(c.largo, this.s + this.v * dt); const obj = -guia(c, this.s);
        if (ayu) this.x = mix(this.x, obj, 1 - Math.exp(-dt * 14)); else if (this.v > 5) { this.x = mix(this.x, obj, 1 - Math.exp(-dt * K.iman)); this.dv += ((Math.random() - .5) * 2 * T.resbala * K.ruido * 260 - this.dv * 1.5) * dt; this.x += this.dv * dt * (this.v / max) * 2.2; }
        while (this.uv <= this.s) { this.pts.push([this.uv, -this.x, Math.abs(this.x - obj)]); if (this.pts.length % 2) SON.toca('punto'); this.uv += 9; }
        for (const a of this.alf) if (!a.y && antes < a.s && this.s >= a.s) { if (this.v > max * .5) { a.y = 2; this.picos++; this.golpe = .4; SON.toca('mal'); vibra(60); aviso('Alfiler pisado: afloja antes de llegar'); } else { a.y = 1; SON.toca('clin'); vibra(10); } }
        if (this.s >= c.largo) { const m = this.pts.reduce((a, p) => a + lim(1 - (p[2] - K.tol[0]) / (K.tol[1] - K.tol[0]), 0, 1), 0) / this.pts.length; this.nota = lim(m - this.picos * .09, 0, 1); this.fin = 1; this.dedo = 0; SON.toca(this.nota > .7 ? 'bien' : 'nota'); this.ui(); }
      }
      this.golpe = Math.max(0, this.golpe - dt); this.ag += this.v * dt / 9; const tem = this.golpe ? Math.sin(t * 90) * 4 * this.golpe : 0;
      // mesa y tela: la costura baja y pasa bajo la aguja
      fondo('mesa', '', (b, w, h) => { b.save(); b.translate(w, 0); b.rotate(1.5708); madera(b, 0, 0, h, w, '#93603F', 34); b.restore(); vineta(b, w, h, .45); });
      const X = s => cx + guia(c, s) + this.x + tem, Y = s => ay - (s - this.s), s0 = this.s - (V.h - ay) - 20, s1 = this.s + ay + 20;
      const orilla = (o, izq) => { g.beginPath(); for (let s = s0; s <= s1; s += 12) g.lineTo(X(s) + o, Y(s)); g.lineTo(izq, -30); g.lineTo(izq, V.h + 30); g.closePath(); };
      for (const [o, a] of [[74, .12], [69, .18], [65, .25]]) { orilla(o, -60); g.fillStyle = `rgba(20,8,30,${a})`; g.fill(); } orilla(61, -60); g.fillStyle = osc(color(e.d.c1), .35); g.fill(); orilla(54, -60); g.save(); const k = 4.4; g.save(); g.scale(k, k); g.fillStyle = tela(g, e.d, 0, (cx + this.x) / k, (ay + this.s) / k); g.fill(); g.restore(); g.clip(); fondo('luzTela', '', (b, w, h) => { const R = b.createRadialGradient(w * .5, ay, 30, w * .5, ay, h * .7); R.addColorStop(0, 'rgba(255,246,220,.3)'); R.addColorStop(.35, 'rgba(255,246,220,.05)'); R.addColorStop(1, 'rgba(26,10,52,.42)'); b.fillStyle = R; b.fillRect(0, 0, w, h); }); for (let i = 0; i < 3; i++) { const L = g.createLinearGradient(X(this.s) - 60 - i * 74, 0, X(this.s) - i * 74, 0); L.addColorStop(0, 'rgba(26,10,52,0)'); L.addColorStop(.4, 'rgba(26,10,52,.13)'); L.addColorStop(.6, 'rgba(255,255,255,.13)'); L.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = L; g.fillRect(0, 0, V.w, V.h); } g.restore();
      const cl = luz(color(e.d.c1)) > .6 || (e.d.est !== 'liso' && luz(color(e.d.c2)) > .75); g.lineCap = 'round'; const via = () => { g.beginPath(); for (let s = Math.max(0, Math.floor(s0 / 8) * 8); s <= Math.min(c.largo, s1); s += 8) g.lineTo(X(s), Y(s)); g.stroke(); };
      g.strokeStyle = cl ? 'rgba(28,35,68,.28)' : 'rgba(255,255,255,.22)'; g.lineWidth = 15; via(); g.strokeStyle = cl ? '#1F4FB0' : '#FFFFFF'; g.lineWidth = 3; g.setLineDash([11, 9]); g.lineDashOffset = 0; via(); g.setLineDash([]);
      g.lineWidth = 3.6; const hilo = cl ? '#C92B3E' : '#F6C935'; for (let i = 1; i < this.pts.length; i++) { const a = this.pts[i - 1], b = this.pts[i]; if (b[0] < s0) continue; const w = p => [cx + p[1] + this.x + tem, Y(p[0])], A = w(a), B = w(b); g.strokeStyle = b[2] > mix(K.tol[0], K.tol[1], .7) ? '#FF5A5A' : hilo; g.beginPath(); g.moveTo(mix(A[0], B[0], .14), mix(A[1], B[1], .14)); g.lineTo(mix(A[0], B[0], .84), mix(A[1], B[1], .84)); g.stroke(); }
      for (const a of this.alf) if (a.y !== 1) { const x = X(a.s), y = Y(a.s); g.save(); g.translate(x, y); if (a.y === 2) g.rotate(.5); g.strokeStyle = '#EEF2F7'; g.lineWidth = 3; g.beginPath(); g.moveTo(-26, 0); g.lineTo(a.y === 2 ? 4 : 36, 0); g.stroke(); g.fillStyle = '#C92B3E'; g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.arc(40, 0, 9, 0, 7); g.fill(); g.stroke(); g.restore(); const dist = a.s - this.s; if (!a.y && dist > 0 && dist < 190 && S.aj.maquina && this.v > max * .5) { g.fillStyle = '#C92B3E'; caja(g, cx - 42, ay + 64, 84, 34, 5); g.fill(); g.fillStyle = '#fff'; g.font = '800 17px Texto'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('¡Suelta!', cx, ay + 82); } }
      // prensatelas y aguja
      const up = this.v > 3 ? Math.abs(Math.sin(this.ag * 3.1416)) * 11 : 9; g.fillStyle = 'rgba(20,8,30,.3)'; caja(g, cx - 17, ay - 20, 44, 58, 7); g.fill(); const M = g.createLinearGradient(cx - 22, 0, cx + 22, 0); M.addColorStop(0, '#8C97AB'); M.addColorStop(.4, '#F4F7FA'); M.addColorStop(1, '#8893A8'); g.fillStyle = M; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 7, ay - 26); g.quadraticCurveTo(cx + s * 20, ay - 32, cx + s * 21, ay - 14); g.lineTo(cx + s * 21, ay + 30); g.lineTo(cx + s * 7, ay + 30); g.fill(); } g.fillRect(cx - 21, ay + 16, 42, 16); g.fillStyle = '#5C6780'; caja(g, cx - 9, ay + 10, 18, 26, 4); g.fill(); g.fillStyle = '#DDE4EC'; g.beginPath(); g.moveTo(cx - 2.6, ay + 14); g.lineTo(cx, ay - up + 9 - 11); g.lineTo(cx + 2.6, ay + 14); g.fill(); g.fillStyle = '#1C2344'; g.beginPath(); g.arc(cx, ay, 2.4, 0, 7); g.fill();
      // hacia dónde llevar la tela
      const of = this.desvio(); if (!this.fin && !ayu && (S.aj.maquina || 0) < 2 && Math.abs(of) > 12) { const s = Math.sign(of), z = 1 + Math.min(.35, Math.abs(of) / 160); g.save(); g.translate(cx + s * (84 + Math.sin(t * 7) * 6), ay); g.scale(s * z, z); g.fillStyle = '#F6C935'; g.strokeStyle = TINTA; g.lineWidth = 3; g.beginPath(); g.moveTo(26, 0); g.lineTo(0, -23); g.lineTo(0, -10); g.lineTo(-22, -10); g.lineTo(-22, 10); g.lineTo(0, 10); g.lineTo(0, 23); g.closePath(); g.stroke(); g.fill(); g.restore(); }
      // avance y velocidad
      const bx = V.w - 24, by = V.y0 + 8, bh = V.y1 - V.y0 - 30; g.fillStyle = 'rgba(28,35,68,.6)'; caja(g, bx - 6, by, 14, bh, 7); g.fill(); const u = this.v / max; g.fillStyle = u > .5 ? '#F6C935' : '#8FE0AE'; if (u > .03) { caja(g, bx - 3, by + bh - 3 - (bh - 6) * u, 8, Math.max(8, (bh - 6) * u), 4); g.fill(); } g.fillStyle = '#fff'; g.fillRect(bx - 9, by + bh / 2 - 1, 20, 2); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, V.y0 - 6, V.w, 4); g.fillStyle = '#F6C935'; g.fillRect(0, V.y0 - 6, V.w * this.s / c.largo, 4);
    },
    baja(x) { if (!this.fin) { this.dedo = 1; this.px = x; } }, mueve(x) { if (this.dedo && !S.aj.ayuda) { this.x = lim(this.x + (x - this.px) * 1.05, -190, 190); this.dv *= .6; } this.px = x; }, sube() { this.dedo = 0; },
    descoser() { if (!this.prueba && S.aj.maquina) { if (S.oro < 5) return; S.oro -= 5; barra(); } SON.toca('gira'); if (this.prueba) { delete S.visto.coser; } this.nueva(); }, otra() { if (this.prueba) { S.visto.coser = 1; guardar(); this.prueba = false; return this.nueva(); } S.enc.costuras.push(this.nota); guardar(); if (this.i + 1 < this.L.length) this.nueva(); else ir('adornar'); },
  },

  adornar: {
    entra() { const e = S.enc; if (e) { e.paso = 'adornar'; guardar(); } this.pes = 'remate'; this.sel = -1; this.ui(); },
    d() { return PANT.disenar.d(); }, med() { return PANT.disenar.med(); }, op: (...a) => PANT.disenar.op(...a), minis() { PANT.disenar.minis(); },
    elige(c, k) { if (c === 'adorno' && tengo(c, k)) { const d = this.d(); if (d.adornos.length >= 24) return aviso('Ya no cabe nada más'); const n = d.adornos.length; d.adornos.push({ k, c: d.cr, x: k === 'bolsillo' ? (n % 2 ? 11 : -11) : (n % 3 - 1) * 7, y: k === 'bolsillo' ? 88 : 54 + n % 4 * 5, s: 1 }); this.sel = n; SON.toca('poner'); guardar(); return this.ui(); } this.sel = -1; PANT.disenar.elige(c, k); },
    ui() {
      const e = S.enc, d = this.d(), a = d.adornos[this.sel];
      const c = a ? `<div class="fila prieta"><button class="bt b" data-a="tam:-1">Menor</button><button class="bt b" data-a="tam:1">Mayor</button><button class="bt b" data-a="reflejo">Duplicar</button><button class="bt b" data-a="quitar">Quitar</button></div><div class="muestras">${COLORES.map(k => `<button class="mu ${a.c === k.id ? 'es' : ''}" style="background:${k.hex}" data-a="tono:${k.id}" aria-label="${k.n}"></button>`).join('')}</div>`
        : this.pes === 'color' ? `<div class="muestras">${COLORES.map(k => `<button class="mu ${d.cr === k.id ? 'es' : ''}" style="background:${k.hex}" data-a="tono:${k.id}" aria-label="${k.n}"></button>`).join('')}</div>` : `<div class="tiras">${Object.keys(CAT[this.pes]).map(k => this.op(this.pes, k, this.pes === 'remate' && d.remates.includes(k))).join('')}</div>`;
      panel(`<div class="pila">${e ? libreta(e) : ''}<div class="tiras">${[['remate', 'Remates'], ['adorno', 'Adornos'], ['color', 'Color']].map(([k, n]) => `<button class="pest ${k === this.pes && !a ? 'es' : ''}" data-a="pes:${k}">${n}</button>`).join('')}</div>${c}<div class="fila entre"><small>${a ? 'Arrástralo sobre el vestido' : d.adornos.length ? 'Toca un adorno puesto para cambiarlo' : 'Toca uno para ponerlo'}</small>${e ? `<b>${mon(coste(e))} <small>de ${e.cli.pago}</small></b>` : ''}</div><button class="bt" data-a="${e ? 'ir:entrega' : 'guardarLibre'}">${e ? 'Entregar el vestido' : 'Guardar en el álbum'}</button></div>`); this.minis();
    },
    q() { return encaja(18, 175); },
    pinta() {
      const g = G, q = this.q(), d = this.d(); estudio(q.y + 169 * q.esc); dibujaEn(q, { medidas: S.enc ? S.enc.cli.cuerpo : this.med(), prenda: this.med(), d: { ...d, adornos: [] } }); g.save(); g.translate(q.cx, q.y); g.scale(q.esc, q.esc);
      d.adornos.forEach((a, i) => { const r = CAT.adorno[a.k].r; ponAdorno(g, a); if (i === this.sel) { g.strokeStyle = '#fff'; g.lineWidth = 2 / q.esc; g.setLineDash([5 / q.esc, 4 / q.esc]); g.beginPath(); g.arc(a.x, a.y, r * a.s * 1.25 + 1, 0, 7); g.stroke(); g.setLineDash([]); } }); destellos(g, d, this.med(), reloj); g.restore();
    },
    baja(x, y) { const q = this.q(), a = (x - q.cx) / q.esc, b = (y - q.y) / q.esc, L = this.d().adornos; let m = 1e9, s = -1; L.forEach((k, i) => { const d = Math.hypot(k.x - a, k.y - b) - CAT.adorno[k.k].r * k.s; if (d < 20 / q.esc && d <= m) { m = d; s = i; } }); if (s >= 0) this.man = { a: a - L[s].x, b: b - L[s].y }; if (s !== this.sel) { this.sel = s; this.ui(); this.man = s >= 0 ? this.man : null; } },
    mueve(x, y) { if (!this.man || this.sel < 0) return; const q = this.q(), k = this.d().adornos[this.sel]; k.x = lim((x - q.cx) / q.esc - this.man.a, -44, 44); k.y = lim((y - q.y) / q.esc - this.man.b, 32, CAT.largo[this.d().largo].y); }, sube() { if (this.man) { this.man = null; guardar(); } },
    tam(n) { const a = this.d().adornos[this.sel]; if (a) a.s = lim(a.s * (n > 0 ? 1.18 : 1 / 1.18), .6, 2); SON.toca('toque'); }, quitar() { this.d().adornos.splice(this.sel, 1); this.sel = -1; SON.toca('gira'); this.ui(); }, tono(c) { const d = this.d(), a = d.adornos[this.sel]; if (a) a.c = c; d.cr = c; SON.toca('toque'); this.ui(); },
    reflejo() { const L = this.d().adornos, a = L[this.sel]; if (L.length >= 24) return aviso('Ya no cabe nada más'); L.push({ ...a, x: Math.abs(a.x) < 2 ? a.x + 6 : -a.x }); this.sel = L.length - 1; SON.toca('poner'); this.ui(); },
  },

  entrega: {
    entra() { const e = S.enc; e.paso = 'entrega'; guardar(); this.t = reloj; this.r = evaluar(e); this.listo = 0; panel('<h2>Se lo está probando…</h2>'); SON.toca('telon'); },
    pinta(t) {
      const e = S.enc || this.e, r = this.r, u = t - this.t, suelo = V.y1 - 14, g = G; taller(suelo, t, 0); const esc = Math.min((suelo - V.y0) / 184, 3.6), gesto = [0, -1, -.6, .2, .7, 1][r.est]; pon({ persona: e.cli, medidas: e.cli.cuerpo, d: e.d, prenda: e.med, t, gesto: u < 1.6 ? .1 : gesto, mal: 1 - r.n.costura }, V.w / 2, suelo - (r.est >= 4 && u > 1.6 ? Math.abs(Math.sin(u * 5)) * 7 * Math.max(0, 1 - (u - 1.6) / 2) : 0), esc);
      const a = 1 - sua((u - .9) / 1.1), w = V.w / 2 + 6; for (const s of [-1, 1]) { const an = mix(26, w, a), x = s < 0 ? 0 : V.w - an, n = 6; for (let i = 0; i < n; i++) { const p = g.createLinearGradient(x + i * an / n, 0, x + (i + 1) * an / n, 0); p.addColorStop(0, '#7C1B33'); p.addColorStop(.5, '#CF3A50'); p.addColorStop(1, '#7C1B33'); g.fillStyle = p; g.fillRect(x + i * an / n, V.y0 + 4, an / n + 1, suelo - V.y0 + 6); } } g.fillStyle = '#C98F1E'; g.fillRect(0, V.y0 - 2, V.w, 8);
      if (u > 1.9 && !this.listo) { this.listo = 1; this.fin(); }
    },
    fin() {
      const e = S.enc, r = this.r, R = REACCION[r.est], f = R[(S.dia + e.cli.n.length) % R.length], p = x => Math.round(x * 100) + ' %'; this.e = e; SON.toca(r.est >= 4 ? 'bien' : r.est === 3 ? 'nota' : 'mal'); vibra(r.est >= 4 ? [30, 50, 60] : 30);
      panel(`<div class="pila"><div class="fila entre"><h2>${e.cli.n}</h2><div class="botones" role="img" aria-label="${r.est} de 5 botones">${boton(r.est)}</div></div><p class="dice">«${f}${r.nota ? ' ' + r.nota : ''}»</p><table class="notas"><tr><td>Lo que pidió</td><td>${p(r.n.estilo)}</td></tr><tr><td>Medidas</td><td>${p(r.n.medida)}</td></tr><tr><td>Corte y costura</td><td>${p(r.n.costura)}</td></tr><tr><td>Tela y presupuesto</td><td>${p(r.n.cuentas)}</td></tr><tr><td>Te paga${r.propina ? `, con ${r.propina} de propina` : ''}</td><td>${mon(r.paga + r.propina)}</td></tr><tr><td>Materiales</td><td>${mon('−' + r.coste)}</td></tr></table><button class="bt" data-a="cobrar">${r.gana >= 0 ? `Cobrar ${mon(r.gana)}` : `Asumir la pérdida ${mon('−' + Math.min(S.oro, -r.gana))}`}</button></div>`);
    },
    cobrar() { if (!S.enc) return; const { sube, nuevo } = cobrar(this.r); SON.toca(sube || nuevo ? 'nivel' : 'dinero'); ir('dia', sube, nuevo); },
  },

  dia: { // taller vacío entre clientes
    entra(sube, nuevo) {
      const N = nivel(), s = NIVELES[N], q = S.hechos.length; panel(`<div class="pila"><h2>${NIVELES[N - 1][1]}</h2><p>${s ? `Tienes ${S.rep} botones. Con ${s[0]} subes al nivel ${N + 1}.` : `Tienes ${S.rep} botones. No hay taller más famoso en la ciudad.`}${q === CLIENTES.length ? ' Ya has vestido a medio barrio; ahora vienen de fuera.' : ''}</p><button class="bt" data-a="ir:taller">Atender al siguiente cliente</button><div class="fila"><button class="bt b" data-a="libre">Diseño libre</button><button class="bt b" data-a="album">Álbum</button><button class="bt b" data-a="coleccion">Colección</button></div></div>`);
      const luego = () => { if (nuevo) hoja(`<h2>Has cosido un vestido con nombre</h2><p class="dice"><b>${nuevo.n}.</b> ${nuevo.h}</p><p>Entra en tu colección: ${S.coleccion.length} de ${FAMOSOS.length}. Recibes ${mon(30)}.</p><button class="bt" data-a="cerrar">Seguir</button>`); }; if (!sube) return luego(); this.luego = luego;
      if (sube) { const L = []; for (const c in CAT) for (const k in CAT[c]) if (CAT[c][k].niv === sube) L.push(CAT[c][k].n); hoja(`<h2>Nivel ${sube}: ${NIVELES[sube - 1][1].toLowerCase()}</h2><p>Ya puedes comprar:</p><ul class="pide">${L.map(x => `<li class="si">${x}</li>`).join('') || '<li class="si">Fama y mejores pagas</li>'}</ul><button class="bt" data-a="cerrar">Seguir</button>`); }
    },
    pinta(t) { const suelo = V.y1 - 14; taller(suelo, t, 1); }, baja(x, y) { PANT.taller.baja(x, y); },
  },

  coleccion: { // vestidos con nombre
    entra(v) { this.v = v || 'portada'; panel(`<div class="pila"><div class="fila entre"><h2>Colección</h2><small>${S.coleccion.length} de ${FAMOSOS.length} vestidos</small></div><p>Vestidos con historia. Los que faltan traen una pista: coséelos en un encargo y ganas 30 monedas.</p><div class="album">${FAMOSOS.map(f => `<button data-a="ficha:${f.id}"><canvas width="210" height="250" data-f="${f.id}"></canvas>${S.coleccion.includes(f.id) ? f.n : 'Pista'}</button>`).join('')}</div><button class="bt b" data-a="volver">Volver</button></div>`); this.cola = [...document.querySelectorAll('.album canvas')]; },
    dibuja(g, w, h, f, t) { const R = g.createRadialGradient(w * .45, h * .4, 5, w / 2, h / 2, h * .75); R.addColorStop(0, '#D9F0E6'); R.addColorStop(1, '#5E9FA0'); g.fillStyle = R; g.fillRect(0, 0, w, h); const e = h / 186, c = document.createElement('canvas'); c.width = w; c.height = h; const k = c.getContext('2d'); k.translate(w / 2, -4 * e); k.scale(e, e); figura(k, { medidas: [90, 68, 96], d: siluetaDe(f) }); if (!t) { k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = '#2C5560'; k.fillRect(0, 0, w, h); } g.drawImage(c, 0, 0); },
    pinta() { tapete(); const c = this.cola.shift(); if (c && c.isConnected) { FINO = .6; this.dibuja(c.getContext('2d'), 210, 250, FAMOSOS.find(f => f.id === c.dataset.f), S.coleccion.includes(c.dataset.f)); FINO = 1; } },
  },

  album: {
    entra(vuelta) { this.v = vuelta || 'portada'; const L = S.album; panel(`<div class="pila"><div class="fila entre"><h2>Álbum</h2><small>${L.length} ${L.length === 1 ? 'vestido' : 'vestidos'}</small></div>${L.length ? `<div class="album">${L.map((a, i) => `<button data-a="foto:${i}"><canvas width="210" height="280" data-i="${i}"></canvas>${a.n}</button>`).reverse().join('')}</div>` : '<p>Aquí se guarda cada vestido que termines. Entrega tu primer encargo o prueba el diseño libre.</p>'}<button class="bt b" data-a="volver">Volver</button></div>`);
      this.cola = [...document.querySelectorAll('.album canvas')]; },
    una(c) { FINO = .6; { const a = S.album[c.dataset.i], g = c.getContext('2d'); const R = g.createRadialGradient(95, 110, 5, 105, 140, 210); R.addColorStop(0, '#D9F0E6'); R.addColorStop(1, '#5E9FA0'); g.fillStyle = R; g.fillRect(0, 0, 210, 280); g.translate(105, 22); g.scale(1.45, 1.45); figuraC(g, { persona: a.p, medidas: a.c, d: a.d, t: 1, gesto: a.est >= 3 ? .8 : -.4 }); } FINO = 1; },
    pinta() { tapete(); const c = this.cola.shift(); if (c && c.isConnected) this.una(c); },
    foto(i) { const a = S.album[i]; hoja(`<canvas id="gr" width="720" height="900" style="width:100%;display:block;border-radius:4px"></canvas><h2>${a.n}</h2><p>${a.m ? 'Para ' + a.m + '. ' : ''}${(famoso(a.d) ? famoso(a.d).n + '. ' : '')}${[CAT.tela[a.d.tela].n, CAT.est[a.d.est].n.toLowerCase()].join(', ')}, falda ${CAT.falda[a.d.falda].n.toLowerCase()}.</p>${a.est ? `<div class="botones">${boton(a.est)}</div>` : ''}<div class="fila"><button class="bt b" data-a="cerrar">Cerrar</button><button class="bt" data-a="copiar:${i}">Usar de base</button></div>`); const g = $('#gr').getContext('2d'); const R = g.createRadialGradient(330, 380, 20, 360, 450, 700); R.addColorStop(0, '#E3F5EA'); R.addColorStop(1, '#3F858A'); g.fillStyle = R; g.fillRect(0, 0, 720, 900); g.translate(360, 60); g.scale(4.7, 4.7); figuraC(g, { persona: a.p, medidas: a.c, d: a.d, t: 1, gesto: a.est ? (a.est >= 3 ? .8 : -.4) : .6 }); },
  },
};

/* ---------- Acciones ---------- */
const PASO = { saludo: 'taller' };
const siluetaDe = f => { const d = { ...DISENO, c1: 'coral', cr: 'crema', remates: (f.si.remate || []).slice(0, 1) }; for (const k in f.si) if (k !== 'remate') d[k] = f.si[k][0]; if (f.id === 'charleston') Object.assign(d, { manga: 'sin', falda: 'tubo', largo: 'corta', escote: 'pico', tela: 'crepe', c1: 'marino', cr: 'mostaza' }); if (f.id === 'flamenca') Object.assign(d, { c1: 'rojo', escote: 'bardot', manga: 'sin' }); if (f.id === 'baile') Object.assign(d, { escote: 'corazon', manga: 'sin', c1: 'rosa' }); if (f.id === 'regencia') Object.assign(d, { manga: 'farol', escote: 'cuadrado', c1: 'celeste', tela: 'gasa' }); if (f.id === 'boho') Object.assign(d, { c1: 'mostaza', c2: 'granate' }); if (f.id === 'victoriano') Object.assign(d, { largo: 'larga', c1: 'verde' }); if (f.id === 'verano') Object.assign(d, { est: 'limones', c1: 'celeste', c2: 'amarillo', falda: 'vuelo' }); if (['coctel', 'sirenita'].includes(f.id)) Object.assign(d, { manga: 'sin', escote: 'halter', c1: 'morado', tela: 'saten' }); if (f.id === 'negrito' || f.id === 'newlook') Object.assign(d, { manga: 'sin', escote: 'barco' }); if (f.id === 'newlook') d.c1 = 'crema', d.cr = 'negro'; return d; };
const ACC = {
  coleccion() { const v = P.id; ir('coleccion', v === 'dia' ? 'dia' : 'portada'); }, ficha(id) { const f = FAMOSOS.find(x => x.id === id), t = S.coleccion.includes(id) || famoso(PANT.disenar.d() || DISENO) === f; hoja(`<canvas id="gr" width="600" height="640" style="width:100%;display:block;border-radius:4px"></canvas><h2>${t ? f.n : 'Por descubrir'}</h2><p class="dice">${t ? f.h : f.pista + '.'}</p>${t && !S.coleccion.includes(id) ? '<p>Entrégalo a un cliente para guardarlo en la colección.</p>' : ''}<button class="bt" data-a="cerrar">Cerrar</button>`); const c = $('#gr'), g = c.getContext('2d'); PANT.coleccion.dibuja(g, 600, 640, f, t); },
  abrir() { S.enc ? ir(PASO[S.enc.paso] || S.enc.paso) : S.dia ? ir('dia') : ir('taller'); }, ir: k => ir(k), cerrar,
  libre() { S.libre = S.libre || JSON.parse(JSON.stringify({ ...DISENO, falda: 'a', c1: 'menta' })); PANT.suelta(); },
  guardarLibre() { S.album.push({ n: (famoso(S.libre) || { n: 'Diseño propio' }).n, m: '', d: S.libre, p: null, c: [90, 70, 96], est: 0 }); if (S.album.length > 60) S.album.shift(); S.libre = null; ACC.reanuda(); guardar(); SON.toca('bien'); ir('album'); },
  reanuda() { if (S.espera) { S.enc = S.espera; S.espera = null; } },
  album() { const v = P.id; ir('album', v === 'dia' ? 'dia' : 'portada'); }, volver() { ir(P.v); }, foto: i => P.foto(+i),
  copiar(i) { cerrar(); const d = JSON.parse(JSON.stringify(S.album[i].d)); S.libre = d; PANT.suelta(); },
  ajustes() { const a = S.aj; hoja(`<h2>Ajustes</h2><label class="aj">Música <input type="range" min="0" max="10" value="${a.musica}" data-s="musica"></label><label class="aj">Efectos <input type="range" min="0" max="10" value="${a.sonido}" data-s="sonido"></label><label class="aj">Vibración <input type="checkbox" ${a.vibra ? 'checked' : ''} data-s="vibra"></label><label class="aj"><span>Ayuda al medir y coser<br><small>Las pinzas se ajustan solas y la tela sigue la tiza</small></span><input type="checkbox" ${a.ayuda ? 'checked' : ''} data-s="ayuda"></label><div><b style="font-weight:650">Máquina de coser</b><div class="dos tres" style="margin-top:6px">${MAQUINA.map((m, i) => `<button class="${(a.maquina || 0) === i ? 'es' : ''}" data-a="maquina:${i}">${m.n}</button>`).join('')}</div><small>${['Despacio, y frena sola en los alfileres', 'Más rápida; en los alfileres frenas tú', 'A toda velocidad y sin ayudas'][a.maquina || 0]}</small></div><button class="bt" data-a="cerrar">Listo</button><button class="bt b" data-a="tutorial">Repetir el tutorial</button><button class="bt b" data-a="borrar">Empezar de cero</button>`); },
  borrar() { hoja('<h2>¿Empezar de cero?</h2><p>Se borran las monedas, lo que has comprado y el álbum. No se puede deshacer.</p><div class="fila"><button class="bt b" data-a="ajustes">Conservar</button><button class="bt" data-a="borrarYa">Borrar todo</button></div>'); },
  borrarYa() { const aj = S.aj; S = JSON.parse(JSON.stringify(NUEVA)); S.aj = aj; guardar(); cerrar(); ir('portada'); },
  menu() { hoja(`<h2>${S.enc ? 'Encargo de ' + S.enc.cli.n : 'Taller'}</h2>${S.enc ? `<p class="dice">«${S.enc.cli.dice}»</p>` : ''}<button class="bt" data-a="cerrar">Seguir</button>${S.enc && TUTO[P.id] ? '<button class="bt b" data-a="comoSeHace">Cómo se hace este paso</button>' : ''}${P.id === 'patron' && !P.corte ? '<button class="bt b" data-a="redisenar">Cambiar el diseño</button>' : ''}<button class="bt b" data-a="ajustes">Ajustes</button><button class="bt b" data-a="salir">Guardar y salir a la portada</button>`); },
  maquina(n) { S.aj.maquina = +n; guardar(); ACC.ajustes(); if (P.id === 'coser') P.ui(); }, tutorial() { S.visto = {}; GUIA.k = null; guardar(); cerrar(); if (P.id === 'coser') P.entra(); aviso('El tutorial saldrá en cada paso'); }, saltar() { GUIA.saltar(); }, comoSeHace() { cerrar(); GUIA.repite(); },
  redisenar() { cerrar(); ir('disenar'); },
  salir() { cerrar(); ACC.reanuda(); guardar(); ir('portada'); }, queDijo() { hoja(`<h2>${S.enc.cli.n}</h2><p class="dice">«${S.enc.cli.dice}»</p><small>No todo lo que quiere está en la libreta. Lee entre líneas.</small><button class="bt" data-a="cerrar">Entendido</button>`); },
  anotar: () => P.anotar(), pes(k) { P.pes = k; P.sel = -1; SON.toca('toque'); $('#panel').querySelectorAll('.tiras')[1]?.scrollTo(0, 0); P.ui(); }, tinte(k) { P.tinte = k; P.ui(); }, color(k) { P.d()[P.tinte] = k; SON.toca('toque'); guardar(); P.ui(); }, elige: (c, k) => P.elige(c, k), compra: (c, k) => { PANT.disenar.compra(c, k); },
  auto: () => P.auto(), cortar: () => P.cortar(), descoser: () => P.descoser(), otra: () => P.otra(), tam: n => P.tam(+n), quitar: () => P.quitar(), reflejo: () => P.reflejo(), tono: c => P.tono(c), cobrar: () => P.cobrar(),
};
// el diseño libre aparta el encargo en curso y lo devuelve al salir
PANT.suelta = () => { if (S.enc) { S.espera = S.enc; S.enc = null; } ir('disenar'); };

// Los botones responden al levantar el dedo: el «click» del navegador se pierde si se toca dos veces seguidas.
let pulsa = null, mudo = 0;
function accion(o) { SON.abrir(); const b = o.closest('[data-a]'); if (!b) { if (o.id === 'hoja') cerrar(); return; } if (b.disabled) return; const [k, ...a] = b.dataset.a.split(':'); if (ACC[k]) { if (['ir', 'abrir', 'cerrar', 'menu', 'ajustes', 'album', 'coleccion', 'ficha'].includes(k)) SON.toca('toque'); ACC[k](...a); } }
document.addEventListener('pointerdown', e => { if (e.isPrimary) pulsa = e.target === cv ? null : { o: e.target, x: e.clientX, y: e.clientY }; });
document.addEventListener('pointercancel', () => { pulsa = null; });
document.addEventListener('pointerup', e => { const p = pulsa; pulsa = null; if (!p || !e.isPrimary || Math.hypot(e.clientX - p.x, e.clientY - p.y) > 14 || !(p.o.closest('[data-a]') || p.o.id === 'hoja')) return; mudo = performance.now() + 400; accion(p.o); });
document.addEventListener('click', e => { if (e.detail === 0 && e.target.closest('[data-a]')) accion(e.target); else if (performance.now() < mudo) { e.preventDefault(); e.stopPropagation(); } }, true);
document.addEventListener('input', ev => { const k = ev.target.dataset.s; if (!k) return; S.aj[k] = ev.target.type === 'checkbox' ? ev.target.checked : +ev.target.value; SON.volumen(); guardar(); if (P.id === 'coser') P.ui(); });
let dedo = null;
cv.addEventListener('pointerdown', e => { SON.abrir(); if (dedo !== null || !P.baja) return; dedo = e.pointerId; try { cv.setPointerCapture(dedo); } catch (x) { /* puntero ya suelto */ } P.baja(e.clientX, e.clientY); });
cv.addEventListener('pointermove', e => { if (e.pointerId === dedo && P.mueve) P.mueve(e.clientX, e.clientY); });
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { if (e.pointerId === dedo) { dedo = null; if (P.sube) P.sube(e.clientX, e.clientY); } });
addEventListener('resize', medirVista); addEventListener('contextmenu', e => e.preventDefault());

/** Lo que llama Android: pausa, vuelta y botón Atrás (true = atendido, false = salir). */
const UI = window.UI = {
  dormido: false, sleep(v) { this.dormido = v; if (v && P && P.sube) { dedo = null; P.sube(); } SON.dormir(v); guardar(); },
  back() { if ($('#hoja').classList.contains('ve')) { cerrar(); return true; } if (P.id === 'portada') return false; if (P.id === 'album' || P.id === 'coleccion') ir(P.v); else if (P.id === 'entrega') ACC.menu(); else if (P.id === 'adornar' && !S.enc) ir('disenar'); else ACC.menu(); return true; },
};
document.addEventListener('visibilitychange', () => UI.sleep(document.hidden));
// si durante un par de segundos no llega a 45 cuadros, baja un punto la resolución
let lentos = 0, vistos = 0; function ritmo(dt) { if (P.id === 'disenar' || P.id === 'adornar' || !dt) return; vistos++; if (dt > .0225) lentos++; if (vistos === 120) { if (lentos > 80 && V.cal > .6) { V.cal -= .15; medirVista(); } lentos = vistos = 0; } }
function cuadro(ms) { requestAnimationFrame(cuadro); if (UI.dormido) { t0 = ms; return; } const dt = Math.min(.05, (ms - t0) / 1000 || 0); t0 = ms; reloj += dt; GATO.mimo = Math.max(0, GATO.mimo - dt); G.setTransform(V.dpr, 0, 0, V.dpr, 0, 0); G.lineJoin = 'round'; P.pinta(reloj, $('#hoja').classList.contains('ve') ? 0 : dt); GUIA.pinta(reloj); MINI.avanza(5); ritmo(dt); }
ACC.reanuda(); ir('portada'); requestAnimationFrame(cuadro); if (document.fonts) document.fonts.ready.then(() => { medirVista(); });
