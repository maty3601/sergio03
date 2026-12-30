// Partida: guardado, reglas, puntuación y bucle. Las pantallas están en pantallas.js.
'use strict';
const $ = s => document.querySelector(s), LL = 'puntada-a-puntada';
const NUEVA = { oro: 120, rep: 0, dia: 0, hechos: [], coleccion: [], tengo: {}, album: [], ultimo: null, enc: null, visto: {}, aj: { musica: 6, sonido: 8, ayuda: false, vibra: true, maquina: 0 } };
let S = JSON.parse(JSON.stringify(NUEVA));
try { const g = JSON.parse(localStorage.getItem(LL)); if (g) S = { ...S, ...g, aj: { ...S.aj, ...g.aj } }; } catch (e) { /* guardado ilegible: se empieza de cero */ }
// partidas de la 1.0: los vestidos aún no tenían talle
for (const d of [S.ultimo, S.libre, S.enc && S.enc.d, S.espera && S.espera.d, ...S.album.map(a => a.d)]) if (d && !d.talle) d.talle = 'natural';
const guardar = () => { try { localStorage.setItem(LL, JSON.stringify(S)); } catch (e) { S.album.splice(0, 5); } };
const vibra = n => { if (S.aj.vibra && navigator.vibrate) navigator.vibrate(n); };

const nivel = () => NIVELES.filter(n => S.rep >= n[0]).length;
const tengo = (c, k) => !CAT[c][k].p || !!S.tengo[c + '.' + k];
const mias = c => Object.keys(CAT[c]).filter(k => tengo(c, k));
const pedida = (c, k) => !!(S.enc && S.enc.cli && S.enc.cli.pide.some(p => p[0] === c && p[1] === k));
const alcance = (c, k) => nivel() >= CAT[c][k].niv || pedida(c, k);

/* ---------- Diseño y peticiones ---------- */
const DISENO = { escote: 'redondo', manga: 'corta', talle: 'natural', falda: 'a', largo: 'midi', tela: 'algodon', est: 'liso', c1: 'celeste', c2: 'blanco', cr: 'blanco', remates: [], adornos: [] };
const PARTES = ['escote', 'manga', 'talle', 'falda', 'largo', 'tela', 'est'];
function estilo(d) {
  const T = {}, suma = (e, n = 1) => { for (const k in e) T[k] = (T[k] || 0) + e[k] * n; };
  for (const c of PARTES) suma(CAT[c][d[c]].e);
  for (const r of d.remates) suma(CAT.remate[r].e);
  const n = {}; for (const a of d.adornos) n[a.k] = (n[a.k] || 0) + 1;
  for (const k in n) suma(CAT.adorno[k].e, Math.min(4, n[k]));   // llenar el vestido de botones no da más estilo
  return T;
}
const famColor = id => COLORES.find(c => c.id === id).fam;
/** De 0 a 1: cuánto cumple el diseño una petición. */
function cumple(p, d) {
  const [t, a, b] = p;
  if (t === 'estilo') return lim((estilo(d)[a] || 0) / b, 0, 1);
  if (t === 'color') return famColor(d.c1) === a || d.c1 === a ? 1 : 0;
  if (t === 'fam') return a.includes(famColor(d.c1)) ? 1 : 0;
  if (t === 'adorno') return lim(d.adornos.filter(x => x.k === a).length / b, 0, 1);
  if (t === 'remate') return d.remates.includes(a) ? 1 : 0;
  if (t === 'adornos') return lim((d.adornos.length + d.remates.length) / a, 0, 1);
  if (t === 'no') return 1 - cumple([a, b], d);
  if (t === 'si') return a === 'fam' ? cumple(['fam', b], d) : b.includes(d[a]) ? 1 : 0;
  return d[t] === a ? 1 : 0;
}
function textoPide(p, d) {
  const [t, a, b] = p;
  if (t === 'estilo') return `Estilo ${ESTILOS[a]} ${Math.min(b, Math.floor((estilo(d)[a] || 0) + .01))}/${b}`;
  if (t === 'color') return 'Color ' + ({ marron: 'marrón' }[a] || a);
  if (t === 'adorno') return `${b > 1 ? b + ' ' : ''}${{ bolsillo: 'bolsillos', broche: 'Broche' }[a] || CAT.adorno[a].n}`;
  if (t === 'adornos') return `${a} adornos o remates`;
  return { talle: 'Talle: ', remate: '', largo: 'Largo: ', est: 'Dibujo: ', tela: 'Tela: ', manga: 'Manga: ', falda: 'Falda: ', escote: 'Escote: ' }[t] + (t === 'remate' ? CAT[t][a].n : CAT[t][a].n.toLowerCase());
}
/** Vestido con nombre que forma este diseño, o nada. */
const famoso = d => FAMOSOS.find(f => Object.keys(f.si).every(k => k === 'remate' ? f.si[k].some(r => d.remates.includes(r)) : f.si[k].includes(d[k])));

