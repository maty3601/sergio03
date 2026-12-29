// Pantallas: portada, taller, medir, diseñar, patrón, coser, adornar y entrega.
'use strict';
const cv = $('#lienzo'), G = cv.getContext('2d'), V = { w: 0, h: 0, y0: 0, y1: 0, dpr: 1 };
let P = null, t0 = 0, reloj = 0, tAviso = 0;
const PASOS = ['medir', 'disenar', 'patron', 'coser', 'adornar', 'entrega'];

function medirVista() {
  V.dpr = Math.min(window.devicePixelRatio || 1, 2.5); V.w = innerWidth; V.h = innerHeight;
  const a = Math.round(V.w * V.dpr), b = Math.round(V.h * V.dpr); if (cv.width !== a || cv.height !== b) { cv.width = a; cv.height = b; }
  const p = $('#panel').getBoundingClientRect(); V.y0 = $('#barra').getBoundingClientRect().bottom + 8; V.y1 = p.height ? p.top : V.h;
}
function panel(h, clase = '') { const p = $('#panel'), sc = p.scrollTop, ti = [...p.querySelectorAll('.tiras,.muestras')].map(x => x.scrollLeft); p.className = h ? clase : 'nada'; p.innerHTML = h; p.scrollTop = sc; p.querySelectorAll('.tiras,.muestras').forEach((x, i) => { x.scrollLeft = ti[i] || 0; }); medirVista(); }
function barra() {
  const i = S.enc && P ? PASOS.indexOf(P.id) : -1;
  $('#barra').innerHTML = P.id === 'portada' ? '' : `<button class="ficha" data-a="menu" aria-label="Menú"><svg width="20" height="16" stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M2 2h16M2 8h16M2 14h16"/></svg></button><div class="hilo" ${i < 0 ? '' : `role="img" aria-label="Paso ${i + 1} de 6"`}>${i < 0 ? '' : PASOS.map((_, k) => `<i class="${k < i ? 'ya' : k === i ? 'es' : ''}"></i>`).join('')}</div><div class="ficha"><span class="moneda"></span>${S.oro}</div>`;
}
function ir(id, ...a) { $('#aviso').classList.remove('ve'); if (P && P.sale) P.sale(); P = PANT[id]; P.id = id; $('#panel').scrollTop = 0; $('#panel').innerHTML = ''; panel(' '); barra(); P.entra(...a); barra(); medirVista(); }
function aviso(x) { const a = $('#aviso'); a.textContent = x; a.style.top = Math.max(V.y0, V.y1 - 64) + 'px'; a.classList.add('ve'); clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove('ve'), 2300); }
function hoja(h) { $('#hoja').innerHTML = `<div class="pila">${h}</div>`; $('#hoja').classList.add('ve'); }
const cerrar = () => $('#hoja').classList.remove('ve');
const mon = n => `<span class="moneda"></span> ${n}`;
const libreta = e => `<ul class="pide">${e.cli.pide.map(p => `<li class="${cumple(p, e.d) >= 1 ? 'si' : ''}">${textoPide(p, e.d)}</li>`).join('')}</ul>`;

/* ---------- Pintar ---------- */
function pon(o, cx, pie, esc) { G.save(); G.translate(cx, pie - 170 * esc); G.scale(esc, esc); figuraC(G, o, esc * V.dpr); G.restore(); }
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
/** El taller por dentro. suelo: altura en pantalla donde pisan los clientes. */
function taller(suelo, t, conGato) {
  const g = G, W = V.w, zoc = suelo - 34; g.fillStyle = '#7FB9B4'; g.fillRect(0, 0, W, zoc); g.fillStyle = '#74AEAA'; for (let x = 0; x < W; x += 36) g.fillRect(x, 0, 18, zoc);
  // estantería de rollos
  const n = Math.max(5, Math.round(W / 74)), a = W / n, base = Math.min(V.y0 + Math.max(54, (suelo - V.y0) * .2), zoc - 40), alto = base - V.y0 + 6;
  for (let i = 0; i < n; i++) { const d = ROLLOS[i % ROLLOS.length], x = i * a + 5, y = base - alto + 8 + (i * 37 % 14), w = a - 10; g.save(); g.fillStyle = '#5B3B2A'; g.fillRect(x + w / 2 - 4, y - 7, 8, 8); g.beginPath(); caja(g, x, y, w, base - y, 5); g.save(); g.translate(x, y); g.scale(1.9, 1.9); g.fillStyle = tela(g, d, 0, 0, 0); g.fill(); g.restore(); const q = g.createLinearGradient(x, 0, x + w, 0); q.addColorStop(0, 'rgba(26,12,52,.35)'); q.addColorStop(.35, 'rgba(255,255,255,.2)'); q.addColorStop(1, 'rgba(26,12,52,.4)'); g.fillStyle = q; g.fill(); g.restore(); }
  g.fillStyle = '#8A5A3C'; g.fillRect(0, base, W, 10); g.fillStyle = 'rgba(26,12,52,.18)'; g.fillRect(0, base + 10, W, 7);
  // suelo de tablas
  g.fillStyle = '#A9714C'; g.fillRect(0, zoc, W, V.h - zoc); g.fillStyle = '#F2EBDD'; g.fillRect(0, zoc - 13, W, 13); g.strokeStyle = 'rgba(70,30,20,.28)'; g.lineWidth = 1.5; g.beginPath(); for (let i = 0; i < 5; i++) { const y = zoc + 14 + i * i * 7 + i * 14; g.moveTo(0, y); g.lineTo(W, y); } g.stroke();
  const k = lim((suelo - base) / 330, .5, 1.5);
  // maniquí con el último vestido
  pon({ medidas: [90, 70, 96], d: S.ultimo || { ...DISENO, falda: 'vuelo', c1: 'mostaza', est: 'lunares' } }, W * .16, zoc + 16, k * 1.25);
  if (conGato) { const x = W * .85, y = suelo - 58 * k; g.fillStyle = '#5B3B2A'; g.fillRect(x - 24 * k, y, 5 * k, 62 * k); g.fillRect(x + 19 * k, y, 5 * k, 62 * k); g.fillStyle = '#8A5A3C'; caja(g, x - 31 * k, y, 62 * k, 9 * k, 3); g.fill(); gato(x, y + 1, k, t); Object.assign(GATO, { x, y: y - 24 * k, r: 40 * k }); }
}
const tapete = () => { const g = G; g.fillStyle = '#1E6B62'; g.fillRect(0, 0, V.w, V.h); g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1; g.beginPath(); for (let x = .5; x < V.w; x += 24) { g.moveTo(x, 0); g.lineTo(x, V.h); } for (let y = .5; y < V.h; y += 24) { g.moveTo(0, y); g.lineTo(V.w, y); } g.stroke(); };
const clienta = (e, x = {}) => ({ persona: e.cli, medidas: e.cli.cuerpo, d: ropa(e.cli), t: reloj, ...x });
function encaja(c0, c1, margen = 14) { const esc = Math.min((V.y1 - V.y0 - margen) / (c1 - c0), V.w / 108); return { esc, cx: V.w / 2, y: V.y0 + margen / 2 + (V.y1 - V.y0 - margen - (c1 - c0) * esc) / 2 - c0 * esc }; } // muestra de c0 a c1 cm
const dibujaEn = (q, o) => { G.save(); G.translate(q.cx, q.y); G.scale(q.esc, q.esc); figuraC(G, o, q.esc * V.dpr); G.restore(); };

