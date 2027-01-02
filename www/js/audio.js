// Sonido: todo se sintetiza aquí. La música reacciona a la tensión (0..1).
'use strict';
const SND = (() => {
  const S = { tension: 0, boss: 0, theme: null };
  let ac, master, mus, sfx, rev, noise, drone, dread, nextBell = 0, nextBeat = 0, step = 0, vm = .7, vs = .8;
  S.start = () => {
    if (ac) { if (ac.state === 'suspended' && !S.held) ac.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C(); master = ac.createDynamicsCompressor(); master.connect(ac.destination);
    mus = ac.createGain(); sfx = ac.createGain(); mus.connect(master); sfx.connect(master);
    noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const ir = ac.createBuffer(2, ac.sampleRate * 3, ac.sampleRate); for (let c = 0; c < 2; c++) { const q = ir.getChannelData(c); for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / q.length, 3.2); }
    rev = ac.createConvolver(); rev.buffer = ir; const wet = ac.createGain(); wet.gain.value = .55; rev.connect(wet); wet.connect(mus);
    // zumbido grave de la cripta
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 190; const g = ac.createGain(); g.gain.value = .16; f.connect(g); g.connect(mus); g.connect(rev);
    drone = [1, 1.004, 1.5].map((k, i) => { const o = ac.createOscillator(); o.type = i === 2 ? 'triangle' : 'sawtooth'; o.k = k; o.frequency.value = 55 * k; o.connect(f); o.start(); return o; }); drone.f = f;
    // segundas menores que crecen con el peligro
    const dg = ac.createGain(); dg.gain.value = 0; const df = ac.createBiquadFilter(); df.type = 'bandpass'; df.frequency.value = 520; df.Q.value = 1.2; df.connect(dg); dg.connect(mus); dg.connect(rev);
    dread = [6, 6.36, 8.98].map(k => { const o = ac.createOscillator(); o.type = 'sawtooth'; o.k = k; o.frequency.value = 55 * k; o.connect(df); o.start(); return o; }); dread.g = dg;
    // viento
    const n = ac.createBufferSource(); n.buffer = noise; n.loop = true; const nf = ac.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 340; nf.Q.value = .8; const ng = ac.createGain(); ng.gain.value = .02; const lf = ac.createOscillator(), lg = ac.createGain(); lf.frequency.value = .09; lg.gain.value = 180; lf.connect(lg); lg.connect(nf.frequency); lf.start(); n.connect(nf); nf.connect(ng); ng.connect(mus); n.start();
    S.volume(vm, vs);
  };
  S.volume = (m, s) => { vm = m; vs = s; if (!ac) return; mus.gain.setTargetAtTime(m * .9, ac.currentTime, .1); sfx.gain.setTargetAtTime(s * .9, ac.currentTime, .05); };
  S.hold = h => { S.held = h; if (ac) h ? ac.suspend() : ac.resume(); };
  const tone = (f, t, dur, type, v, to, slide) => {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0004, t + dur); o.connect(g); to.forEach(x => g.connect(x)); o.start(t); o.stop(t + dur + .02);
  };
  const hiss = (t, dur, f0, f1, v, q = .8) => {
    const n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = noise; n.loop = true; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0004, t + dur); n.connect(f); f.connect(g); g.connect(sfx); n.start(t, Math.random()); n.stop(t + dur);
  };
  S.tick = () => {
    if (!ac || ac.state !== 'running' || !S.theme) return;
    const t = ac.currentTime, T = S.tension, r = S.theme.root;
    drone.forEach(o => o.frequency.setTargetAtTime(r * o.k * (S.boss && o.k === 1.5 ? .94 : 1), t, 1.5)); drone.f.frequency.setTargetAtTime(170 + T * 420, t, .8);
    dread.forEach(o => o.frequency.setTargetAtTime(r * o.k, t, .8)); dread.g.gain.setTargetAtTime(T * T * .075, t, .6);
    if (t > nextBell) {                               // campanas
      const n = S.theme.notes, f = r * 8 * Math.pow(2, n[Math.random() * n.length | 0] / 12) * (Math.random() < .3 ? .5 : 1), v = .05 * (1 - T * .4);
      [1, 2.76, 5.4].forEach((k, i) => tone(f * k, t, 4.2 / (i + 1), 'sine', v / (i * 1.6 + 1), [mus, rev])); nextBell = t + 1.8 + Math.random() * (5 - T * 2.5);
    }
    if ((T > .35 || S.boss) && t > nextBeat) {        // latido o pulso de jefe
      if (S.boss) { const n = S.theme.notes, k = step++ % 8; tone(r * 2 * Math.pow(2, [0, 0, n[1], 0, 0, n[2], n[1], n[4] - 12][k] / 12), t, .32, 'sawtooth', .10, [mus]); if (k % 4 === 0) { tone(110, t, .3, 'sine', .4, [mus], 38); } if (k % 4 === 2) hiss(t, .09, 3000, 1800, .08); nextBeat = t + .235; }
      else { tone(62, t, .2, 'sine', .32 * T, [mus], 40); tone(56, t + .19, .22, 'sine', .24 * T, [mus], 36); nextBeat = t + 1.15 - T * .55; }
    }
  };
  const FX = {
    blaze: t => { hiss(t, .55, 260, 1900, .7); tone(130, t, .4, 'sawtooth', .16, [sfx], 48); },
    swing: t => hiss(t, .1, 1500, 3600, .12), hit: t => { tone(210, t, .11, 'square', .13, [sfx], 80); hiss(t, .07, 900, 400, .25); },
    block: t => { tone(880, t, .16, 'square', .09, [sfx], 420); tone(1320, t, .3, 'triangle', .12, [sfx]); hiss(t, .06, 3000, 1500, .3); },
    hurt: t => { tone(150, t, .35, 'sawtooth', .28, [sfx], 45); hiss(t, .25, 700, 160, .5); },
    coin: t => { tone(1180, t, .09, 'square', .05, [sfx]); tone(1760, t + .06, .16, 'square', .05, [sfx]); },
    cabo: t => [523, 659, 880].forEach((f, i) => tone(f, t + i * .07, .28, 'triangle', .14, [sfx])),
    die: t => { hiss(t, .5, 2400, 200, .3); tone(330, t, .45, 'triangle', .14, [sfx], 60); },
    chest: t => { tone(90, t, .25, 'square', .07, [sfx], 140); [660, 880, 1320].forEach((f, i) => tone(f, t + .2 + i * .06, .25, 'triangle', .1, [sfx])); },
    warn: t => { tone(740, t, .5, 'sawtooth', .07, [sfx], 1100); tone(784, t, .5, 'sawtooth', .07, [sfx], 1180); },
    stairs: t => [0, 1, 2, 3].forEach(i => { hiss(t + i * .16, .1, 420 - i * 60, 200, .4); tone(120 - i * 14, t + i * .16, .12, 'sine', .25, [sfx], 60); }),
    roar: t => { tone(95, t, 1.1, 'sawtooth', .3, [sfx, rev], 34); tone(101, t, 1.1, 'square', .14, [sfx], 38); hiss(t, .9, 500, 120, .5); },
    boom: t => { tone(80, t, .6, 'sine', .6, [sfx], 26); hiss(t, .5, 600, 90, .7); }, dark: t => { tone(420, t, 1.1, 'sine', .14, [sfx, rev], 60); hiss(t, .8, 2200, 140, .3); },
    out: t => { hiss(t, 1.4, 1700, 110, .45); tone(220, t, 1.6, 'sine', .2, [sfx, rev], 30); }, sing: t => [392, 415, 587].forEach(f => tone(f, t, .7, 'triangle', .06, [sfx, rev])),
    ui: t => tone(330, t, .06, 'square', .05, [sfx]), buy: t => [392, 523, 784].forEach((f, i) => tone(f, t + i * .05, .2, 'square', .05, [sfx])), no: t => tone(110, t, .18, 'square', .09, [sfx], 80),
    zap: t => { hiss(t, .22, 5200, 900, .35, .5); tone(1500, t, .18, 'sawtooth', .12, [sfx], 180); tone(90, t + .03, .25, 'square', .1, [sfx], 40); },
    gong: t => { [1, 1.48, 2.36, 3.1].forEach((k, i) => tone(196 * k, t, 2.2 / (i + 1), 'sine', .28 / (i + 1), [sfx, rev])); hiss(t, .12, 2600, 900, .3); },
    win: t => [262, 311, 392, 523, 622].forEach((f, i) => tone(f, t + i * .13, .9, 'triangle', .13, [sfx, rev])), step: t => hiss(t, .035, 380, 240, .10), murmur: t => tone(300 + Math.random() * 190, t, .055, 'triangle', .075, [sfx], 250 + Math.random() * 120)
  };
  S.play = n => { if (ac && ac.state === 'running' && vs > 0) FX[n](ac.currentTime); };
  return S;
})();
