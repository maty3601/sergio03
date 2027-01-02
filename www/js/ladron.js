// El ladrón en estilo píxel: capucha, embozo, cuero gastado, capa rota y un saco con lo robado. Cada armadura de la tienda lo viste distinto.
// Solo cambia el dibujo: los cuadros y sus tiempos son los de art.js, y las manos caen donde siempre para que la vela y el arma encajen.
// Unidades del pincel: cada celda mide 4 x 7. Mira a la derecha, con los pies en (32, 91). El estilo ASCII conserva el de siempre.
'use strict';
ART.ladron = (() => {
  const mix = (c, k) => ART.mix(c, k), SKIN = '#a8704c', SKIND = '#5e3a29', INK = '#0e090e', BONE = '#a2956f', BONED = '#5a513c', IRON = '#5d6571', IROND = '#2f343e', IRONL = '#a7b1bd', GOLD = '#d0a040', WRAP = '#7d705a', K0 = 1.05, UP = 5, HEAD = .86;
  // borde roto de (x0, y0) a (x1, y1)
  const hem = (x0, y0, x1, y1, n, d, k = 0) => { let o = ''; for (let i = 1; i <= 2 * n; i++) { const t = i / (2 * n); o += `L${x0 + (x1 - x0) * t} ${y0 + (y1 - y0) * t + (i % 2 ? d * (.35 + ((i * 5 + k * 3) % 7) / 9) : -d * (.15 + ((i * 3 + k) % 5) / 9))}`; } return o; };
  const turn = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  // de un punto del dibujo terminado a las coordenadas del torso, que va inclinado ln y subido b
  const grip = (x, y, ln, b) => { const q = turn([(x - 32) / K0 + 2, (y - 91) / K0 + 11], -ln); return [q[0] + 30, q[1] + 80 + b + UP]; };
  const hold = (h, lean, ln, b) => { const [x, y] = turn([h[0] - 30, h[1] - 80 - b], lean); return grip(x + 30, y + 80, ln, b); };      // la mano del arma, donde la pone la pose de art.js

  // cinta que se afina: de (x0, y0) a (x2, y2) pasando cerca de (x1, y1)
  const ribbon = (B, c, x0, y0, x1, y1, x2, y2, w) => B.p(c, `M${x0} ${y0 - w}C${x1 + 4} ${y1 - w - 7} ${x1 - 4} ${y1 - w + 8} ${x2} ${y2}L${x2 + 2.4} ${y2 + 2.6}C${x1 - 2} ${y1 + w + 9} ${x1 + 5} ${y1 + w - 5} ${x0} ${y0 + w}Z`);

  const spike = (B, x, y, dx, dy, w, c) => { const L = Math.hypot(dx, dy), X = -dy / L * w, Y = dx / L * w; B.p(c, `M${x - X} ${y - Y}L${x + dx} ${y + dy}L${x + X} ${y + Y}Z`); B.p(mix(c, .5), `M${x} ${y}L${x + dx} ${y + dy}L${x + X} ${y + Y}Z`); };
  const fur = (B, pts, r, c) => pts.forEach(([x, y], i) => { B.e(x, y, r + (i % 2) * .8, r, mix(c, .62)); B.e(x + .6, y - 1, r * .8, r * .7, c); });
  const row = (x0, y0, x1, y1, n) => Array.from({ length: n }, (_, i) => [x0 + (x1 - x0) * i / (n - 1), y0 + (y1 - y0) * i / (n - 1) + Math.sin(i / (n - 1) * 3.14) * 3]);

  const BASE = { hide: '#38281f', boot: '#2f2119', sack: '#6b5538', strap: '#19110d', eye: '#f4ecd8' }, KITS = {};
  const make = (color, kit) => {
    const K = { ...BASE, ...KITS[kit] }, c = K.cloth || mix(color, .6), dk = mix(c, .5), dd = mix(c, .27), lt = mix(c, 1.7), scarf = K.scarf || mix(c, .62), hide = K.hide, hd = mix(hide, .55), hl = mix(hide, 1.5), bt = K.boot, k = { c, dk, dd, lt, hide, hd, hl, color, hem, mix };
    const face = (B, p) => {
      B.p(INK, 'M28 33Q24 14 37 11Q47 13 46 31Q37 38 28 33Z'); B.p(SKIND, 'M30 18L46 17L46 28L31 28Z'); B.p(SKIN, 'M39 21L46 21L47.4 27L39 28Z');
      if (K.dark) { B.p(INK, 'M29 15L47 15L47 29L30 30Z'); if (!p.blink) { const e = () => { B.p(K.eye, 'M33 20L38.6 22L38 24.4L33.6 23.6Z'); B.p(K.eye, 'M42 22L46.4 20.6L46 24L42.4 24.4Z'); }; e(); B.E(e); } } else if (p.blink) B.l(INK, 1.8, 'M33.5 22.6L38.5 23.4M42 23L46 22.4'); else { B.p(mix(SKIND, .5), 'M29 16L47 16L47 22L30 23Z'); for (const [x, w] of [[35.4, 2.8], [43.6, 2]]) { B.p(K.eye, `M${x - w} 20.4L${x + w} 21.6L${x + w} 24.2L${x - w + .8} 24.2Z`); B.r(x + w - 2, 21, 2, 3.2, INK); } B.l(INK, 1.7, 'M31.4 18.6L39 21M42 21L47 18.8'); }
      B.p(scarf, `M28 26Q36 24.5 ${47.5} 24L48.6 27.5L45 35L36 38L28 35Z`); B.p(mix(scarf, 1.45), 'M38 25.4L47.5 24.2L48.4 27L39 28.4Z'); B.p(mix(scarf, .6), 'M28 30L36 31.5L44 34L36 38L28 35Z');
    };
    const ball = (B, a) => { const c = K.roll || k.c, dk = mix(c, .5), lt = mix(c, 1.7);                         // voltereta: hecho un ovillo dentro de la capa
      for (const q of [B.c, B.m]) { q.translate(32, 69); q.rotate(a); }
      B.p(dd, `M2 -22Q-20 -30 -33 -14L-25 -13L-34 -2L-25 -1L-31 11L-21 8L-22 19L-12 15L-6 22L0 16Z`); B.p(dk, 'M2 -20Q-18 -25 -26 -10L-20 -9L-25 2L-18 2L-20 11L-10 9L0 16Z'); B.e(-14, 8, 9, 9, mix(K.sack, .7)); B.e(-13, 7, 6.5, 6.5, K.sack);
      B.l(bt, 7, 'M6 16L17 13'); B.l(mix(bt, 1.5), 6, 'M0 19L10 20'); B.p(c, 'M-15 4Q-17 -14 -2 -19L-8 -27L6 -20Q19 -16 19 -1Q18 15 3 18Q-12 17 -15 4Z'); B.p(dk, 'M-15 4Q-13 16 3 18Q-5 8 -6 -4Z'); B.l(lt, 2.2, 'M-7 -17Q6 -22 15 -10'); B.l(dk, 2.6, 'M-6 5Q2 -4 10 5'); B.l(hide, 5, 'M-4 8L9 7'); B.e(11, 7, 3, 3, WRAP);
      B.p(INK, 'M6 -13Q16 -10 17 1Q10 3 5 -3Z'); B.e(13, -5, 1.8, 2.2, K.eye); if (K.ball) K.ball(B, k);
    };
    return (B, p) => {
      B.grit = 2; for (const q of [B.c, B.m]) { q.translate(68 + (p.x || 0), 133); q.scale(K0, K0); q.translate(-32, -91); } if (p.ball !== undefined) return ball(B, p.ball);
      const L = p.lean || 0, down = Math.abs(L) > .5, r = p.run || 0, a = p.a || 0, sy = p.sway || 0, b = p.b || 0, hit = !!p.back, ln = down ? L : L + (!r ? .02 : hit ? .09 : .12), [h, z] = ART.ladron.HOLD[!p.hand ? (r || hit ? 3 : 0) : p.hand[0] < 45 ? 1 : 2], out = L > .2 && !r && !hit, [hx, hy] = out ? hold([54, 60], L, ln, b) : grip(32 + h * 4, 89 - z * 4 - (hit ? 0 : b), ln, b), [bx, by] = p.back ? hold(p.back, L, ln, b) : [22 - 5 * r, 61];
      const leg = (i, c1, c2) => {                    // muslo, rodilla y bota alta con vuelta
        const ph = a + i * Math.PI, w = hit ? 30 : 15, x = (r ? 29 : 25) + i * (r ? 4 : 13) + w * Math.sin(ph) * r, up = Math.max(0, Math.cos(ph)) * 11 * (hit ? .3 : r), X = 27 + i * 7 + 16 * Math.sin(ln), kx = (X + x) / 2 + 2.5 + up * .8, ky = 74.5 - up * .55;
        B.l(c1, 7, `M${X} ${67 - b - UP}L${kx} ${ky}`); B.l(c2, 6, `M${kx - .5} ${ky + 1}L${x} ${86 - up}`); B.l(mix(c2, 1.5), 2.4, `M${kx - 3.4} ${ky + .5}L${kx + 3} ${ky + 1.6}`); B.p(c2, `M${x - 4} ${83 - up}L${x + 3.4} ${83 - up}L${x + 10} ${88 - up}L${x + 9.4} ${91 - up}L${x - 4} ${91 - up}Z`);
      };
      if (!down) { leg(1, mix(hd, .8), mix(bt, .62)); leg(0, hd, bt); }
      for (const q of [B.c, B.m]) { q.translate(30, 80); q.rotate(ln); q.translate(-30, -80 - b - UP); } const t = sy - 4 * r, s = { t, r, sy, p };
      if (down) { B.l(hd, 7, 'M27 66L24 78L26 88'); B.l(mix(hd, .8), 7, 'M34 66L38 77L36 87'); B.l(bt, 6, 'M24 79L26 89L33 90M38 78L36 88L43 89'); }
      // capa: va con retraso y se abre al correr
      if (K.cape) K.cape(B, k, s); else { const X = 9 - 10 * r + t - (K.len || 0) * .5, Y = 79 - 14 * r + (K.len || 0); B.p(dd, `M22 33Q${10 - 4 * r} 50 ${X} ${Y}${hem(X, Y, 36, 78 - 3 * r, 6, 9, 2)}L40 36Z`); B.p(dk, `M24 33Q${16 - 3 * r} 52 ${X + 7} ${Y - 1}${hem(X + 7, Y - 1, 32, 74 - 3 * r, 4, 8, 4)}L38 36Z`); if (K.trim) B.l(K.trim, 2.2, `M${X + 1} ${Y}L${X + 9} ${Y - .5}L30 ${75 - 3 * r}`); }
      if (!K.notail) { const X = -1 - 9 * r + t * .5, Y = 51 + sy * 1.3 - 14 * r; ribbon(B, mix(scarf, .8), 27, 38, 13 - 3 * r, 42 + sy * .6 - 5 * r, X + 4, Y + 5, 1.7); ribbon(B, mix(scarf, 1.5), 27, 36, 12 - 4 * r, 38 + sy * .9 - 6 * r, X, Y, 2); }
      // saco remendado, con un candelabro robado que asoma
      const q = sy * .5, S = K.sack; if (!K.nosack) { B.e(13 - r, 51 + q, 11.5, 13.5, mix(S, .55)); B.e(14.5 - r, 49.5 + q, 9.5, 11.5, S); B.p(mix(S, .8), `M9 ${40 + q}L21 ${40 + q}L18 ${35 + q}L11 ${35 + q}Z`); B.l(K.strap, 2.4, `M9 ${40.5 + q}L21 ${40.5 + q}`); B.p(mix(S, 1.35), `M9 ${47 + q}l7 -1l1 7l-7 1Z`); B.l(K.strap, 1.2, `M8 ${49 + q}l3 0M15 ${52 + q}l3 0`); for (const [x, y] of [[8, 42], [6, 45.5], [4.6, 49.5]]) B.e(x, y + q, 1.5, 1.5, GOLD); B.e(4, 54 + q, 2.8, 3.2, GOLD); B.e(4, 54 + q, 1.1, 1.3, '#7d1f28'); }
      const arm = (x0, y0, x1, y1, c1, c2, bend) => { const ex = (x0 + x1) / 2 + bend, ey = (y0 + y1) / 2 + 4.5; B.l(c1, 7, `M${x0} ${y0}L${ex} ${ey}`); B.l(c2, 5.4, `M${ex} ${ey}L${x1} ${y1}`); for (const g of [.35, .68]) { const X = ex + (x1 - ex) * g, Y = ey + (y1 - ey) * g; B.l(mix(c2, .6), 1.4, `M${X - 1.6} ${Y - 2.6}L${X + 1.2} ${Y + 2.6}`); } B.e(x1, y1, 3.8, 3.8, K.glove || SKIND); B.e(x1 + .6, y1 - .8, 2.4, 2.2, K.glove ? mix(K.glove, 1.5) : SKIN); };
      
      // torso de cuero, correa y faldón
      B.p(hd, 'M23 36L42 36L43 62L23 62Z'); B.p(hide, 'M28 36L42 36L43 61L29 61Z'); B.l(hl, 1.6, 'M40 42L41 57'); if (K.chest) K.chest(B, k, s); else { B.l(hd, 1.6, 'M33 46L39 48M33 51L39 53'); } B.l(K.strap, 3.4, 'M25 40L42 57');
      if (K.skirt) K.skirt(B, k, s); else if (K.robe) { const Y = K.robe - 3 * r, x0 = 19 + t * 1.1, x1 = 46 + t * .3 + 3 * r; B.p(dk, `M23 60L${x0} ${Y}${hem(x0, Y, x1, Y - 1 - 3 * r, 6, K.rag || 3, 1)}L43 60Z`); B.p(c, `M31 60L${x0 + 11} ${Y}${hem(x0 + 11, Y, x1, Y - 1 - 3 * r, 4, K.rag || 3, 3)}L43 60Z`); B.l(dk, 1.6, `M38 64L${x1 - 7} ${Y - 4 - 2 * r}`); if (K.trim) B.l(K.trim, 2.2, `M${x0 + 1} ${Y - 2}L${x0 + 11} ${Y - 2}L${x1 - 1} ${Y - 3 - 3 * r}`); } else { B.p(dk, `M23 60L${20 + t * .4} ${69 - r}${hem(20 + t * .4, 69 - r, 44 + t * .2, 68, 4, 7, 1)}L43 60Z`); B.p(c, `M30 60L${29 + t * .3} 68${hem(29 + t * .3, 68, 45 + t * .2, 67, 3, 7, 3)}L43 60Z`); }
      B.l(K.strap, 4.4, 'M23 60L44 60.6'); B.r(34, 57.4, 6, 6, GOLD); B.r(35.8, 59, 2.4, 2.8, K.strap); B.r(25, 61, 6, 7, hide); B.r(25, 61, 6, 2.4, hl); if (K.belt) K.belt(B, k, s);
      arm(38, 42, hx, hy, K.sleeve || dk, WRAP, 1); if (!hit) arm(24, 43, bx, by, mix(K.sleeve || dk, .7), mix(WRAP, .7), -2.5); else arm(26, 42, bx, by, K.sleeve || dk, WRAP, 0);
      // esclavina, embozo y capucha
      if (K.mantle) K.mantle(B, k, s); else { B.p(dk, `M17 44Q18 30 31 29Q44 30 45 43${hem(45, 43, 17, 45, 4, 6, 2)}Z`); B.p(c, `M26 44Q27 31 35 30Q44 32 45 42${hem(45, 42, 26, 44, 3, 6, 5)}Z`); }
      for (const q of [B.c, B.m]) { q.save(); q.translate(30.5, 37); q.scale(HEAD, HEAD); q.translate(-33, -37); } const tip = [17 - 7 * r + t * .4, 8 + 2 * r - sy * .3];
      if (K.hoodback) K.hoodback(B, k, s); B.p(dk, `M19 36Q14 14 29 5Q23 5 ${tip[0]} ${tip[1]}Q21 -3 36 4Q46 9 47 20L46 32Q38 40 19 36Z`); B.p(c, `M26 34Q22 16 33 6Q27 2 ${tip[0] + 5} ${tip[1] - 2}Q26 -3 36 4Q46 9 47.4 20L46 27Q40 14 31 18Q28 24 30 35Z`); B.l(lt, 1.8, 'M30 3Q42 5 46 17');
      face(B, p); B.p(c, 'M27 35Q23 16 35 9Q42 9 47.4 20Q43 12.6 36.6 13Q28.6 17 31 34Z'); if (K.hood) K.hood(B, k, s); for (const q of [B.c, B.m]) q.restore();
    };
  };

  // ---------- Vestuario: lo que cambia cada armadura ----------
  Object.assign(KITS, {
    // abrigo largo con cuello de piel y dos filas de botones
    abrigo: { len: -4, robe: 78, rag: 2, notail: 1, hide: '#2c4229', chest: (B, k) => { B.p(k.c, 'M26 36L43 36L44 62L24 62Z'); B.p(k.dk, 'M24 36L30 36L30 62L23 62Z'); for (const y of [46, 51, 56]) for (const x of [35, 40]) B.e(x, y, 1.3, 1.3, GOLD); }, sleeve: '#2f4a2c',
      mantle: (B, k) => { B.p(k.dk, 'M18 44Q19 33 31 32Q44 33 45 43L40 46L30 44L22 47Z'); fur(B, row(19, 40, 45, 39, 8), 4, '#6d5a43'); } },
    // sotana hasta los pies, alzacuello y una cruz que no es suya
    sotana: { len: -12, robe: 86, rag: 2, notail: 1, hide: '#1c2740', nosack: 0, chest: (B, k) => { B.p(k.c, 'M26 36L43 36L44 62L24 62Z'); B.p(k.dk, 'M24 36L30 36L30 62L23 62Z'); for (let y = 48; y < 60; y += 4) B.e(40, y, 1, 1, '#d8d2c4'); }, sleeve: '#26365a', scarf: '#1a2338',
      belt: (B, k, s) => { B.p('#b9b09c', 'M23 58.6L44 59L44 62.6L23 62.6Z'); B.p('#8d8573', `M26 62L31 62L${30 + s.t * .4} 78L${26 + s.t * .5} 77Z`); }, mantle: (B, k) => { B.p(k.dk, 'M17 46Q18 31 31 30Q44 31 45 44L38 47L30 45Z'); B.p(k.c, 'M27 45Q28 32 36 31Q44 33 45 43L37 46Z'); B.p('#d8d2c4', 'M33 33L44 33L44 37L34 37Z'); B.l(GOLD, 1.5, 'M34 38L38 47L42 38'); B.l(GOLD, 2.2, 'M38 46L38 55M34.6 49L41.4 49'); } },
    // peto de acero con una abolladura del tamaño de un puño
    peto: { roll: '#5a616d', cloth: '#2a3044', len: -6, sleeve: '#4a505c', glove: '#5b626e', boot: '#3b414c', scarf: '#232838', chest: B => { B.p(IROND, 'M23 37L42 36L45 50L42 60L24 60Z'); B.p(IRON, 'M29 37L43 37L45.5 49L42 59L31 59Q28 48 29 37Z'); B.p(IRONL, 'M37 38L42 38L44 48L41 48Z'); B.e(35, 50, 3.4, 3.6, IROND); B.e(36, 51, 2, 2.2, '#2b2f38'); B.l(IROND, 1.5, 'M30 56L43 55.4'); },
      skirt: (B, k, s) => { const t = s.t * .4; B.p(k.dk, `M23 60L${20 + t} 72${hem(20 + t, 72, 45, 70, 4, 6, 1)}L43 60Z`); for (const [x, c] of [[24, IROND], [30, IRON], [37, IRON]]) { B.p(c, `M${x} 61L${x + 6} 61L${x + 6.4 + t * .3} 69L${x + 3 + t * .4} 72L${x - .6 + t * .4} 69Z`); B.l(IRONL, 1.1, `M${x + .6} 62.4L${x + 5.4} 62.4`); } },
      mantle: B => { B.p('#3a3f4b', 'M18 45Q19 31 31 30Q44 31 45 42L36 46L28 43Z'); B.p(IROND, 'M18 47Q16 32 29 31L33 40L30 47L24 50Z'); B.p(IRON, 'M19 43Q19 33 29 32L32 39L24 43Z'); B.l(IRONL, 1.5, 'M21 38Q23 34 28 33'); B.l('#23262e', 1.3, 'M20 45L31 43'); },
      hood: B => { B.p(IROND, 'M27 20Q28 7 38 7Q46 8 48 18L48 21L27 22Z'); B.p(IRON, 'M33 20Q33 9 39 8Q46 9 48 18L48 20.6Z'); B.l(IRONL, 1.5, 'M36 10Q43 10 46 16'); B.p(IRON, 'M42 20L46 20L46.4 29L43.4 29Z'); } },
    // costillas ajenas sobre cuero, y media calavera por visera
    costillas: { roll: '#6d6045', cloth: '#453626', hide: '#1d1612', len: -3, sleeve: '#4b3d2d', chest: B => { B.p('#140e0c', 'M24 36L43 36L43 62L24 62Z'); B.l(BONE, 2.6, 'M41 38L42 58'); for (let i = 0; i < 4; i++) { B.l(BONED, 3, `M25 ${41 + i * 5}Q28 ${46 + i * 5} 34 ${45 + i * 5}`); B.l(BONE, 2.6, `M30 ${40 + i * 5}Q36 ${46 + i * 5} 42 ${42 + i * 5}`); } },
      mantle: (B, k) => { B.p(k.dk, `M17 44Q18 30 31 29Q44 30 45 41${hem(45, 41, 17, 43, 4, 5, 2)}Z`); B.p(BONED, 'M15 45Q13 32 24 31Q33 32 32 42L29 47L19 48Z'); B.p(BONE, 'M18 42Q17 33 25 32Q32 33 31.6 41L28 43Z'); B.e(23, 41, 2.2, 2.4, INK); B.e(29, 41, 1.8, 2.2, INK); for (const x of [20, 23.6, 27]) B.r(x, 45, 1.3, 3.4, INK); },
      hood: B => { B.p(BONED, 'M26 20Q25 6 37 5Q47 6 49 18L48.6 22L45 19L41 23L37 19L32 23L27 23Z'); B.p(BONE, 'M31 18Q31 8 39 6.6Q47 8 48.6 18L45 17L41 21L37 17L32 20Z'); B.l(BONED, 1.4, 'M39 8L37 13L40 15'); } },
    // humo con ojos
    sombra: { cloth: '#2c2048', dark: 1, eye: '#d9a8ff', len: 6, hide: '#1c142c', sack: '#3a2c52', boot: '#17111f', scarf: '#241a3a', sleeve: '#21183a', cape: (B, k, { t, r, sy }) => { for (let i = 0; i < 7; i++) { const X = 2 + i * 5.6 + t * (1.6 - i * .16) - 11 * r * (1 - i / 8), Y = 84 - 15 * r * (1 - i / 8) + ((i * 5) % 4) * 2 + sy * (i % 2 ? .6 : -.4); B.p(i % 2 ? k.dd : k.dk, `M${24 + i * 2} 33Q${9 + i * 4.4 - 4 * r} 56 ${X} ${Y}Q${16 + i * 4} 62 ${30 + i * 2} 34Z`); } },
      skirt: (B, k, { t, sy }) => { for (let i = 0; i < 5; i++) B.p(i % 2 ? k.c : k.dk, `M${23 + i * 3.6} 60Q${21 + i * 5} 70 ${18 + i * 6.4 + t * .7} ${80 + (i * 3 % 4) + (i % 2 ? sy : -sy) * .5}Q${28 + i * 4.6} 70 ${30 + i * 3.4} 60Z`); } },
    // cera derretida encima de todo, y una mecha en la cabeza
    cera: { roll: '#a8813f', cloth: '#4a3624', hide: '#3a2a1c', len: -4, glove: '#a07c3c', sleeve: '#8f6c34', scarf: '#33251a', chest: (B, k) => { B.p('#7d5d2c', 'M23 36L42 36L45 49L43 60L24 60Z'); B.p('#b58d48', 'M29 37L43 37L45 49L42 60L31 60Z'); B.p('#e2c07a', 'M38 38L42 38L43.6 48L40 52Z'); B.p('#b58d48', `M24 57L44 57L43 64L41 59.6L38 68L35 60L31 65L28 60L25 66Z`); },
      mantle: B => { B.p('#7d5d2c', `M16 44Q16 30 31 29Q46 30 46 42L44 50L41 44L38 47L34 43L31 53L27 45L24 49L21 45L18 54Z`); B.p('#c79d54', 'M25 41Q26 31 35 30Q45 32 45.6 41L43 45L40 41L36 44L32 40L29 47Z'); B.l('#f0d590', 1.7, 'M28 34Q34 30 41 33'); },
      hoodback: (B, k, { t }) => B.E(() => { B.p('#ff9a2e', `M28 3Q26 -5 ${31 + t * .5} -13Q37 -4 34 3Z`); B.p('#fff0b8', `M29.6 3Q29 -2 ${31.4 + t * .3} -6.4Q34 -1 32.6 3Z`); }), hood: B => { B.p('#9c7638', 'M22 17Q21 2 36 2Q47 5 48 17L46 24L44 17L41 14L38 15L35 12L31 15L29 27L26 18L24 29Z'); B.p('#dcb86e', 'M28 12Q29 3 37 3Q46 6 47.4 16L44 13L41 11L37 12L34 9L30 12Z'); } },
    // chaleco con más bolsillos que escrúpulos, sin capa
    chaleco: { len: -22, notail: 0, hide: '#4b3118', sleeve: '#8c7f66', scarf: '#5b2a22', chest: (B, k) => { B.p('#8c7f66', 'M36 36L43 36L44 62L36 62Z'); B.p(k.c, 'M28 36L38 36L40 48L38 62L28 62Z'); for (const [x, y] of [[29, 42], [34, 42], [29, 50], [34, 50]]) { B.r(x, y, 4.2, 6, mix(k.c, 1.3)); B.r(x, y, 4.2, 1.9, k.dk); } B.e(36, 41, 1.6, 1.5, GOLD); B.e(31.4, 49, 1.5, 1.4, GOLD); },
      belt: B => { for (const [x, c] of [[24, '#5b2a22'], [29.4, '#394a33'], [39.6, '#5b2a22']]) { B.r(x, 61.6, 4.6, 6.4, c); B.r(x, 61.6, 4.6, 2, mix(c, 1.7)); } }, mantle: (B, k) => { B.p(k.dk, `M18 42Q19 31 31 30Q43 31 44 39${hem(44, 39, 18, 42, 4, 4, 2)}Z`); } },
    // bufón: mitad y mitad, cascabeles y una sonrisa cosida
    bufon: { len: -18, notail: 1, boot: '#241b38', hide: '#241b38', sleeve: '#241b38', scarf: '#a89c8c', chest: (B, k) => { B.p('#2b2144', 'M23 36L34 36L34 62L23 62Z'); B.p(k.c, 'M34 36L43 36L44 62L34 62Z'); for (let i = 0; i < 3; i++) { B.p(k.c, `M29 ${41 + i * 7}l2.6 3.4l-2.6 3.4l-2.6 -3.4Z`); B.p('#2b2144', `M39 ${41 + i * 7}l2.6 3.4l-2.6 3.4l-2.6 -3.4Z`); } },
      skirt: (B, k, { t }) => { for (let i = 0; i < 5; i++) { const x = 22 + i * 4.4; B.p(i % 2 ? '#2b2144' : k.c, `M${x} 60L${x + 5} 60L${x + 1.6 + t * .5} ${73 - (i % 2) * 3}Z`); B.e(x + 1.6 + t * .5, 73.6 - (i % 2) * 3, 1.3, 1.3, GOLD); } },
      mantle: (B, k) => { for (let i = 0; i < 5; i++) { const x = 17 + i * 6; B.p(i % 2 ? k.c : '#2b2144', `M${x - 1} 34Q${x + 2} 31 ${x + 7} 34L${x + 3} ${48 - Math.abs(i - 2)}Z`); B.e(x + 3, 48.6 - Math.abs(i - 2), 1.5, 1.5, GOLD); } B.p(k.dk, 'M19 35Q24 30 32 30Q42 30 45 35L32 38Z'); },
      hoodback: (B, k, { t, r, sy }) => { const y = sy * .5; B.p('#2b2144', `M24 22Q12 14 ${2 - 3 * r + t * .4} ${22 + y}Q6 0 30 4L34 14Z`); B.e(2 - 3 * r + t * .4, 24 + y, 2.6, 2.6, GOLD); }, hood: (B, k, { t, r, sy }) => { const X = 27 - 7 * r + t * .4; B.p(k.lt, `M31 8Q34 -8 ${X} ${-12 + sy * .4}Q47 -12 45 11Z`); B.p(k.c, `M36 8Q40 -5 ${X + 4} ${-11 + sy * .4}Q46 -10 45 11Z`); B.e(X - 1, -11 + sy * .4, 2.6, 2.6, GOLD); B.l('#5b1f2e', 1.5, 'M34 29Q40 34 47 27M37 28.6L37 32.6M41 29.4L41 33M44.6 28L45 31.4'); } },
    // becario: túnica con ribete dorado, libro encadenado y anteojos
    toga: { len: -8, robe: 84, rag: 1.6, trim: '#a58238', notail: 1, hide: '#163626', sleeve: '#1e4a34', scarf: '#173a29', chest: (B, k) => { B.p(k.dk, 'M24 36L43 36L44 62L23 62Z'); B.p(k.c, 'M31 36L43 36L44 62L30 62Z'); B.l('#a58238', 2, 'M38 38L37 61'); },
      belt: (B, k, { t }) => { B.p('#5a2f26', `M${21 + t * .3} 64L${31 + t * .3} 63L${32 + t * .4} 75L${22 + t * .4} 76Z`); B.p('#c9bb98', `M${31 + t * .3} 64L${33 + t * .3} 65L${33.6 + t * .4} 75L${32 + t * .4} 75Z`); B.e(26.6 + t * .35, 69.6, 2, 2.2, GOLD); B.l(GOLD, 1.2, 'M27 60L26 64'); }, mantle: (B, k) => { B.p(k.dk, 'M17 46Q18 31 31 30Q44 31 45 44L32 50Z'); B.p(k.c, 'M27 46Q28 32 36 31Q44 33 45 43L33 48Z'); B.l('#a58238', 1.8, 'M18 46L32 50L45 44'); },
      hood: B => { B.l('#a58238', 1.8, 'M29 33Q25 16 36 11Q43 11 47.4 20'); B.l('#e0bf62', 1.4, 'M33 19.6L39 19.6L39 25L33.4 25ZM42 19.6L47 19.6L47 24.6L42 25ZM39 21.6L42 21.6'); } },
    // cuervo: plumas en capas y pico
    plumas: { cloth: '#252b48', len: 2, notail: 1, hide: '#191c2c', sleeve: '#1f2440', boot: '#1b1a24', scarf: '#1b2036', cape: (B, k, { t, r }) => { for (let j = 0; j < 3; j++) for (let i = 0; i < 6 - j; i++) { const X = 6 + j * 5 + i * 5.4 + t * (1.2 - i * .1) - 10 * r * (1 - i / 7), Y = 84 - j * 10 - 15 * r * (1 - i / 7) - (i % 2) * 2; B.p(j % 2 ? k.c : i % 2 ? k.dd : k.dk, `M${22 + i * 2.4} ${34 + j * 2}Q${X - 3} ${Y - 18} ${X} ${Y}Q${X + 7} ${Y - 16} ${30 + i * 2} ${36 + j * 2}Z`); } },
      mantle: (B, k) => { for (let j = 0; j < 3; j++) for (let i = 0; i < 6 - j; i++) { const x = 17 + j * 2.6 + i * 5.2, y = 49 - j * 6 - Math.abs(i - 2.5) * .8; B.p([k.dk, k.c, k.lt][j], `M${x - 1} ${y - 9}L${x + 6} ${y - 9}L${x + 3.4} ${y}L${x + 1} ${y}Z`); } B.p(k.dk, 'M20 35Q25 30 33 30Q42 30 45 35L33 39Z'); },
      hood: (B, k) => { B.p('#15131b', 'M37 23L47.4 22L59 31L47 31L38 33Z'); B.p('#4a4652', 'M38 23.6L47.4 22.6L58 30.4L47 27.4Z'); B.l('#8f8a98', 1.2, 'M43 24L48 23.8L55 28.6'); for (const [x, y] of [[27, 2], [33, -2], [39, -1]]) B.p(k.c, `M${x + 1} ${y + 10}L${x - 7} ${y - 2}L${x + 5} ${y + 5}Z`); } },
    // mortaja: vendas, escarcha y carámbanos
    mortaja: { cloth: '#34525f', len: 0, hide: '#41616d', boot: '#273b45', sleeve: '#4a6a77', glove: '#5f828e', sack: '#44555a', scarf: '#46646f', eye: '#c8f6ff', dark: 1, chest: (B, k) => { B.p('#3c5a66', 'M24 36L43 36L44 62L23 62Z'); for (let i = 0; i < 5; i++) { B.l('#7599a5', 2.6, `M25 ${41 + i * 5}L43 ${38 + i * 5}`); B.l('#243a44', 1.1, `M25 ${43 + i * 5}L43 ${40 + i * 5}`); } },
      mantle: (B, k) => { B.p(k.dk, 'M16 44Q17 30 31 29Q45 30 46 42L31 47Z'); B.p('#5b7f8c', 'M24 43Q26 31 35 30Q45 32 46 41L32 45Z'); for (const [x, l] of [[18, 9], [22, 14], [27, 8], [32, 12], [37, 7], [42, 11]]) spike(B, x, 43 + Math.sin(x) * 1.4, .6, l, 1.9, '#b4dbe6'); },
      hood: B => { for (const [x, y, l] of [[30, 12, 7], [35, 9.6, 5], [40, 9.6, 6], [45, 14, 4]]) spike(B, x, y, .3, l, 1.5, '#d6f3fb'); B.l('#7599a5', 2.2, 'M25 18Q28 10 36 8M26 26Q28 18 31 15'); } },
    // coraza de clavos
    clavos: { roll: '#6f4130', cloth: '#3a2a2e', len: -3, hide: '#1f1614', sleeve: '#2b2024', glove: '#4b4047', scarf: '#1f171b', chest: B => { B.p('#3f231a', 'M23 37L42 36L45 50L42 60L24 60Z'); B.p('#6f4130', 'M29 37L43 37L45.5 49L42 59L31 59Q28 48 29 37Z'); B.l('#a66a4c', 1.5, 'M38 38.6L42 38.6L44 47'); for (const [x, y] of [[33, 43], [39, 43], [34, 50], [40, 50], [35, 56], [40, 56]]) spike(B, x, y, 5.4, -1.6, 1.7, '#8d96a2'); },
      mantle: (B, k) => { B.p(k.dk, `M18 46Q19 31 31 30Q44 31 45 42${hem(45, 42, 18, 46, 4, 5, 2)}Z`); B.p('#3f231a', 'M15 49Q14 33 28 32L35 41L31 49L23 51Z'); B.p('#6f4130', 'M17 44Q17 34 28 33L33 40L24 45Z'); B.p('#6f4130', 'M36 45Q35 36 42 35L46 43L44 48Z'); B.l('#a66a4c', 1.3, 'M20 38Q22 35 26 34'); for (const [x, y, a, b] of [[17, 46, -12, 2], [17, 40, -12, -6], [21, 36, -9, -13], [27, 34, -4, -14], [26, 44, -5, 9], [41, 37, 8, -5], [42, 43, 9, 2]]) spike(B, x, y, a, b, 2.4, '#8d96a2'); },
      hood: B => { B.p('#4a2a1e', 'M26 15Q32 6 47 13L48 18Q36 12 27 20Z'); for (const [x, y, a, b] of [[28, 13, -4, -8], [34, 10, -1, -9], [40, 10, 2, -8], [45, 13, 5, -6]]) spike(B, x, y, a, b, 1.9, '#8d96a2'); } },
    // manto real: armiño, ribete de oro y una corona torcida
    manto: { len: 5, trim: GOLD, notail: 1, hide: '#3a1522', robe: 74, rag: 2, sleeve: '#4f1526', scarf: '#45121f', boot: '#2b1418', chest: (B, k) => { B.p(k.dk, 'M24 36L43 36L44 62L23 62Z'); B.p(k.c, 'M31 36L43 36L44 62L30 62Z'); B.l(GOLD, 1.8, 'M32 50Q38 56 43 50M37 54L37 58'); B.e(38, 57, 2.6, 2.8, GOLD); B.e(38, 57, 1.2, 1.3, '#2f8a78'); },
      mantle: B => { fur(B, row(17, 45, 46, 43, 8), 4.6, '#cfc6b6'); fur(B, row(20, 38, 45, 37, 7), 4.4, '#e0d8c9'); for (const [x, y] of [[20, 45], [27, 48], [35, 48], [42, 45], [24, 40], [32, 41], [40, 39]]) B.p('#1a1216', `M${x - 1} ${y}L${x + 1} ${y}L${x + .6} ${y + 3.6}L${x - .4} ${y + 3.6}Z`); },
      hood: B => { B.p(mix(GOLD, .55), 'M24 14L20 -3L27 4L32 -8L37 2L44 -6L45 5L49 1L48 15Q36 6 24 14Z'); B.p(GOLD, 'M30 10L29 2L32 -8L37 2L44 -6L45 5L49 1L48 15Q40 7 30 10Z'); B.l('#ffe79a', 1.4, 'M31 9Q40 5.6 47.6 12.6'); B.e(38, 5.4, 1.9, 2.1, '#8f2334'); B.e(45, 8, 1.4, 1.6, '#2f8a78'); } }
  });
  // dónde va la vela (al frente, altura), en unidades del juego: normal, bloqueando, recibiendo un golpe, y corriendo o golpeando
  return { w: 34, h: 19, make, KITS, HOLD: [[6.9, 8], [-2.6, 6], [5.6, 9], [8.4, 8]] };
})();
