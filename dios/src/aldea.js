// Aldeas: bienes, casas, trueque, épocas, nombres e historias. Amplía Mundo; no sabe nada de gráficos.
(function (G) {
  'use strict';
  const { N, DIA, A, TRIBUS, GENES } = G, M = G.Mundo.prototype, BIENES = ['baya', 'trigo', 'madera', 'piedra'];
  const UN = { baya: 'bayas', trigo: 'trigo', madera: 'madera', piedra: 'piedra' }, EL = { baya: 'las bayas', trigo: 'el trigo', madera: 'la madera', piedra: 'la piedra' }, LO = { baya: 'las', trigo: 'lo', madera: 'la', piedra: 'la' };
  const PARTICIPIO = { baya: 'cambiadas', trigo: 'cambiado', madera: 'cambiada', piedra: 'cambiada' };
  // Cada época se alcanza con lo que la tribu hace de verdad, y cambia sus reglas y su aspecto
  const EPOCAS = [
    { t: 'Vagabundos', d: 'Viven de lo que encuentran.', p: {} },
    { t: 'Agricultores', d: 'Sus cultivos crecen más rápido y nacen los oficios.', p: { cosechas: 30, casas: 2 } },
    { t: 'Artesanos', d: 'Tienen herramientas: recolectan el doble y amplían casas.', p: { cosechas: 80, casas: 4, materiales: 150 } },
    { t: 'Mercaderes', d: 'Cargan más y abren un mercado.', p: { casas: 6, trueques: 80 } },
    { t: 'Gran aldea', d: 'Casas altas, pozo y vidas más largas.', p: { casas: 8, trueques: 150, cosechas: 300 } },
  ];
  // Oficios: cada uno se dedica a aquello en lo que destaca frente a su tribu, no a lo que más se hace en general
  const OFICIOS = {
    cultivo: { t: 'Cultivo', de: 'cultivar la tierra', d: 'cosecha más', k: 'sembrar' },
    recoleccion: { t: 'Leña y piedra', de: 'juntar leña y piedra', d: 'junta más de una vez', k: 'recolectar' },
    construccion: { t: 'Construcción', de: 'construir casas', d: 'gasta menos madera', k: 'construir' },
    comercio: { t: 'Comercio', de: 'hacer trueques', d: 'carga más y gana más en cada trato', k: 'trocar' },
    fe: { t: 'Sacerdocio', de: 'rezar', d: 'su rezo te da el doble de poder y contagia fe', k: 'rezar' },
    guardia: { t: 'Guardia', de: 'pelear', d: 'golpea más fuerte a los lobos', k: 'pelear' },
    robo: { t: 'Robo', de: 'robar', d: 'casi nunca lo descubren', k: 'robar' },
    cuidados: { t: 'Cuidados', de: 'cuidar a los demás', d: 'cura a quien alimenta', k: 'compartir' },
  }, OFS = Object.keys(OFICIOS), DEQUE = {}; for (const o of OFS) DEQUE[OFICIOS[o].k] = o;
  // Satisfacción de ejercer el propio oficio: más alta en lo que se hace pocas veces
  const GUSTO = { cultivo: 0.3, recoleccion: 0.12, construccion: 0.5, comercio: 0.3, fe: 0.5, guardia: 0, robo: 0.15, cuidados: 0 };
  const QUEMIDE = { cosechas: 'cosechas', casas: 'casas', materiales: 'materiales', trueques: 'trueques' };
  const APODOS = { sembrar: 'Manos de Trigo', construir: 'Techo Firme', trocar: 'Buen Trato', rezar: 'Voz del Cielo', pelear: 'Colmillo', robar: 'Dedos Largos', compartir: 'Mano Abierta', recolectar: 'Brazos de Roble' };
  const SIL = 'a e i o u na ra mi ko lu sa te no ri ma ke lo ti pa ne shi yu bo du fe ga ja vi zu ño'.split(' ');
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x, d2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2, suma = b => b.baya + b.trigo + b.madera + b.piedra, vacio = () => ({ baya: 0, trigo: 0, madera: 0, piedra: 0 });

  Object.assign(M, {
    fundar() {
      const r = this.rnd; this.nodos = []; this.casas = []; this.suelto = []; this.historias = []; this.difuntos = []; this.epoca = [0, 0];
      this.lengua = [0, 1].map(() => { const L = SIL.slice(); while (L.length > 12) L.splice(r() * L.length | 0, 1); return L; });
      // Los bosques abundan en un lado y la piedra en el otro: a las dos tribus les conviene el trueque
      for (let i = 0; i < 6000 && this.nodos.length < 84; i++) {
        const x = 3 + r() * (N - 6), y = 3 + r() * (N - 6), oeste = x < N / 2, k = r() < (oeste ? 0.75 : 0.25) ? 'madera' : 'piedra';
        if (this.alt(x, y) < 0.4 || this.totem.some(t => d2(t, { x, y }) < 20) || this.nodos.some(q => d2(q, { x, y }) < 5) || this.planta(x, y, 1)) continue;
        this.nodos.push({ x, y, k, n: 4 });
      }
    },
    // ---- Nombres: la lengua de cada tribu cambia con las generaciones y cada cual elige el suyo al hacerse mayor
    nombrar(a) {
      const r = this.rnd, L = this.lengua[a.t]; if (r() < 0.06) L[r() * L.length | 0] = SIL[r() * SIL.length | 0];
      let s = ''; for (let v = 0; v < 12; v++) { s = ''; const n = 2 + (r() * 2 | 0); for (let i = 0; i < n; i++) { let q = L[r() * L.length | 0]; if (i && q.length < 2) q = L[r() * L.length | 0]; s += q; } if (s.length > 2 && !this.gente.some(b => b.nom && b.nom.toLowerCase() === s)) break; }
      const viejo = a.nom; a.nom = s[0].toUpperCase() + s.slice(1); a.cria = false; return viejo;
    },
    alma(a) { if (!a.bolsa) Object.assign(a, { bolsa: vacio(), vida: [], obra: {}, socios: {}, casa: null, compra: null, apodo: '' }); if (!a.prac) Object.assign(a, { prac: {}, oficio: a.oficio || '', maestro: a.maestro || null, cambio: 0 }); return a; },
    obrar(a, k) { a.obra[k] = (a.obra[k] || 0) + 1; const o = DEQUE[k]; a.prac[o] = (a.prac[o] || 0) + 1; if (o === a.oficio) a.r += GUSTO[o]; },
    // Las crías aprenden algo mirando a su familia, así que los oficios suelen pasar de una generación a otra
    heredar(h, p) { for (const o in p.prac) h.prac[o] = p.prac[o] * 0.4; h.maestro = { id: p.id, nom: p.nom, t: p.t, of: p.oficio }; if (p.hereje) h.fe = 0.25; },
    // Media y desviación de cada práctica en la tribu
    medirCostumbre() { this.costumbre = [0, 1].map(t => { const L = this.gente.filter(a => a.t === t && !a.cria), n = L.length || 1, R = {}; for (const o of OFS) { let s = 0, q = 0; for (const a of L) { const v = a.prac[o] || 0; s += v; q += v * v; } s /= n; R[o] = [s, Math.sqrt(Math.max(0, q / n - s * s))]; } return R; }); },
    ejercer(a) {
      if ((this.tick + a.id) % 25) return; for (const o in a.prac) a.prac[o] *= 0.94;
      if (a.cria || this.epoca[a.t] < 1 || a.edad < 300 || this.tick < (a.cambio || 0)) return;
      const M = this.costumbre[a.t], z = o => ((a.prac[o] || 0) - M[o][0]) / (M[o][1] + 0.5); let m = '', v = 0.6; for (const o of OFS) if ((a.prac[o] || 0) > 0.9 && z(o) > v) { v = z(o); m = o; }
      if (!m || m === a.oficio || a.oficio && v < z(a.oficio) + 0.8) return;
      const antes = a.oficio, q = a.maestro; a.oficio = m; a.cambio = this.tick + 250;
      if (!antes && q && q.of === m) this.contar('oficio', `{0} siguió el oficio de {1}: ahora vive de ${OFICIOS[m].de}.`, [a, q]); else this.contar('oficio', antes ? `{0} dejó de ${OFICIOS[antes].de}: ahora vive de ${OFICIOS[m].de}.` : `{0} encontró su oficio: vive de ${OFICIOS[m].de}.`, [a]);
    },
    // txt usa {0}, {1}... para las personas de q
    contar(tipo, txt, q, x, y, privado) {
      const ya = this.historias.slice(-25).find(h => h.txt === txt && h.q.length === q.length && h.q.every((b, i) => b.id === q[i].id)); if (ya) return ya; // no repetir lo mismo seguido
      const h = { n: this.ids++, d: this.dia, h: (this.tick % DIA / DIA * 24 + 6) % 24 | 0, k: tipo, txt, q: q.map(a => ({ id: a.id, nom: a.nom, t: a.t })) };
      for (const a of q) if (a.vida) { a.vida.push(h); if (a.vida.length > 14) a.vida.shift(); }
      if (!privado) { this.historias.push(h); if (this.historias.length > 150) this.historias.shift(); }
      if (!privado) this.fx.push({ k: 'dicho', x: x ?? q[0].x, y: y ?? q[0].y, h }); return h;
    },
    // ---- Bolsa y pérdidas
    cupo(a) { return (this.epoca[a.t] >= 3 ? 9 : 6) + (a.oficio === 'comercio' ? 3 : 0); },
    dejar(a, b, x = a.x, y = a.y) { this.suelto.push({ x, y, b, de: a.id, nom: a.nom, n: 900, t: this.tick }); if (this.suelto.length > 80) this.suelto.shift(); },
    // motivo: frase que sigue a «perdió…»
    perder(a, b, motivo, aSuelo) {
      if (!a.bolsa[b]) return; a.bolsa[b]--; a.r -= 0.15; if (aSuelo) this.dejar(a, b);
      const c = a.compra; if (c && c.b === b) { this.contar('perdida', `De camino a casa, {0} perdió ${EL[b]} que le cambió a {1}: ${motivo}.`, [a, c.de]); a.compra = null; } else this.contar('perdida', `{0} perdió ${EL[b]} que llevaba: ${motivo}.`, [a]);
    },
    algo(a) { const c = a.compra; if (c && a.bolsa[c.b]) return c.b; const L = BIENES.filter(b => a.bolsa[b]); return L.length ? L[this.rnd() * L.length | 0] : null; },
    percances(a) {
      const n = suma(a.bolsa); if (!n) return; const r = this.rnd(), b = this.algo(a);
      if (a.act < 8) { const h = this.alt(a.x, a.y); if (h < 0.22 && r < 0.006) return this.perder(a, b, 'resbaló en la orilla y se lo llevó el agua'); if (n >= 4 && r < 0.0016) return this.perder(a, b, 'tropezó por ir con demasiado peso', true); if (this.noche && a.dT > 12 && !a.enCasa && r < 0.0012) return this.perder(a, b, 'se le cayó en la oscuridad', true); }
      if (a.bolsa.trigo && r < 0.008 && this.lluvias.some(l => d2(l, a) < 64)) this.perder(a, 'trigo', 'la lluvia lo echó a perder');
    },
// Robar es una decisión, no un accidente: por eso un mandamiento puede quitarles la costumbre
    robar(a) {
      const b = a.presa, x = b && !b.muerto && this.algo(b); if (!x || suma(a.bolsa) >= this.cupo(a)) { a.hizo = false; return; }
      a.rumbo = Math.atan2(b.y - a.y, b.x - a.x); a.manos = this.tick + 90; this.obrar(a, 'robar');
      if (this.rnd() < (b.act === A.DESCANSAR || this.noche ? 0.2 : 0.45) * (a.oficio === 'robo' ? 0.35 : 1)) { a.r -= 0.25; a.hp = Math.max(0.05, a.hp - 0.05); this.contar('robo', `{1} intentó robarle ${UN[x]} a {0}, pero {0} se dio cuenta.`, [b, a], a.x, a.y, this.rnd() < 0.8); return; }
      b.bolsa[x]--; a.r += 0.16 / (1 + a.bolsa[x]); a.bolsa[x]++; b.r -= 0.3; this.cuenta[a.t].robos++; const c = b.compra;
      if (c && c.b === x && c.de.id !== a.id) this.contar('robo', `{0} volvía a casa con ${EL[x]} que le cambió a {2}, pero {1} se ${LO[x]} robó.`, [b, a, c.de]); else this.contar('robo', `{1} le robó ${UN[x]} a {0}.`, [b, a], a.x, a.y, this.rnd() < 0.5); if (c && c.b === x) b.compra = null;
    },
    // ---- Trueque: cada cual da lo que le sobra y recibe lo que le falta. Como ambos deben ganar,
    // deshacer un trato nunca conviene: así no pueden ganar recompensa cambiando lo mismo sin parar
    trato(a, b) {
      if (!b || b.muerto || a.cria || b.cria || (a.pausa || 0) > this.tick || (b.pausa || 0) > this.tick) return null; let m = null, g = 0.05;
      for (const x of BIENES) if (a.bolsa[x]) for (const y of BIENES) if (x !== y && b.bolsa[y]) { const u = 1 / (1 + a.bolsa[y]) - 1 / a.bolsa[x], v = 1 / (1 + b.bolsa[x]) - 1 / b.bolsa[y], q = Math.min(u, v); if (q > g) { g = q; m = { x, y, u, v, b }; } }
      return m;
    },
    trocar(a) {
      const q = this.trato(a, a.socio); if (!q) { a.hizo = false; return; } a.pausa = q.b.pausa = this.tick + 20; const b = q.b, otra = a.t !== b.t; a.rumbo = Math.atan2(b.y - a.y, b.x - a.x);
      a.bolsa[q.x]--; a.bolsa[q.y]++; b.bolsa[q.y]--; b.bolsa[q.x]++; const extra = otra ? 0.25 : 0; a.r += 0.2 + q.u * 0.6 + extra + (a.oficio === 'comercio' ? 0.15 : 0); b.r += 0.2 + q.v * 0.6 + extra + (b.oficio === 'comercio' ? 0.15 : 0); this.cuenta[a.t].trueques++; if (otra) this.cuenta[b.t].trueques++; this.obrar(a, 'trocar'); this.obrar(b, 'trocar');
      const ref = p => ({ id: p.id, nom: p.nom, t: p.t }); a.compra = { b: q.y, de: ref(b) }; b.compra = { b: q.x, de: ref(a) }; this.fx.push({ k: 'don', x: a.x, y: a.y });
      const n = a.socios[b.id] = (a.socios[b.id] || 0) + 1; b.socios[a.id] = n; this.contar('trueque', `{0} le cambió ${UN[q.x]} a {1} por ${UN[q.y]}${otra ? ', aunque son de tribus distintas' : ''}.`, [a, b]);
      if (n === 3) this.contar('amistad', `{0} y {1} ya se tienen confianza: es su tercer trato.`, [a, b]); if (otra) this.hito('com', `${a.nom} y ${b.nom} abren el comercio entre las dos tribus.`, a.t);
    },
    // ---- Casas
    almacen(a, b) { return a.bolsa[b] + (a.enCasa ? a.casaRef.alm[b] : 0); },
    nivelMax(t) { return this.epoca[t] >= 4 ? 3 : this.epoca[t] >= 2 ? 2 : 1; },
    obraPosible(a) {
      const llena = a.casaRef && a.casaRef.hab > 3; // con la casa llena, alguien se muda y levanta otra
      if (a.casaRef && !(llena && !a.enCasa)) { const c = a.casaRef; return a.enCasa && c.n < this.nivelMax(a.t) && this.almacen(a, 'madera') >= 4 && this.almacen(a, 'piedra') >= 2; }
      if (a.cria || a.bolsa.madera < 2 || a.bolsa.piedra < 1 || a.dT < 4.5 || a.dT > 19 || this.alt(a.x, a.y) < 0.3) return false;
      const T = this.totem[a.t]; if (d2(a, { x: T.x - 4.2, y: T.y + 0.6 }) < 7.5 || d2(a, { x: T.x + 3.9, y: T.y + 0.4 }) < 5) return false; // sitio del mercado y del pozo
      return !this.casas.some(c => d2(c, a) < 9) && !this.nodos.some(c => d2(c, a) < 2.2);
    },
    gastar(a, b, n) { const q = Math.min(n, a.bolsa[b]); a.bolsa[b] -= q; if (n > q) a.casaRef.alm[b] -= n - q; },
    construir(a) {
      if (!this.obraPosible(a)) { a.hizo = false; return; } this.obrar(a, 'construir'); const ahorro = a.oficio === 'construccion' ? 1 : 0; a.bolsa.madera += ahorro; a.r += ahorro * 0.4; this.fx.push({ k: 'vida', x: a.x, y: a.y });
      if (a.casaRef && a.enCasa) { const c = a.casaRef; this.gastar(a, 'madera', 4); this.gastar(a, 'piedra', 2); c.n++; a.r += 1; this.contar('casa', c.n === 3 ? '{0} levantó otro piso en su casa.' : '{0} amplió su casa.', [a]); return; }
      a.bolsa.madera -= 2; a.bolsa.piedra--; const c = { id: this.ids++, x: a.x, y: a.y, t: a.t, n: 1, de: a.nom, alm: vacio(), sola: 0 }; this.casas.push(c); a.casa = c.id; a.casaRef = c; a.enCasa = true; a.r += 1.8; this.plantas = this.plantas.filter(p => d2(p, c) > 1.4);
      this.contar('casa', '{0} construyó su casa.', [a]); this.hito('casa' + a.t, `${a.nom} levanta la primera casa de ${TRIBUS[a.t].nombre}.`, a.t); this.habitar();
    },
    // Reparte a quienes no tienen casa y deja caer las abandonadas
    habitar() {
      if (!this.costumbre) this.medirCostumbre();
      const ix = new Map(this.casas.map(c => [c.id, c])); for (const c of this.casas) c.hab = 0;
      for (const a of this.gente) { a.casaRef = ix.get(a.casa) || null; if (!a.casaRef) a.casa = null; else a.casaRef.hab++; }
      for (const a of this.gente) if (!a.casa) { let m = null, d = 120; for (const c of this.casas) if (c.t === a.t && c.hab < 2 + c.n) { const q = d2(a, c); if (q < d) { d = q; m = c; } } if (m) { a.casa = m.id; a.casaRef = m; m.hab++; } }
      for (const c of this.casas) { c.sola = c.hab ? 0 : c.sola + 25; if (this.alt(c.x, c.y) < 0.05) c.fin = 1; if (c.sola > 1500) c.fin = 1; }
      if (this.casas.some(c => c.fin)) this.derribar(c => c.fin);
    },
    derribar(f, causa) { const L = this.casas.filter(f); if (!L.length) return; this.casas = this.casas.filter(c => !L.includes(c)); for (const a of this.gente) if (L.includes(a.casaRef)) { if (causa) { a.r -= 0.5; this.contar('perdida', `{0} se quedó sin casa: ${causa}.`, [a]); } a.casa = null; a.casaRef = null; a.enCasa = false; } },
    // ---- Lo que ve y puede hacer cada persona en la aldea (entradas 45 en adelante)
    mirarAldea(a, o, m) {
      let md = null, pd = null, dm = 400, dp = 400, cd = null, dc = 2.6; for (const q of this.nodos) { if (q.n < 1) continue; const d = d2(q, a); if (q.k === 'madera') { if (d < dm) { dm = d; md = q; } } else if (d < dp) { dp = d; pd = q; } }
      const pon = (i, b, d, R) => { if (!b) return; d = Math.sqrt(d) + 1e-4; o[i] = (b.x - a.x) / d; o[i + 1] = (b.y - a.y) / d; o[i + 2] = Math.max(0, 1 - d / R); }; pon(45, md, dm, 20); pon(48, pd, dp, 20);
      const c = a.casaRef, h = c ? d2(c, a) : 0; a.enCasa = !!c && h < 5; if (c) { pon(51, c, h, 40); o[60] = 1; } o[54] = +a.enCasa;
      const n = suma(a.bolsa), cabe = n < this.cupo(a); BIENES.forEach((b, i) => { o[55 + i] = Math.min(1, a.bolsa[b] / 3); }); o[59] = n / this.cupo(a);
      a.nodo = cabe ? (dm < 3.2 && (dm < dp || a.bolsa.madera <= a.bolsa.piedra || dp >= 3.2) ? md : dp < 3.2 ? pd : null) : null; if (a.nodo) { o[61] = 1; m |= 1 << A.RECOLECTAR; }
      a.socio = this.trato(a, a.al && d2(a.al, a) < 9 ? a.al : null) ? a.al : this.trato(a, a.ri && d2(a.ri, a) < 9 ? a.ri : null) ? a.ri : null; if (a.socio) { o[62] = 1; m |= 1 << A.INTERCAMBIAR; }
      if (a.hereje) m &= ~(1 << A.REZAR);
      if (a.oficio) o[66 + OFS.indexOf(a.oficio)] = 1; // sabe su oficio: así el cerebro puede aprender a especializarse
      a.presa = null; if (cabe && !a.cria && (a.manos || 0) <= this.tick) for (const b of [a.ri, a.al]) if (b && !b.muerto && !b.cria && d2(b, a) < 6 && suma(b.bolsa)) { a.presa = b; o[65] = 1; m |= 1 << A.ROBAR; break; }
      if (this.obraPosible(a)) { o[63] = 1; m |= 1 << A.CONSTRUIR; }
      if (cabe) for (const p of this.plantas) if (!p.o && p.f > 0.7) { const d = d2(p, a) * (p.v ? 0.5 : 1); if (d < dc) { dc = d; cd = p; } } a.mies = cd; if (cd) { o[64] = 1; m |= 1 << A.COSECHAR; }
      if (!(m >> A.COMER & 1) && a.e < 0.8 && (a.bolsa.trigo || a.bolsa.baya)) m |= 1 << A.COMER; return m;
    },
    actuarAldea(a, k) {
      const mira = b => { a.rumbo = Math.atan2(b.y - a.y, b.x - a.x); }, C = this.cuenta[a.t];
      if (k === A.RECOLECTAR) { const q = a.nodo; if (!q || q.n < 1) { a.hizo = false; return; } mira(q); const of = a.oficio === 'recoleccion', n = Math.min((this.epoca[a.t] >= 2 ? 2 : 1) + of, q.n | 0, this.cupo(a) - suma(a.bolsa)); q.n -= n; a.r += (of ? 0.38 : 0.28) / (1 + a.bolsa[q.k]); a.bolsa[q.k] += n; a.e -= 0.004; C.materiales += n; this.obrar(a, 'recolectar'); return; }
      if (k === A.COSECHAR) { const p = a.mies; if (!p || p.f < 0.7) { a.hizo = false; return; } mira(p); const b = p.v ? 'trigo' : 'baya', of = a.oficio === 'cultivo', n = Math.min((p.v ? 2 : 1) + of, this.cupo(a) - suma(a.bolsa)); p.f = 0; a.r += (of ? 0.38 : 0.28) / (1 + a.bolsa[b]); a.bolsa[b] += n; if (p.v) { C.cosechas++; this.obrar(a, 'sembrar'); this.hito('cos' + a.t, `${a.nom} recoge la primera cosecha de ${TRIBUS[a.t].nombre}.`, a.t); } return; }
      if (k === A.INTERCAMBIAR) return this.trocar(a);
      if (k === A.ROBAR) return this.robar(a);
      if (k === A.CONSTRUIR) return this.construir(a);
    },
    comerBolsa(a) { const b = a.bolsa.trigo ? 'trigo' : a.bolsa.baya ? 'baya' : null; if (!b) return false; a.bolsa[b]--; const g = Math.min(1 - a.e, 0.3); a.e += g; a.r += g * 2.5; if (a.compra && a.compra.b === b) { this.contar('comida', `{0} se comió por el camino ${EL[b]} que le cambió a {1}.`, [a, a.compra.de]); a.compra = null; } return true; },
    vivirAldea(a) {
      this.percances(a); this.ejercer(a);
      if (a.enCasa) {
        const c = a.casaRef, s = c.alm; if (a.compra && a.bolsa[a.compra.b]) this.contar('hogar', `{0} llegó a casa con ${EL[a.compra.b]} que le cambió a {1}.`, [a, a.compra.de]); a.compra = null;
        for (const b of BIENES) while (a.bolsa[b] && s[b] < 20) { a.r += 0.22 / (1 + s[b] / 5); a.bolsa[b]--; s[b]++; }
        if (a.e < 0.45) { const b = s.trigo ? 'trigo' : s.baya ? 'baya' : null; if (b) { s[b]--; const g = Math.min(1 - a.e, 0.3); a.e += g; a.r += g * 2.5; } }
      }
      if (suma(a.bolsa) < this.cupo(a)) for (let i = 0; i < this.suelto.length; i++) { const q = this.suelto[i]; if (q.de === a.id && this.tick - q.t < 150 || d2(q, a) > 1.4) continue; this.suelto.splice(i, 1); a.bolsa[q.b]++; a.r += 0.15; this.contar('hallazgo', q.de === a.id ? `{0} recuperó ${EL[q.b]} que había perdido.` : `{0} encontró ${EL[q.b]} que había perdido {1}.`, q.de === a.id ? [a] : [a, { id: q.de, nom: q.nom, t: q.pt ?? a.t }]); break; }
      if (a.cria && a.edad >= 250) { const v = this.nombrar(a); this.contar('nombre', `La ${v[0].toLowerCase() + v.slice(1)} ya es mayor y eligió llamarse {0}.`, [a]); }
      if (!a.apodo && a.edad > 450 && a.edad % 50 === 0) { const [k, n] = Object.entries(a.obra).sort((x, y) => y[1] - x[1])[0] || []; if (n >= 6) { a.apodo = APODOS[k]; this.contar('nombre', `{0} ahora se hace llamar ${a.nom} ${a.apodo}.`, [a]); } }
    },
    enterrar(a, causa) {
      this.duelo(a, causa);
      for (const b of BIENES) for (let i = 0; i < a.bolsa[b]; i++) this.dejar(a, b, a.x + (this.rnd() - 0.5), a.y + (this.rnd() - 0.5));
      this.contar('muerte', `{0} murió${a.compra ? ` antes de llegar a casa con ${EL[a.compra.b]}` : ''}. Causa: ${causa}.`, [a]);
      this.difuntos.push({ id: a.id, t: a.t, nom: a.nom, apodo: a.apodo, oficio: a.oficio, hereje: a.hereje, gen: a.gen, edad: a.edad, hijos: a.hijos, e: a.e, hp: 0, fe: a.fe, g: a.g, mal: 0, muerto: causa, vida: a.vida, bolsa: vacio(), x: a.x, y: a.y }); if (this.difuntos.length > 80) this.difuntos.shift();
    },
    naturalezaAldea() {
      for (const q of this.nodos) q.n = Math.min(4, q.n + 0.005); if (this.nodos.some(q => this.alt(q.x, q.y) < 0.03)) this.nodos = this.nodos.filter(q => this.alt(q.x, q.y) >= 0.03);
      if (this.suelto.length) { for (const q of this.suelto) q.n--; this.suelto = this.suelto.filter(q => q.n > 0); }
      if (this.tick % 25) return; this.medirCostumbre(); this.habitar(); for (let t = 0; t < 2; t++) { const e = this.epoca[t], s = EPOCAS[e + 1]; if (s && Object.keys(s.p).every(k => this.avance(t, k) >= s.p[k])) { this.epoca[t]++; this.escribir(`${TRIBUS[t].nombre} entra en una nueva época: ${s.t}. ${s.d}`, t); this.fx.push({ k: 'epoca', x: this.totem[t].x, y: this.totem[t].y }); } }
    },
    avance(t, k) { return k === 'casas' ? this.casas.filter(c => c.t === t).length : this.cuenta[t][k]; },
    persona(id) { return this.gente.find(a => a.id === id) || this.difuntos.find(a => a.id === id) || null; },
    sumaBolsa: suma,
  });
  // Parte una historia en textos y personas, para poder mostrar cada nombre como enlace
  G.trozos = h => h.txt.split(/(\{\d\})/).filter(Boolean).map((p, i, L) => { const q = /^\{(\d)\}$/.exec(p); if (!q) return p; const a = h.q[q[1]], cria = a.nom.startsWith('Cría de '); return { id: a.id, t: a.t, nom: cria ? (i || L[0] !== p ? 'la cría de ' : 'La cría de ') + a.nom.slice(8) : a.nom }; });
  G.relato = h => G.trozos(h).map(p => p.nom || p).join('');
  Object.assign(G, { BIENES, UN, EPOCAS, QUEMIDE, OFICIOS });
})(globalThis.DIOS = globalThis.DIOS || {});
