// Pisos 11 al 20 (2.8): conducta de sus enemigos y jefes, la escena del fondo y los números de la pantalla de estadísticas. Los textos están en data4.js.
'use strict';
GAME.more(A => {
  const G = GAME, { MIND, DIE, move, go, toward, dist, wallAt, part, burst, blow, bossIn, summon, strike, popup, dodged, voz } = A, tau = Math.PI * 2;
  const face = e => { e.face = A.P.x > e.x ? 1 : -1; }, aimAt = e => Math.atan2(A.P.y - e.y, A.P.x - e.x), giro = a => Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
  const ronda = (e, v, dt) => { const [x, y] = toward(e); if (move(e, -y * e.side * v * dt, x * e.side * v * dt)) e.side *= -1; face(e); e.fr += dt * v * .18; };      // da vueltas a tu alrededor
  const cansa = (e, t, s) => { e.st = 'tired'; e.t = t; e.weak = 1; popup(e.x, e.y - (e.T.boss ? 46 : 26), s, [1, .9, .5]); };
  const shoot = (e, k, a, v, o = {}) => G.shots.push({ k, x: e.x, y: e.y - 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 2.4, e, dmg: e.T.dmg, ...o });
  const lanza = (e, t) => { e.st = 'dash'; e.wind = 1; e.t = t; face(e); };
  // embestida hacia un punto: 'fin' o 'pared' al terminar. ojo = a dónde apunta
  const embiste = (e, d, dt, v, dur, r, c, ojo = A.P) => {
    if (e.wind) { e.face = ojo.x > e.x ? 1 : -1; if (Math.random() < dt * 20) part(e.x + rnd(-6, 6), e.y, rnd(2, 16), 0, 0, 12, .35, '*', c, true); if (e.t < 0) { const a = Math.atan2(ojo.y - e.y, ojo.x - e.x); e.wind = 0; e.t = dur; e.hx = Math.cos(a) * v; e.hy = Math.sin(a) * v; e.bit = 0; SND.play('swing'); } return null; }
    const w = move(e, e.hx * dt, e.hy * dt); e.fr += dt * 16; if (Math.random() < dt * 40) part(e.x, e.y, rnd(2, 14), 0, 0, 0, .3, pick('=-~'), c, true);
    if (!e.bit && d < r) { e.bit = 1; if (!G.hurt(e.T.dmg, e, e.x, e.y)) dodged(); } return w ? 'pared' : e.t < 0 ? 'fin' : null;
  };
  // surco: una fila de círculos que revientan uno detrás de otro, hasta la primera pared
  const surco = (e, a, n, o = {}) => { const { gap = 10, r = 7.5, t0 = .4, paso = .11, dmg = e.T.dmg * .8, c = [1, .78, .45] } = o; for (let i = 1; i <= n; i++) { const x = e.x + Math.cos(a) * gap * i, y = e.y + Math.sin(a) * gap * .9 * i; if (wallAt(x, y)) break; G.mark({ x, y, r, t: t0 + i * paso, e, dmg, c, leve: 1, f: m => G.fx.push({ k: 'pua', x: m.x, y: m.y, t: 0, d: .5 }) }); } };

  // ---------- Las obras ----------
  MIND.picapedrero = (e, d, dt, { T, wake0 }) => {
    if (e.st === 'idle') { if (wake0) { e.st = 'chase'; e.t = rnd(.4, 1.2); } return; }
    if (e.st === 'swing') { if (e.t < 0) { blow(e, 18); e.st = 'chase'; e.cd = 1.1; } return; }
    if (e.st === 'throw') { if (e.t > .15) { e.la = aimAt(e); face(e); } if (e.t < 0) { surco(e, e.la, 8, { t0: .26, paso: .1 }); SND.play('pico'); G.shake = Math.max(G.shake, .3); burst({ x: e.x + e.face * 9, y: e.y }, 8, [.75, .6, .42], false, 8, '.:,o%'); e.st = 'tired'; e.t = 1.25; } return; }
    if (e.st === 'tired') { if (e.t < 0) { e.st = 'chase'; e.t = rnd(1.1, 2); } return; }
    if (d < 15 && e.cd < 0) { e.st = 'swing'; e.t = .6; return; } if (e.t < 0) { if (e.see && d > 20 && d < 78) { e.st = 'throw'; e.t = .65; return; } e.t = .4; }
    if (d > 13) go(e, T.spd, dt); else face(e);
  };
  MIND.vagoneta = (e, d, dt, { T, wake0 }) => {
    if (e.st !== 'tired') e.weak = 0; if (e.st === 'idle') { if (wake0) { e.st = 'chase'; e.t = rnd(.4, 1); } return; }
    if (e.st === 'dash') {
      if (!e.wind) for (const o of A.L.foes) if (o !== e && !o.dead && !o.T.boss && dist(o, e) < 12 && !(o.atr > G.time)) { o.atr = G.time + .7; strike(o, 7 + G.floor * .7, true, 'eco'); if (!o.dead) { o.kx = e.hx * 1.1; o.ky = e.hy * 1.1; } G.say('vagonazo', { p: .6, mood: 'feliz' }); }
      const r = embiste(e, d, dt, 148, 1.5, 13, [1, .7, .35]); if (r === 'pared') { cansa(e, 2.1, 'volcada'); G.shake = Math.max(G.shake, .5); SND.play('boom'); burst(e, 16, [.6, .6, .66], false, 14, '#%o*'); } else if (r) { e.st = 'chase'; e.t = rnd(.9, 1.6); } return;
    }
    if (e.st === 'tired') { if (e.t < 0) { e.st = 'chase'; e.t = rnd(.6, 1.2); } return; }
    if (d > 36 || !e.see) go(e, T.spd, dt); else face(e); if (e.t < 0) { if (e.see && d < 92) { lanza(e, .75); SND.play('riel'); } else e.t = .4; }
  };

  // ---------- El barrio enterrado ----------
  // estocada: daña en línea recta hacia donde quedó apuntando, no alrededor
  const estocada = (e, r, w) => { const d = dist(e, A.P); G.fx.push({ k: 'chuzo', x: e.x, y: e.y, a: e.la, r, t: 0, d: .2, c: [1, .85, .55] }); if (d < 9 || d < r && giro(aimAt(e) - e.la) < w) blow(e, r); else { SND.play('swing'); if (d < r + 14 && A.P.roll > -.35) dodged(); } };
  MIND.sereno = (e, d, dt, { T, wake0 }) => {
    if (e.st === 'idle') { if (wake0) { e.st = 'chase'; e.cd = rnd(.2, .6); voz(e, 'grito'); } return; }
    if (e.st === 'swing') { if (e.t > .16) { e.la = aimAt(e); face(e); } else if (d > 12) move(e, Math.cos(e.la) * 70 * dt, Math.sin(e.la) * 70 * dt); if (e.t < 0) { estocada(e, 33, .45); if (--e.n > 0) e.t = e.n === 1 ? .9 : .45; else { e.st = 'tired'; e.t = 1.5; } } return; }
    if (e.st === 'tired') { if (e.t < 0) { e.st = 'chase'; e.cd = rnd(.3, .9); } return; }
    if (d < 29 && e.see && e.cd < 0) { e.st = 'swing'; e.t = .62; e.n = 3; face(e); return; } if (d > 25 || !e.see) go(e, T.spd, dt); else if (d < 15) go(e, T.spd, dt, true); else ronda(e, 15, dt);
  };
  MIND.chinchinero = (e, d, dt, { T, wake0 }) => {
    if (e.st !== 'tired') e.weak = 0; if (e.st === 'idle') { if (wake0) { e.st = 'chase'; e.t = rnd(.5, 1.2); } return; }
    if (e.st === 'play') {
      e.face = Math.sin(G.time * 13) > 0 ? 1 : -1; if (Math.random() < dt * 12) part(e.x + rnd(-8, 8), e.y, rnd(10, 24), rnd(-8, 8), 0, 9, .8, pick('dbPq'), [1, .85, .5], true);
      if ((e.b -= dt) < 0) { if (e.n-- > 0) { e.b = .95; G.fx.push({ k: 'ring', x: e.x, y: e.y, r: 0, max: 44, t: 0, d: 1, c: [1, .72, .35], foe: e, dmg: T.dmg }); SND.play('bombo'); } else cansa(e, 1.9, 'mareado'); } return;
    }
    if (e.st === 'tired') { if (e.t < 0) { e.st = 'chase'; e.t = rnd(1.2, 2.2); } return; }
    if (d > 40 || !e.see) go(e, T.spd, dt); else if (d < 22) go(e, T.spd, dt, true); else ronda(e, 24, dt); if (e.t < 0) { if (e.see && d < 52) { e.st = 'play'; e.b = .65; e.n = 3; e.t = 9; } else e.t = .4; }
  };

  // ---------- El fondo ----------
  MIND.hoyo = (e, d, dt, { T, wake0 }) => {
    const P = A.P; if (e.st === 'idle') { if (d < 48 || wake0 && G.alarm > 0) { e.st = 'chase'; e.t = .3; } return; }
    if (e.st === 'cast') { if (e.t < 0) { e.st = 'traga'; e.t = 1.5; SND.play('hoyo'); } return; }
    if (e.st === 'traga') {
      const a = Math.atan2(e.y - P.y, e.x - P.x); for (let i = 0; i < 2; i++) if (Math.random() < dt * 30) { const q = rnd(tau), r = rnd(20, 46); part(e.x + Math.cos(q) * r, e.y + Math.sin(q) * r * .8, 2, -Math.cos(q) * r * 1.6, -Math.sin(q) * r * 1.3, 0, .5, pick('.:,o'), [.75, .62, .9], true); }
      if (d < 50 && !(P.roll > 0) && !(P.inv > 0)) { const v = 15 + 21 * (1 - d / 50); move(P, Math.cos(a) * v * dt, Math.sin(a) * v * dt); }
      if (d < 8 && !(P.roll > 0)) { G.hurt(T.dmg, e, e.x, e.y); e.st = 'tired'; e.t = 1.8; SND.play('muerde'); } else if (e.t < 0) { e.st = 'tired'; e.t = 1.3; } return;
    }
    if (e.st === 'swing') { if (e.t < 0) { SND.play('muerde'); blow(e, 14); e.st = 'tired'; e.t = 1; } return; }
    if (e.st === 'tired') { if (e.t < 0) { e.st = 'chase'; e.t = rnd(1, 1.8); } return; }
    if (d < 9 && e.cd < 0) { e.st = 'swing'; e.t = .55; e.cd = 1.5; return; } if (e.t < 0) { if (e.see && d < 46) { e.st = 'cast'; e.t = .6; return; } e.t = .3; }
    if (d > 7) go(e, T.spd, dt); if (Math.random() < dt * 9) part(e.x + rnd(-7, 7), e.y + rnd(-4, 4), 1, 0, 0, rnd(5, 12), .4, pick('.:,'), [.5, .46, .6], false);
  };
  MIND.ciego = (e, d, dt, { T }) => {
    const P = A.P, ruido = Math.hypot(P.vx, P.vy) > 13 || P.roll > 0 || P.atk > 0 || G.flash > .5 || G.alarm > 0; if (e.st !== 'tired') e.weak = 0;
    if (ruido && d < 92 || e.hurt > 0) { e.ox = P.x; e.oy = P.y; e.calla = 0; } else e.calla = (e.calla || 0) + dt;
    if (e.st === 'idle') { if (ruido && d < 72 * (P.A.sneak || 1) || e.hurt > 0 || G.alarm > 0) { e.st = 'chase'; e.cd = rnd(.2, .6); } return; }
    if (e.st === 'dash') { const r = embiste(e, d, dt, 128, .34, 11, [.75, .85, 1], { x: e.ox, y: e.oy }); if (r) { if (--e.n > 0) lanza(e, .34); else cansa(e, 1.5, 'perdido'); } return; }
    if (e.st === 'tired') { if (e.t < 0) { e.st = 'chase'; e.cd = rnd(.4, 1); } return; }
    const q = Math.hypot(e.ox - e.x, e.oy - e.y); if (q < 46 && e.cd < 0 && e.calla < .35 && e.see) { e.n = 3; lanza(e, .55); return; }
    if (e.calla < .35 && !e.see) go(e, T.spd, dt); else if (q > 5) { const a = Math.atan2(e.oy - e.y, e.ox - e.x); e.face = Math.cos(a) > 0 ? 1 : -1; e.fr += dt * T.spd * .18; if (move(e, Math.cos(a) * T.spd * .8 * dt, Math.sin(a) * T.spd * .8 * dt)) { e.ox = e.x; e.oy = e.y; } }
    else if (e.calla > 1 && e.t < 0) { e.t = rnd(1, 1.8); popup(e.x, e.y - 22, '?', [.8, .9, 1]); const a = rnd(tau); e.ox = e.x + Math.cos(a) * 26; e.oy = e.y + Math.sin(a) * 20; }
  };

  // ---------- Jefes ----------
  // algo que cruza la sala de lado a lado: primero se ve la línea, luego pasa
  const cruza = (e, k, h, s, p, o = {}) => {
    const R = A.L.end, x0 = R.x * TW + 5, x1 = (R.x + R.w) * TW - 5, y0 = R.y * TH + 5, y1 = (R.y + R.h) * TH - 4, v = o.v || 125, t = o.t || .9, c = o.c || [1, .45, .25]; p = h ? Math.max(y0 + 4, Math.min(y1 - 3, p)) : Math.max(x0 + 5, Math.min(x1 - 5, p));
    const a = h ? { x: s > 0 ? x0 : x1, y: p } : { x: p, y: s > 0 ? y0 : y1 }, b = h ? { x: s > 0 ? x1 : x0, y: p } : { x: p, y: s > 0 ? y1 : y0 }, l = Math.hypot(b.x - a.x, b.y - a.y); G.fx.push({ k: 'via', x0: a.x, y0: a.y, x1: b.x, y1: b.y, t: 0, d: t, c });
    G.soon(t, () => { if (e.dead) return; SND.play(o.son || 'riel'); G.shots.push({ k, x: a.x, y: a.y, vx: (b.x - a.x) / l * v, vy: (b.y - a.y) / l * v, t: l / v, e, dmg: e.T.dmg * (o.dmg || .8), r: 10, paso: 1, fly: 1, c }); });
  };
  const roca = (e, x, y, t) => { if (wallAt(x, y)) return; G.fx.push({ k: 'roca', x, y, t: 0, d: t }); G.mark({ x, y, r: 10.5, t, e, dmg: e.T.dmg * .75, c: [.85, .74, .58], leve: 1, f: m => burst(m, 10, [.7, .62, .5], false, 10, '#%o.') }); };
  // elige un ataque distinto del anterior
  const otro = (e, l) => e.ult = pick(l.filter(k => k !== e.ult));

  MIND.capataz = (e, d, dt, { T }) => {
    if (bossIn(e, d)) return; const rage = e.hp < e.max / 2, P = A.P; if (e.st !== 'tired') e.weak = 0;
    if (e.st === 'walk') {
      if (d > 46) go(e, T.spd, dt); else if (d > 26) ronda(e, 20, dt); else if (d > 15) go(e, T.spd * .8, dt); else face(e); if (d < 24 && e.cd < 0) { e.st = 'swing'; e.t = .65; e.n2 = rage ? 1 : 0; return; }
      if (e.t < 0) { if ((e.n = (e.n || 0) + 1) % 4 === 0) { cansa(e, 2.5, 'sin aire'); G.say('cansado', { p: .35 }); return; } otro(e, rage ? ['rocas', 'vagon', 'dinamita'] : ['rocas', 'vagon']); e.st = 'cast'; e.t = .5; SND.play('silbato'); popup(e.x, e.y - 46, '¡fiuu!', [1, .95, .7]); }
    } else if (e.st === 'swing') { if (e.t < 0) { blow(e, 27); G.shake = Math.max(G.shake, .35); for (const o of rage ? [-.45, 0, .45] : [0]) surco(e, aimAt(e) + o, 5, { gap: 10, r: 7, t0: .3, paso: .07, dmg: T.dmg * .6 }); if (e.n2-- > 0) { e.t = .5; face(e); } else { e.cd = 1.3; e.st = 'walk'; e.t = Math.max(e.t, rnd(.3, .9)); } } }
    else if (e.st === 'cast') {
      face(e); if (e.t > 0) return; e.st = 'espera'; e.t = 1;
      if (e.ult === 'rocas') {
        const q = (e.q = (e.q || 0) + 1) % 3, x = P.x, y = P.y; if (q === 1) for (let i = -4; i <= 4; i++) { roca(e, x + i * 17, y, 1 + Math.abs(i) * .05); if (rage && i) roca(e, x, y + i * 15, 1.5 + Math.abs(i) * .05); }
        else if (q === 2) { const g = rnd(tau); roca(e, x, y, .95); for (let i = 0; i < 8; i++) if (i) roca(e, x + Math.cos(g + i / 8 * tau) * 25, y + Math.sin(g + i / 8 * tau) * 22, 1.25); } else for (let i = 0; i < (rage ? 8 : 6); i++) G.soon(i * .26, () => { if (!e.dead) roca(e, P.x + P.vx * .4, P.y + P.vy * .4, .85); });
      } else if (e.ult === 'vagon') { const h = Math.random() < .6; cruza(e, 'vagon', h, pick([-1, 1]), h ? P.y : P.x, {}); G.soon(rage ? .35 : .8, () => { if (!e.dead) cruza(e, 'vagon', !h, pick([-1, 1]), h ? P.x : P.y, {}); }); if (rage) G.soon(1.1, () => { if (!e.dead) cruza(e, 'vagon', h, pick([-1, 1]), h ? P.y : P.x, {}); }); e.t = rage ? 1.1 : .9; }
      else { if (!e.din) { e.din = 1; G.say('dinamita', { force: true, mood: 'susto' }); } const g = rnd(tau); for (let i = 0; i < 3; i++) { const a = g + i / 3 * tau, x = P.x + Math.cos(a) * 19, y = P.y + Math.sin(a) * 16; if (wallAt(x, y)) continue; G.fx.push({ k: 'dinamita', x0: e.x, y0: e.y - 16, x, y, t: 0, d: 1.5 }); G.mark({ x, y, r: 17, t: 1.5, e, dmg: T.dmg, c: [1, .6, .25], both: 1 }); } SND.play('swing'); e.t = 1; }
    } else if (e.st === 'espera') { if (d > 30) go(e, T.spd * .7, dt); else ronda(e, 16, dt); if (e.t < 0) { e.st = 'walk'; e.t = rnd(.3, .8) * (rage ? .7 : 1); } }
    else if (e.t < 0) { e.st = 'walk'; e.t = rnd(.3, .9); }
  };
  MIND.casera = (e, d, dt, { T }) => {
    if (bossIn(e, d)) return; const f = e.hp / e.max, rage = f < .5, P = A.P; if (e.st !== 'tired') e.weak = 0;
    if ((e.g || 0) < (f < .3 ? 2 : f < .65 ? 1 : 0)) { e.g = (e.g || 0) + 1; summon(e, 'fantasma', e.g); voz(e, 'grito'); popup(e.x, e.y - 48, '¡vecinos!', [.8, .9, 1]); }
    if (e.st === 'walk') {
      if (d > 48) go(e, T.spd, dt); else if (d < 20) go(e, T.spd * .7, dt, true); else ronda(e, 30, dt); if (d < 22 && e.cd < 0) { e.st = 'swing'; e.t = .55; return; }
      if (e.t < 0) { if ((e.n = (e.n || 0) + 1) % 5 === 0) { cansa(e, 2.4, 'cuenta la plata'); SND.play('coin'); return; } const k = otro(e, rage ? ['llaves', 'escoba', 'portazo', 'chancla'] : ['llaves', 'escoba', 'portazo']); if (k === 'escoba') lanza(e, .55); else { e.st = k === 'portazo' ? 'cast' : 'throw'; e.t = k === 'portazo' ? .8 : .55; } }
    } else if (e.st === 'swing') { if (e.t < 0) { blow(e, 26); SND.play('escoba'); e.cd = 1.5; e.st = 'walk'; e.t = Math.max(e.t, rnd(.2, .7)); } }
    else if (e.st === 'dash') { if (embiste(e, d, dt, 142, .42, 14, [1, .8, .55])) { e.st = 'swing'; e.t = .42; } }
    else if (e.st === 'throw') {
      face(e); if (e.t > 0) return; e.st = 'espera'; e.t = .8;
      if (e.ult === 'llaves') { const tira = o => { if (e.dead) return; const a = aimAt(e), n = rage ? 3 : 2; for (let i = -n; i <= n; i++) shoot(e, 'llave', a + (i + o) * .27, 74, { dmg: T.dmg * .55, c: [1, .84, .4], s: i }); SND.play('llaves'); }; tira(0); if (rage) { G.soon(.42, () => tira(.5)); e.t = 1.1; } }
      else {      // la chancla te busca un rato y luego vuelve a su dueña
        G.say('chancla', { force: true, mood: 'susto' }); SND.play('chancla'); let v = 0; const a = aimAt(e); shoot(e, 'chancla', a, 90, { t: 3.4, fly: 1, r: 8, paso: 1, dmg: T.dmg * .8, c: [1, .5, .7], home: (s, q) => { v += q; const o = v < 1.5 ? P : e, b = Math.atan2(o.y - s.y, o.x - s.x), m = Math.min(1, q * (v < 1.5 ? 3.2 : 9)); s.vx += (Math.cos(b) * 96 - s.vx) * m; s.vy += (Math.sin(b) * 96 - s.vy) * m; if (e.dead || v > 1.6 && Math.hypot(e.x - s.x, e.y - s.y) < 9) s.t = 0; } }); e.t = 1.5;
      }
    } else if (e.st === 'cast') {
      face(e); if (e.t > 0) return; const R = A.L.end, c = { x: (R.x + R.w / 2) * TW, y: (R.y + R.h / 2) * TH }, aro = (x, y) => { if (e.dead) return; G.fx.push({ k: 'ring', x, y, r: 0, max: 66, t: 0, d: 1.4, c: [1, .62, .5], foe: e, dmg: T.dmg * .75 }); SND.play('portazo'); G.shake = Math.max(G.shake, .5); };
      popup(e.x, e.y - 48, '¡desalojo!', [1, .6, .5]); aro(e.x, e.y); G.soon(.95, () => aro(c.x, c.y)); if (rage) G.soon(1.9, () => aro(e.x, e.y)); e.st = 'espera'; e.t = rage ? 2.2 : 1.5;
    } else if (e.st === 'espera') { ronda(e, 22, dt); if (e.t < 0) { e.st = 'walk'; e.t = rnd(.3, .9) * (rage ? .6 : 1); } }
    else if (e.t < 0) { e.st = 'walk'; e.t = rnd(.3, .8); }
  };
  MIND.cava = (e, d, dt, { T }) => {
    if (bossIn(e, d)) return; const rage = e.hp < e.max / 2, P = A.P; if (e.st !== 'tired') e.weak = 0; if (Math.random() < dt * 4) part(e.x + rnd(-12, 12), e.y, rnd(4, 26), 0, 0, -18, .7, '.', [.6, .52, .44], false);
    if (rage && !e.silbo && e.st === 'walk') { e.silbo = 1; e.ult = 'perro'; e.st = 'cast'; e.t = 1.2; SND.play('silbido'); G.say('perro', { force: true, mood: 'susto' }); return; }
    if (e.st === 'walk') {
      if (d > 20) go(e, T.spd * (rage ? 1.3 : 1), dt); else face(e); if (d < 29 && e.cd < 0) { e.st = 'swing'; e.t = .8; e.n2 = rage ? 2 : 1; return; }
      if (e.t < 0) { if ((e.n = (e.n || 0) + 1) % 4 === 0) { cansa(e, 2.9, 'descansa'); G.say('cansado', { p: .5 }); return; } const k = otro(e, rage ? ['surcos', 'palada', 'perro'] : ['surcos', 'palada']); e.st = k === 'palada' ? 'throw' : 'cast'; e.t = k === 'perro' ? .7 : .8; if (k === 'perro') SND.play('silbido'); }
    } else if (e.st === 'swing') { if (e.t < 0) { blow(e, 33); G.shake = Math.max(G.shake, .5); if (e.n2-- > 0) { e.t = e.n2 ? .95 : .55; face(e); } else { e.cd = 1.7; e.st = 'tired'; e.t = .8; } } }
    else if (e.st === 'throw') { face(e); if (e.t < 0) { const a = aimAt(e), n = rage ? 3 : 2; for (let i = -n; i <= n; i++) shoot(e, 'tierra', a + i * .24, 70, { dmg: T.dmg * .45, t: 1.9 }); for (let i = 0; i < 3; i++) { const q = rnd(tau), r = i ? rnd(12, 28) : 0, x = P.x + Math.cos(q) * r, y = P.y + Math.sin(q) * r; if (wallAt(x, y)) continue; const t = 1 + i * .16; G.fx.push({ k: 'tiro', x0: e.x, y0: e.y - 24, x, y, t: 0, d: t, ch: '@', c: [.72, .55, .4] }); G.mark({ x, y, r: 10, t, e, dmg: T.dmg * .6, c: [.8, .64, .46], leve: 1 }); } SND.play('pico'); e.st = 'espera'; e.t = .6; } }
    else if (e.st === 'cast') {
      face(e); if (e.t > 0) return; e.st = 'espera';
      if (e.ult === 'surcos') { const n = rage ? 7 : 6, a = aimAt(e), abre = o => { if (e.dead) return; for (let i = 0; i < n; i++) surco(e, a + (i + o) / n * tau, 9, { gap: 10.5, r: 7.5, t0: .42, paso: .085, dmg: T.dmg * .7 }); SND.play('pala'); G.shake = Math.max(G.shake, .8); }; abre(0); G.soon(.9, () => abre(.5)); if (rage) G.soon(1.8, () => abre(.25)); e.t = rage ? 1.9 : 1.3; }
      else { const n = e.hp < e.max / 4 ? 4 : 3; for (let i = 0; i < n; i++) G.soon(i * .75, () => { if (e.dead) return; const h = !(i % 2); cruza(e, 'perro', h, pick([-1, 1]), h ? P.y : P.x, { v: 150, t: .8, c: [.55, .8, 1], son: 'ladrido', dmg: .7 }); }); e.t = .8; }
    } else if (e.st === 'espera') { if (d > 30) go(e, T.spd * .6, dt); else face(e); if (e.t < 0) { e.st = 'walk'; e.t = rnd(.4, 1) * (rage ? .7 : 1); } }
    else if (e.t < 0) { e.st = 'walk'; e.t = rnd(.4, 1); }
  };
  DIE.cava = () => G.soon(.9, () => G.say(0, { text: '...Se sentó. Por fin se sentó.', force: true, mood: 'triste' }));

  // ---------- Dibujo de lo que lanzan ----------
  const px = () => GFX.px, M = ART.F, tiro = G.sys.shot, FXS = G.sys.fx, giro16 = a => Math.round(a / tau * 16) & 15, S = A.S;
  const suelto = (k, s, f) => S[k] && GFX.sprite(S[k][+(s.vx < -1)][f], s.x, s.y, { sh: 1, z: k === 'perro' ? Math.abs(Math.sin(G.time * 13)) * 4 : 0 });
  G.sys.shot = (s, t) => {
    if (s.k === 'vagon') { if (Math.random() < .4) part(s.x - s.vx * .05, s.y, 2, rnd(-12, 12), rnd(-6, 6), 14, .35, '*', [1, .7, .3], true); return suelto('vagoneta', s, M.walk + (t * 18 | 0) % 8); }
    if (s.k === 'perro') return suelto('perro', s, M.walk + (t * 20 | 0) % 8);
    if (s.k === 'llave') return px() ? GFX.sprite(S.fxLlave[giro16(t * 11 + s.s)], s.x, s.y, { z: 7, ay: .5 }) : (GFX.glyph('F', s.x, s.y, [1, .84, .36], 1, true, 6, 2.2), GFX.glyph('o', s.x - s.vx * .03, s.y - s.vy * .03, [1, .84, .36], 1, true, 6, 1.8));
    if (s.k === 'chancla') { if (px()) return GFX.sprite(S.fxChancla[giro16(t * 15)], s.x, s.y, { z: 8, ay: .5, scale: 1.25 }); for (let i = -2; i <= 2; i++) GFX.glyph(i < 0 ? '=' : '#', s.x + Math.cos(t * 15) * i * 2, s.y + Math.sin(t * 15) * i * 1.8, [1, .5, .7], 1, true, 7, 2.2); return; }
    return tiro(s, t);
  };
  Object.assign(FXS, {
    chuzo: (x, q) => { const n = x.r / 1.5 | 0, f = Math.min(1, q * 3), al = 1 - q * q; for (let i = 4; i < n * f; i++) { const k = i / n; GFX.glyph(px() ? '#' : '=', x.x + Math.cos(x.a) * i * 1.5, x.y - 7 + Math.sin(x.a) * i * 1.4, k > .8 ? [1, 1, .95] : x.c, al * (.35 + k * .65), true, 0, px() ? 3.4 * (1 - Math.abs(k - .7)) + .6 : 1.7); } },
    // por aquí va a pasar algo: dos rieles que se encienden y una flecha que corre hacia donde va
    via: (x, q) => {
      const dx = x.x1 - x.x0, dy = x.y1 - x.y0, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, ya = q > .7, c = ya ? [1, .26, .16] : x.c, al = Math.min(1, q * 6) * (ya ? .75 + .25 * Math.sin(G.time * 45) : .8), n = l / (px() ? 2.6 : 3) | 0;
      for (let i = 0; i <= n; i++) { const k = i / n, X = x.x0 + dx * k, Y = x.y0 + dy * k; for (const o of [-8, 8]) px() ? GFX.box(X - uy * o, Y + ux * o * .8, ux ? 7 : 3, ux ? 3 : 7, c, al) : GFX.glyph('#', X - uy * o, Y + ux * o * .8, c, al, true, 0, 1.6); if (px() && i % 3 === 0) for (let o = -6; o <= 6; o += 3) GFX.box(X - uy * o, Y + ux * o * .8, 2, 2, c, al * .4); }
      for (let d = (G.time * 70) % 24; d < l; d += 24) GFX.glyph(Math.abs(ux) > .5 ? (ux > 0 ? '>' : '<') : uy > 0 ? 'v' : '^', x.x0 + ux * d, x.y0 + uy * d, [1, 1, .9], al, true, 1, px() ? 3.4 : 3);
    },
    roca: (x, q) => { const z = (1 - q * q) * 110; GFX.sprite(S.pie[1], x.x, x.y, { ay: .5, a: .3 + q * .4, scale: .7 + q * .8 }); if (px()) return GFX.sprite(S.fxRoca[(x.x * 7 | 0) & 3], x.x, x.y, { z: z + 4, ay: .5, scale: 1.15 }); for (const [o, p, c] of [[-2, 0, '@'], [2, 0, '#'], [0, 2.4, '%'], [0, -2, '@']]) GFX.glyph(c, x.x + o, x.y, [.85, .75, .62], 1, true, z + 4 + p, 2.8); },
    dinamita: (x, q) => { const k = Math.min(1, q * 2.2), X = x.x0 + (x.x - x.x0) * k, Y = x.y0 + (x.y - x.y0) * k, z = Math.sin(k * 3.14) * 22 + 3, l = (q * q * 22 | 0) % 2; if (Math.random() < .5) part(X + 2, Y, z + 4, rnd(-10, 10), rnd(-10, 10), 12, .25, '*', [1, .8, .3], true); if (px()) return GFX.sprite(S.fxDinamita[(k < 1 ? (q * 30 | 0) % 2 * 2 : 0) + l], X, Y, { z, ay: .5, scale: 1 + l * .12 * +(q > .6) }); for (const o of [-1.8, 0, 1.8]) GFX.glyph('I', X + o, Y, l && q > .6 ? [1, .9, .7] : [1, .25, .25], 1, true, z, 2.4); GFX.glyph('*', X + 1, Y, [1, .85, .35], 1, true, z + 4, 2); }
  });
  const luces = G.sys.lights; G.sys.lights = (ex, fl) => { luces(ex, fl); for (const e of A.L.foes) if (!e.dead && e.vis > .2 && ex.length < 26 && (e.k === 'sereno' || e.k === 'picapedrero' || e.k === 'capataz' || e.k === 'cava')) ex.push({ x: e.x - (e.k === 'sereno' ? e.face * 7 : 0), y: e.y - 3, r: (e.k === 'sereno' ? 30 : e.k === 'capataz' ? 34 : e.k === 'cava' ? 26 : 16) * fl, c: e.k === 'cava' ? [.5, .7, 1.1] : [1, .62, .26] }); };

  // ---------- El fondo: qué hacer después de vencer a El Que Cava ----------
  G.fondo = () => {      // se detiene la partida; todo el tesoro ya está a salvo, aunque el móvil cierre el juego
    const L = A.L; for (const i of L.items) if (i.k === 'moneda') G.gold += i.raw ? i.v : A.loot(i.v); L.items = L.items.filter(i => i.k !== 'moneda'); G.fx = []; G.shots = []; SAVE.curso = G.gold; SAVE.save(); SND.tension = 0; A.pause('fondo');
  };
  G.tapa = () => { G.acaba('hueso'); G.finish('fondo'); };
  G.sigue = () => { G.mode = 'play'; UI.hide(); SND.play('stairs'); A.next(); };

  // ---------- Lo que la vela cuenta al bajar ----------
  const reglas = G.reglas; G.reglas = () => {
    reglas(); const marca = SAVE.record, P = A.P; if (G.reto || G.prac) return;
    (P.on.entra = P.on.entra || []).push(f => { if (f > 20 && !G.ser.aire) { G.ser.aire = 1; UI.toast('Falta el aire: la vela se gasta más rápido en cada piso'); } if (f > Math.max(21, marca) && marca > 20) { if (!G.ser.marca) { G.ser.marca = 1; G.palabra = 'marca'; } } else if (SAY['piso' + f] && (f > marca || Math.random() < .5)) G.palabra = 'piso' + f; });
  };
  const saludo = G.saludo; G.saludo = V => { const p = G.palabra; G.palabra = null; return p ? pick(SAY[p]) : saludo(V); };      // al empezar en un atajo también se cuenta la historia
  const cartel = G.cartel; G.cartel = () => !G.reto && G.floor > 20 ? `Piso ${G.floor} · récord ${Math.max(SAVE.record, G.floor)}` : cartel();

  // ---------- Estadísticas ----------
  const suma = (o, k, n) => { SAVE[o][k] = Math.round((SAVE[o][k] || 0) + n); }, mayor = o => Object.entries(o).sort((a, b) => b[1] - a[1])[0] || [];
  // de quién es un nombre de causa: los raros llevan apellido, así que gana el nombre más largo que encaje
  G.quien = c => c && Object.keys(FOES).filter(k => c.startsWith(FOES[k].n)).sort((a, b) => FOES[b].n.length - FOES[a].n.length)[0];
  G.anota = how => {      // se llama una vez al terminar cada partida
    if (G.prac) return; const P = A.P; suma('est', 't', G.elapsed); suma('est', 'n', 1); if (!G.rg.azar) suma('uso', P.W.uid, Math.max(1, G.elapsed)); suma('uso', P.V.id, Math.max(1, G.elapsed));
    if (how === 'muerte' && G.cause !== 'La cobardía') suma('mata', G.quien(G.cause) || (G.cause ? 'otro' : 'oscuridad'), 1);
  };
  const acaba = G.finish; G.finish = how => {
    const antes = SAVE.oro; if (how !== 'practica') { if (G.elapsed - G.causeT > 9) G.cause = null; G.anota(how); } acaba(how); if (how !== 'practica') { suma('est', 'oro', Math.max(0, SAVE.oro - antes)); SAVE.save(); }
  };
  G.cuentas = () => {
    const e = SAVE.est, c = SAVE.cuenta, m = Object.fromEntries(Object.entries(SAVE.muertes).filter(([k]) => FOES[k])), cosa = k => mayor(Object.fromEntries(Object.entries(SAVE.uso).filter(([id]) => ITEMS[k].some(i => i.id === id)))), de = (k, id) => ITEMS[k].find(i => i.id === id), t = e.t || 0;
    const mata = { ...SAVE.mata }; if (!Object.keys(mata).length && SAVE.ulti && G.quien(SAVE.ulti.e)) mata[G.quien(SAVE.ulti.e)] = SAVE.ulti.n; const [as, an] = mayor(mata), [vi, vn] = mayor(m), [ar] = cosa('arma'), [ve] = cosa('vela');
    return {
      partidas: SAVE.partidas, t, tiempo: t < 3600 ? `${Math.floor(t / 60)} min` : `${Math.floor(t / 3600)} h ${Math.floor(t % 3600 / 60)} min`, record: SAVE.record, arma: ar ? de('arma', ar).n : '-', armaQ: ar && SAY_LLEVA[ar] && SAY_LLEVA[ar][0], vela: ve ? de('vela', ve).n : '-', velaQ: ve && de('vela', ve).q,
      asesino: !an ? '-' : as === 'oscuridad' ? 'La oscuridad' : FOES[as] ? FOES[as].n : 'Tus malas ideas', asesinoN: an || 0, total: Object.values(m).reduce((a, b) => a + b, 0), victima: vn ? FOES[vi].n : '-', victimaN: vn || 0,
      jefes: Object.keys(FOES).filter(k => FOES[k].boss).reduce((a, k) => a + (m[k] || 0), 0), esquivos: c.dodge || 0, perfectos: c.perfect || 0, ganado: e.oro || 0, cabos: c.cabo || 0, viejas: SAVE.partidas > (e.n || 0)
    };
  };
});
