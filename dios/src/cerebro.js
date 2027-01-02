// Redes neuronales pequeñas y PPO multiagente (MAPPO) en JavaScript puro.
// El actor decide solo con lo que ve cada persona; el crítico, que solo se usa
// para entrenar, ve además el estado global del mundo.
(function (G) {
  'use strict';
  class Red {
    constructor(tam, rnd, escalaFinal) {
      this.tam = tam; this.L = tam.length - 1; this.off = [];
      let n = 0;
      for (let l = 0; l < this.L; l++) { this.off.push(n); n += (tam[l] + 1) * tam[l + 1]; }
      this.n = n; this.p = new Float64Array(n); this.g = new Float64Array(n);
      this.m = new Float64Array(n); this.v = new Float64Array(n); this.t = 0;
      this.a = tam.map(k => new Float64Array(k)); this.d = tam.map(k => new Float64Array(k));
      for (let l = 0; l < this.L; l++) {
        const I = tam[l], O = tam[l + 1], s = (l === this.L - 1 ? escalaFinal : 1.2) / Math.sqrt(I);
        for (let i = 0; i < I * O; i++) this.p[this.off[l] + i] = s * G.gauss(rnd);
      }
    }
    adelante(x) {
      const a = this.a, p = this.p; a[0].set(x);
      for (let l = 0; l < this.L; l++) {
        const I = this.tam[l], O = this.tam[l + 1], X = a[l], Y = a[l + 1], fin = l === this.L - 1;
        let w = this.off[l]; const b = w + I * O;
        for (let o = 0; o < O; o++) {
          let s = p[b + o], i = 0;
          for (; i + 3 < I; i += 4, w += 4) s += p[w] * X[i] + p[w + 1] * X[i + 1] + p[w + 2] * X[i + 2] + p[w + 3] * X[i + 3];
          for (; i < I; i++) s += p[w++] * X[i];
          Y[o] = fin ? s : Math.tanh(s);
        }
      }
      return a[this.L];
    }
    // Acumula el gradiente; this.d[L] debe contener dPérdida/dSalida.
    atras() {
      const a = this.a, d = this.d, p = this.p, g = this.g;
      for (let l = this.L - 1; l >= 0; l--) {
        const I = this.tam[l], O = this.tam[l + 1], X = a[l], D = d[l + 1], E = d[l];
        let w = this.off[l]; const b = w + I * O; E.fill(0);
        for (let o = 0; o < O; o++) {
          const e = D[o]; g[b + o] += e;
          if (e === 0) { w += I; continue; }
          if (l === 0) for (let i = 0; i < I; i++) g[w++] += e * X[i];
          else for (let i = 0; i < I; i++) { g[w] += e * X[i]; E[i] += e * p[w++]; }
        }
        if (l > 0) for (let i = 0; i < I; i++) E[i] *= 1 - X[i] * X[i];
      }
    }
    paso(lr) {
      const { p, g, m, v, n } = this; let q = 0;
      for (let i = 0; i < n; i++) q += g[i] * g[i];
      const k = Math.min(1, 0.5 / (Math.sqrt(q) + 1e-8)); this.t++;
      const c1 = 1 - Math.pow(0.9, this.t), c2 = 1 - Math.pow(0.999, this.t);
      for (let i = 0; i < n; i++) {
        const e = g[i] * k; m[i] += 0.1 * (e - m[i]); v[i] += 0.001 * (e * e - v[i]);
        p[i] -= lr * (m[i] / c1) / (Math.sqrt(v[i] / c2) + 1e-5); g[i] = 0;
      }
    }
  }
  function softmax(z, mask, out) {
    let M = -1e9, s = 0; const n = out.length;
    for (let i = 0; i < n; i++) if (mask >> i & 1 && z[i] > M) M = z[i];
    for (let i = 0; i < n; i++) s += out[i] = mask >> i & 1 ? Math.exp(z[i] - M) : 0;
    for (let i = 0; i < n; i++) out[i] /= s;
    return out;
  }
  const GAMMA = 0.97, LAM = 0.93, LOTE = 2048, MINI = 128, EPOCAS = 3, CLIP = 0.2, ENT = 0.025;
  class Cerebro {
    constructor(obs, glob, acc, rnd) {
      this.rnd = rnd; this.nObs = obs; this.nAcc = acc;
      this.actor = new Red([obs, 48, 32, acc], rnd, 0.02);
      this.critico = new Red([obs + glob, 48, 24, 1], rnd, 0.1);
      this.pr = new Float32Array(acc); this.buf = []; this.tarea = null;
      this.lecciones = 0; this.entropia = 1; this.lr = 7e-4; this.activo = true;
    }
    pensar(obs, mask) { return softmax(this.actor.adelante(obs), mask, this.pr); }
    valor(o) { return this.critico.adelante(o)[0]; }
    // tr: lista de {o, c, m, a, lp, v, r}; ultimo: valor de arranque (0 si murió)
    cerrar(tr, ultimo) {
      if (!this.activo) return;
      let ad = 0, sig = ultimo;
      for (let i = tr.length - 1; i >= 0; i--) {
        const t = tr[i]; ad = t.r + GAMMA * sig - t.v + GAMMA * LAM * ad;
        sig = t.v; t.ad = ad; t.ret = ad + t.v; this.buf.push(t);
      }
    }
    // Una porción de entrenamiento por llamada, para no congelar la imagen.
    entrenar() {
      if (!this.tarea) {
        if (!this.activo || this.buf.length < LOTE) return;
        // Con mucha gente llegan más experiencias de las que da tiempo a estudiar: se queda con las últimas,
        // porque si no cada lección sería más larga que la anterior y aprendería de recuerdos viejos
        const d = this.buf.slice(-LOTE); this.buf = []; let m = 0, s = 0;
        for (const t of d) m += t.ad; m /= d.length;
        for (const t of d) s += (t.ad - m) ** 2; s = Math.sqrt(s / d.length) + 1e-6;
        for (const t of d) t.ad = (t.ad - m) / s;
        this.tarea = { d, i: 0, e: 0, H: 0, n: 0 }; this.barajar(d);
      }
      const T = this.tarea, A = this.actor, C = this.critico, pr = this.pr, n = this.nAcc;
      const fin = Math.min(T.d.length, T.i + MINI), k = 1 / (fin - T.i);
      for (; T.i < fin; T.i++) {
        const t = T.d[T.i], p = softmax(A.adelante(t.o), t.m, pr);
        const rat = Math.exp(Math.log(p[t.a] + 1e-9) - t.lp);
        const corta = t.ad > 0 ? rat > 1 + CLIP : rat < 1 - CLIP, gl = corta ? 0 : -t.ad * rat;
        let H = 0; for (let j = 0; j < n; j++) if (p[j] > 0) H -= p[j] * Math.log(p[j]);
        const D = A.d[A.L];
        for (let j = 0; j < n; j++) D[j] = p[j] > 0 ? k * (gl * ((j === t.a) - p[j]) + ENT * p[j] * (Math.log(p[j]) + H)) : 0;
        A.atras(); T.H += H; T.n++;
        const v = C.adelante(t.c)[0]; C.d[C.L][0] = k * Math.max(-2, Math.min(2, v - t.ret)); C.atras();
      }
      A.paso(this.lr); C.paso(this.lr * 1.5);
      if (T.i >= T.d.length) {
        T.i = 0; this.barajar(T.d);
        if (++T.e >= EPOCAS) { this.entropia = T.H / T.n; this.lecciones++; this.tarea = null; }
      }
    }
    barajar(d) { for (let i = d.length - 1; i > 0; i--) { const j = this.rnd() * (i + 1) | 0, t = d[i]; d[i] = d[j]; d[j] = t; } }
    // Pasa lo aprendido por un cerebro más pequeño a este: las entradas y acciones nuevas empiezan de cero
    injertar(o, obs, acc) {
      const poner = (red, v, tam, mapa) => { let k = 0; for (let l = 0; l < red.L; l++) { const I = tam[l], O = tam[l + 1], NI = red.tam[l], NO = red.tam[l + 1], b = red.off[l]; for (let j = 0; j < O; j++) { if (!l) for (let i = 0; i < NI; i++) red.p[b + j * NI + i] = 0; for (let i = 0; i < I; i++) red.p[b + j * NI + (l ? i : mapa(i))] = v[k++]; } for (let j = 0; j < O; j++) red.p[b + NI * NO + j] = v[k++]; } return k; };
      const A = this.actor, C = this.critico, a = deb64(o.a), c = deb64(o.c), g = C.tam[0] - this.nObs, ta = [obs, ...A.tam.slice(1, -1), acc], tc = [obs + g, ...C.tam.slice(1)], n = t => t.slice(1).reduce((s, x, i) => s + (t[i] + 1) * x, 0);
      if (a.length !== n(ta) || c.length !== n(tc)) throw Error('cerebro incompatible');
      poner(A, a, ta, i => i); poner(C, c, tc, i => i < obs ? i : i - obs + this.nObs); this.lecciones = o.l;
    }
    guardar() { return { a: b64(Float32Array.from(this.actor.p)), c: b64(Float32Array.from(this.critico.p)), l: this.lecciones, d: [this.nObs, this.nAcc] }; }
    cargar(o) {
      const [obs, acc] = o.d || [45, 17]; if (obs !== this.nObs || acc !== this.nAcc) return this.injertar(o, obs, acc);
      const a = deb64(o.a), c = deb64(o.c);
      if (a.length !== this.actor.n || c.length !== this.critico.n) throw Error('cerebro incompatible');
      this.actor.p.set(a); this.critico.p.set(c); this.lecciones = o.l;
    }
  }
  function b64(f) { const u = new Uint8Array(f.buffer); let s = ''; for (let i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); }
  function deb64(s) { s = atob(s); const u = new Uint8Array(s.length); for (let i = 0; i < u.length; i++) u[i] = s.charCodeAt(i); return new Float32Array(u.buffer); }
  G.azar = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  G.gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r());
  G.Cerebro = Cerebro; G.Red = Red;
})(globalThis.DIOS = globalThis.DIOS || {});