/* ---------- Pantallas ---------- */
const PANT = {
  portada: {
    entra() {
      const e = S.enc; this.i = 0; this.L = [{ falda: 'vuelo', est: 'limones', c1: 'celeste', c2: 'amarillo', cr: 'amarillo', remates: ['ribete'], tela: 'lino' }, { falda: 'volantes', est: 'lunares', c1: 'rojo', escote: 'cuadrado', manga: 'farol' }, { falda: 'sirena', largo: 'larga', tela: 'terciopelo', c1: 'verde', manga: 'larga', escote: 'barco', cr: 'crema', remates: ['fajin'] }, { falda: 'plisada', est: 'flores', c1: 'crema', c2: 'coral', escote: 'camisero' }].map(d => ({ ...DISENO, ...d }));
      panel(`<div class="pila"><h1 class="titulo">Puntada a&nbsp;puntada</h1><button class="bt" data-a="abrir">${e ? `Seguir con ${e.cli.n}` : S.dia ? 'Abrir el taller' : 'Abrir tu taller'}</button><div class="fila"><button class="bt b" data-a="libre">Diseño libre</button><button class="bt b" data-a="album">Álbum</button><button class="bt b" data-a="ajustes">Ajustes</button></div></div>`, 'portada');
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
    lectura() { const h = this.zona()[2]; return Math.max(20, Math.round(((this.b - this.a) / 2 - h) / .176)); },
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
      const e = S.enc, d = this.d(), T = [['escote', 'Escote'], ['manga', 'Mangas'], ['falda', 'Falda'], ['largo', 'Largo'], ['tela', 'Tela'], ['est', 'Estampado'], ['color', 'Color']]; let c = '';
      if (this.pes === 'color') c = `${d.est === 'liso' ? '' : `<div class="dos"><button class="${this.tinte === 'c1' ? 'es' : ''}" data-a="tinte:c1">Color de la tela</button><button class="${this.tinte === 'c2' ? 'es' : ''}" data-a="tinte:c2">Color del dibujo</button></div>`}<div class="muestras">${COLORES.map(k => `<button class="mu ${d[this.tinte] === k.id ? 'es' : ''}" style="background:${k.hex}" data-a="color:${k.id}" aria-label="${k.n}"></button>`).join('')}</div>`;
      else c = `<div class="tiras">${Object.keys(CAT[this.pes]).map(k => this.op(this.pes, k, d[this.pes] === k)).join('')}</div>`;
      const info = this.pes === 'tela' ? `${CAT.tela[d.tela].d}. ${CAT.tela[d.tela].m} por metro.` : '';
      panel(`<div class="pila">${e ? libreta(e) : ''}<div class="tiras">${T.map(([k, n]) => `<button class="pest ${k === this.pes ? 'es' : ''}" data-a="pes:${k}">${n}</button>`).join('')}</div>${c}${info ? `<small>${info}</small>` : ''}<div class="fila">${e ? '<button class="bt b" data-a="queDijo">Qué dijo</button>' : ''}<button class="bt" data-a="${e ? 'ir:patron' : 'ir:adornar'}">${e ? 'Ir al patrón' : 'Adornar'}</button></div></div>`);
      this.minis();
    },
    op(c, k, es) { const o = CAT[c][k], t = tengo(c, k), a = alcance(c, k); return `<button class="op ${es ? 'es' : ''} ${t ? '' : 'no'}" data-a="elige:${c}:${k}"><canvas width="136" height="148" data-c="${c}" data-k="${k}"></canvas>${t ? '' : `<span class="pr">${a ? mon(o.p) : 'Nivel ' + o.niv}</span>`}${o.n}</button>`; },
    minis() {
      const d = this.d(); document.querySelectorAll('.op canvas').forEach(x => { const g = x.getContext('2d'), { c, k } = x.dataset, q = { ...d, remates: [], adornos: [] };
        g.fillStyle = '#DCE7EF'; g.fillRect(0, 0, 136, 148); if (c === 'adorno') { g.translate(68, 74); g.scale(46 / CAT.adorno[k].r, 46 / CAT.adorno[k].r); return adorno(g, k, d.cr, CAT.adorno[k].r); }
        if (c === 'remate') q.remates = [k]; else q[c] = k; if (c === 'tela' || c === 'est') { if (q.c2 === q.c1) q.c2 = 'blanco'; g.scale(5, 5); g.fillStyle = tela(g, q); g.fillRect(0, 0, 30, 30); return; }
        const z = { escote: [2.5, 26, 0], manga: [1.8, 26, 0], falda: [1.25, 60, 0], largo: [.98, 26, 0], remate: k === 'canesu' ? [2.5, 26, 0] : k === 'cinturon' || k === 'fajin' ? [2.2, 40, 0] : [1.4, 74, 0] }[c]; if (c === 'escote' || c === 'manga') q.falda = 'a'; if (k === 'ribete' || k === 'puntilla') z[1] = CAT.largo[d.largo].y - 92;
        g.translate(68, 0); g.scale(z[0], z[0]); g.translate(0, -z[1]); figura(g, { medidas: [90, 70, 96], d: q }); });
    },
    elige(c, k) {
      const d = this.d(), o = CAT[c][k]; if (!tengo(c, k)) { if (!alcance(c, k)) { SON.toca('mal'); return aviso(`Se desbloquea en el nivel ${o.niv}. Vas por el ${nivel()}.`); } return hoja(`<h2>${o.n}</h2><p>${S.oro >= o.p ? 'Lo compras una vez y es tuyo para siempre.' : `Te faltan ${o.p - S.oro} monedas. Entrega más encargos y vuelve a por ello.`}</p><div class="fila"><button class="bt b" data-a="cerrar">Ahora no</button>${S.oro >= o.p ? `<button class="bt" data-a="compra:${c}:${k}"><span>Comprar</span> ${mon(o.p)}</button>` : ''}</div>`); }
      SON.toca('poner'); if (c === 'remate') { const i = d.remates.indexOf(k); i < 0 ? d.remates.push(k) : d.remates.splice(i, 1); if (i < 0 && (k === 'fajin' || k === 'cinturon')) d.remates = d.remates.filter(x => x === k || (x !== 'fajin' && x !== 'cinturon')); }
      else { d[c] = k; if (c === 'est' && k !== 'liso' && d.c1 === d.c2) d.c2 = d.c1 === 'blanco' ? 'rojo' : 'blanco'; if (c === 'est') this.tinte = 'c1'; }
      if (S.enc) { S.enc.z = null; S.enc.largoVista = 0; } guardar(); P.ui();
    },
    compra(c, k) { const p = CAT[c][k].p; if (S.oro < p || tengo(c, k)) return; S.oro -= p; S.tengo[c + '.' + k] = 1; SON.toca('dinero'); cerrar(); barra(); this.elige(c, k); },
    pinta() { tapete(); const q = encaja(S.enc ? -7 : 10, 171); if (S.enc) dibujaEn(q, { ...clienta(S.enc), d: this.d(), prenda: this.med() }); else dibujaEn(q, { medidas: this.med(), d: this.d() }); },
  },

  patron: {
    entra() {
      const e = S.enc; e.paso = 'patron'; this.corte = 0; this.sel = -1; this.mano = null;
      if (!e.z) { e.z = piezas(e.d, e.med).map(z => ({ ...z, x: 0, y: 0, a: 0 })); const c = e.z.map(z => ({ ...z })); e.meta = metros(colocar(c, true)); let y = 0; for (const z of e.z) { const k = marco(z.p); z.x = ANCHO_TELA / 2; z.y = y - k[1]; y += k[3] - k[1] + 1; } this.largo = y + 12; }
      else this.largo = Math.max(this.fin(), e.meta * 100) + 30; e.largoVista = this.largo = Math.max(e.largoVista || 0, this.largo); this.calc(); this.ui(); guardar();
    },
    fin() { return Math.max(...S.enc.z.map(z => puesta(z).c[3])); },
    calc() { const q = S.enc.z.map(puesta); this.pu = q; this.mal = q.map((a, i) => !cabe(a.c) || q.some((b, j) => i !== j && chocan(a, b))); S.enc.metros = metros(Math.max(...q.map(a => a.c[3]))); },
    ui() {
      const e = S.enc, m = this.mal.some(Boolean), c = Math.round(e.metros * CAT.tela[e.d.tela].m); if (this.corte) return panel('<h2>Cortando…</h2>');
      panel(`<div class="pila"><h2>Coloca las piezas</h2><p>Arrástralas para gastar menos tela. Toca una para girarla.</p><div class="fila entre"><span><b style="font:400 28px Rotulo">${e.metros.toFixed(1).replace('.', ',')} m</b> <small>se puede en ${e.meta.toFixed(1).replace('.', ',')} m</small></span><b>${mon(c)} <small>de ${e.cli.pago}</small></b></div><div class="fila"><button class="bt b" data-a="auto">Colocar solas</button><button class="bt" data-a="cortar" ${m ? 'disabled' : ''}>${m ? 'Hay piezas encima' : 'Cortar la tela'}</button></div></div>`);
    },
    q() { const esc = Math.min((V.w - 44) / ANCHO_TELA, (V.y1 - V.y0 - 14) / this.largo); return { esc, x: (V.w - ANCHO_TELA * esc) / 2, y: V.y0 + 4 }; },
    pinta(t, dt) {
      const g = G, q = this.q(), e = S.enc; tapete(); if (this.corte) { this.corte += dt / 2.6; if (Math.floor(this.corte * 9) !== this.tj) { this.tj = Math.floor(this.corte * 9); SON.toca('tijera'); } if (this.corte > 1.25) { e.costuras = []; return ir('coser'); } }
      g.save(); g.translate(q.x, q.y); g.scale(q.esc, q.esc); g.fillStyle = 'rgba(10,20,40,.3)'; g.fillRect(1.5, 1.5, ANCHO_TELA, this.largo); g.fillStyle = tela(g, e.d); g.fillRect(0, 0, ANCHO_TELA, this.largo);
      const f = e.metros * 100; g.fillStyle = 'rgba(20,30,60,.45)'; g.fillRect(0, f, ANCHO_TELA, Math.max(0, this.largo - f)); g.lineWidth = 1.6 / q.esc; g.strokeStyle = '#fff'; g.setLineDash([5, 3]); g.beginPath(); g.moveTo(0, f); g.lineTo(ANCHO_TELA, f); g.stroke(); g.setLineDash([]);
      const orden = this.pu.map((_, i) => i); if (this.sel >= 0) orden.push(orden.splice(this.sel, 1)[0]); const k = this.corte ? lim(this.corte, 0, 1) : 0;
      for (const i of orden) {
        const { p, c } = this.pu[i], cx = (c[0] + c[2]) / 2, cy = (c[1] + c[3]) / 2; g.beginPath(); p.forEach(v => g.lineTo(v[0], v[1])); g.closePath(); g.fillStyle = this.mal[i] ? 'rgba(255,150,150,.88)' : i === this.sel ? 'rgba(255,250,225,.93)' : 'rgba(240,246,250,.84)'; g.fill(); g.strokeStyle = this.mal[i] ? '#B01830' : TINTA; g.lineWidth = 1.5 / q.esc; g.stroke();
        g.save(); g.clip(); g.setLineDash([3 / q.esc, 3 / q.esc]); g.lineWidth = 1 / q.esc; g.globalAlpha = .6; g.beginPath(); p.forEach(v => g.lineTo(cx + (v[0] - cx) * .92, cy + (v[1] - cy) * .92)); g.closePath(); g.stroke(); g.restore();
        const h = lim(12 / q.esc, 3, 7), alto = c[3] - c[1], an = c[2] - c[0]; if (alto > h * 1.3) { g.save(); g.translate(cx, cy); g.font = `700 ${h}px Texto`; if (g.measureText(e.z[i].n).width > an * .85 && alto > an) g.rotate(-1.5708); g.fillStyle = TINTA; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e.z[i].n, 0, 0); g.restore(); }
        if (k) { let L = 0; const s = p.map((v, j) => { const w = p[(j + 1) % p.length], d = Math.hypot(w[0] - v[0], w[1] - v[1]); L += d; return d; }); let r = L * k; g.strokeStyle = '#C92B3E'; g.lineWidth = 3 / q.esc; g.beginPath(); g.moveTo(...p[0]); let pt = p[0], an = 0; for (let j = 0; j < p.length && r > 0; j++) { const w = p[(j + 1) % p.length], u = Math.min(1, r / s[j]); pt = [mix(p[j][0], w[0], u), mix(p[j][1], w[1], u)]; an = Math.atan2(w[1] - p[j][1], w[0] - p[j][0]); g.lineTo(...pt); r -= s[j]; } g.stroke(); if (k < 1) this.tijera(pt, an, 1 / q.esc, t); }
      } g.restore();
    },
    tijera([x, y], a, k, t) { const g = G, o = .25 + Math.abs(Math.sin(t * 14)) * .3; g.save(); g.translate(x, y); g.rotate(a); g.scale(k * 1.2, k * 1.2); for (const s of [-1, 1]) { g.save(); g.rotate(s * o); g.fillStyle = '#E8EDF3'; g.strokeStyle = '#4A5470'; g.lineWidth = 1; g.beginPath(); g.moveTo(-2, -2.4 * s); g.lineTo(20, 0); g.lineTo(-2, 2.4 * s); g.fill(); g.stroke(); g.strokeStyle = '#C92B3E'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(-2, 0); g.lineTo(-10, 0); g.stroke(); g.beginPath(); g.ellipse(-16, s * 1, 6, 4.4, 0, 0, 7); g.stroke(); g.restore(); } g.restore(); },
    aCm(x, y) { const q = this.q(); return [(x - q.x) / q.esc, (y - q.y) / q.esc]; },
    baja(x, y) { if (this.corte) return; const [a, b] = this.aCm(x, y); let i = -1; if (this.sel >= 0 && dentro(this.pu[this.sel].p, a, b)) i = this.sel; else for (let j = this.pu.length - 1; j >= 0; j--) if (dentro(this.pu[j].p, a, b)) { i = j; break; } this.sel = i; if (i >= 0) { const z = S.enc.z[i]; this.mano = { a, b, x: z.x, y: z.y, m: 0 }; } },
    mueve(x, y) { const m = this.mano; if (!m) return; const [a, b] = this.aCm(x, y), z = S.enc.z[this.sel]; if (!m.m && Math.hypot(a - m.a, b - m.b) * this.q().esc < 8) return; m.m = 1; z.x = m.x + a - m.a; z.y = m.y + b - m.b; this.dentroTela(z); this.calc(); },
    dentroTela(z) { const c = puesta(z).c; if (c[0] < 0) z.x -= c[0]; else if (c[2] > ANCHO_TELA) z.x -= c[2] - ANCHO_TELA; const d = puesta(z).c; if (d[1] < 0) z.y -= d[1]; else if (d[3] > this.largo) z.y -= d[3] - this.largo; },
    sube() {
      const m = this.mano; if (!m) return; this.mano = null; const z = S.enc.z[this.sel]; if (!m.m) { z.a = (z.a + 1) & 3; const c = puesta(z).c; if (c[2] - c[0] > ANCHO_TELA) z.a = (z.a + 1) & 3; SON.toca('gira'); this.dentroTela(z); } else SON.toca('poner');
      this.imanta(this.sel); this.calc(); this.ui(); guardar(); vibra(8);
    },
    imanta(i) { // si pisa un poco a otra, busca el hueco libre más cercano
      const z = S.enc.z[i], otras = S.enc.z.filter((_, j) => j !== i).map(puesta), libre = () => { const a = puesta(z); return cabe(a.c) && !otras.some(b => chocan(a, b)); }; if (libre()) return; const x = z.x, y = z.y;
      for (let r = 1; r <= 12; r++) for (let k = 0; k < 16; k++) { z.x = x + Math.cos(k * .3927) * r; z.y = y + Math.sin(k * .3927) * r; if (libre()) return; } z.x = x; z.y = y;
    },
    auto() { colocar(S.enc.z, false); this.sel = -1; this.calc(); this.ui(); SON.toca('poner'); guardar(); },
    cortar() { if (this.mal.some(Boolean)) return; this.corte = .001; this.tj = -1; this.sel = -1; this.ui(); },
  },

  coser: {
    entra() { const e = S.enc; e.paso = 'coser'; guardar(); this.L = costuras(e.d); if (e.costuras.length >= this.L.length) return ir('adornar'); this.nueva(); },
    nueva() { const i = S.enc.costuras.length, c = this.c = this.L[i]; Object.assign(this, { i, s: 0, v: 0, x: 0, dedo: 0, pts: [], uv: 0, dv: 0, golpe: 0, fin: 0, picos: 0, ag: 0, alf: [.3, .55, .8].map((u, k) => ({ s: c.largo * (u + (i * .037 + k * .02) % .06), y: 0 })) }); this.ui(); },
    ui() { const c = this.c; panel(this.fin ? this.res() : `<div class="pila"><div class="fila entre"><h2>${c.n}</h2><small>Costura ${this.i + 1} de ${this.L.length}</small></div><p>${S.aj.ayuda ? 'Mantén pulsado para coser. Suelta un momento antes de cada alfiler para pasarlo despacio.' : 'Mantén pulsado para coser y mueve la tela para que la tiza pase bajo la aguja. Suelta antes de cada alfiler.'}</p></div>`); },
    res() { const n = Math.round(this.nota * 100); return `<div class="pila"><div class="fila entre"><h2>${n >= 90 ? 'Costura impecable' : n >= 70 ? 'Buena costura' : n >= 45 ? 'Aguanta' : 'Está torcida'}</h2><b style="font:400 30px Rotulo">${n} %</b></div>${this.picos ? `<p>${this.picos === 1 ? 'Pisaste un alfiler' : `Pisaste ${this.picos} alfileres`} demasiado rápido.</p>` : ''}<div class="fila"><button class="bt b" data-a="descoser" ${S.oro < 5 ? 'disabled' : ''}>Descoser ${mon(5)}</button><button class="bt" data-a="otra">${this.i + 1 < this.L.length ? 'Siguiente costura' : 'Quitar hilos'}</button></div></div>`; },
    pinta(t, dt) {
      const g = G, e = S.enc, T = CAT.tela[e.d.tela], c = this.c, cx = V.w / 2, ay = V.y0 + (V.y1 - V.y0) * .7, ayu = S.aj.ayuda;
      if (!this.fin) {
        const max = 250 * T.vel; this.v += this.dedo ? 230 * T.vel * dt : -640 * dt; this.v = lim(this.v, 0, max); const antes = this.s; this.s = Math.min(c.largo, this.s + this.v * dt); const obj = -guia(c, this.s);
        if (ayu) this.x = mix(this.x, obj, 1 - Math.exp(-dt * 14)); else if (this.v > 5) { this.dv += ((Math.random() - .5) * 2 * T.resbala * 260 - this.dv * 1.5) * dt; this.x += this.dv * dt * (this.v / max) * 2.2; }
        while (this.uv <= this.s) { this.pts.push([this.uv, -this.x, Math.abs(this.x - obj)]); if (this.pts.length % 2) SON.toca('punto'); this.uv += 9; }
        for (const a of this.alf) if (!a.y && antes < a.s && this.s >= a.s) { if (this.v > max * .5) { a.y = 2; this.picos++; this.golpe = .4; SON.toca('mal'); vibra(60); aviso('Alfiler pisado: afloja antes de llegar'); } else { a.y = 1; SON.toca('clin'); vibra(10); } }
        if (this.s >= c.largo) { const m = this.pts.reduce((a, p) => a + lim(1 - (p[2] - 6) / 26, 0, 1), 0) / this.pts.length; this.nota = lim(m - this.picos * .09, 0, 1); this.fin = 1; this.dedo = 0; SON.toca(this.nota > .7 ? 'bien' : 'nota'); this.ui(); }
      }
      this.golpe = Math.max(0, this.golpe - dt); this.ag += this.v * dt / 9; const tem = this.golpe ? Math.sin(t * 90) * 4 * this.golpe : 0;
      // mesa y tela: la costura baja y pasa bajo la aguja
      g.fillStyle = '#8A5A3C'; g.fillRect(0, 0, V.w, V.h); g.fillStyle = 'rgba(40,15,10,.14)'; for (let y = 0; y < V.h; y += 46) g.fillRect(0, y, V.w, 2);
      const X = s => cx + guia(c, s) + this.x + tem, Y = s => ay - (s - this.s), s0 = this.s - (V.h - ay) - 20, s1 = this.s + ay + 20;
      const orilla = (o, izq) => { g.beginPath(); for (let s = s0; s <= s1; s += 12) g.lineTo(X(s) + o, Y(s)); g.lineTo(izq, -30); g.lineTo(izq, V.h + 30); g.closePath(); };
      g.save(); g.shadowColor = 'rgba(20,8,30,.5)'; g.shadowBlur = 14; g.shadowOffsetX = 5; orilla(62, -60); g.fillStyle = osc(color(e.d.c1), .35); g.fill(); g.restore(); orilla(54, -60); g.save(); const k = 4.4; g.save(); g.scale(k, k); g.fillStyle = tela(g, e.d, 0, (cx + this.x) / k, (ay + this.s) / k); g.fill(); g.restore(); g.restore();
      const cl = luz(color(e.d.c1)) > .6 || (e.d.est !== 'liso' && luz(color(e.d.c2)) > .75); g.lineCap = 'round'; const via = () => { g.beginPath(); for (let s = Math.max(0, Math.floor(s0 / 8) * 8); s <= Math.min(c.largo, s1); s += 8) g.lineTo(X(s), Y(s)); g.stroke(); };
      g.strokeStyle = cl ? 'rgba(28,35,68,.28)' : 'rgba(255,255,255,.22)'; g.lineWidth = 15; via(); g.strokeStyle = cl ? '#1F4FB0' : '#FFFFFF'; g.lineWidth = 3; g.setLineDash([11, 9]); g.lineDashOffset = 0; via(); g.setLineDash([]);
      g.lineWidth = 3.6; const hilo = cl ? '#C92B3E' : '#F6C935'; for (let i = 1; i < this.pts.length; i++) { const a = this.pts[i - 1], b = this.pts[i]; if (b[0] < s0) continue; const w = p => [cx + p[1] + this.x + tem, Y(p[0])], A = w(a), B = w(b); g.strokeStyle = b[2] > 24 ? '#FF5A5A' : hilo; g.beginPath(); g.moveTo(mix(A[0], B[0], .14), mix(A[1], B[1], .14)); g.lineTo(mix(A[0], B[0], .84), mix(A[1], B[1], .84)); g.stroke(); }
      for (const a of this.alf) if (a.y !== 1) { const x = X(a.s), y = Y(a.s); g.save(); g.translate(x, y); if (a.y === 2) g.rotate(.5); g.strokeStyle = '#EEF2F7'; g.lineWidth = 3; g.beginPath(); g.moveTo(-26, 0); g.lineTo(a.y === 2 ? 4 : 36, 0); g.stroke(); g.fillStyle = '#C92B3E'; g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.arc(40, 0, 9, 0, 7); g.fill(); g.stroke(); g.restore(); const dist = a.s - this.s; if (!a.y && dist > 0 && dist < 190 && this.v > T.vel * 110) { g.fillStyle = '#C92B3E'; caja(g, cx - 42, ay + 64, 84, 34, 5); g.fill(); g.fillStyle = '#fff'; g.font = '800 17px Texto'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('¡Suelta!', cx, ay + 82); } }
      // prensatelas y aguja
      const up = this.v > 3 ? Math.abs(Math.sin(this.ag * 3.1416)) * 11 : 9; g.fillStyle = 'rgba(20,8,30,.3)'; caja(g, cx - 17, ay - 20, 44, 58, 7); g.fill(); const M = g.createLinearGradient(cx - 22, 0, cx + 22, 0); M.addColorStop(0, '#8C97AB'); M.addColorStop(.4, '#F4F7FA'); M.addColorStop(1, '#8893A8'); g.fillStyle = M; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 7, ay - 26); g.quadraticCurveTo(cx + s * 20, ay - 32, cx + s * 21, ay - 14); g.lineTo(cx + s * 21, ay + 30); g.lineTo(cx + s * 7, ay + 30); g.fill(); } g.fillRect(cx - 21, ay + 16, 42, 16); g.fillStyle = '#5C6780'; caja(g, cx - 9, ay + 10, 18, 26, 4); g.fill(); g.fillStyle = '#DDE4EC'; g.beginPath(); g.moveTo(cx - 2.6, ay + 14); g.lineTo(cx, ay - up + 9 - 11); g.lineTo(cx + 2.6, ay + 14); g.fill(); g.fillStyle = '#1C2344'; g.beginPath(); g.arc(cx, ay, 2.4, 0, 7); g.fill();
      // avance y velocidad
      const bx = V.w - 24, by = V.y0 + 8, bh = V.y1 - V.y0 - 30; g.fillStyle = 'rgba(28,35,68,.6)'; caja(g, bx - 6, by, 14, bh, 7); g.fill(); const u = this.v / (250 * T.vel); g.fillStyle = u > .5 ? '#F6C935' : '#8FE0AE'; if (u > .03) { caja(g, bx - 3, by + bh - 3 - (bh - 6) * u, 8, Math.max(8, (bh - 6) * u), 4); g.fill(); } g.fillStyle = '#fff'; g.fillRect(bx - 9, by + bh / 2 - 1, 20, 2); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, V.y0 - 6, V.w, 4); g.fillStyle = '#F6C935'; g.fillRect(0, V.y0 - 6, V.w * this.s / c.largo, 4);
    },
    baja(x) { if (!this.fin) { this.dedo = 1; this.px = x; } }, mueve(x) { if (this.dedo && !S.aj.ayuda) { this.x = lim(this.x + (x - this.px) * 1.05, -190, 190); this.dv *= .6; } this.px = x; }, sube() { this.dedo = 0; },
    descoser() { if (S.oro < 5) return; S.oro -= 5; barra(); SON.toca('gira'); this.nueva(); }, otra() { S.enc.costuras.push(this.nota); guardar(); if (this.i + 1 < this.L.length) this.nueva(); else ir('adornar'); },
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
    q() { return encaja(24, 171); },
    pinta() {
      tapete(); const g = G, q = this.q(), d = this.d(); dibujaEn(q, { medidas: S.enc ? S.enc.cli.cuerpo : this.med(), prenda: this.med(), d: { ...d, adornos: [] } }); g.save(); g.translate(q.cx, q.y); g.scale(q.esc, q.esc);
      d.adornos.forEach((a, i) => { const r = CAT.adorno[a.k].r; g.save(); g.translate(a.x, a.y); g.scale(a.s, a.s); adorno(g, a.k, a.c, r); g.restore(); if (i === this.sel) { g.strokeStyle = '#fff'; g.lineWidth = 2 / q.esc; g.setLineDash([5 / q.esc, 4 / q.esc]); g.beginPath(); g.arc(a.x, a.y, r * a.s * 1.25 + 1, 0, 7); g.stroke(); g.setLineDash([]); } }); g.restore();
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
      panel(`<div class="pila"><div class="fila entre"><h2>${e.cli.n}</h2><div class="botones" role="img" aria-label="${r.est} de 5 botones">${boton(r.est)}</div></div><p class="dice">«${f}${r.nota ? ' ' + r.nota : ''}»</p><table class="notas"><tr><td>Lo que pidió</td><td>${p(r.n.estilo)}</td></tr><tr><td>Medidas</td><td>${p(r.n.medida)}</td></tr><tr><td>Costura</td><td>${p(r.n.costura)}</td></tr><tr><td>Tela y presupuesto</td><td>${p(r.n.cuentas)}</td></tr><tr><td>Te paga${r.propina ? `, con ${r.propina} de propina` : ''}</td><td>${mon(r.paga + r.propina)}</td></tr><tr><td>Materiales</td><td>${mon('−' + r.coste)}</td></tr></table><button class="bt" data-a="cobrar">${r.gana >= 0 ? `Cobrar ${mon(r.gana)}` : `Asumir la pérdida ${mon('−' + Math.min(S.oro, -r.gana))}`}</button></div>`);
    },
    cobrar() { if (!S.enc) return; const n = cobrar(this.r); SON.toca(n ? 'nivel' : 'dinero'); ir('dia', n); },
  },

  dia: { // taller vacío entre clientes
    entra(sube) {
      const N = nivel(), s = NIVELES[N], q = S.hechos.length; panel(`<div class="pila"><h2>${NIVELES[N - 1][1]}</h2><p>${s ? `Tienes ${S.rep} botones. Con ${s[0]} subes al nivel ${N + 1}.` : `Tienes ${S.rep} botones. No hay taller más famoso en la ciudad.`}${q === CLIENTES.length ? ' Ya has vestido a medio barrio; ahora vienen de fuera.' : ''}</p><button class="bt" data-a="ir:taller">Atender al siguiente cliente</button><div class="fila"><button class="bt b" data-a="libre">Diseño libre</button><button class="bt b" data-a="album">Álbum</button></div></div>`);
      if (sube) { const L = []; for (const c in CAT) for (const k in CAT[c]) if (CAT[c][k].niv === sube) L.push(CAT[c][k].n); hoja(`<h2>Nivel ${sube}: ${NIVELES[sube - 1][1].toLowerCase()}</h2><p>Ya puedes comprar:</p><ul class="pide">${L.map(x => `<li class="si">${x}</li>`).join('') || '<li class="si">Fama y mejores pagas</li>'}</ul><button class="bt" data-a="cerrar">Seguir</button>`); }
    },
    pinta(t) { const suelo = V.y1 - 14; taller(suelo, t, 1); }, baja(x, y) { PANT.taller.baja(x, y); },
  },

  album: {
    entra(vuelta) { this.v = vuelta || 'portada'; const L = S.album; panel(`<div class="pila"><div class="fila entre"><h2>Álbum</h2><small>${L.length} ${L.length === 1 ? 'vestido' : 'vestidos'}</small></div>${L.length ? `<div class="album">${L.map((a, i) => `<button data-a="foto:${i}"><canvas width="210" height="280" data-i="${i}"></canvas>${a.n}</button>`).reverse().join('')}</div>` : '<p>Aquí se guarda cada vestido que termines. Entrega tu primer encargo o prueba el diseño libre.</p>'}<button class="bt b" data-a="volver">Volver</button></div>`);
      document.querySelectorAll('.album canvas').forEach(c => { const a = L[c.dataset.i], g = c.getContext('2d'); g.fillStyle = '#A9D3CE'; g.fillRect(0, 0, 210, 280); g.translate(105, 22); g.scale(1.45, 1.45); figura(g, { persona: a.p, medidas: a.c, d: a.d, t: 1, gesto: a.est >= 3 ? .8 : -.4 }); }); },
    pinta() { tapete(); },
    foto(i) { const a = S.album[i]; hoja(`<canvas id="gr" width="720" height="900" style="width:100%;display:block;border-radius:4px"></canvas><h2>${a.n}</h2><p>${a.m ? 'Para ' + a.m + '. ' : ''}${[CAT.tela[a.d.tela].n, CAT.est[a.d.est].n.toLowerCase()].join(', ')}, falda ${CAT.falda[a.d.falda].n.toLowerCase()}.</p>${a.est ? `<div class="botones">${boton(a.est)}</div>` : ''}<div class="fila"><button class="bt b" data-a="cerrar">Cerrar</button><button class="bt" data-a="copiar:${i}">Usar de base</button></div>`); const g = $('#gr').getContext('2d'); g.fillStyle = '#7FB9B4'; g.fillRect(0, 0, 720, 900); g.translate(360, 60); g.scale(4.7, 4.7); figura(g, { persona: a.p, medidas: a.c, d: a.d, t: 1, gesto: a.est ? (a.est >= 3 ? .8 : -.4) : .6 }); },
  },
};

