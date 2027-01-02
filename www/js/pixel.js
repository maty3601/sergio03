// Estilo píxel: letra de 5 x 8 puntos y los suelos y muros de cada zona, punto por punto.
'use strict';
const LETRA = '0000000000 00005f0000 0007000700 147f147f14 242a7f2a12 2313086462 3649562050 0008070300 001c224100 0041221c00 2a1c7f1c2a 08083e0808 0080703000 0808080808 0000606000 2010080402 3e5149453e 00427f4000 7249494946 2141494d33 1814127f10 2745454539 3c4a494931 4121110907 3649494936 464949291e 0000140000 0040340000 0008142241 1414141414 0041221408 0201590906 3e415d594e 7c1211127c 7f49494936 3e41414122 7f4141413e 7f49494941 7f09090901 3e41415173 7f0808087f 00417f4100 2040413f01 7f08142241 7f40404040 7f021c027f 7f0408107f 3e4141413e 7f09090906 3e4151215e 7f09192946 2649494932 03017f0103 3f4040403f 1f2040201f 3f4038403f 6314081463 0304780403 6159494d43 007f414141 0204081020 004141417f 0402010204 4040404040 0003070800 2054547840 7f28444438 3844444428 384444287f 3854545418 00087e0902 18a4a49c78 7f08040478 00447d4000 2040403d00 7f10284400 00417f4000 7c04780478 7c08040478 3844444438 fc18242418 18242418fc 7c08040408 4854545424 04043f4424 3c4040207c 1c2040201c 3c4030403c 4428102844 4c9090907c 4464544c44 0008364100 0000770000 0041360800 0201020402'.split(' ').map(s => s.match(/../g).map(b => parseInt(b, 16)));
const SUELO = (() => {
  const PW = 26, PH = 28, H = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
  let sd = 1; const hs = (x, y) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + sd | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
  const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return (hs(i, j) * (1 - u) + hs(i + 1, j) * u) * (1 - v) + (hs(i, j + 1) * (1 - u) + hs(i + 1, j + 1) * u) * v; };
  const m = (a, b) => (a % b + b) % b;
  let col = null, em = 0;                                             // lo que un motivo quiere cambiar: color propio y brillo propio
  // Bloques con junta: luz arriba a la izquierda, sombra abajo a la derecha
  const blocks = (X, Y, w, h, off, wear = .1) => { const r = Math.floor(Y / h), x = X + (r & 1 ? off : 0), a = m(x, w), b = m(Y, h), c = Math.floor(x / w), t = hs(c + 77, r); if (a === w - 1 || b === h - 1) return .5; if (hs(X, Y) < wear * .35) return .74; if (a === 0 && b === 0 || a === w - 2 && b === h - 2) return .72; return (b === 0 ? 1.22 : a === 0 ? 1.12 : b === h - 2 ? .82 : 1) * (.92 + Math.floor(t * 3) * .07); };
  const SKULL = ['.#####.', '#######', '#..#..#', '#..#..#', '###.###', '.#####.', '.#.#.#.'], GLASS = [[196, 64, 72], [232, 168, 60], [70, 120, 200], [90, 170, 110], [150, 90, 190]], BOOK = [[150, 58, 52], [70, 104, 84], [72, 84, 132], [170, 128, 62], [112, 70, 108], [196, 176, 136]];
  // Muros vistos de frente: X global, v = fila dentro de la casilla (0-27), t = azar de la casilla, u = columna
  const FACE = [
    (X, v, u, t, Y) => { const g = vn(X * .13, Y * .16); if (g > .6 - v * .004) { col = [74, 124, 62]; return hs(X, Y) > .7 ? 1.35 : hs(X, Y) < .3 ? .66 : 1; } return blocks(X, v, 13, 7, 6); },
    (X, v, u, t, Y) => { const a = m(X + (v > 14 ? 6 : 0), 13) - 2, b = (v - 3) % 12; if (v > 2 && v < 26 && a >= 0 && a < 9) { const q = b - 1, c = a - 1; if (q >= 0 && q < 7 && c >= 0 && c < 7 && SKULL[q][c] === '#') { col = [226, 212, 172]; return q < 2 ? 1.1 : c > 4 ? .75 : .95; } if (b < 10) return .26; } return blocks(X, v, 13, 12, 6); },
    (X, v, u, t) => { const d = Math.abs(u - 12.5), top = 3 + d * d * .11; if (d < 8 && v > top && v < 25) { if (d > 6.6 || v < top + 1.6) return 1.25; if (t > .6) { if (u % 4 === 1 || v % 5 === 0) return .3; col = GLASS[Math.floor(hs(u >> 2, Math.floor(v / 5) + t * 99) * 5)]; em = 1; return v % 5 === 1 ? 1 : .72; } return v < top + 3 ? .32 : .42 + (v > 22 ? .15 : 0); } return blocks(u, v, 13, 7, 6); },
    (X, v, u, t, Y) => { const w = vn(X * .35, 3) * 7; if (v > 20 - w) { col = [60, 120, 104]; return hs(X, Y) > .75 ? 1.3 : .8; } if (t > .72 && u > 6 && u < 19 && v > 5 && v < 17) { const r = Math.hypot(u - 12.5, v - 11); if (r < 6.2) return r > 4.6 ? 1.2 : .2; } return blocks(X, v, 17, 9, 8); },
    (X, v, u, t, Y) => { const n = vn(X * .28, 1.5), dr = vn(X * .5, 7) * 22 + 3, q = vn(X * .1, Y * .1); if (Math.abs(q - .5) < .022) { col = [255, 92, 44]; em = 1; return .95; } return v < dr ? (v > dr - 2 ? .72 : m(X, 5) === 1 ? 1.25 : 1.02 + n * .15) : .62 + n * .22; },
    (X, v) => { const a = m(X, 7), p = Math.floor(X / 7), h = 1 + Math.abs(a - 3) + Math.floor(hs(p, 4) * 3); if (v < h) return .16; if (a === 6) return .3; if ((v > 7 && v < 11 || v > 18 && v < 22)) return a === 3 && v % 11 === 9 ? .45 : v === 8 || v === 19 ? 1.28 : 1.1; return (a === 0 ? 1.12 : .86) * (hs(X, v >> 2) < .2 ? .82 : 1); },
    (X, v) => { const r = v % 9; if (r === 0) return 1.2; if (r === 8) return .55; const c = Math.floor(X / 3), q = Math.floor(v / 9), g = hs(c, q + 50), a = m(X, 3); if (v > 26) return .6; if (g > .9) return .22; if (r < 1 + g * 3) return .2; col = BOOK[Math.floor(hs(c, q + 9) * 6)]; return a === 2 ? .6 : r === 4 ? 1.45 : a === 0 ? 1.1 : .9; },
    (X, v, u, t, Y) => { const ic = 2 + hs(Math.floor(X / 4), 3) * 11 - Math.abs(m(X, 4) - 1.5) * 4; if (v < ic) { col = [214, 240, 255]; return m(X, 4) === 1 ? 1.1 : .88; } const s = m(X + v, 26); return blocks(X, v, 26, 14, 13, .02) * (s === 4 || s === 5 || s === 9 ? 1.3 : 1); },
    (X, v, u, t, Y) => { if (t > .74) { const r = Math.hypot(u - 12.5, v - 12); if (r < 8.5) return r > 6.6 ? 1.3 : .14; if (u > 9 && u < 16 && v > 18) { col = [128, 190, 54]; return hs(X, Y) > .6 ? 1.3 : .95; } } return blocks(X, v, 9, 5, 4); },
    (X, v, u, t) => { if (t > .6 && u > 4 && u < 21 && v > 9 && v < 22) { if (u === 5 || u === 20 || v === 10 || v === 21) return 1.3; if (v % 3 === 1) return .3; col = [255, v > 16 ? 150 : 96, 34]; em = 1; return .95; } const a = m(u, 13), b = v % 14; if ((a === 2 || a === 10) && (b === 2 || b === 11)) return 1.5; return blocks(u, v, 13, 14, 0); }
  ];
  // Suelos: X, Y globales
  const FLOOR = [
    (X, Y) => { const n = vn(X * .07, Y * .07), h = hs(X, Y); if (n > .68) { col = [112, 96, 70]; return h > .9 ? 1.3 : h < .12 ? .75 : .95; } const b = hs(X >> 1, Y); return b > .88 && Y % 3 ? 1.32 : b < .1 ? .72 : n > .5 ? 1.02 : .9; },
    (X, Y) => blocks(X, Y, 26, 14, 13, .16), (X, Y) => { const a = m(X, 13), b = m(Y, 14), c = Math.floor(X / 13) + Math.floor(Y / 14) & 1; if (a === 12 || b === 13) return .55; const d = Math.abs(a - 6) + Math.abs(b - 6); return (c ? .78 : 1.08) * (d === 5 ? 1.22 : d < 2 ? 1.15 : b === 0 || a === 0 ? 1.12 : 1) * (hs(X, Y) < .04 ? .8 : 1); },
    (X, Y) => { if (vn(X * .1, Y * .1) > .66) { col = [70, 126, 96]; return hs(X, Y) > .8 ? 1.25 : .82; } return blocks(X, Y, 17, 14, 8, .14); },
    (X, Y) => { const n = vn(X * .075, Y * .085) * .7 + vn(X * .2, Y * .2) * .3, q = n * 7 % 1; if (Math.abs(vn(X * .05 + 9, Y * .05) - .5) < .007) { col = [255, 84, 40]; em = 1; return .55; } return q < .13 ? 1.28 : q > .88 ? .7 : .9 + Math.floor(n * 7) * .035; },
    (X, Y) => { const y = m(Y + Math.round(Math.sin(X * .16) * 1.5), 9); return (y === 0 ? 1.25 : y < 5 ? 1 : y < 7 ? .78 : .58) * (hs(X, Y) > .93 ? 1.2 : 1); },
    (X, Y) => { const r = Math.floor(Y / 7), b = m(Y, 7), a = m(X + r * 19, 44), t = hs(Math.floor((X + r * 19) / 44), r); if (b === 6 || a === 43) return .5; if ((a === 1 || a === 41) && b === 3) return .55; return (b === 0 ? 1.16 : hs(X >> 3, Y) < .24 ? .84 : 1) * (.88 + t * .2); },
    (X, Y) => { const s = m(X + Y, 53); return blocks(X, Y, 26, 28, 0, .03) * (s < 2 || s === 5 ? 1.25 : 1) * (vn(X * .08, Y * .08) > .62 ? 1.1 : 1); },
    (X, Y) => { if (vn(X * .09, Y * .11) > .68) { col = [74, 96, 40]; return hs(X, Y) > .9 ? 1.5 : .8; } return blocks(X, Y, 13, 7, 6, .14); },
    (X, Y) => { const a = m(X, 26), b = m(Y, 28); if (a === 25 || b === 27) return .45; if (a === 0 || b === 0) return 1.25; if ((a === 3 || a === 22) && (b === 3 || b === 24)) return 1.55; if (a < 6 || a > 19 || b < 6 || b > 21) return .94; const c = (a >> 2) + (b >> 2) & 1; return m(c ? a + b : a - b, 4) === 0 ? 1.22 : .84; }
  ];
  // Restos en el suelo: # claro, + medio, . oscuro
  const SC = {
    mata: { c: [112, 178, 78], l: [['#..+..#', '.#.#.#.'.replace(/\./g, ' '), ' ##+#  ', '  +#   '], ['  #   ', '# + # ', '+#+#+ ', ' ++#  ']] }, flor: { c: [230, 190, 210], l: [[' # ', '#+#', ' # ']] }, grieta: { k: .5, l: [['#      ', ' ##    ', '   #   ', '   ##  ', '     ##'], ['   #', '  # ', ' #  ', ' ## ', '   #']] },
    hueso: { c: [224, 212, 178], l: [['##     ##', ' #######+', '##     +#'], [' ### ', '#####', '# # #', ' ### ']] }, piedra: { k: 1.3, l: [[' ## ', '####', '.++.'], ['## ', '++.']] }, hoja: { c: [206, 128, 54], l: [[' # ', '##+', ' + ']] }, papel: { c: [226, 214, 180], l: [['#####', '#+++#', '##+##', '#####']] }, copo: { c: [226, 244, 255], l: [['# #', ' # ', '# #'], [' ####  ', '######+', ' +++++ ']] }, perno: { k: 1.6, l: [['##', '#+']] }, cera: { c: [255, 214, 150], l: [[' ### ', '#####', '+###+']] }
  };
  const SCATTER = [['mata', 'mata', 'mata', 'flor', 'piedra'], ['grieta', 'grieta', 'hueso', 'piedra'], ['grieta', 'cera', 'grieta'], ['grieta', 'piedra', 'hueso'], ['cera', 'hueso', 'cera'], ['mata', 'hoja', 'hoja', 'piedra'], ['papel', 'papel', 'grieta'], ['copo', 'grieta', 'copo'], ['grieta', 'piedra', 'hueso'], ['perno', 'grieta', 'perno']];

  return L => {
    const w = LW * PW, h = LH * PH, px = new Uint8Array(w * h * 4), th = L.th, id = Math.max(0, THEMES.indexOf(th)), fl = th.floor.map(H), wall = H(th.wall), top = H(th.top), wc = th.wcol ? H(th.wcol) : null, T = (x, y) => x < 0 || y < 0 || x >= LW || y >= LH ? 1 : L.t[y * LW + x]; sd = Math.random() * 1e9 | 0;
    const N = th.n === 'Cripta helada' ? [.78, 1, 1.3] : [1, 1, 1], put = (x, y, c, k, a = 255) => { const o = (y * w + x) * 4; px[o] = Math.min(255, c[0] * k * N[0]); px[o + 1] = Math.min(255, c[1] * k * N[1]); px[o + 2] = Math.min(255, c[2] * k * N[2]); px[o + 3] = a; }, face = FACE[id], floor = FLOOR[id];
    for (let ty = 0; ty < LH; ty++) for (let tx = 0; tx < LW; tx++) {
      const isW = T(tx, ty), dn = T(tx, ty + 1), up = T(tx, ty - 1), lf = T(tx - 1, ty), rt = T(tx + 1, ty), x0 = tx * PW, y0 = ty * PH, t = hs(tx + 400, ty); let near = !isW; if (isW) for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (!T(tx + i, ty + j)) near = true;
      if (!near) { for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) put(x0 + x, y0 + y, top, 0); continue; }
      const cap = isW && dn && !T(tx, ty + 2) && ty + 2 < LH, wet = L.wet[ty * LW + tx], c1 = fl[Math.floor(hs(tx, ty) * fl.length)], c0 = fl[0].map((v, i) => v * .65 + c1[i] * .35), soft = [0, 1, 3, 4, 5, 8].includes(id);
      for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
        const X = x0 + x, Y = y0 + y; col = null; em = 0;
        if (isW && !dn) { const k = face(X, y, x, t, Y) * (y > 24 && !em ? .7 : 1) * (y === 0 ? 1.25 : 1); put(X, Y, col || wall, k, em ? 240 : 255); }
        else if (isW) {
          const e = Math.min(lf ? 99 : x, rt ? 99 : PW - 1 - x, up ? 99 : y); if (cap && y > PH - 5) put(X, Y, wall, y === PH - 1 ? .5 : y === PH - 4 ? 1.3 : 1.05); else if (e < 4) put(X, Y, wall, e === 3 ? .42 : e === 0 ? .7 : .98); else put(X, Y, top, hs(X, Y) > .94 ? 1.35 : hs(X >> 2, Y >> 2) > .7 ? .86 : 1);
        } else {
          const ao = (up && y < 6 ? [.42, .5, .6, .72, .84, .93][y] : 1) * (lf && x < 3 ? .72 + x * .1 : 1) * (rt && x > PW - 4 ? .8 : 1);
          if (wet) put(X, Y, wc, ao * (T(tx, ty - 1) || L.wet[(ty - 1) * LW + tx] ? 1 : y < 2 ? .4 : 1), 250); else { const k = floor(X, Y) * (em ? 1 : ao); put(X, Y, col || (soft ? fl[Math.min(2, Math.max(0, (vn(X * .035 + 50, Y * .035) + (hs(X, Y) - .5) * .22) * 3.6 - .3 | 0))] : c0), k, em ? 240 : 255); }
        }
      }
      if (!isW && !wet && Math.random() < .42) { const s = SC[pick(SCATTER[id])], g = pick(s.l), sx = x0 + rint(3, PW - 13), sy = y0 + rint(7, PH - 8); g.forEach((r, j) => [...r].forEach((q, i) => { if (q !== ' ') put(sx + i, sy + j, s.c || c0, (s.k || 1) * (q === '#' ? 1 : q === '+' ? .72 : .5)); })); }
    }
    return { w, h, px };
  };
})();
