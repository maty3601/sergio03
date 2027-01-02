// Conducta de los enemigos y jefes de la versión 2. Todo ataque se anuncia: o con «!» o con un círculo en el suelo.
'use strict';
GAME.more(A => {
  const G = GAME, { MIND, DIE, move, go, toward, dist, los, wallAt, part, burst, blow, bossIn, summon, strike, popup, dodged, voz } = A, tau = Math.PI * 2;
  const face = e => { e.face = A.P.x > e.x ? 1 : -1; }, alive = k => A.L.foes.filter(e => !e.dead && (!k || e.k === k)).length;
  // embestida en línea recta: avisa (wind), sale y devuelve 'fin' o 'pared' al terminar
  const windDash = (e, t) => { e.st = 'dash'; e.wind = 1; e.t = t; face(e); };
  const dash = (e, d, dt, v, dur, r = 12, c = [1, .5, .4]) => {
    if (e.wind) { face(e); if (Math.random() < dt * 20) part(e.x + rnd(-6, 6), e.y, rnd(2, 16), 0, 0, 12, .35, '*', c, true); if (e.t < 0) { const a = Math.atan2(A.P.y - e.y, A.P.x - e.x); e.wind = 0; e.t = dur; e.hx = Math.cos(a) * v; e.hy = Math.sin(a) * v; e.bit = 0; SND.play('swing'); } return null; }
    const wall = move(e, e.hx * dt, e.hy * dt); e.fr += dt * 16; if (Math.random() < dt * 40) part(e.x, e.y, rnd(2, 14), 0, 0, 0, .3, pick('=-~'), c, true);
    if (!e.bit && d < r) { e.bit = 1; if (!G.hurt(e.T.dmg, e, e.x, e.y)) dodged(); } return wall ? 'pared' : e.t < 0 ? 'fin' : null;
  };
  const shoot = (e, k, a, v, o = {}) => G.shots.push({ k, x: e.x, y: e.y - 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 2.4, e, dmg: e.T.dmg, ...o });
  const aimAt = e => Math.atan2(A.P.y - e.y, A.P.x - e.x);
  const circle = (e, m) => { e.mk = G.mark({ x: e.x, y: e.y, e, dmg: e.T.dmg, ...m }); return e.mk; };

  MIND.rata = (e, d, dt, { T, wake0 }) => {
    if (e.st === 'idle') { if (wake0) A.L.foes.forEach(o => { if (o.k === 'rata' && o.grp === e.grp && o.st === 'idle') o.st = 'chase'; }); return; }
    if (e.st === 'swing') { if (e.t < 0) { blow(e, 12); e.st = 'away'; e.t = rnd(.9, 1.6); } return; }
    if (e.st === 'away') { go(e, T.spd * .8, dt, true); if (e.t < 0) e.st = 'chase'; return; }
    if (d < 10 && e.cd < 0) { e.st = 'swing'; e.t = .45; e.cd = 1; return; } if (d > 8) { go(e, T.spd, dt); const [x, y] = toward(e), w = Math.sin(G.time * 7 + e.side * 2 + e.max) * 16 * dt; move(e, -y * w, x * w); }
  };
  MIND.murcielago = (e, d, dt, { T, wake0 }) => {
    e.z = 10 + Math.sin(G.time * 6 + e.side) * 2.5; if (e.st === 'idle') { if (wake0) { e.st = 'fly'; e.t = rnd(.8, 2); } return; }
    if (e.st === 'dash') { e.z = e.wind ? 13 : 6; if (dash(e, d, dt, 122, .55, 10, [.8, .55, 1])) { e.st = 'fly'; e.t = rnd(1.6, 2.8); } return; }
    const [x, y] = toward(e), q = d > 42 ? 1 : d < 26 ? -1 : 0, w = Math.sin(G.time * 3.7 + e.max * e.side) * 1.3; e.face = x > 0 ? 1 : -1; move(e, (x * q - y * w) * T.spd * dt, (y * q + x * w) * T.spd * dt); if (e.t < 0) { if (e.see && d < 62) windDash(e, .65); else e.t = .4; }
  };
  MIND.grumo = (e, d, dt, { T, wake0, touch }) => {
    if (e.st === 'idle') { if (wake0) { e.st = 'chase'; e.t = rnd(.3, 1); } return; }
    if (e.st === 'swing') { if (e.t < 0) { const [x, y] = toward(e); e.hx = x; e.hy = y; e.hop = .5; e.st = 'chase'; e.t = rnd(1, 1.6); SND.play('step'); } return; }
    if (e.hop > 0) { e.hop -= dt; e.z = Math.sin(Math.max(0, e.hop) / .5 * 3.14) * 7; move(e, e.hx * T.spd * 2.9 * dt, e.hy * T.spd * 2.9 * dt); e.fr += dt * 8; if (e.hop < .3) touch(9); if (e.hop <= 0) { e.z = 0; burst(e, 3, [1, .9, .65], false, 3, 'o.'); } return; }
    face(e); if (e.t < 0) { e.st = 'swing'; e.t = .35; }
  };
  DIE.grumo = e => {
    if (e.mini) { const P = A.P; P.wax = Math.min(P.max, P.wax + 3); popup(e.x, e.y - 16, '+3s', [1, .95, .6]); return; }
    for (const s of [-1, 1]) { const o = A.foe('grumo', e.x + s * 4, e.y); if (wallAt(o.x + s * 4, o.y)) o.x = e.x; Object.assign(o, { mini: 1, sc: .68, hp: e.max * .35, max: e.max * .35, st: 'chase', t: rnd(.5, 1), kx: s * 50, T: { ...e.T, dmg: e.T.dmg * .6, gold: 1, w: 4 } }); A.L.foes.push(o); }
  };
  MIND.arana = (e, d, dt, { T, wake0 }) => {
    if (e.st === 'idle') { if (wake0) { e.st = 'chase'; e.t = rnd(.4, 1.4); } return; }
    if (e.st === 'throw') { face(e); if (e.t < 0) { shoot(e, 'tela', aimAt(e), 78, { dmg: T.dmg * .4, land: () => { A.P.slowT = 2.4; G.say('tela', { p: .6, mood: 'enojo' }); } }); SND.play('swing'); e.st = 'chase'; e.t = rnd(2.2, 3.4); } return; }
    if (e.st === 'swing') { if (e.t < 0) { blow(e, 15); e.st = 'chase'; e.cd = 1.2; } return; }
    if (d < 12 && e.cd < 0) { e.st = 'swing'; e.t = .5; return; } const slow = A.P.slowT > 0; if (d > (slow ? 10 : 48) || !e.see) go(e, T.spd * (slow ? 1.35 : 1), dt); else if (d < 30 && !slow) go(e, T.spd, dt, true); else { const [x, y] = toward(e); if (move(e, -y * e.side * 18 * dt, x * e.side * 18 * dt)) e.side *= -1; face(e); e.fr += dt * 4; }
    if (e.t < 0) { if (e.see && d < 75) { e.st = 'throw'; e.t = .55; } else e.t = .5; }
  };
  MIND.fantasma = (e, d, dt, { T }) => {
    e.z = 3 + Math.sin(G.time * 2.2 + e.max) * 1.6; e.al = e.st === 'swing' ? .95 : e.st === 'away' ? .35 : .7; if (e.st === 'idle') { if (d < 74 * (A.P.A.sneak || 1) || G.alarm > 0) e.st = 'chase'; return; }
    const a = aimAt(e), fly = s => { e.x = Math.max(12, Math.min(LW * TW - 12, e.x + Math.cos(a) * s * dt)); e.y = Math.max(16, Math.min(LH * TH - 12, e.y + Math.sin(a) * s * dt)); face(e); e.fr += dt * 3; };
    if (e.st === 'swing') { if (e.t < 0) { blow(e, 17); e.st = 'away'; e.t = 1.5; } return; } if (e.st === 'away') { fly(-T.spd * 1.1); if (e.t < 0) e.st = 'chase'; return; }
    if (d > 12) fly(T.spd); else { e.st = 'swing'; e.t = .6; }
  };
  MIND.gargola = (e, d, dt, { T }) => {
    if (e.st === 'idle') e.st = 'stone';
    if (e.st === 'stone') { if (d < 28 && e.see || G.alarm > 0 && d < 90) { e.st = 'throw'; e.t = .5; e.first = 1; burst(e, 18, [.7, .74, .8], false, 20, '#%.,o'); SND.play('boom'); if (e.see) G.say('gargola', { force: true, mood: 'susto' }); } return; }
    if (e.st === 'throw') { if (e.t < 0) { const P = A.P, m = Math.min(1, 62 / (d || 1)); let x = e.x + (P.x - e.x) * m, y = e.y + (P.y - e.y) * m; if (wallAt(x, y)) { x = e.x; y = e.y; } e.st = 'leap'; e.t = e.lt = .8; e.sx = e.x; e.sy = e.y; e.gx = x; e.gy = y; circle(e, { x, y, r: 14, t: .8, c: [.7, .74, .82] }); SND.play('swing'); } return; }
    if (e.st === 'leap') { const k = Math.min(1, 1 - e.t / e.lt); e.x = e.sx + (e.gx - e.sx) * k; e.y = e.sy + (e.gy - e.sy) * k; e.z = Math.sin(k * 3.14) * 26; if (e.t <= 0) { e.z = 0; e.st = 'tired'; e.t = 1.6; } return; }
    if (e.st === 'tired') { if (e.t < 0) { e.st = 'chase'; e.t = rnd(.8, 1.8); } return; }
    if (d > 20) go(e, T.spd, dt); else face(e); if (e.t < 0) { if (e.see && d < 72) { e.st = 'throw'; e.t = .35; } else e.t = .5; }
  };
  MIND.mano = (e, d, dt, { T }) => {
    if (e.st === 'idle') { e.st = 'buried'; e.t = 1; } const dirt = n => { if (Math.random() < dt * n) part(e.x + rnd(-4, 4), e.y + rnd(-3, 3), 1, 0, 0, rnd(6, 16), .4, pick('.:,o'), [.6, .48, .34], false); };
    if (e.st === 'buried') {
      if (e.mk) { dirt(40); return; } if (d > 66 || !e.see) { dirt(2); return; } dirt(18); const a = aimAt(e); if (d > 3) move(e, Math.cos(a) * T.spd * dt, Math.sin(a) * T.spd * dt);
      if (e.t < 0 && d < 9) circle(e, { r: 11, t: .65, c: [.6, .8, .55], land: () => { A.P.root = .8; G.say('agarra', { p: .7, force: true, mood: 'susto' }); }, f: () => { e.st = 'tired'; e.t = 2.8; } }); return;
    }
    if (e.t < 0) { e.st = 'buried'; e.t = rnd(1, 1.8); burst(e, 10, [.6, .48, .34], false, 6, '.:,o'); }
  };
  MIND.monaguillo = (e, d, dt, { T, wake0 }) => {
    if (e.st === 'idle') { if (wake0) e.st = 'chase'; return; } if (Math.random() < dt * 10) part(e.x, e.y, 20, rnd(-3, 3), 0, 10, .4, pick('*^'), [1, .65, .25], true);
    if (e.st === 'fuse') return; if (d < 15) { e.st = 'fuse'; G.say('estallar', { force: true, mood: 'susto' }); circle(e, { r: 19, t: .9, both: 1, c: [1, .6, .25], f: () => { e.boomed = 1; G.shake = .7; if (!e.dead) { e.hp = 0; A.kill(e); } } }); return; } go(e, T.spd, dt);
  };
  MIND.becario = (e, d, dt, { T, wake0 }) => {
    if (e.st === 'idle') { if (wake0) { e.st = 'chase'; e.t = .8; } return; }
    if (e.st === 'cast') { if (Math.random() < dt * 30) part(e.x + rnd(-9, 9), e.y, rnd(0, 6), 0, 0, 20, .6, pick('*?+'), [.45, 1, .55], true); if (e.hurt > 0) { e.st = 'tired'; e.t = 1; popup(e.x, e.y - 34, 'interrumpido', [.6, 1, .7]); return; } if (e.t < 0) { summon(e, 'muerto', 1); SND.play('hueco'); voz(e, 'grito'); e.st = 'chase'; e.t = 2.6; } return; }
    if (e.st === 'throw') { face(e); if (e.t < 0) { shoot(e, 'verde', aimAt(e), 66, { c: [.45, 1, .55], tail: 1 }); SND.play('blaze'); e.st = 'chase'; e.t = rnd(1.6, 2.4); } return; }
    if (e.st === 'tired') { if (e.t < 0) { e.st = 'chase'; e.t = 1.4; } return; }
    if (d > 62 || !e.see) go(e, T.spd, dt); else if (d < 40) go(e, T.spd, dt, true); else face(e); if (e.t < 0 && e.see) { e.n = (e.n || 0) + 1; if (e.n % 2 && alive('muerto') < 3) { e.st = 'cast'; e.t = 1.5; G.say('becario', { p: .7, mood: 'susto' }); } else { e.st = 'throw'; e.t = .55; } }
  };
  MIND.llorona = (e, d, dt, { T, wake0 }) => {
    if (e.st === 'idle') { if (wake0) { e.st = 'chase'; e.t = .8; } return; } if (Math.random() < dt * 5) part(e.x + rnd(-3, 3), e.y, 20, 0, 0, -18, .8, '\'', [.55, .8, 1], true);
    if (e.st === 'throw') { if (e.t < 0) { G.fx.push({ k: 'ring', x: e.x, y: e.y, r: 0, max: 54, t: 0, d: 1.25, c: [.5, .75, 1], foe: e, dmg: T.dmg }); voz(e, 'grito'); e.st = 'chase'; e.t = rnd(2.2, 3.2); } return; }
    if (d < 24) go(e, T.spd, dt, true); else if (d > 46 || !e.see) go(e, T.spd, dt); else face(e); if (e.t < 0) { if (e.see && d < 62) { e.st = 'throw'; e.t = .7; } else e.t = .4; }
  };
  MIND.armadura = (e, d, dt, { T, wake0 }) => {
    if (e.st === 'idle') { if (wake0) e.st = 'chase'; return; } if (e.st === 'swing') { if (e.t < .25 && d > 13) { const a = aimAt(e); move(e, Math.cos(a) * 55 * dt, Math.sin(a) * 55 * dt); } if (e.t < 0) { blow(e, 19); e.st = 'tired'; e.t = 1.5; } return; }
    if (e.st === 'tired') { if (e.t < 0) { e.st = 'chase'; e.cd = .4; } return; } if (d < 19 && e.cd < 0) { e.st = 'swing'; e.t = .7; face(e); return; } if (d > 13) go(e, T.spd, dt); else face(e);
  };
  MIND.verdugo = (e, d, dt, { T, wake0 }) => {
    if (e.st === 'idle') { if (wake0) { e.st = 'chase'; voz(e, 'grito'); } return; }
    if (e.st === 'swing') { if (e.t < .3 && d > 15) { const a = aimAt(e); move(e, Math.cos(a) * 40 * dt, Math.sin(a) * 40 * dt); } if (e.t < 0) { blow(e, 23); G.shake = Math.max(G.shake, .4); if (e.n-- > 0) { e.t = .75; face(e); } else { e.st = 'tired'; e.t = 2.4; } } return; }
    if (e.st === 'tired') { if (e.t < 0) { e.st = 'chase'; e.cd = .5; } return; } if (d < 21 && e.cd < 0) { e.st = 'swing'; e.t = .85; e.n = 1; face(e); return; } if (d > 15) go(e, T.spd, dt); else face(e);
  };
  MIND.reflejo = (e, d, dt, { T }) => {
    if (e.st === 'dash') { if (dash(e, d, dt, 128, .38, 12, [.5, .8, 1])) { e.st = 'tired'; e.t = 1; } return; } if (e.st === 'swing') { if (e.t < 0) { blow(e, 17); e.st = 'tired'; e.t = .9; } return; } if (e.st === 'tired') { if (e.t < 0) { e.st = 'chase'; e.cd = rnd(.3, .8); } return; }
    if (d < 15 && e.cd < 0) { e.st = 'swing'; e.t = .5; return; } if (d > 28 && d < 64 && e.cd < 0 && e.see) { windDash(e, .55); return; } if (d > 13) go(e, T.spd, dt); else { const [x, y] = toward(e); move(e, -y * e.side * 26 * dt, x * e.side * 26 * dt); face(e); e.fr += dt * 5; }
  };
  DIE.reflejo = () => { G.award('espejo'); G.say('espejobien', { force: true, mood: 'feliz' }); G.soon(.9, () => { G.word = null; G.ask('raro'); }); };

  // ---------- Jefes ----------
  MIND.reyrata = (e, d, dt, { T }) => {
    if (bossIn(e, d)) return; const rage = e.hp < e.max / 2; if (e.st !== 'tired') e.weak = 0;
    if (e.st === 'walk') {
      if (d > 17) go(e, T.spd * (rage ? 1.2 : 1), dt); else face(e); if (d < 24 && e.cd < 0) { e.st = 'swing'; e.t = .6; return; }
      if (e.t < -.8) { e.n = (e.n || 0) + 1; if (e.n % 3 === 2 && alive('rata') < 5) { summon(e, 'rata', rage ? 4 : 3); voz(e, 'grito'); e.t = 1; } else { windDash(e, .8); e.again = rage ? 1 : 0; } }
    } else if (e.st === 'swing') { if (e.t < 0) { blow(e, 25); G.shake = .3; e.cd = 1.5; e.st = 'walk'; e.t = Math.min(e.t, rnd(0, .8)); } }
    else if (e.st === 'dash') {
      const r = dash(e, d, dt, 136, 1.3, 16, [1, .75, .35]); if (!e.wind) G.shake = Math.max(G.shake, .2); if (!r) return;
      if (r === 'pared') { e.st = 'tired'; e.t = 2.3; e.weak = 1; G.shake = 1; SND.play('boom'); burst(e, 26, [.8, .7, .6], false, 24, '#%o*'); popup(e.x, e.y - 44, 'aturdido', [1, .9, .4]); G.award('estrella'); }
      else if (e.again) { e.again = 0; windDash(e, .55); } else { e.st = 'tired'; e.t = .9; }
    } else if (e.t < 0) { e.st = 'walk'; e.t = rnd(.4, 1.4); e.weak = 0; }
  };
  MIND.organista = (e, d, dt, { T }) => {
    if (bossIn(e, d)) return; const rage = e.hp < e.max / 2; if (e.st !== 'tired') e.weak = 0;
    if (e.st === 'walk') { if (d > 52) go(e, T.spd, dt); else if (d < 30) go(e, T.spd, dt, true); else { const [x, y] = toward(e); if (move(e, -y * e.side * 24 * dt, x * e.side * 24 * dt)) e.side *= -1; face(e); e.fr += dt * 4; } if (e.t < 0) { e.st = 'play'; e.t = rage ? 4.2 : 3.6; e.b = .5; e.p = 1.1; e.n = 0; SND.play('organo'); popup(e.x, e.y - 48, pick(['do', 're', 'fa', 'si']), [.85, .65, 1]); } return; }
    if (e.st === 'play') {
      face(e); if (Math.random() < dt * 14) part(e.x + rnd(-14, 14), e.y, rnd(24, 40), rnd(-8, 8), 0, 9, 1, pick('dbPq'), [.85, .65, 1], true);
      if ((e.b -= dt) < 0) { e.b = rage ? .85 : 1; const n = rage ? 6 : 5, o = e.n++ * .4; for (let i = 0; i < n; i++) shoot(e, 'nota', o + i / n * tau, 43, { t: 2.6, dmg: T.dmg * .45, c: [.8, .55, 1], s: i }); SND.play('organo'); }
      if ((e.p -= dt) < 0) { e.p = rage ? 1.3 : 1.65; const P = A.P, x = P.x + P.vx * .25, y = P.y + P.vy * .25; if (!wallAt(x, y)) G.mark({ x, y, r: 11, t: .95, e, dmg: T.dmg * .7, c: [1, .85, .35], f: m => { G.fx.push({ k: 'pua', x: m.x, y: m.y, t: 0, d: .6 }); } }); }
      if (e.t < 0) { if (rage) G.fx.push({ k: 'ring', x: e.x, y: e.y, r: 0, max: 62, t: 0, d: 1.5, c: [.8, .55, 1], foe: e, dmg: T.dmg * .7 }); e.st = 'tired'; e.t = 3; e.weak = 1; popup(e.x, e.y - 48, 'saluda', [1, .9, .5]); SND.play('win'); } return;
    }
    if (e.t < 0) { e.st = 'walk'; e.t = rnd(1, 1.8); e.weak = 0; }
  };
  MIND.cerero = (e, d, dt, { T }) => {
    if (bossIn(e, d)) return; const f = e.hp / e.max, rage = f < .45; if (Math.random() < dt * 6) part(e.x + rnd(-12, 12), e.y, rnd(6, 26), 0, 0, -16, .7, 'o', [1, .85, .5], true);
    if ((e.g || 0) < (f < .33 ? 2 : f < .66 ? 1 : 0)) { e.g = (e.g || 0) + 1; summon(e, 'grumo', 2); voz(e, 'grito'); G.shake = .6; }
    if (e.st === 'walk') { if (d > 19) go(e, T.spd * (rage ? 1.5 : 1), dt); else face(e); if (d < 27 && e.cd < 0) { e.st = 'swing'; e.t = .75; return; } if (e.t < -.5) { e.st = 'throw'; e.t = .6; } }
    else if (e.st === 'swing') { if (e.t < 0) { G.shake = .5; blow(e, 29); e.cd = 1.8; e.st = 'tired'; e.t = 1; } }
    else if (e.st === 'throw') { face(e); if (e.t < 0) { const P = A.P, n = rage ? 5 : 3; for (let i = 0; i < n; i++) { const a = rnd(tau), r = i ? rnd(14, 34) : 0, x = P.x + Math.cos(a) * r, y = P.y + Math.sin(a) * r; if (wallAt(x, y)) continue; const t = .85 + i * .13; G.fx.push({ k: 'tiro', x0: e.x, y0: e.y - 20, x, y, t: 0, d: t, ch: '@', c: [1, .8, .4] }); G.mark({ x, y, r: 11, t, e, dmg: T.dmg * .7, c: [1, .75, .35], f: m => G.zone({ k: 'fuego', x: m.x, y: m.y, r: 10, t: 4, dmg: 7, e }) }); } SND.play('swing'); e.st = 'tired'; e.t = rage ? 1.2 : 1.6; } }
    else if (e.t < 0) { e.st = 'walk'; e.t = rnd(.8, 1.8); }
  };
});