/* ---------- Acciones ---------- */
const PASO = { saludo: 'taller' };
const ACC = {
  abrir() { S.enc ? ir(PASO[S.enc.paso] || S.enc.paso) : S.dia ? ir('dia') : ir('taller'); }, ir: k => ir(k), cerrar,
  libre() { S.libre = S.libre || JSON.parse(JSON.stringify({ ...DISENO, falda: 'a', c1: 'menta' })); PANT.suelta(); },
  guardarLibre() { S.album.push({ n: 'Diseño propio', m: '', d: S.libre, p: null, c: [90, 70, 96], est: 0 }); if (S.album.length > 60) S.album.shift(); S.libre = null; ACC.reanuda(); guardar(); SON.toca('bien'); ir('album'); },
  reanuda() { if (S.espera) { S.enc = S.espera; S.espera = null; } },
  album() { const v = P.id; ir('album', v === 'dia' ? 'dia' : 'portada'); }, volver() { ir(PANT.album.v); }, foto: i => P.foto(+i),
  copiar(i) { cerrar(); const d = JSON.parse(JSON.stringify(S.album[i].d)); S.libre = d; PANT.suelta(); },
  ajustes() { const a = S.aj; hoja(`<h2>Ajustes</h2><label class="aj">Música <input type="range" min="0" max="10" value="${a.musica}" data-s="musica"></label><label class="aj">Efectos <input type="range" min="0" max="10" value="${a.sonido}" data-s="sonido"></label><label class="aj">Vibración <input type="checkbox" ${a.vibra ? 'checked' : ''} data-s="vibra"></label><label class="aj"><span>Ayuda al medir y coser<br><small>Las pinzas se ajustan solas y la tela sigue la tiza</small></span><input type="checkbox" ${a.ayuda ? 'checked' : ''} data-s="ayuda"></label><button class="bt" data-a="cerrar">Listo</button><button class="bt b" data-a="borrar">Empezar de cero</button>`); },
  borrar() { hoja('<h2>¿Empezar de cero?</h2><p>Se borran las monedas, lo que has comprado y el álbum. No se puede deshacer.</p><div class="fila"><button class="bt b" data-a="ajustes">Conservar</button><button class="bt" data-a="borrarYa">Borrar todo</button></div>'); },
  borrarYa() { const aj = S.aj; S = JSON.parse(JSON.stringify(NUEVA)); S.aj = aj; guardar(); cerrar(); ir('portada'); },
  menu() { hoja(`<h2>${S.enc ? 'Encargo de ' + S.enc.cli.n : 'Taller'}</h2>${S.enc ? `<p class="dice">«${S.enc.cli.dice}»</p>` : ''}<button class="bt" data-a="cerrar">Seguir</button>${P.id === 'patron' && !P.corte ? '<button class="bt b" data-a="redisenar">Cambiar el diseño</button>' : ''}<button class="bt b" data-a="ajustes">Ajustes</button><button class="bt b" data-a="salir">Guardar y salir a la portada</button>`); },
  redisenar() { cerrar(); ir('disenar'); },
  salir() { cerrar(); ACC.reanuda(); guardar(); ir('portada'); }, queDijo() { hoja(`<h2>${S.enc.cli.n}</h2><p class="dice">«${S.enc.cli.dice}»</p><small>No todo lo que quiere está en la libreta. Lee entre líneas.</small><button class="bt" data-a="cerrar">Entendido</button>`); },
  anotar: () => P.anotar(), pes(k) { P.pes = k; P.sel = -1; SON.toca('toque'); $('#panel').querySelectorAll('.tiras')[1]?.scrollTo(0, 0); P.ui(); }, tinte(k) { P.tinte = k; P.ui(); }, color(k) { P.d()[P.tinte] = k; SON.toca('toque'); guardar(); P.ui(); }, elige: (c, k) => P.elige(c, k), compra: (c, k) => { PANT.disenar.compra(c, k); },
  auto: () => P.auto(), cortar: () => P.cortar(), descoser: () => P.descoser(), otra: () => P.otra(), tam: n => P.tam(+n), quitar: () => P.quitar(), reflejo: () => P.reflejo(), tono: c => P.tono(c), cobrar: () => P.cobrar(),
};
// el diseño libre aparta el encargo en curso y lo devuelve al salir
PANT.suelta = () => { if (S.enc) { S.espera = S.enc; S.enc = null; } ir('disenar'); };

