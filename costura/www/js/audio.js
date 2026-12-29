// Música y efectos generados al momento, sin archivos de sonido.
'use strict';
const SON = {
  c: null, motor: null,
  abrir() {
    if (this.c) { if (this.c.state === 'suspended') this.c.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const c = this.c = new A();
    this.fx = c.createGain(); this.mu = c.createGain(); this.fx.connect(c.destination); this.mu.connect(c.destination);
    const b = this.ruido = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.volumen(); this.comp = 0; this.sig = c.currentTime + .3; this.reloj = setInterval(() => this.musica(), 120);
  },
  volumen() { if (this.c) { this.fx.gain.value = S.aj.sonido / 10 * .5; this.mu.gain.value = S.aj.musica / 10 * .22; } },
  dormir(v) { if (this.c) v ? this.c.suspend() : this.c.resume(); },
  nota(f, t, l, v, tipo = 'triangle', sal = this.fx, baja = 0) { if (!this.c) return; const c = this.c, o = c.createOscillator(), g = c.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (baja) o.frequency.exponentialRampToValueAtTime(baja, t + l); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + l); o.connect(g).connect(sal); o.start(t); o.stop(t + l + .02); },
  soplo(t, l, v, f, q = 1) { if (!this.c) return; const c = this.c, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.ruido; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + l); s.connect(b).connect(g).connect(this.fx); s.start(t, Math.random() * .5, l + .02); },
  toca(k) {
    if (!this.c) return; const t = this.c.currentTime, n = (...a) => this.nota(...a), s = (...a) => this.soplo(...a);
    ({
      toque: () => { n(620, t, .06, .25); }, poner: () => { s(t, .07, .5, 900); n(300, t, .07, .3); }, mal: () => { n(190, t, .18, .4, 'triangle', this.fx, 130); }, gira: () => s(t, .1, .4, 2200),
      tijera: () => { s(t, .05, .5, 5200, 3); s(t + .06, .04, .35, 3800, 3); }, punto: () => { s(t, .028, .42, 1500, 1.4); n(92, t, .035, .35, 'square'); }, clin: () => { n(2400, t, .25, .3, 'sine'); n(3300, t, .18, .15, 'sine'); },
      nota: () => { n(784, t, .12, .3); n(1175, t + .08, .2, .3); }, puerta: () => { [1568, 1319, 1568].forEach((f, i) => n(f, t + i * .11, .5, .22, 'sine')); }, dinero: () => { [1320, 1760, 2093].forEach((f, i) => n(f, t + i * .06, .25, .22, 'sine')); },
      ronron: () => { for (let i = 0; i < 26; i++) this.soplo(t + i * .042, .035, .5 * Math.sin((i + 1) / 27 * 3.1), 130, 1); n(640, t, .22, .13, 'sine', this.fx, 820); }, telon: () => { s(t, .9, .35, 600, .6); }, bien: () => { [523, 659, 784, 1047].forEach((f, i) => n(f, t + i * .1, .5, .3)); }, nivel: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => { n(f, t + i * .12, .7, .3); n(f / 2, t + i * .12, .7, .2); }); },
    }[k] || (() => {}))();
  },
  // vals tranquilo: bajo, dos acordes y melodía que improvisa sobre la escala
  musica() {
    const c = this.c; if (!c || c.state !== 'running' || !S.aj.musica) { if (c) this.sig = c.currentTime + .2; return; }
    while (this.sig < c.currentTime + .4) {
      const t = this.sig, N = .36, A = [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14], [4, 7, 11], [9, 12, 16], [2, 5, 9], [7, 11, 17]][this.comp % 8], f = s => 261.63 * Math.pow(2, s / 12);
      this.nota(f(A[0] - 12), t, 1, .5, 'triangle', this.mu); for (const k of [1, 2]) for (const s of A) this.nota(f(s), t + N * k, .5, .16, 'triangle', this.mu);
      if (this.comp % 16 > 3) for (const k of Math.random() < .5 ? [0, 2] : [0, 1, 2]) if (Math.random() < .8) this.nota(f(A[Math.floor(Math.random() * 3)] + 12), t + N * k, .8, .3, 'sine', this.mu);
      this.sig += N * 3; this.comp++;
    }
  },
};
