// Dudas y herejes. Solo cuenta si se activa «Pueden perder la fe»; apagado, la fe nunca baja de FE_MIN.
(function (G) {
  'use strict';
  const { A, FE_MIN, TRIBUS } = G, d2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2, ref = a => ({ id: a.id, nom: a.nom, t: a.t });
  const CAE = 0.12, VUELVE = 0.4; // se vuelve hereje por debajo de CAE y solo regresa por encima de VUELVE
  // Cuánto asombra cada milagro a quienes lo ven, y cómo lo cuentan. Los que hacen daño alejan
  const SENAL = { premiar: [0.45, 'sintió tu premio', 2.5], lluvia: [0.35, 'vio caer la lluvia'], brote: [0.4, 'vio brotar plantas de la nada'], dorado: [0.45, 'vio nacer un árbol dorado'], alma: [0.3, 'vio aparecer a alguien de la nada'], rayo: [0.3, 'vio caer un rayo'], lobos: [-0.12], peste: [-0.15], meteoro: [-0.15, '', 11] };
  Object.assign(G.Mundo.prototype, {
    piso() { return this.dudas ? 0 : FE_MIN; },
    permitirDudas(si) {
      this.dudas = si; if (si) return; // al apagarlo todos vuelven a creer
      for (const a of this.gente) { a.hereje = false; a.culpas = {}; a.fe = Math.max(FE_MIN, a.fe); }
    },
    // Baja la fe y recuerda por qué, para contar después la causa que más pesó
    dudar(a, n, k, q) { if (!this.dudas || a.muerto) return; const v = Math.min(a.fe, n * (this.testigo(a) ? 0.25 : 1)); a.fe -= v; const c = a.culpas = a.culpas || {}, e = c[k] = c[k] || { n: 0, q: null }; e.n += v; if (q) e.q = ref(q); },
    // Quien vio un milagro resiste la duda unos días y convence a los demás
    testigo(a) { return (a.vio || 0) > this.tick; },
    vivirFe(a) {
      if (!this.dudas) return;
      this.dudar(a, 0.0003, 'olvido'); if (a.e < 0.15) this.dudar(a, 0.0015, 'hambre'); if (a.mal > 0) this.dudar(a, 0.0015, 'peste');
      if ((this.tick + a.id) % 5 === 0 && !a.cria) for (const b of [a.al, a.ri]) {
        if (!b || b.muerto || b.cria || d2(a, b) > 9) continue;
        if (this.testigo(b) && !b.hereje && a.fe < 0.7) { a.fe += 0.025; a.guia = ref(b); a.guiaT = this.tick; }
        else if (b.hereje && !a.hereje) this.dudar(a, 0.015 * (1.1 - a.fe), 'charla', b);
        else if (a.hereje && b.fe > 0.7 && b.oficio !== 'fe') a.fe += 0.003; // quien cree de verdad también convence, pero le cuesta más
        else if (b.oficio === 'fe' && !b.hereje && a.fe < 0.7) { a.fe += 0.03; a.guia = ref(b); a.guiaT = this.tick; }
      }
      for (const k in a.culpas) a.culpas[k].n *= 0.998;
      if (!a.hereje && !a.cria && a.fe < CAE) this.caer(a); else if (a.hereje && a.fe > VUELVE) this.volver(a);
    },
    caer(a) {
      a.hereje = true; if (a.oficio === 'fe') { a.oficio = ''; a.prac.fe = 0; }
      const [k, e] = Object.entries(a.culpas || {}).sort((x, y) => y[1].n - x[1].n)[0] || ['olvido', {}];
      if (k === 'charla') this.contar('fe', '{0} convenció a {1} de que nadie los mira desde el cielo.', [e.q, a], a.x, a.y);
      else if (k === 'muerte') this.contar('fe', '{0} vio morir a {1} y dejó de creer en ti.', [a, e.q]);
      else this.contar('fe', { hambre: '{0} pasó hambre y dejó de creer en ti.', peste: '{0} se enfermó de peste y dejó de creer en ti.', ley: '{0} se cansó de tus castigos y dejó de creer en ti.', desastre: '{0} te culpó de una desgracia y dejó de creer en ti.' }[k] || '{0} se fue olvidando de ti y dejó de creer.', [a]);
      this.hito('her' + a.t, `${a.nom} es la primera persona de ${TRIBUS[a.t].nombre} que deja de creer en ti.`, a.t);
      const L = this.gente.filter(b => b.t === a.t && !b.cria); if (L.length > 9 && L.filter(b => b.hereje).length > L.length * 0.35) this.hito(`cis${a.t}-${this.dia / 6 | 0}`, `Más de un tercio de ${TRIBUS[a.t].nombre} ya no cree en ti.`, a.t);
    },
    volver(a, senal) {
      a.hereje = false; a.culpas = {};
      if (senal) this.contar('fe', `{0} ${senal} y volvió a creer en ti.`, [a]); else if (a.guia && this.tick - a.guiaT < 100) this.contar('fe', '{0} le devolvió la fe a {1}.', [a.guia, a], a.x, a.y); else this.contar('fe', '{0} volvió a creer en ti.', [a]);
    },
    asombro(k, x, y) {
      const s = SENAL[k]; if (!this.dudas || !s) return;
      for (const a of this.cercanos(x, y, s[2] || 8)) { if (a.muerto) continue; if (s[0] < 0) { this.dudar(a, -s[0], 'desastre'); continue; } a.fe = Math.min(1, a.fe + s[0]); a.vio = this.tick + 1200; if (a.hereje && a.fe > VUELVE) this.volver(a, s[1]); }
    },
    duelo(a, causa) { if (this.dudas && causa !== 'vejez') for (const b of this.cercanos(a.x, a.y, 5)) if (b !== a && b.t === a.t) this.dudar(b, 0.04, 'muerte', a); },
    herejes(t) { return this.gente.reduce((n, a) => n + (a.t === t && a.hereje ? 1 : 0), 0); },
  });
})(globalThis.DIOS);