/* ---------- Clientes ---------- */
function siguiente() {
  const h = CLIENTES.find(c => !S.hechos.includes(c.id)); if (h) return h;
  const u = a => a[Math.floor(Math.random() * a.length)], [motivo, frase, estilos] = u(AZAR.motivos), e = u(estilos), N = nivel();
  const otra = u([() => ['largo', u(mias('largo'))], () => ['est', u(mias('est'))], () => ['tela', u(mias('tela'))], () => ['falda', u(mias('falda'))], () => ['manga', u(mias('manga'))], () => ['escote', u(mias('escote'))]])();
  const mala = u(['rojo', 'verde', 'azul', 'rosa', 'morado', 'negro', 'amarillo']), art = u([`Y nada de ${mala}, que me trae mala suerte.`, `El ${mala}, ni verlo. Es una larga historia.`, `Mi ex iba siempre de ${mala}. Usted verá.`]);
  return { id: 'azar', n: u(AZAR.nombres), of: u(AZAR.oficios), piel: Math.floor(Math.random() * 5), pelo: [u(['mono', 'corto', 'rizos', 'melena', 'trenza']), u(['#2B1B18', '#5A3423', '#C4552B', '#D8A34C', '#8E8892', '#1E1A22'])], cara: { gafas: +(Math.random() < .3), pecas: +(Math.random() < .25), mayor: +(Math.random() < .3) },
    cuerpo: (w => [w + 14 + Math.floor(Math.random() * 6), w, w + 20 + Math.floor(Math.random() * 10)])(62 + Math.floor(Math.random() * 28)), trae: ['algodon', u(['liso', 'rayas', 'cuadros', 'lunares']), u(COLORES).id, 'blanco'], pago: 130 + N * 70 + Math.floor(Math.random() * 9) * 10, motivo, dice: frase.replace('{e}', ESTILOS[e]) + ' ' + art,
    pide: [['estilo', e, Math.min(8, 4 + Math.floor(N * .8))], otra], gusto: [['no', 'color', mala], `Le dije que ${mala} no.`] };
}
const ropa = c => ({ ...DISENO, tela: c.trae[0], est: c.trae[1], c1: c.trae[2], c2: c.trae[3], manga: c.trae[0] === 'lana' ? 'larga' : 'corta' });
function abrirEncargo() { S.dia++; const cli = siguiente(); S.enc = { cli, paso: 'saludo', med: null, notaMed: 1, d: { ...JSON.parse(JSON.stringify(DISENO)), c1: COLORES[(S.dia * 5) % 18].id }, z: null, metros: 0, meta: 0, costuras: [], corte: false }; guardar(); }

