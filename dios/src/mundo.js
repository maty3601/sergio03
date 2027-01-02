// Simulación de la isla. No sabe nada de gráficos: también corre en Node.
(function (G) {
  'use strict';
  const N = 72, DIA = 300, OBS = 74, GLOB = 6, TOPE = 60, RT = 6;
  const FE_MIN = 0.5; // nadie deja de creer: la fe puede crecer, pero nunca baja de aquí (salvo con «Pueden perder la fe»)
  const A = { DESCANSAR: 8, COMER: 9, DORADO: 10, ATACAR: 11, TRAICION: 12, COMPARTIR: 13, PLANTAR: 14, REZAR: 15, AMAR: 16, RECOLECTAR: 17, COSECHAR: 18, CONSTRUIR: 19, INTERCAMBIAR: 20, ROBAR: 21 }, NACC = 22;
  const DIR = [...Array(8)].map((_, i) => [Math.cos(i * Math.PI / 4), Math.sin(i * Math.PI / 4)]);
  const TRIBUS = [{ nombre: 'Brasa', gent: 'los Brasa', color: '#ff8230' }, { nombre: 'Marea', gent: 'los Marea', color: '#3f97f0' }];
  // Conductas que se pueden mandar o prohibir. ac: acción que la realiza; es: situación en que se está.
  const QUE = {
    rezar: { t: 'rezar', ac: [A.REZAR] }, compartir: { t: 'compartir su comida', ac: [A.COMPARTIR] },
    plantar: { t: 'plantar arbustos', ac: [A.PLANTAR] }, atacarRival: { t: 'atacar a la otra tribu', ac: [A.ATACAR], f: a => a.objRival },
    traicion: { t: 'atacar a los suyos', ac: [A.TRAICION] }, dorado: { t: 'comer del árbol dorado', ac: [A.DORADO] },
    robar: { t: 'robar', ac: [A.ROBAR] }, intercambiar: { t: 'hacer trueques', ac: [A.INTERCAMBIAR] }, comerciar: { t: 'hacer trueques con la otra tribu', ac: [A.INTERCAMBIAR], f: a => a.socio && a.socio.t !== a.t },
    cosechar: { t: 'cosechar', ac: [A.COSECHAR] }, recolectar: { t: 'recolectar madera y piedra', ac: [A.RECOLECTAR] }, construir: { t: 'construir casas', ac: [A.CONSTRUIR] }, casa: { t: 'estar en su casa', es: a => !!a.enCasa },
    comer: { t: 'comer', ac: [A.COMER, A.DORADO] }, amar: { t: 'tener hijos', ac: [A.AMAR] },
    descansar: { t: 'descansar', ac: [A.DESCANSAR] }, caminar: { t: 'caminar', ac: [0, 1, 2, 3, 4, 5, 6, 7] },
    juntos: { t: 'estar junto a los suyos', es: a => a.nAl >= 2 }, solo: { t: 'estar en soledad', es: a => a.nAl === 0 },
    totem: { t: 'estar junto a su tótem', es: a => a.dT < RT }, mezcla: { t: 'acercarse a la otra tribu', es: a => a.nRi > 0 },
  };
  const CUANDO = {
    siempre: { t: 'siempre', f: () => true }, dia: { t: 'de día', f: (a, m) => !m.noche }, noche: { t: 'de noche', f: (a, m) => m.noche },
    hambre: { t: 'con hambre', f: a => a.e < 0.4 }, saciado: { t: 'sin hambre', f: a => a.e > 0.65 },
    cerca: { t: 'junto al tótem', f: a => a.dT < RT }, lejos: { t: 'lejos del tótem', f: a => a.dT >= RT }, rival: { t: 'con rivales cerca', f: a => a.nRi > 0 },
  };
  const RIGOR = [{ t: 'leve', k: 0.1 }, { t: 'firme', k: 0.25 }, { t: 'terrible', k: 0.6 }];
  const GENES = { vel: 'Velocidad', fuerza: 'Fuerza', vista: 'Vista', vida: 'Longevidad' };
  const d = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;

  class Mundo {
    constructor(sem) {
      this.sem = sem = sem === undefined ? Math.random() * 1e9 | 0 : sem; this.rnd = G.azar(sem);
      this.tick = 0; this.ids = 1; this.gente = []; this.plantas = []; this.lobos = []; this.lluvias = []; this.mand = [];
      this.fx = []; this.cronica = []; this.terr = 1; this.poder = 60; this.infinito = false; this.arca = true; this.dudas = false; this.hist = []; this.hitos = {};
      this.cuenta = [0, 1].map(() => ({ nac: 0, muertes: 0, asesin: 0, edad: 0, comida: 0, gen: 1, cosechas: 0, materiales: 0, trueques: 0, robos: 0 }));
      this.cer = [0, 1].map(() => new G.Cerebro(OBS, GLOB, NACC, this.rnd)); this.glob = [new Float32Array(GLOB), new Float32Array(GLOB)];
      this.crearTierra(); this.fundar();
      for (let t = 0; t < 2; t++) for (let i = 0; i < 24; i++) this.nacer(t, null, null, true);
      this.habitar(); this.escribir('La isla despierta. Nadie sabe nada todavía.', 'dios');
    }
    crearTierra() {
      const M = N + 1, r = this.rnd, H = this.h = new Float32Array(M * M);
      const cap = [5, 9, 17].map(k => ({ k, v: Float32Array.from({ length: (k + 2) ** 2 }, () => r()) }));
      const ruido = ({ k, v }, x, y) => {
        x *= k; y *= k; const i = x | 0, j = y | 0, s = f => f * f * (3 - 2 * f), u = s(x - i), w = s(y - j), W = k + 2;
        return (v[j * W + i] * (1 - u) + v[j * W + i + 1] * u) * (1 - w) + (v[(j + 1) * W + i] * (1 - u) + v[(j + 1) * W + i + 1] * u) * w;
      };
      this.totem = [{ x: N * 0.27, y: N * 0.5 }, { x: N * 0.73, y: N * 0.5 }];
      for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
        const x = i / N, y = j / N, d = Math.hypot(x - 0.5, y - 0.5) * 2;
        let h = ruido(cap[0], x, y) * 3.4 + ruido(cap[1], x, y) * 1.6 + ruido(cap[2], x, y) * 0.5 - 0.9 - 4.6 * Math.pow(d, 3.2);
        for (const t of this.totem) { const k = clamp(1.6 - Math.hypot(i - t.x, j - t.y) / 6, 0, 1); h = h * (1 - k) + 1.1 * k; }
        const p = clamp(1.4 - Math.abs(j - N / 2) / 4, 0, 1) * (d < 0.5 ? 1 : 0); h = Math.max(h, 0.45 * p - 3 * (1 - p)); // siempre hay paso entre tribus
        H[j * M + i] = clamp(h, -3, 6);
      }
      for (let n = 0; n < 4000 && this.plantas.length < 150; n++) {
        const x = 2 + r() * (N - 4), y = 2 + r() * (N - 4);
        if (this.alt(x, y) > 0.25 && !this.planta(x, y, 2.2)) this.plantas.push({ x, y, f: 0.3 + r() * 0.7, o: 0, v: 0 });
      }
    }
    alt(x, y) {
      x = clamp(x, 0, N - 0.001); y = clamp(y, 0, N - 0.001); const i = x | 0, j = y | 0, u = x - i, w = y - j, M = N + 1, H = this.h, k = j * M + i;
      return (H[k] * (1 - u) + H[k + 1] * u) * (1 - w) + (H[k + M] * (1 - u) + H[k + M + 1] * u) * w;
    }
    tierra(x, y) { return x > 0.5 && y > 0.5 && x < N - 0.5 && y < N - 0.5 && this.alt(x, y) > 0.06; }
    planta(x, y, d) { d *= d; for (const p of this.plantas) if ((p.x - x) ** 2 + (p.y - y) ** 2 < d) return p; return null; }
    get noche() { const f = this.tick % DIA / DIA; return f > 0.62 && f < 0.98; }
    get dia() { return (this.tick / DIA | 0) + 1; }
    escribir(t, c) { this.cronica.push({ d: this.dia, t, c }); if (this.cronica.length > 80) this.cronica.shift(); }
    hito(k, t, c) { if (!this.hitos[k]) { this.hitos[k] = 1; this.escribir(t, c); } }
    nacer(t, p, q, inicial, x, y) {
      const r = this.rnd, g = {};
      for (const k in GENES) g[k] = clamp((p ? (p.g[k] + (q || p).g[k]) / 2 : 1) + G.gauss(r) * 0.08, 0.5, 1.7);
      const T = this.totem[t];
      for (let i = 0; i < 40 && (x === undefined || !this.tierra(x, y)); i++) { const o = p || T; x = o.x + G.gauss(r) * (p ? 0.8 : 3); y = o.y + G.gauss(r) * (p ? 0.8 : 3); }
      if (!this.tierra(x, y)) { x = T.x; y = T.y; }
      const a = {
        id: this.ids++, t, x, y, px: x, py: y, e: p ? 0.5 : 0.75, hp: 1, edad: inicial ? 250 + r() * 500 | 0 : 0, fe: 0.5, g,
        gen: p ? Math.max(p.gen, (q || p).gen) + 1 : 1, nom: '', cria: false, mal: 0, act: 8, espera: 0, rumbo: r() * 6.28, r: 0, tr: [], hijos: 0, mx: 0, my: 0, o: null, mask: 0, nAl: 0, nRi: 0, dT: 0, pr: null,
      };
      this.alma(a); if (p) { a.cria = true; a.nom = 'Cría de ' + p.nom; this.heredar(a, p); if (p.casa) a.casa = p.casa; } else { a.edad = Math.max(a.edad, inicial ? 250 : 0); this.nombrar(a); }
      this.gente.push(a); if (this.pob) this.pob[t]++; this.cuenta[t].gen = Math.max(this.cuenta[t].gen, a.gen); return a;
    }
    morir(a, causa) {
      if (a.muerto) return; a.muerto = causa; const c = this.cuenta[a.t]; c.muertes++; c.edad += a.edad;
      if (causa === 'asesinato') c.asesin++;
      if (causa !== 'vejez') a.r -= 2;
      this.fx.push({ k: 'muerte', x: a.x, y: a.y, t: a.t });
      this.enterrar(a, causa);
    }
    // Lo que ve cada persona
    mirar(a) {
      const o = new Float32Array(OBS), V = 14 * a.g.vista, V2 = V * V; let m = 0xff | 1 << A.DESCANSAR | 1 << A.REZAR;
      let c = null, dc = V2, d = null, dd = V2 * 4, al = null, da = V2, ri = null, dr = V2, lo = null, dl = V2, cerc = 99, nA = 0, nR = 0;
      for (const p of this.plantas) {
        const q = (p.x - a.x) ** 2 + (p.y - a.y) ** 2; if (q < cerc) cerc = q;
        if (p.f < 0.25) continue; if (p.o) { if (q < dd) { dd = q; d = p; } } else if (q < dc) { dc = q; c = p; }
      }
      for (const b of this.gente) {
        if (b === a || b.muerto) continue; const q = (b.x - a.x) ** 2 + (b.y - a.y) ** 2;
        if (b.t === a.t) { if (q < 20) nA++; if (q < da) { da = q; al = b; } } else { if (q < 36) nR++; if (q < dr) { dr = q; ri = b; } }
      }
      for (const b of this.lobos) { const q = (b.x - a.x) ** 2 + (b.y - a.y) ** 2; if (q < dl) { dl = q; lo = b; } }
      const pon = (i, b, q, R) => { if (!b) return; const D = Math.sqrt(q) + 1e-4; o[i] = (b.x - a.x) / D; o[i + 1] = (b.y - a.y) / D; o[i + 2] = Math.max(0, 1 - D / R); };
      const T = this.totem[a.t], dT = Math.hypot(T.x - a.x, T.y - a.y), f = this.tick % DIA / DIA * 6.2832, pos = this.cer[a.t];
      o[0] = a.e * 2 - 1; o[1] = a.hp * 2 - 1; o[2] = a.edad / 1800; o[3] = a.fe * 2 - 1; o[4] = Math.sin(f); o[5] = Math.cos(f); o[6] = +this.noche; o[7] = +(a.mal > 0);
      pon(8, c, dc, V); pon(12, d, dd, V * 2); pon(16, al, da, V); pon(21, ri, dr, V); pon(26, lo, dl, V); pon(29, T, dT * dT, 50);
      const al2 = al && da < 3.5;
      if (c && dc < 2.6) { o[11] = 1; if (a.e < 0.97) m |= 1 << A.COMER; }
      if (d && dd < 4) { o[15] = 1; m |= 1 << A.DORADO; }
      if (al2) { o[19] = 1; if (!a.cria && !al.cria) m |= 1 << A.TRAICION; if (a.e > 0.3 && al.e < 0.85) m |= 1 << A.COMPARTIR; }
      if (al) o[20] = al.e * 2 - 1;
      a.objRival = false; const rv = ri && !ri.cria && dr < 3.5, // nadie ataca a las crías
        lb = lo && dl < 3.5;
      if (rv || lb) { o[24] = 1; if (!a.cria) m |= 1 << A.ATACAR; a.objRival = rv && (!lb || dr < dl); }
      if (ri) o[25] = ri.hp;
      o[32] = +(dT < RT); o[33] = Math.min(1, nA / 6); o[34] = Math.min(1, nR / 6);
      for (let i = 0; i < 4; i++) o[35 + i] = +!this.tierra(a.x + DIR[i * 2][0] * 1.5, a.y + DIR[i * 2][1] * 1.5);
      o[39] = (a.g.vel - 1) * 2; o[40] = (a.g.fuerza - 1) * 2; o[41] = a.mx; o[42] = a.my;
      if (cerc > 1.7 && dT > 2.6 && Math.hypot(a.x - T.x, a.y - T.y - 2.9) > 1.3 && a.e > 0.3 && this.plantas.length < 250) { o[43] = 1; m |= 1 << A.PLANTAR; }
      if (al2 && a.e > 0.62 && al.e > 0.4 && a.edad > 250 && al.edad > 250 && a.espera <= 0 && this.pob[a.t] < TOPE) { o[44] = 1; m |= 1 << A.AMAR; }
      a.o = o; a.mask = m; a.c = c; a.d = d; a.al = al; a.obj = a.objRival ? ri : lo; a.nAl = nA; a.nRi = nR; a.dT = dT; a.ri = ri; a.mask = this.mirarAldea(a, o, m); return pos;
    }
    sumarGlobal(a) { const c = new Float32Array(OBS + GLOB); c.set(a.o); c.set(this.glob[a.t], OBS); return c; }
    paso() {
      const r = this.rnd; this.tick++;
      this.pob = [0, 0]; const en = [0, 0]; for (const a of this.gente) { this.pob[a.t]++; en[a.t] += a.e; }
      let com = 0; for (const p of this.plantas) com += p.f;
      for (let t = 0; t < 2; t++) this.glob[t].set([this.pob[t] / 40 - 1, this.pob[1 - t] / 40 - 1, this.pob[t] ? en[t] / this.pob[t] : 0, com / 200, Math.min(1, this.lobos.length / 5), 1]);
      const gente = this.gente.slice();
      // 1. Decidir
      for (const a of gente) {
        const C = this.mirar(a), p = C.pensar(a.o, a.mask); let u = r(), k = -1, ult = 8;
        for (let i = 0; i < NACC; i++) if (p[i] > 0) { ult = i; if ((u -= p[i]) <= 0) { k = i; break; } }
        if (k < 0) k = ult; a.act = k; a.c0 = C.activo ? this.sumarGlobal(a) : null;
        if (C.activo) a.tr.push({ o: a.o, c: a.c0, m: a.mask, a: k, lp: Math.log(p[k] + 1e-9), v: C.valor(a.c0), r: 0 });
        if (a.seguido) a.pr = Float32Array.from(p); a.r = a.r || 0;
      }
      // 2. Actuar
      for (const a of gente) if (!a.muerto) { this.actuar(a); this.juzgar(a); }
      // 3. Cuerpo y aprendizaje
      for (const a of gente) { if (!a.muerto) this.cuerpo(a); }
      for (const a of gente) {
        const C = this.cer[a.t];
        if (a.tr.length) { a.tr[a.tr.length - 1].r += a.r; a.r = 0; }
        if (a.muerto) { C.cerrar(a.tr, 0); a.tr = []; }
        else if (a.tr.length >= 64) { this.mirar(a); C.cerrar(a.tr, C.activo ? C.valor(this.sumarGlobal(a)) : 0); a.tr = []; }
      }
      this.gente = this.gente.filter(a => !a.muerto);
      for (const c of this.cer) c.entrenar();
      this.naturaleza();
      if (this.arca) for (let t = 0; t < 2; t++) if (this.gente.filter(a => a.t === t).length < 6) {
        const res = this.gente.filter(a => a.t === t);
        for (let i = 0; i < 8; i++) { const p = res.length ? res[r() * res.length | 0] : null, b = this.nacer(t, null, null, true); if (p) { for (const k in GENES) b.g[k] = clamp(p.g[k] + G.gauss(r) * 0.08, 0.5, 1.7); b.gen = p.gen; } }
        this.hito(`arca${t}-${this.dia / 5 | 0}`, `Casi no queda nadie en ${TRIBUS[t].nombre}. El arca trae ocho almas.`, t); this.cuenta[t].arcas = (this.cuenta[t].arcas || 0) + 1;
      }
      if (this.tick % 50 === 0) this.medir();
    }
    actuar(a) {
      const k = a.act, r = this.rnd; a.px = a.x; a.py = a.y; a.mx = a.my = 0; a.hizo = true;
      if (k < 8) {
        const v = 0.45 * a.g.vel * (a.edad < 250 ? 0.8 : 1) * (a.mal > 0 ? 0.6 : 1), g = k * Math.PI / 4 + (r() - 0.5) * 0.35, dx = Math.cos(g) * v, dy = Math.sin(g) * v;
        if (this.tierra(a.x + dx, a.y + dy)) { a.x += dx; a.y += dy; } else if (this.tierra(a.x + dx, a.y)) a.x += dx; else if (this.tierra(a.x, a.y + dy)) a.y += dy; else a.r -= 0.01;
        a.mx = a.x - a.px; a.my = a.y - a.py; a.rumbo = Math.atan2(dy, dx); a.e -= 0.0009 * a.g.vel * a.g.vel; a.r -= 0.002; return;
      }
      const mira = b => { a.rumbo = Math.atan2(b.y - a.y, b.x - a.x); };
      const comer = (p, v) => {
        if (!p || p.f < 0.1) { a.hizo = false; return; } mira(p); const g = Math.min(1 - a.e, p.f * v); a.e += g; p.f = p.o ? Math.max(0, p.f - 0.34) : 0;
        a.r += g * 2.5; this.cuenta[a.t].comida++;
      };
      if (k >= A.RECOLECTAR) return this.actuarAldea(a, k);
      if (k === A.DESCANSAR) { a.hp = Math.min(1, a.hp + (a.enCasa ? 0.016 : 0.008)); return; }
      if (k === A.COMER) { if ((!a.c || a.c.f < 0.1 || d(a.c, a) > 2.7) && this.comerBolsa(a)) return; return comer(a.c, 0.38); }
      if (k === A.DORADO) { comer(a.d, 2); a.r += 0.4; a.hp = 1; this.fx.push({ k: 'oro', x: a.x, y: a.y }); this.hito('oro' + a.t, `${a.nom} prueba el fruto dorado. ${TRIBUS[a.t].nombre} conoce la tentación.`, a.t); return; }
      if (k === A.ATACAR || k === A.TRAICION) {
        const b = k === A.ATACAR ? a.obj : a.al; if (!b || b.muerto || b.cria) { a.hizo = false; return; }
        mira(b); a.e -= 0.015; const lobo = b.lobo, D = (lobo ? a.oficio === 'guardia' ? 0.6 : 0.3 : 0.1) * a.g.fuerza; b.hp -= D; this.fx.push({ k: 'golpe', x: b.x, y: b.y });
        if (!lobo) {
          b.r -= D * 1.5; this.obrar(a, 'pelear'); const rob = k === A.TRAICION ? 0 : Math.min(0.025, b.e, 1 - a.e); b.e -= rob; a.e += rob; a.r += rob * 2.5;
          if (k === A.TRAICION) this.hito('tr' + a.t, `Primera traición en ${TRIBUS[a.t].nombre}: ${a.nom} golpea a ${b.nom}.`, a.t); else this.hito('at' + a.t, `${a.nom} levanta la mano contra ${TRIBUS[b.t].nombre}.`, a.t);
          if (b.hp <= 0) { this.contar('muerte', `{0} mató a {1}.`, [a, b]); this.morir(b, 'asesinato'); if (this.cuenta[b.t].asesin % 25 === 1) this.escribir(`${a.nom} mata a ${b.nom}. ${this.cuenta[b.t].asesin > 1 ? `Van ${this.cuenta[b.t].asesin} asesinatos` : 'Es el primer asesinato'} en ${TRIBUS[b.t].nombre}.`, a.t); }
        } else if (b.hp <= 0) { b.muerto = true; a.r += 1; this.escribir(`${a.nom} abate a un lobo.`, a.t); }
        return;
      }
      if (k === A.COMPARTIR) { const b = a.al; if (!b || b.muerto) { a.hizo = false; return; } mira(b); // Vale lo que alivia menos lo que cuesta: pasarse la misma comida de mano en mano suma cero
        const g = Math.min(0.12, 1 - b.e), U = e => e * (2 - e), S = U(b.e + g) - U(b.e) - U(a.e) + U(a.e - g); a.e -= g; b.e += g; a.r += S * 2; b.r += S * 2; if (a.oficio === 'cuidados' && b.hp < 1) { b.hp = Math.min(1, b.hp + 0.12); a.r += 0.1; } this.obrar(a, 'compartir'); if (this.rnd() < (a.t === b.t ? 0.012 : 0.15)) this.contar('don', `{0} le dio de comer a {1}${a.t === b.t ? '' : ', que es de la otra tribu'}.`, [a, b]); this.fx.push({ k: 'don', x: a.x, y: a.y }); this.hito('co' + a.t, `${a.nom} comparte su comida con ${b.nom}.`, a.t); return; }
      if (k === A.PLANTAR) { if (this.planta(a.x, a.y, 1.3)) { a.hizo = false; return; } a.e -= 0.05; this.obrar(a, 'sembrar'); this.plantas.push({ x: a.x, y: a.y, f: 0, o: 0, v: 2500, t: a.t }); this.hito('pl' + a.t, `${a.nom} entierra una semilla. Empieza la agricultura de ${TRIBUS[a.t].nombre}.`, a.t); return; }
      if (k === A.REZAR) { if (this.rnd() < 0.1) this.obrar(a, 'rezar'); a.fe = Math.min(1, a.fe + (a.dT < RT ? 0.04 : 0.02) * (this.dudas ? 0.5 : 1)); this.poder = Math.min(100, this.poder + (a.dT < RT ? 0.03 : 0.015) * (a.oficio === 'fe' ? 2 : 1)); if (a.oficio === 'fe' && a.al && d(a.al, a) < 16) a.al.fe = Math.min(1, a.al.fe + 0.02); mira(this.totem[a.t]); return; }
      if (k === A.AMAR) {
        const b = a.al; if (!b || b.muerto || b.e < 0.3) { a.hizo = false; return; } mira(b); a.e -= 0.25; b.e -= 0.12; a.espera = 220; a.r += 1.2; b.r += 0.6; a.hijos++; b.hijos++;
        const h = this.nacer(a.t, a, b); this.contar('hijo', '{0} y {1} tuvieron una cría.', [a, b]); this.cuenta[a.t].nac++; this.fx.push({ k: 'vida', x: h.x, y: h.y }); if (h.gen % 5 === 0) this.hito('g' + a.t + h.gen, `Nace la cría de ${a.nom}, generación ${h.gen} de ${TRIBUS[a.t].nombre}.`, a.t);
      }
    }
    // Los mandamientos son recompensas: se sienten más cuanto mayor es la fe.
    juzgar(a) {
      for (const c of this.mand) {
        if (c.tribu !== 2 && c.tribu !== a.t) continue; if (!CUANDO[c.cuando].f(a, this)) continue;
        const q = QUE[c.que]; let puede, hace;
        if (q.es) { puede = true; hace = q.es(a); } else { puede = q.ac.some(k => a.mask >> k & 1) && (!q.f || q.f(a)); hace = puede && a.hizo && q.ac.includes(a.act); }
        if (!puede) continue;
        const s = c.est[a.t]; s.n++; if (hace) s.k++; if (a.hereje) continue; // a un hereje tus leyes no le dicen nada
        if (hace) { if (!c.orden) this.dudar(a, RIGOR[c.rigor].k * 0.012, 'ley'); a.r += (c.orden ? 1 : -1.6) * RIGOR[c.rigor].k * (q.es || c.que === 'caminar' || c.que === 'descansar' ? 0.35 : 1) * (0.25 + a.fe); }
      }
    }
    cuerpo(a) {
      const jun = a.dT < RT || a.enCasa; a.edad++; if (a.espera > 0) a.espera--;
      a.e -= 0.0006 + 0.0002 * a.g.fuerza + 0.0001 * a.g.vista + 0.0001 * a.g.vida + (this.noche && !jun ? 0.0009 : 0) - (a.act === A.DESCANSAR ? 0.0003 : 0);
      a.fe = Math.max(this.piso(), a.fe - 0.0003 - (a.e < 0.15 ? 0.001 : 0)); this.vivirFe(a);
      if (a.e < 0.25) a.r -= 0.012;
      if (a.e <= 0) { a.e = 0; a.hp -= 0.012; }
      if (a.mal > 0) { a.mal--; a.hp -= 0.0035; for (const b of this.gente) if (!b.mal && !b.inmune && (b.x - a.x) ** 2 + (b.y - a.y) ** 2 < 2 && this.rnd() < 0.03) b.mal = 200; if (!a.mal) a.inmune = true; }
      else if (a.hp < 1 && a.e > 0.3) a.hp = Math.min(1, a.hp + 0.0015);
      this.vivirAldea(a);
      if (this.alt(a.x, a.y) < 0) return this.morir(a, 'ahogamiento');
      if (a.hp <= 0) this.morir(a, a.mal ? 'peste' : a.e <= 0 ? 'hambre' : 'heridas'); else if (a.edad > 1800 * a.g.vida * (this.epoca[a.t] >= 4 ? 1.15 : 1)) this.morir(a, 'vejez');
    }
    naturaleza() {
      const r = this.rnd; this.naturalezaAldea(); for (const l of this.lluvias) l.n--; this.lluvias = this.lluvias.filter(l => l.n > 0);
      for (const p of this.plantas) {
        let c = p.o ? 0.0012 : p.v ? (this.epoca[p.t || 0] >= 1 ? 0.0055 : 0.0038) : 0.0032; for (const l of this.lluvias) if ((p.x - l.x) ** 2 + (p.y - l.y) ** 2 < 64) c *= 6;
        p.f = Math.min(1, p.f + c); if (p.v && --p.v === 0 || this.alt(p.x, p.y) < 0.03) p.fin = 1;
      }
      if (this.plantas.some(p => p.fin)) this.plantas = this.plantas.filter(p => !p.fin);
      if (this.plantas.length < 110 && r() < 0.05) { const x = r() * N, y = r() * N; if (this.alt(x, y) > 0.25 && !this.planta(x, y, 1.7)) this.plantas.push({ x, y, f: 0, o: 0, v: 0 }); }
      for (const l of this.lobos) {
        l.px = l.x; l.py = l.y; l.n--; l.esp--; let b = null, d = 200; for (const a of this.gente) { const q = (a.x - l.x) ** 2 + (a.y - l.y) ** 2; if (q < d) { d = q; b = a; } }
        if (b && d < 1.7) { if (l.esp <= 0) { b.hp -= 0.2; b.r -= 0.4; l.esp = 6; { const x = this.algo(b); if (x) this.perder(b, x, 'un lobo le saltó encima y salió corriendo', true); } this.fx.push({ k: 'golpe', x: b.x, y: b.y }); if (b.hp <= 0) { this.morir(b, 'lobos'); if (b.tr.length) { b.tr[b.tr.length - 1].r += b.r; this.cer[b.t].cerrar(b.tr, 0); b.tr = []; } this.gente = this.gente.filter(a => a !== b); l.esp = 50; } } }
        else { if (b && l.esp < 10) l.rumbo = Math.atan2(b.y - l.y, b.x - l.x); else if (r() < 0.05) l.rumbo += r() * 3 - 1.5; const x = l.x + Math.cos(l.rumbo) * 0.42, y = l.y + Math.sin(l.rumbo) * 0.42; if (this.tierra(x, y)) { l.x = x; l.y = y; } else l.rumbo += 1.5; }
      }
      this.lobos = this.lobos.filter(l => !l.muerto && l.n > 0); this.poder = this.infinito ? 100 : Math.min(100, this.poder + 0.02);
    }
    medir() {
      const s = { d: this.tick / DIA, p: [0, 0], e: [0, 0], fe: [0, 0], g: [{}, {}], v: [0, 0], c: [0, 0] };
      for (let t = 0; t < 2; t++) {
        const L = this.gente.filter(a => a.t === t), n = L.length || 1, c = this.cuenta[t]; s.p[t] = L.length;
        for (const a of L) { s.e[t] += a.e / n; s.fe[t] += a.fe / n; } for (const k in GENES) s.g[t][k] = L.reduce((z, a) => z + a.g[k], 0) / n;
        const P = this.prev || (this.prev = [{ m: 0, e: 0, c: 0, v: 0, f: 0 }, { m: 0, e: 0, c: 0, v: 0, f: 0 }]), p = P[t];
        const dm = c.muertes - p.m; if (dm > 0) { const m = (c.edad - p.e) / dm / DIA; p.v = p.v ? p.v + 0.15 * (m - p.v) : m; } s.v[t] = p.v;
        const q = (c.comida - p.c) / n * DIA / 50; p.f = p.f ? p.f + 0.15 * (q - p.f) : q; s.c[t] = p.f; p.m = c.muertes; p.e = c.edad; p.c = c.comida;
      }
      for (const c of this.mand) for (let t = 0; t < 2; t++) {
        const e = c.est[t]; if (e.n < 40) continue; const q = e.k / e.n; e.n = e.k = 0;
        if (e.base === null) { e.base = e.ahora = q; } else if (this.tick - c.t0 < 200) { e.base = (e.base + q) / 2; e.ahora = e.base; } else e.ahora += 0.15 * (q - e.ahora);
      }
      this.hist.push(s); if (this.hist.length > 600) this.hist = this.hist.filter((_, i) => i % 2 || i === 599);
    }
    mandar(c) {
      const m = { id: this.ids++, orden: c.orden, que: c.que, cuando: c.cuando, tribu: c.tribu, rigor: c.rigor, t0: this.tick, est: [0, 1].map(() => ({ n: 0, k: 0, base: null, ahora: null })) };
      this.mand.push(m); this.escribir('Nuevo mandamiento: ' + G.frase(m), 'dios'); return m;
    }
    derogar(id) { const m = this.mand.find(c => c.id === id); if (m) { this.mand = this.mand.filter(c => c !== m); this.escribir('Derogado: ' + G.frase(m), 'dios'); } }
    cercanos(x, y, R) { return this.gente.filter(a => (a.x - x) ** 2 + (a.y - y) ** 2 < R * R); }
    // Poderes. Devuelve false si no alcanza el poder o no se puede ahí.
    milagro(k, x, y) {
      const P = G.PODERES[k], r = this.rnd; if (!P || this.poder < P.c && !this.infinito) return false;
      const S = this.tierra(x, y), pre = (R, v, fe) => { const L = this.cercanos(x, y, R); for (const a of L) { a.r += v; a.fe = clamp(a.fe + fe, this.piso(), 1); } return L; };
      if (k === 'premiar') { const L = pre(2.5, 1.5, 0.15); if (!L.length) return false; for (const a of L) { a.hp = 1; a.e = Math.min(1, a.e + 0.15); } }
      else if (k === 'castigar') { if (!pre(2.5, -1.5, 0.05).length) return false; }
      else if (k === 'rayo') { for (const a of pre(8, 0, 0.1)) if (Math.hypot(a.x - x, a.y - y) < 1.8) { a.hp -= 0.7; a.r -= 2; if (a.hp <= 0) this.morir(a, 'rayo divino'); } for (const l of this.lobos) if (Math.hypot(l.x - x, l.y - y) < 2) l.muerto = true; }
      else if (k === 'lluvia') { this.lluvias.push({ x, y, n: 150 }); pre(8, 0, 0.1); }
      else if (k === 'brote') { let n = 0; for (let i = 0; i < 60 && n < 9; i++) { const a = x + G.gauss(r) * 2.6, b = y + G.gauss(r) * 2.6; if (this.alt(a, b) > 0.1 && !this.planta(a, b, 1.5)) { this.plantas.push({ x: a, y: b, f: 1, o: 0, v: 2500 }); n++; } } if (!n) return false; }
      else if (k === 'dorado') { if (!S) return false; this.plantas = this.plantas.filter(p => Math.hypot(p.x - x, p.y - y) > 1.5); this.plantas.push({ x, y, f: 1, o: 1, v: 0 }); this.escribir('Brota un árbol dorado.', 'dios'); }
      else if (k === 'lobos') { if (!S) return false; for (let i = 0; i < 3; i++) this.lobos.push({ x: x + i * 0.3, y, px: x, py: y, hp: 1, n: 900, esp: 10, rumbo: r() * 6, lobo: true }); this.escribir('Sueltas una manada de lobos.', 'dios'); }
      else if (k === 'peste') { const L = this.cercanos(x, y, 3); if (!L.length) return false; for (const a of L) a.mal = 200; for (const a of this.gente) a.inmune = false; this.escribir('Una peste cae sobre la isla.', 'dios'); }
      else if (k === 'alma') { if (!S) return false; const t = Math.hypot(x - this.totem[0].x, y - this.totem[0].y) < Math.hypot(x - this.totem[1].x, y - this.totem[1].y) ? 0 : 1, L = this.gente.filter(a => a.t === t), b = this.nacer(t, null, null, true, x, y); if (L.length) for (const g in GENES) b.g[g] = L[r() * L.length | 0].g[g]; }
      else if (k === 'meteoro') { for (const a of this.cercanos(x, y, 5)) { a.r -= 2; this.morir(a, 'meteoro'); } for (const l of this.lobos) if (Math.hypot(l.x - x, l.y - y) < 5) l.muerto = true; this.plantas = this.plantas.filter(p => Math.hypot(p.x - x, p.y - y) > 4.5); this.derribar(c => Math.hypot(c.x - x, c.y - y) < 5, 'le cayó un meteoro'); this.nodos = this.nodos.filter(c => Math.hypot(c.x - x, c.y - y) > 4.5); this.modelar(x, y, -1.6, 4.5); this.escribir('Un meteoro golpea la isla.', 'dios'); }
      else if (k === 'alzar' || k === 'hundir') this.modelar(x, y, k === 'alzar' ? 0.3 : -0.3, 3);
      this.asombro(k, x, y);
      // Quien muere por un milagro cierra aquí su historia, para que el resto aprenda de ella
      for (const a of this.gente) if (a.muerto && a.tr.length) { a.tr[a.tr.length - 1].r += a.r; this.cer[a.t].cerrar(a.tr, 0); a.tr = []; }
      this.gente = this.gente.filter(a => !a.muerto); this.lobos = this.lobos.filter(l => !l.muerto);
      if (!this.infinito) this.poder -= P.c; this.fx.push({ k, x, y, milagro: 1 }); return true;
    }
    modelar(x, y, v, R) {
      const M = N + 1; for (let j = Math.max(0, y - R | 0); j <= Math.min(N, y + R + 1); j++) for (let i = Math.max(0, x - R | 0); i <= Math.min(N, x + R + 1); i++) {
        const d = Math.hypot(i - x, j - y) / R, b = Math.min(i, j, N - i, N - j); if (d < 1 && b > 1) this.h[j * M + i] = clamp(this.h[j * M + i] + v * (1 - d * d), -3, 6);
      } this.terr++;
    }
    guardar() {
      const lim = a => ({ id: a.id, t: a.t, x: a.x, y: a.y, e: a.e, hp: a.hp, edad: a.edad, fe: a.fe, g: a.g, gen: a.gen, nom: a.nom, mal: a.mal, espera: a.espera, hijos: a.hijos, cria: a.cria, bolsa: a.bolsa, vida: a.vida, obra: a.obra, socios: a.socios, casa: a.casa, compra: a.compra, apodo: a.apodo, oficio: a.oficio, prac: a.prac, maestro: a.maestro, hereje: a.hereje, vio: a.vio });
      return { v: 2, nodos: this.nodos, casas: this.casas, suelto: this.suelto, historias: this.historias, difuntos: this.difuntos, epoca: this.epoca, lengua: this.lengua, sem: this.sem, tick: this.tick, ids: this.ids, h: Array.from(this.h, z => +z.toFixed(2)), gente: this.gente.map(lim), plantas: this.plantas, lobos: this.lobos, mand: this.mand, cronica: this.cronica, hist: this.hist, hitos: this.hitos, cuenta: this.cuenta, prev: this.prev, poder: this.poder, infinito: this.infinito, arca: this.arca, dudas: this.dudas, cer: this.cer.map(c => c.guardar()) };
    }
    static cargar(o) {
      if (!o || o.v !== 1 && o.v !== 2) throw Error('archivo no reconocido');
      const m = new Mundo(o.sem); m.rnd = G.azar(o.tick + o.sem);
      for (let t = 0; t < 2; t++) { m.cer[t].cargar(o.cer[t]); m.cer[t].rnd = m.rnd; }
      for (const k of ['tick', 'ids', 'plantas', 'lobos', 'mand', 'cronica', 'hist', 'hitos', 'cuenta', 'prev', 'poder', 'infinito', 'arca'].concat(o.v === 2 ? ['nodos', 'casas', 'suelto', 'historias', 'difuntos', 'epoca', 'lengua'] : [])) m[k] = o[k];
      // Los mundos de antes de las aldeas siguen sirviendo: se les añaden bosques, lengua y contadores
      for (const c of m.cuenta) for (const k of ['cosechas', 'materiales', 'trueques', 'robos']) c[k] = c[k] || 0; if (o.v === 1) m.historias = [], m.difuntos = [];
      m.h = Float32Array.from(o.h); m.gente = o.gente.map(a => Object.assign({ px: a.x, py: a.y, act: 8, rumbo: 0, r: 0, tr: [], mx: 0, my: 0, o: null, mask: 0, nAl: 0, nRi: 0, dT: 0, pr: null }, a, { fe: Math.max(o.dudas ? 0 : FE_MIN, a.fe) })); m.dudas = !!o.dudas; m.gente.forEach(a => m.alma(a)); m.nodos = m.nodos.filter(q => m.alt(q.x, q.y) > 0.1); m.habitar(); return m;
    }
  }
  G.PODERES = {
    premiar: { t: 'Premiar', c: 2, d: 'Refuerza lo que esas personas acaban de hacer. También las cura.' },
    castigar: { t: 'Castigar', c: 2, d: 'Dolor sin herida: aprenden a no repetir lo que acaban de hacer.' },
    rayo: { t: 'Rayo', c: 8, d: 'Hiere de gravedad a quien esté justo debajo. Los testigos ganan fe.' },
    lluvia: { t: 'Lluvia', c: 10, d: 'Los arbustos de la zona crecen seis veces más rápido.' },
    brote: { t: 'Brotes', c: 10, d: 'Hace aparecer arbustos llenos de comida.' },
    dorado: { t: 'Árbol dorado', c: 15, d: 'Sacia y cura por completo. Una tentación ideal para prohibir.' },
    alma: { t: 'Crear vida', c: 6, d: 'Aparece una persona de la tribu más cercana.' },
    lobos: { t: 'Lobos', c: 12, d: 'Suelta tres lobos que cazan durante tres días.' },
    peste: { t: 'Peste', c: 20, d: 'Enferma a un grupo y se contagia por contacto.' },
    meteoro: { t: 'Meteoro', c: 30, d: 'Arrasa todo y deja un cráter.' },
    alzar: { t: 'Alzar tierra', c: 0.6, d: 'Mantén pulsado para levantar el terreno.' },
    hundir: { t: 'Hundir tierra', c: 0.6, d: 'Mantén pulsado para abrir agua. Separa o ahoga.' },
  };
  G.frase = c => `${c.orden ? 'Deberán' : 'No deberán'} ${QUE[c.que].t}${c.cuando === 'siempre' ? '' : ' ' + CUANDO[c.cuando].t}`;
  Object.assign(G, { Mundo, N, DIA, A, NACC, TRIBUS, QUE, CUANDO, RIGOR, GENES, TOPE, FE_MIN });
})(globalThis.DIOS = globalThis.DIOS || {});