// Los botones responden al levantar el dedo: el «click» del navegador se pierde si se toca dos veces seguidas.
let pulsa = null, mudo = 0;
function accion(o) { SON.abrir(); const b = o.closest('[data-a]'); if (!b) { if (o.id === 'hoja') cerrar(); return; } if (b.disabled) return; const [k, ...a] = b.dataset.a.split(':'); if (ACC[k]) { if (['ir', 'abrir', 'cerrar', 'menu', 'ajustes', 'album'].includes(k)) SON.toca('toque'); ACC[k](...a); } }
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
  back() { if ($('#hoja').classList.contains('ve')) { cerrar(); return true; } if (P.id === 'portada') return false; if (P.id === 'album') ir(P.v); else if (P.id === 'entrega') ACC.menu(); else if (P.id === 'adornar' && !S.enc) ir('disenar'); else ACC.menu(); return true; },
};
document.addEventListener('visibilitychange', () => UI.sleep(document.hidden));
function cuadro(ms) { requestAnimationFrame(cuadro); if (UI.dormido) { t0 = ms; return; } const dt = Math.min(.05, (ms - t0) / 1000 || 0); t0 = ms; reloj += dt; GATO.mimo = Math.max(0, GATO.mimo - dt); G.setTransform(V.dpr, 0, 0, V.dpr, 0, 0); G.lineJoin = 'round'; P.pinta(reloj, $('#hoja').classList.contains('ve') ? 0 : dt); }
ACC.reanuda(); ir('portada'); requestAnimationFrame(cuadro); if (document.fonts) document.fonts.ready.then(() => { medirVista(); });