/* ---------- Costuras ---------- */
/** Niveles de la máquina: velocidad, cuánto se centra sola la tela, cuánto resbala y margen en píxeles (perfecto, nulo). */
const MAQUINA = [{ n: 'Fácil', vel: .58, iman: .3, ruido: .25, tol: [12, 44] }, { n: 'Normal', vel: .8, iman: .2, ruido: .6, tol: [9, 38] }, { n: 'Experta', vel: 1, iman: 0, ruido: 1, tol: [6, 32] }];
function costuras(d) {
  const L = [{ n: 'Costado', o: [[26, 520, 0]], largo: 1000 }, { n: 'Talle', o: [[44, 430, 1], [12, 170, 0]], largo: 1100 }];
  if (d.manga !== 'sin') L.push({ n: 'Manga', o: [[72, 640, .4], [16, 210, 2]], largo: 1200 });
  L.push({ n: 'Bajo', o: PLANA[d.falda] || d.falda === 'plisada' ? [[30, 700, 2]] : [[50, 520, 2], [20, 260, 1]], largo: 1300 }); return L;
}
const guia = (c, s0, s = Math.max(0, s0 - (c.recto || 0))) => c.o.reduce((v, [a, l, f]) => v + a * (Math.sin(s / l * 6.283 + f) - Math.sin(f)), 0);
const mediaCostura = e => e.costuras.length ? e.costuras.reduce((a, b) => a + b, 0) / e.costuras.length : 1;

/* ---------- Cuentas ---------- */
const costeAdornos = d => d.remates.reduce((s, r) => s + CAT.remate[r].m, 0) + d.adornos.reduce((s, a) => s + CAT.adorno[a.k].m, 0);
const coste = e => Math.round(e.metros * CAT.tela[e.d.tela].m + costeAdornos(e.d));
function evaluar(e) {
  const { cli, d } = e, pesos = cli.pide.map(p => cumple(p, d)), g = cumple(cli.gusto[0], d), positivo = cli.gusto[0][0] === 'si' && ['lola', 'marquesa'].includes(cli.id);
  const n = { estilo: (pesos.reduce((a, b) => a + b, 0) + g * .7) / (pesos.length + .7), medida: e.notaMed, costura: e.notaCorte === undefined ? mediaCostura(e) : mediaCostura(e) * .8 + e.notaCorte * .2 }, c = coste(e), ahorro = lim(1 - (e.metros - e.meta) / e.meta * 1.6, 0, 1);
  n.cuentas = c <= cli.pago ? .55 + .45 * ahorro : lim(.5 - (c - cli.pago) / cli.pago, 0, .5);
  const total = n.estilo * .46 + n.medida * .14 + n.costura * .26 + n.cuentas * .14, est = lim(Math.round(total * 5.1), 1, 5), propina = est === 5 ? Math.round(cli.pago * .2) : 0, paga = Math.round(cli.pago * [0, .35, .6, .85, 1, 1][est]);
  return { n, est, coste: c, paga, propina, gana: paga + propina - c, nota: g < .7 ? (positivo ? 'Le faltó algo de lo que me contó: vuelva a leer lo que le pedí.' : cli.gusto[1]) : positivo ? cli.gusto[1] : '' };
}
function cobrar(r) {
  const e = S.enc, antes = nivel(); S.oro = Math.max(0, S.oro + r.gana); S.rep += r.est; if (e.cli.id !== 'azar') S.hechos.push(e.cli.id);
  S.ultimo = e.d; S.album.push({ n: e.cli.n, m: e.cli.motivo, d: e.d, p: { piel: e.cli.piel, pelo: e.cli.pelo, cara: e.cli.cara }, c: e.cli.cuerpo, est: r.est }); if (S.album.length > 60) S.album.shift();
  const f = famoso(e.d); let nuevo = null; if (f && !S.coleccion.includes(f.id)) { S.coleccion.push(f.id); S.oro += 30; nuevo = f; }
  S.enc = null; guardar(); return { sube: nivel() > antes ? nivel() : 0, nuevo };
}
