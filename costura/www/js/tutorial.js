// Tutorial: una mano enseña cada gesto la primera vez que se llega a un paso.
'use strict';
const boton$ = a => { const b = document.querySelector(`#panel [data-a="${a}"]`); if (!b) return null; const r = b.getBoundingClientRect(); return [[r.left + r.width * .5, r.top + r.height * .6]]; };
/** Cada paso: t texto, m por dónde va la mano (1 punto = toque, 2 = arrastre), si() cuándo está hecho, fijo = mantener pulsado. */
const TUTO = {
  taller: [{ t: 'Lee lo que te cuenta. Los círculos son su lista de deseos: se ponen verdes cuando los cumples.', m: () => boton$('ir:medir'), si: () => false }],
  medir: [
    { t: 'Arrastra la pinza izquierda hasta que toque el borde de la tela.', m: () => { const q = P.q(), y = q.y + P.zona()[1] * q.esc + 52; return [[q.cx + P.a * q.esc, y], [q.cx - P.borde() * q.esc, y]]; }, si: () => P.i > 0 || Math.abs(-P.a - P.borde()) < 1.6 },
    { t: 'Ahora la pinza derecha.', m: () => { const q = P.q(), y = q.y + P.zona()[1] * q.esc + 52; return [[q.cx + P.b * q.esc, y], [q.cx + P.borde() * q.esc, y]]; }, si: () => P.i > 0 || Math.abs(P.b - P.borde()) < 1.6 },
    { t: 'Las dos tocan la tela: anota la medida. Después harás lo mismo con la cintura y la cadera.', m: () => boton$('anotar'), si: () => P.i > 0 },
  ],
  disenar: [
    { t: 'Aquí inventas el vestido. Toca una pestaña para cambiar otra parte.', m: () => boton$('pes:manga'), si: () => P.pes !== 'escote' },
    { t: 'Toca un dibujo y se lo pone al momento. Los que llevan moneda se compran una vez.', ini: () => { GUIA.antes = JSON.stringify(P.d()); }, m: () => { const L = [...document.querySelectorAll('#panel .op:not(.es):not(.no), #panel .mu:not(.es)')]; return L.length ? boton$(L[0].dataset.a) : null; }, si: () => JSON.stringify(P.d()) !== GUIA.antes },
    { t: 'Prueba lo que quieras. Cuando los círculos de arriba estén en verde, ve al patrón.', m: () => S.enc.cli.pide.every(q => cumple(q, S.enc.d) >= 1) ? boton$('ir:patron') : null, si: () => false },
  ],
  patron: [
    { t: 'Estas son las piezas del vestido. Arrastra una para moverla: cuanto más juntas, menos tela gastas.', ini: () => { GUIA.antes = JSON.stringify(S.enc.z.map(z => [z.x, z.y])); }, m: () => { const q = P.q(), c = P.pu[0].c, x = q.x + (c[0] + c[2]) / 2 * q.esc, y = q.y + (c[1] + c[3]) / 2 * q.esc; return [[x, y], [x - 70, y]]; }, si: () => !P.mano && JSON.stringify(S.enc.z.map(z => [z.x, z.y])) !== GUIA.antes },
    { t: 'Con un toque corto, la pieza gira. Si se te complica, «Colocar solas» las ordena.', m: () => boton$('auto'), si: () => false },
  ],
  cortar: [
    { t: 'Ahora cortas tú. Arrastra el dedo y las tijeras siguen la línea roja.', m: () => { const a = P.enPantalla(0), b = P.enPantalla(12); return [a, b]; }, si: () => P.corte.u > 14 || P.corte.n > 0 },
    { t: 'Eso es. Rodea la pieza entera. Puedes levantar el dedo y seguir después desde cualquier sitio.', m: () => null, si: () => P.corte.n > 0 },
  ],
  coser: [
    { t: 'Deja el dedo puesto sobre la tela y la máquina cose. Si lo levantas, se para.', fijo: 1, m: () => [[V.w / 2 - 80, P.aguja() - 40]], si: () => P.s > 190 },
    { t: 'La aguja no se mueve: mueves tú la tela. Sin levantar el dedo, llévala hacia donde diga la flecha.', m: () => { const y = P.aguja() - 40, d = P.desvio() < 0 ? -1 : 1; return [[V.w / 2 - d * 45, y], [V.w / 2 + d * 45, y]]; }, si: () => P.s > 620 && Math.abs(P.desvio()) < 26 },
    { t: () => S.aj.maquina ? 'Viene un alfiler. Levanta el dedo un momento antes y pásalo despacio.' : 'Viene un alfiler. La máquina frena sola: tú sigue guiando la tela.', m: () => null, si: () => P.fin },
  ],
  adornar: [
    { t: 'Falta el toque final. Toca un remate o un adorno para ponerlo.', ini: () => { GUIA.antes = JSON.stringify(P.d()); }, m: () => { const b = document.querySelector('#panel .op:not(.es):not(.no)'); return b && boton$(b.dataset.a); }, si: () => JSON.stringify(P.d()) !== GUIA.antes },
    { t: 'Los adornos se arrastran por el vestido. Cuando te guste, entrégalo.', m: () => boton$('ir:entrega'), si: () => false },
  ],
};
const GUIA = {
  k: null, i: 0, paso: null, alto: 0,
  clave() { if (!S.enc || !P || !TUTO[P.id]) return null; const k = P.id === 'patron' && P.corte ? 'cortar' : P.id; return S.visto[k] ? null : k; },
  pon(i) { this.i = i; const p = this.paso = TUTO[this.k][i]; if (p.ini) p.ini(); const n = TUTO[this.k].length; $('#guia').innerHTML = `<p>${typeof p.t === 'function' ? p.t() : p.t}</p><div><small>${n > 1 ? `Tutorial, ${i + 1} de ${n}` : 'Tutorial'}</small><button data-a="saltar">Saltar</button></div>`; this.ve(true); },
  ve(v) { const e = $('#guia'); if (e.classList.contains('ve') === v && !v) return; e.classList.toggle('ve', v); document.body.classList.toggle('guiada', v); if (!v) $('#mano').style.opacity = 0; medirVista(); },
  fin() { if (this.k) { S.visto[this.k] = 1; guardar(); } this.k = this.paso = null; this.ve(false); },
  saltar() { const c = this.k === 'coser'; this.fin(); if (c && P.prueba) P.entra(); },
  repite() { const k = P.id === 'patron' && P.corte ? 'cortar' : P.id; delete S.visto[k]; this.k = null; if (k === 'coser') P.entra(); },
  pinta(t) {
    const k = this.clave(); if (k !== this.k) { if (this.k && this.k !== k && P.id !== 'portada' && S.enc) this.fin(); this.k = k; k ? this.pon(0) : this.ve(false); }
    if (!this.paso) return; if (this.paso.si()) { SON.toca('clin'); vibra(12); if (this.i + 1 < TUTO[k].length) this.pon(this.i + 1); else return this.fin(); }
    const h = $('#mano'), m = dedo === null && !$('#hoja').classList.contains('ve') ? this.paso.m() : null; if (!m) { h.style.opacity = 0; return; }
    const u = (t % 2) / 2, [a, b = a] = m, v = sua(lim((u - .2) / .5, 0, 1)), baja = this.paso.fijo ? u > .12 && u < .92 : m.length > 1 ? u > .14 && u < .76 : u > .35 && u < .6;
    h.style.opacity = m.length > 1 && u > .86 ? 0 : 1; h.classList.toggle('baja', baja); h.style.transform = `translate(${mix(a[0], b[0], v)}px, ${mix(a[1], b[1], v)}px) scale(${baja ? .9 : 1.08})`;
  },
};
