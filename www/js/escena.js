// Escenarios del estilo píxel (2.4; se pinta por pasos desde la 2.5): rocas irregulares, plantas, orillas, cascadas y restos. Se pinta una vez por piso, así que no cuesta FPS.
// Solo es dibujo: dónde se puede andar lo sigue decidiendo L.t. Todo el azar sale de una sola semilla.
// El canal alfa dice qué es cada punto: 255 normal, 240 brilla, 250 agua, 249 cascada, 248 planta que mueve el viento.
'use strict';
const ESCENA = (() => {
  const PW = 26, PH = 28, W = LW * PW, H = LH * PH, { FACE, FLOOR, hs, vn, m, blocks } = SUELO, EM = 240, AGUA = 250, CAE = 249, PL = 248;
  const fbm = (x, y) => vn(x, y) * .55 + vn(x * 2.1 + 9, y * 2.1) * .3 + vn(x * 4.3, y * 4.3 + 5) * .15;
  // Piedras irregulares: la más cercana manda; e es la distancia a la junta
  const C = { id: 0, d: 0, e: 0, dx: 0, dy: 0 };
  // Los centros de las nueve piedras vecinas se guardan mientras no se cambie de casilla: es lo que más tarda del pintado
  const VEC = new Map(), cell = (x, y, sx, sy, j = .8) => {
    const fx = x / sx, fy = y / sy, gx = Math.floor(fx), gy = Math.floor(fy), key = sx * 1000 + j; let v = VEC.get(key); if (!v) VEC.set(key, v = { gx: 1e9, gy: 0, h: new Float64Array(9), X: new Float64Array(9), Y: new Float64Array(9) }); const { h, X, Y } = v;
    if (v.gx !== gx || v.gy !== gy) { v.gx = gx; v.gy = gy; for (let q = gy - 1, i = 0; q <= gy + 1; q++) for (let p = gx - 1; p <= gx + 1; p++, i++) { const k = h[i] = hs(p, q + sx * 91); X[i] = p + .5 + (k - .5) * j; Y[i] = q + .5 + (k * 7.31 % 1 - .5) * j; } }
    let a = 9, b = 9, n = 0; for (let i = 0; i < 9; i++) { const dx = fx - X[i], dy = fy - Y[i], d = dx * dx + dy * dy; if (d < a) { b = a; a = d; n = i; } else if (d < b) b = d; }
    C.id = h[n]; C.dx = fx - X[n]; C.dy = fy - Y[n]; C.d = Math.sqrt(a); C.e = Math.sqrt(b) - C.d; return C;
  };
  const bulto = (c, f = 1) => { const s = (-c.dx * .5 - c.dy * .95) * f; return (s > .36 ? 1.34 : s > .12 ? 1.12 : s > -.18 ? .94 : s > -.4 ? .76 : .6) * (.9 + c.id * .22); };
  const losa = (x, y, sx, sy, gap = .09) => { const c = cell(x, y, sx, sy, .62); return c.e < gap ? .42 : c.e < gap * 2.2 ? (c.dx + c.dy < 0 ? 1.22 : .78) : .93 + c.id * .16; };
  const fronda = (x, y) => { const c = cell(x, y, 11, 9), k = c.e < .07 ? .5 : bulto(c), h = cell(x, y, 3.4, 2.7); return k * (h.e < .12 ? .7 : .82 + h.id * .5); };

  // De oscuro a claro, con la sombra hacia el azul y la luz hacia el amarillo
  const V = {
    noche: [[12, 28, 44], [18, 52, 60], [30, 86, 72], [62, 130, 84], [136, 184, 104]], musgo: [[14, 32, 34], [26, 62, 52], [50, 98, 66], [94, 140, 80], [158, 188, 106]], violeta: [[34, 24, 66], [66, 46, 118], [108, 78, 174], [156, 122, 218], [210, 186, 248]],
    otono: [[48, 22, 30], [100, 44, 36], [160, 78, 40], [214, 128, 54], [248, 192, 100]], huerta: [[26, 34, 30], [50, 66, 38], [88, 102, 46], [140, 144, 62], [202, 192, 96]], trigo: [[66, 42, 30], [116, 78, 42], [168, 122, 58], [214, 170, 84], [246, 218, 138]],
    carmin: [[42, 10, 24], [92, 20, 34], [150, 36, 38], [210, 74, 50], [250, 150, 92]], hielo: [[34, 54, 88], [66, 102, 146], [116, 158, 198], [174, 208, 234], [230, 246, 255]], toxico: [[18, 32, 20], [40, 66, 28], [80, 114, 36], [132, 168, 50], [198, 224, 98]], raiz: [[30, 20, 20], [56, 38, 32], [88, 62, 46], [128, 94, 66], [172, 136, 96]], seco: [[40, 32, 30], [72, 56, 44], [112, 90, 62], [158, 132, 88], [206, 184, 130]]
  };
  const HUESO = [[62, 50, 44], [118, 100, 78], [176, 158, 122], [222, 208, 170]];

  // ---------- Las 10 zonas: de qué están hechas y qué crece en ellas ----------
  let tinta = null; const con = (c, k) => { tinta = c; return k; };
  const copa = (X, Y, e) => fronda(X, Y) * (e < 2 ? 1.25 : e < 5 ? 1.05 : .78), peña = (X, Y, e) => { const c = cell(X, Y, 13, 10); return (c.e < .08 ? .45 : bulto(c)) * (e < 2 ? 1.3 : 1); };
  const obra = c => (X, Y, e) => e < 4 ? con(c, e < 1 ? .74 : e < 3 ? 1.02 : .42) : blocks(X, Y, 17, 9, 8, .2) * .9;
  const farallon = (X, v, Y, moho, g = .6) => { if (fbm(X * .09, Y * .11) > g - (v < 9 ? .1 : 0) + (v > 20 ? -.06 : 0)) { const h = hs(X, Y); return con(moho, h > .76 ? 1.3 : h < .28 ? .66 : .95); } const c = cell(X, v, 12, 9); return c.e < .09 ? .36 : bulto(c); };
  // franja que se asoma por arriba del muro: hierba, nieve, cera...
  const fleco = (g, a, b, k = PL) => (S, x0, y0, R, set) => { for (let x = 0; x < PW; x++) { const l = a + vn((x0 + x) * .33, y0) * b; for (let y = 0; y < l; y++) { const u = 1 - y / l; set(x0 + x, y0 + y, g[Math.min(4, 1 + u * 2.8 + (hs(x0 + x, y) - .5) | 0)], 1, k); } dim2(set, x0 + x, y0 + l | 0, g[0]); } }, dim2 = (set, x, y, c) => set(x, y, c, .8);
  const cornisa = c => (S, x0, y0, R, set) => { for (let x = 0; x < PW; x++) { set(x0 + x, y0, c, 1.35); set(x0 + x, y0 + 1, c, 1.1); set(x0 + x, y0 + 2, c, (x + x0) % 6 < 3 ? .95 : .55); set(x0 + x, y0 + 3, c, .4); } };
  const CERA = [[98, 48, 38], [146, 86, 54], [190, 134, 82], [222, 178, 116], [244, 216, 164]];
  const ZONA = [
    { piso: [46, 96, 78], piedra: [110, 110, 132], alto: [26, 62, 64], verde: V.noche, flor: [[104, 126, 240], [176, 132, 238], [224, 232, 252], [104, 126, 240], [236, 142, 180]], lecho: 17, den: .62, ralo: .1, nc: 3, orla: 4, sello: 1,
      suelo: (X, Y, d) => { const n = fbm(X * .021, Y * .025); if (d > 7 && n > .53) { if (n < .545) return con([66, 60, 66], .8); const p = cell(X, Y, 10, 8); if (p.id > .55 && p.d < .36) return con([128, 130, 148], bulto(p, 1.5)); return con([104, 88, 82], .84 + vn(X * .2, Y * .25) * .3); } const h = hs(X, Y), g = vn(X * .06, Y * .07); tinta = g > .62 ? [72, 128, 84] : g > .36 ? [50, 102, 80] : [36, 80, 78]; return h > .94 ? 1.32 : hs(X, Y >> 1) > .84 ? 1.16 : h < .1 ? .76 : .96; },
      muro: (X, v, u, t, Y) => farallon(X, v, Y, [54, 104, 74]), techo: copa, borde: fleco(V.noche, 2, 6),
      planta: (S, x, y, R) => { const r = R(); if (r < .2) S.seto(x, y, V.noche, 10 + R(6) | 0, 8 + R(4) | 0, 1, .16); else if (r < .7) S.macizo(x, y, V.noche, R); else if (r < .84) S.helecho(x, y, V.noche, 8 + R(3)); else if (r < .9) S.seto(x, y, V.violeta, 11, 10); else S.mata(x, y, V.noche, 7); },
      suelto: (S, x, y, R) => { const r = R(); if (r < .5) S.mata(x, y, V.noche, 4); else if (r < .74) S.macizo(x, y, V.noche, R, 2); else if (r < .9) S.roca(x, y, [122, 124, 142], 4 + R(4) | 0); else S.hoja(x, y, V.violeta); },
      cuelga: (S, x, y, l, R) => S.hiedra(x, y, l, V.noche, R() < .6), orilla: (S, x, y, R) => R() < .6 ? S.macizo(x, y, V.noche, R) : S.seto(x, y, V.noche, 9 + R(5) | 0, 7 + R(3) | 0, 1, .1) },
    { piso: [126, 100, 78], piedra: [150, 130, 102], alto: [66, 50, 46], verde: V.seco, flor: [[214, 196, 160]], lecho: 11, den: .3, ralo: .05, nc: 1, tela: 1, orla: 2, sello: 1,
      suelo: (X, Y, d) => { const n = fbm(X * .03, Y * .034); if (n > .64) { const p = cell(X, Y, 7, 6); return p.id > .7 && p.d < .34 ? con([150, 124, 94], bulto(p, 1.4)) : con([92, 70, 56], .86 + vn(X * .2, Y * .2) * .3); } return losa(X, Y, 20, 13) * (hs(X, Y) < .05 ? .8 : 1) * (n > .58 ? .86 : 1); },
      muro: (X, v, u, t, Y) => FACE[1](X, v, u, t, Y), techo: peña, borde: cornisa([148, 128, 100]),
      planta: (S, x, y, R) => { const r = R(); if (r < .4) { S.hueso(x, y); if (R() < .5) S.hueso(x + R(-7, 7) | 0, y + 3); } else if (r < .56) S.vela(x, y); else if (r < .74) { S.seta(x, y, [198, 150, 118], 0, 5); S.seta(x + 5, y + 1, [198, 150, 118], 0, 3); } else if (r < .88) S.roca(x, y, [142, 118, 92], 6 + R(5) | 0); else S.mata(x, y, V.seco, 6); },
      suelto: (S, x, y, R) => R() < .4 ? S.hueso(x, y) : S.roca(x, y, [142, 118, 92], 3 + R(4) | 0), cuelga: (S, x, y, l) => S.raiz(x, y, l), orilla: (S, x, y, R) => R() < .8 ? S.roca(x, y, [128, 106, 86], 6 + R(6) | 0) : S.hueso(x, y) },
    { piso: [122, 106, 146], piedra: [134, 122, 164], alto: [58, 48, 82], verde: V.violeta, flor: [[222, 180, 252], [246, 212, 244], [160, 122, 236]], lecho: 12, den: .36, ralo: .05, nc: 2, orla: 2, tela: 1, alfombra: [[122, 32, 60], [82, 22, 52], [204, 158, 84]],
      suelo: (X, Y, d) => { const n = fbm(X * .032, Y * .036); if (n > .655) { if (n < .668) return con([58, 46, 70], .7); const p = cell(X, Y, 8, 6); return p.id > .5 && p.d < .38 ? con([126, 110, 150], bulto(p, 1.5)) : con([72, 58, 78], .84 + vn(X * .2, Y * .2) * .3); } const c = Math.floor(X / 13) + Math.floor(Y / 14) & 1; tinta = c ? [88, 74, 118] : [134, 116, 156]; return FLOOR[2](X, Y) * (c ? 1.18 : .98); },
      muro: (X, v, u, t, Y) => FACE[2](X, v, u, t, Y), techo: obra([128, 116, 158]), borde: cornisa([150, 136, 178]),
      planta: (S, x, y, R) => { const r = R(); if (r < .36) S.seto(x, y, V.violeta, 9 + R(6) | 0, 8 + R(3) | 0, 1, .1); else if (r < .6) S.vela(x, y); else if (r < .8) S.macizo(x, y, V.violeta, R); else if (r < .9) S.papel(x, y); else S.roca(x, y, [134, 122, 160], 6 + R(4) | 0); },
      suelto: (S, x, y, R) => R() < .6 ? (S.hoja(x, y, V.violeta), S.hoja(x + 4, y + 2, V.violeta)) : S.roca(x, y, [134, 122, 160], 3 + R(3) | 0), cuelga: (S, x, y, l, R) => R() < .65 ? S.racimo(x, y, l * .9, V.violeta) : S.hiedra(x, y, l, V.noche), orilla: (S, x, y, R) => R() < .55 ? S.seto(x, y, V.violeta, 9 + R(4) | 0, 7, 1, .1) : S.roca(x, y, [110, 98, 138], 6 + R(4) | 0) },
    { piso: [80, 114, 110], piedra: [104, 128, 128], alto: [30, 62, 58], verde: V.musgo, flor: [[238, 152, 194], [252, 224, 238], [158, 194, 250]], agua: [32, 96, 150], cascada: [120, 188, 228], lecho: 14, den: .5, ralo: .07, nc: 3, orla: 3, sello: 1,
      suelo: (X, Y, d) => { const n = fbm(X * .034, Y * .038); if (n > .58) { const h = hs(X, Y); return con(n > .66 ? [66, 118, 78] : [56, 98, 80], h > .88 ? 1.3 : h < .14 ? .76 : .96); } const k = losa(X, Y, 19, 13); return k < .5 && n > .44 ? con([54, 96, 74], .8) : k; },
      muro: (X, v, u, t, Y) => farallon(X, v, Y, [58, 110, 76], .58), techo: copa, borde: fleco(V.musgo, 1, 6),
      planta: (S, x, y, R) => { const r = R(); if (r < .36) S.helecho(x, y, V.musgo, 8 + R(4)); else if (r < .56) S.seto(x, y, V.musgo, 10 + R(5) | 0, 8 + R(3) | 0, 1, .07); else if (r < .74) S.macizo(x, y, V.musgo, R); else if (r < .86) S.hueso(x, y); else S.seta(x, y, [120, 200, 210], 0, 5); },
      suelto: (S, x, y, R) => { const r = R(); r < .45 ? S.mata(x, y, V.musgo, 4) : r < .8 ? S.roca(x, y, [110, 134, 132], 4 + R(4) | 0) : S.hueso(x, y); }, cuelga: (S, x, y, l, R) => S.hiedra(x, y, l * 1.1, V.musgo, R() < .3), orilla: (S, x, y, R) => R() < .5 ? S.helecho(x, y, V.musgo, 8) : S.roca(x, y, [92, 116, 118], 6 + R(5) | 0) },
    { piso: [150, 82, 58], piedra: [206, 146, 94], alto: [104, 46, 42], verde: V.carmin, flor: [[255, 150, 96]], lecho: 12, den: .4, ralo: .05, nc: 2, orla: 3, sello: 1,
      suelo: (X, Y, d) => { const n = fbm(X * .03 + 30, Y * .034); if (n > .62) return con([212, 156, 100], n < .635 ? .62 : n < .655 ? 1.22 : .96 + (vn(X * .1, Y * .1) - .5) * .2); return FLOOR[4](X, Y); },
      muro: (X, v, u, t, Y) => FACE[4](X, v, u, t, Y), techo: peña, borde: fleco(CERA, 2, 8, 255),
      planta: (S, x, y, R) => { const r = R(); if (r < .42) { S.vela(x, y); if (R() < .7) S.vela(x + 6, y + 2); } else if (r < .52) S.cristal(x, y, CERA, 9 + R(6)); else if (r < .92) S.helecho(x, y, V.carmin, 7 + R(4)); else S.hueso(x, y); },
      suelto: (S, x, y, R) => R() < .5 ? S.roca(x, y, [216, 160, 104], 4 + R(4) | 0) : S.mata(x, y, V.carmin, 4), cuelga: (S, x, y, l) => S.gota(x, y, l, CERA), orilla: (S, x, y, R) => R() < .5 ? S.roca(x, y, [176, 104, 70], 7 + R(5) | 0) : S.helecho(x, y, V.carmin, 8) },
    { piso: [126, 92, 60], piedra: [138, 104, 74], alto: [124, 60, 42], verde: V.huerta, flor: [[236, 148, 60], [250, 214, 120], [214, 90, 60]], lecho: 15, den: .52, ralo: .08, nc: 2, orla: 3,
      suelo: (X, Y, d) => { const n = fbm(X * .03, Y * .034); if (d < 5 + n * 7 || n > .62) { const h = hs(X, Y); return con(h > .5 ? [104, 112, 58] : [90, 98, 54], h > .93 ? 1.35 : h < .1 ? .76 : .96); } const y = m(Y + Math.round(Math.sin(X * .09 + n * 6) * 2), 10), h = hs(X, Y); if (h > .965) return con([206, 164, 86], 1.05); return (y === 0 ? 1.24 : y < 4 ? 1.04 : y < 7 ? .84 : y < 9 ? .62 : .8) * (h < .08 ? .84 : 1); },
      muro: (X, v, u, t, Y) => { const k = FACE[5](X, v); return k < .35 ? con([64, 78, 44], .5 + hs(X, Y) * .6) : k; }, techo: copa, borde: fleco(V.otono, 1, 6),
      planta: (S, x, y, R) => { const r = R(); if (r < .3) S.mata(x, y, V.trigo, 10 + R(4)); else if (r < .5) S.seto(x, y, V.otono, 10 + R(5) | 0, 8 + R(3) | 0); else if (r < .72) S.calabaza(x, y, R); else if (r < .9) S.macizo(x, y, V.huerta, R); else S.helecho(x, y, V.huerta, 8); },
      suelto: (S, x, y, R) => { const r = R(); r < .5 ? S.hoja(x, y, V.otono) : r < .8 ? S.mata(x, y, V.trigo, 5) : S.roca(x, y, [144, 118, 92], 4 + R(3) | 0); }, cuelga: (S, x, y, l, R) => S.hiedra(x, y, l * .8, R() < .5 ? V.otono : V.huerta), orilla: (S, x, y, R) => R() < .5 ? S.mata(x, y, V.trigo, 9) : S.seto(x, y, V.otono, 9 + R(4) | 0, 7 + R(3) | 0) },
    { piso: [124, 86, 62], piedra: [130, 92, 64], alto: [66, 44, 40], verde: V.musgo, flor: [[236, 196, 150], [214, 120, 110]], lecho: 12, den: .36, ralo: .04, nc: 1, tela: 1, orla: 2, alfombra: [[112, 34, 46], [36, 52, 88], [206, 160, 86]],
      suelo: (X, Y, d) => { const n = fbm(X * .03, Y * .04); return FLOOR[6](X, Y) * (n > .63 ? .82 : 1); },
      muro: (X, v, u, t, Y) => FACE[6](X, v), techo: obra([128, 88, 60]), borde: cornisa([152, 106, 70]),
      planta: (S, x, y, R) => { const r = R(); if (r < .5) S.libros(x, y); else if (r < .66) { S.papel(x, y); S.papel(x + 5, y + 2); } else if (r < .82) S.vela(x, y); else S.helecho(x, y, V.musgo, 7); },
      suelto: (S, x, y, R) => R() < .7 ? S.papel(x, y) : S.libros(x, y), cuelga: (S, x, y, l, R) => S.hiedra(x, y, l, V.musgo), orilla: (S, x, y, R) => R() < .7 ? S.libros(x, y) : S.papel(x, y) },
    { piso: [120, 150, 186], piedra: [148, 176, 208], alto: [150, 178, 212], verde: V.hielo, flor: [[150, 200, 255], [234, 246, 255], [186, 166, 250]], lecho: 13, den: .34, ralo: .05, nc: 4, orla: 3, sello: 1,
      suelo: (X, Y, d) => { const n = fbm(X * .03, Y * .034); if (d < 3 + n * 12 || n > .645) { const b = vn(X * .09, Y * .13); return con([214, 230, 246], d > 2 + n * 12 && n < .645 ? .78 : .9 + b * .18 + (hs(X, Y) > .97 ? .2 : 0)); } const c = cell(X, Y, 36, 27, .8), s = m(X + Y, 61); return (c.e < .022 ? 1.42 : c.e < .045 ? .78 : .92 + c.id * .14) * (s < 3 || s === 6 ? 1.14 : 1); },
      muro: (X, v, u, t, Y) => FACE[7](X, v, u, t, Y), techo: (X, Y, e) => { const b = vn(X * .07, Y * .1); return e < 3 ? 1.25 : .74 + b * .26 + (hs(X, Y) > .97 ? .2 : 0); }, borde: fleco([[96, 128, 170], [150, 180, 214], [196, 218, 240], [226, 240, 252], [246, 252, 255]], 3, 5, 255),
      planta: (S, x, y, R) => { const r = R(); if (r < .44) S.cristal(x, y, V.hielo, 9 + R(7)); else if (r < .7) S.roca(x, y, [206, 222, 242], 7 + R(5) | 0); else if (r < .9) S.macizo(x, y, V.hielo, R); else S.hueso(x, y); },
      suelto: (S, x, y, R) => R() < .5 ? S.roca(x, y, [206, 222, 242], 4 + R(4) | 0) : S.mata(x, y, V.hielo, 4), cuelga: (S, x, y, l) => S.carambano(x, y, l * .85), orilla: (S, x, y, R) => R() < .65 ? S.roca(x, y, [214, 230, 246], 8 + R(6) | 0) : S.cristal(x, y, V.hielo, 8 + R(4)) },
    { piso: [100, 108, 82], piedra: [120, 128, 92], alto: [50, 60, 44], verde: V.toxico, flor: [[214, 240, 110]], agua: [70, 122, 40], cascada: [134, 198, 72], lecho: 12, den: .36, ralo: .06, nc: 2, orla: 2, tela: 1,
      suelo: (X, Y, d) => { const n = fbm(X * .034, Y * .04); if (n > .61) { const h = hs(X, Y); return con([74, 102, 42], n < .625 ? .66 : h > .93 ? 1.5 : h < .2 ? .78 : .94); } return blocks(X, Y, 17, 9, 8, .12); },
      muro: (X, v, u, t, Y) => FACE[8](X, v, u, t, Y), techo: obra([112, 120, 86]), borde: cornisa([126, 134, 98]),
      planta: (S, x, y, R) => { const r = R(); if (r < .5) { S.seta(x, y, [84, 226, 176], 1, 4 + R(4) | 0); S.seta(x + 5, y + 2, [84, 226, 176], 1, 3); if (R() < .5) S.seta(x - 4, y + 1, [150, 240, 130], 1, 3); } else if (r < .72) S.mata(x, y, V.toxico, 8); else if (r < .86) S.roca(x, y, [110, 118, 88], 6 + R(5) | 0); else S.hueso(x, y); },
      suelto: (S, x, y, R) => R() < .5 ? S.mata(x, y, V.toxico, 4) : S.roca(x, y, [110, 118, 88], 3 + R(4) | 0), cuelga: (S, x, y, l, R) => R() < .7 ? S.gota(x, y, l, V.toxico) : S.cadena(x, y, l), orilla: (S, x, y, R) => R() < .5 ? S.roca(x, y, [96, 104, 78], 6 + R(5) | 0) : S.mata(x, y, V.toxico, 7) },
    { piso: [138, 90, 76], piedra: [158, 108, 90], alto: [78, 46, 46], verde: V.carmin, flor: [[255, 170, 90]], lecho: 11, den: .3, ralo: .04, nc: 1, orla: 2, sello: 1,
      suelo: (X, Y, d, x, y) => { const q = hs(Math.floor(X / 26) + 900, Math.floor(Y / 28)), a = m(X, 26), b = m(Y, 28); if (q > .945 && a > 3 && a < 22 && b > 3 && b < 24) return a === 4 || a === 21 || b === 4 || b === 23 ? 1.3 : a % 4 === 1 || b % 7 === 3 ? con([96, 64, 60], .9) : con([255, 96 + b * 3, 34], .5 + vn(X * .2, Y * .2) * .5) + (SUELO.brillo(), 0); return FLOOR[9](X, Y) * (fbm(X * .03, Y * .034) > .6 ? .72 : 1); },
      muro: (X, v, u, t, Y) => FACE[9](X, v, u, t, Y), techo: obra([142, 96, 80]), borde: cornisa([176, 122, 96]),
      planta: (S, x, y, R) => { const r = R(); if (r < .5) S.carbon(x, y); else if (r < .74) S.rueda(x, y - 3); else if (r < .9) S.roca(x, y, [132, 92, 82], 6 + R(5) | 0); else S.hueso(x, y); },
      suelto: (S, x, y, R) => R() < .7 ? S.roca(x, y, [96, 72, 72], 3 + R(3) | 0) : S.rueda(x, y), cuelga: (S, x, y, l) => S.cadena(x, y, l * 1.1), orilla: (S, x, y, R) => S.roca(x, y, R() < .5 ? [70, 56, 60] : [122, 84, 76], 6 + R(5) | 0) }
  ];

  // Luz de la noche en cada zona: sombra fría en la que todavía se distingue el escenario
  const NOCHE = [[.13, .25, .46], [.16, .15, .25], [.18, .14, .38], [.08, .24, .35], [.3, .09, .14], [.17, .18, .34], [.16, .13, .26], [.14, .24, .42], [.11, .21, .15], [.26, .11, .16]];
  // Se pinta por pasos: cada «yield» es un sitio donde se puede parar y seguir en otro momento
  function* trazos(L) {
    const px = new Uint8Array(W * H * 4), th = L.th, id = Math.max(0, THEMES.indexOf(th)), z = ZONA[id], T = (x, y) => x < 0 || y < 0 || x >= LW || y >= LH ? 1 : L.t[y * LW + x], sd = Math.random() * 1e9 | 0; yield sd;
    let rs = sd % 2147483645 + 1; const R = (a = 1, b) => { rs = rs * 16807 % 2147483647; const v = rs / 2147483647; return b === undefined ? v * a : a + v * (b - a); }, one = l => l[R(l.length) | 0];
    const set = (x, y, c, k = 1, a = 255) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; const o = (y * W + x) * 4, d = k < 1 ? 1 - k : 0, u = k > 1 ? k - 1 : 0; px[o] = Math.min(255, c[0] * k * (1 - d * .26) + u * 12); px[o + 1] = Math.min(255, c[1] * k * (1 - d * .06) + u * 7); px[o + 2] = Math.min(255, c[2] * k * (1 + d * .2) + d * 9); px[o + 3] = a; };
    const dim = (x, y, k) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; const o = (y * W + x) * 4; if (px[o + 3] >= 249 && px[o + 3] <= 250) return; px[o] *= k * .94; px[o + 1] *= k; px[o + 2] *= Math.min(1, k * 1.08); };
    const sombra = (x, y, rx, ry, k = .55) => { for (let j = -Math.ceil(ry); j <= ry; j++) for (let i = -Math.ceil(rx); i <= rx; i++) if (i * i / rx / rx + j * j / ry / ry <= 1) dim(x + i, y + j, k); };
    const agua = (x, y) => { x = x / PW | 0; y = y / PH | 0; return x >= 0 && y >= 0 && x < LW && y < LH && !L.t[y * LW + x] && L.wet[y * LW + x]; };

    // ---------- Piezas pequeñas: cada una se pinta desde su base hacia arriba ----------
    const S = {
      mata: (x, y, g, h = 6) => { sombra(x, y, 4, 1.5); const n = 5 + R(3) | 0; for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 1.8, l = h * (1 - Math.abs(a) * .35) * R(.7, 1.15); for (let t = 0; t <= l; t++) { const u = t / l; set(x + a * t * .5 + a * u * u * 2, y - t, g[Math.min(4, .8 + u * 3.6 | 0)], 1, PL); } } },
      flor: (x, y, c, k = 1) => { set(x - 1, y, c, k, PL); set(x + 1, y, c, k * .92, PL); set(x, y - 1, c, k * 1.18, PL); set(x, y + 1, c, k * .72, PL); set(x, y, [255, 236, 170], k, PL); },
      macizo: (x, y, g, R, n = 3 + R(4) | 0) => { S.mata(x, y, g, 6); for (let i = 0; i < n; i++) { const X = x + R(-6, 6) | 0, h = 3 + R(6) | 0; for (let t = 0; t < h; t++) set(X, y - t, g[1 + (t > 2)], 1, PL); S.flor(X, y - h, one(z.flor), R(.8, 1.15)); } },
      calabaza: (x, y, R) => { const w = 4 + R(3) | 0, h = w * .8; sombra(x + 1, y + 1, w + 1, 2); for (let j = 0; j < h * 1.6; j++) for (let i = -w; i <= w; i++) { const v = (j - h * .8) / (h * .85), u = i / w; if (u * u + v * v > 1) continue; set(x + i, y - j, [222, 116, 40], (Math.abs(i) % 3 === 2 ? .72 : 1) * (v > .3 ? 1.2 : v > -.3 ? 1 : .68) * (u > .5 ? .8 : 1)); } set(x, y - h * 1.6, [84, 110, 50]); set(x, y - h * 1.6 - 1, [84, 110, 50], 1.2); set(x + 1, y - h * 1.6 - 2, [84, 110, 50], 1.3); },
      seto: (x, y, g, w, h, fl, p = .12, pal) => { sombra(x, y + 1, w * .56, 2.4); for (let j = 0; j < h; j++) { const q = Math.sqrt(Math.max(0, 1 - ((j / h - .42) / .6) ** 2)) * w / 2; for (let i = -q; i <= q; i++) if (Math.abs(i) < q - 1 || hs(x + i, y - j) > .4) set(x + i, y - j, g[0], 1, PL); }
        const n = w * h / 4.2 | 0, D = []; for (let i = 0; i < n; i++) { const a = R(6.283), r = Math.sqrt(R()) * .92; D.push([x + Math.cos(a) * r * w / 2, y - h * .48 + Math.sin(a) * r * h / 2]); } D.sort((a, b) => a[1] - b[1]);
        for (const [a, b] of D) { const u = (y - b) / h * 1.25 - (a - x) / w * .7 + R(-.22, .22), i = Math.max(0, Math.min(3, .55 + u * 2.7 | 0)); set(a, b, g[i], 1, PL); set(a + 1, b, g[i], .94, PL); set(a, b - 1, g[i + 1], 1, PL); set(a + 1, b + 1, g[Math.max(0, i - 1)], 1, PL); if (fl && R() < p) S.flor(a | 0, b - 1 | 0, one(pal || z.flor), .7 + u * .35); } },
      helecho: (x, y, g, h = 9) => { sombra(x, y, 6, 2); for (let i = 0; i < 7; i++) { const a = (i / 6 - .5) * 2.7 + R(-.15, .15), l = h * R(.8, 1.1); for (let t = 1; t <= l; t++) { const u = t / l, X = x + Math.sin(a) * t * 1.05, Y = y - Math.cos(a * .8) * t + u * u * h * .38, k = Math.min(3, .7 + u * 2.4 | 0) + (a < 0 ? 1 : 0); set(X, Y, g[k], 1, PL); if (t % 2 && u < .9) { set(X + 1, Y - 1, g[Math.min(4, k + 1)], .9, PL); set(X - 1, Y + 1, g[Math.max(0, k - 1)], 1, PL); } } } },
      junco: (x, y, g) => { const n = 3 + R(3) | 0; for (let i = 0; i < n; i++) { const X = x + R(-4, 4), l = R(8, 15), a = R(-.16, .16); for (let t = 0; t < l; t++) set(X + a * t, y - t, g[1 + t / l * 3 | 0], 1, PL); if (R() < .6) for (let t = 0; t < 4; t++) { set(X + a * l, y - l - t, [112, 70, 44], t > 1 ? 1.3 : .9, PL); set(X + a * l + 1, y - l - t, [112, 70, 44], .7, PL); } } },
      roca: (x, y, c, w = 7) => { const h = w * .62; sombra(x + 1, y, w * .66, 2.2); for (let j = 0; j < h; j++) { const q = Math.sqrt(1 - ((j - h * .25) / h) ** 2) * w / 2; for (let i = -q; i <= q; i++) { const u = j / h * 1.1 - i / w * .8 + (hs(x + i, y - j) - .5) * .22; set(x + i, y - j, c, u > .8 ? 1.5 : u > .45 ? 1.16 : u > .1 ? .86 : .56); } } },
      seta: (x, y, c, br, h = 4) => { sombra(x, y, 3.5, 1.4); for (let t = 0; t < h; t++) { set(x, y - t, [206, 190, 160], .9); set(x + 1, y - t, [206, 190, 160], .62); } const q = 1.6 + h * .5; for (let j = 0; j < 3 + (h > 5); j++) for (let i = -Math.round(q - j * .7); i <= Math.round(q - j * .7) + 1; i++) set(x + i, y - h - j, c, j === 0 ? .7 : i < 0 ? 1.25 : 1, br ? EM : 255); if (h > 3) set(x - 1, y - h - 1, [255, 248, 224], 1, br ? EM : 255); },
      hueso: (x, y) => { const k = R() * 4 | 0, D = [['.###.', '#####', '#o#o#', '.###.', '.+.+.'], ['#......#', '########', '+......+'], ['.#.#.#.', '#.#.#.#', '+++++++'], ['##...', '.##..', '..###', '...+#']][k]; sombra(x + 3, y + 1, 5, 1.6, .6); D.forEach((r, j) => [...r].forEach((q, i) => { if (q !== '.') set(x + i, y - D.length + j + 1, HUESO[q === '#' ? (j ? 2 : 3) : q === '+' ? 1 : 0], q === 'o' ? .4 : 1); })); },
      cristal: (x, y, g, h = 11) => { sombra(x, y, 5, 2); for (const [o, k, a] of [[-3, .55, -.22], [3, .68, .24], [0, 1, .02]]) { const l = h * k; for (let t = 0; t < l; t++) { const q = Math.max(.4, 2.1 * (1 - t / l) * (t < 2 ? .8 : 1)); for (let i = -Math.round(q); i <= Math.round(q); i++) set(x + o + a * t + i, y - t, g[i < 0 ? 4 : i === 0 ? 3 : 1 + (t / l > .6)], 1); } } },
      vela: (x, y) => { const h = 3 + R(4) | 0; for (let i = -3; i < 4; i++) set(x + i, y + (Math.abs(i) < 3), [206, 180, 128], .9); for (let t = 0; t < h; t++) { set(x - 1, y - t, [240, 222, 176], 1.05); set(x, y - t, [240, 222, 176], .9); set(x + 1, y - t, [196, 160, 108], .8); } set(x, y - h, [60, 36, 26]); set(x, y - h - 1, [255, 196, 84], 1, EM); set(x, y - h - 2, [255, 236, 160], 1, EM); set(x - 1, y - h - 1, [255, 140, 50], .9, EM); },
      libros: (x, y) => { const n = 1 + R(4) | 0; sombra(x + 1, y + 1, 6, 1.8); for (let i = 0; i < n; i++) { const c = one([[134, 46, 46], [60, 92, 78], [66, 78, 128], [158, 116, 54], [98, 62, 100]]), o = R(-1.6, 1.6) | 0, w = 7 + R(2) | 0; for (let q = 0; q < w; q++) { set(x + o + q - 4, y - i * 3, c, .62); set(x + o + q - 4, y - i * 3 - 1, q === w - 1 ? [222, 208, 172] : c, q ? .95 : .7); set(x + o + q - 4, y - i * 3 - 2, c, q < 2 ? 1.1 : 1.3); } } },
      papel: (x, y) => { const c = [218, 204, 168]; for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) if (!(i > 3 && j < 1)) set(x + i + (j > 1), y - j, c, j % 2 && i > 0 && i < 4 ? .7 : 1); },
      carbon: (x, y) => { for (let i = 0; i < 6; i++) S.roca(x + R(-5, 5) | 0, y + R(-2, 2) | 0, [56, 48, 54], 3 + R(3) | 0); for (let i = 0; i < 3; i++) set(x + R(-5, 5), y - R(4), one([[255, 112, 36], [255, 176, 70]]), 1, EM); },
      rueda: (x, y) => { sombra(x + 1, y + 1, 6, 4, .6); for (let j = -5; j < 6; j++) for (let i = -6; i < 7; i++) { const r = Math.hypot(i, j * 1.25), a = Math.atan2(j * 1.25, i); if (r < 6.4 && (r < 5 || Math.cos(a * 8) > .1) && r > 1.6 && !(r > 2.8 && r < 3.9 && Math.cos(a * 3) < .7)) set(x + i, y + j, [120, 108, 112], i + j < -3 ? 1.5 : i + j < 2 ? 1 : .62); } },
      hoja: (x, y, g) => { const k = 2 + R(3) | 0; set(x, y, g[k]); set(x + 1, y, g[k - 1]); if (R() < .6) set(x + (R() < .5), y - 1, g[Math.min(4, k + 1)]); },
      nenufar: (x, y) => { const w = 4 + R(3), a0 = R(6.28); for (let j = -3; j < 4; j++) for (let i = -7; i < 8; i++) { const r = Math.hypot(i / w, j / w * 1.9); if (r > 1) continue; const a = Math.atan2(j * 1.9, i); if (Math.abs(a - a0 + Math.PI) < .35 && r > .25) continue; set(x + i, y + j, V.musgo[r > .78 ? (j < 0 ? 4 : 1) : j < 0 ? 3 : 2]); } if (R() < .45) { const c = one(z.flor); for (const [i, j, k] of [[-2, 0, .8], [2, 0, .75], [-1, -1, 1.1], [1, -1, 1], [0, -2, 1.3], [0, 0, .9], [-1, 0, 1], [1, 0, .9]]) set(x + i, y + j - 1, c, k); set(x, y - 2, [255, 240, 170]); } },
      // Lo que cuelga de los muros: x, y es el borde de arriba
      hiedra: (x, y, l, g, fl) => { let X = x; for (let t = 0; t < l; t++) { X += R(-.45, .45); const k = Math.max(0, Math.min(3, 2.6 - t / l * 1.8 + R(-.6, .6) | 0)); set(X, y + t, g[k], 1, PL); if (t % 2) { const s = R() < .5 ? -1 : 1; set(X + s, y + t, g[k + 1], 1, PL); set(X + s * 2, y + t, g[k], .9, PL); set(X + s, y + t + 1, g[Math.max(0, k - 1)], 1, PL); } if (fl && R() < .24) S.flor(X | 0, y + t, one(z.flor), .9); } },
      racimo: (x, y, l, g) => { for (let t = 0; t < l; t++) { const w = 2.6 * (1 - t / l) + .6; for (let i = -w; i <= w; i++) if (hs(x + i, y + t) > .2) set(x + i, y + t, g[Math.max(1, Math.min(4, 3.6 - t / l * 1.6 - i * .5 + (hs(t, x + i) - .5) * 2 | 0))], 1, PL); } },
      raiz: (x, y, l, g = V.raiz) => { let X = x; for (let t = 0; t < l; t++) { X += R(-.7, .7); set(X, y + t, g[3 - (t / l * 2 | 0)]); if (t < l * .6) set(X + 1, y + t, g[1]); if (R() < .1 && l > 8) S.raiz(X + R(-2, 2), y + t, l * .4, g); } },
      carambano: (x, y, l) => { for (let t = 0; t < l; t++) { const w = 1.8 * (1 - t / l); for (let i = -Math.round(w); i <= Math.round(w); i++) set(x + i, y + t, V.hielo[i < 0 ? 4 : i ? 2 : 3]); } },
      gota: (x, y, l, g) => { const w = l > 10 ? 2 : 1; for (let t = 0; t < l; t++) for (let i = 0; i <= w; i++) set(x + i, y + t, g[i === 0 ? 4 : i === w ? 2 : 3]); set(x, y + l, g[3]); set(x + 1, y + l, g[2]); if (w > 1) { set(x - 1, y + l - 1, g[3]); set(x + w + 1, y + l - 1, g[2]); } },
      cadena: (x, y, l) => { for (let t = 0; t < l; t++) { const o = t % 4; if (o === 1 || o === 2) { set(x - 1, y + t, [116, 104, 110], 1.1); set(x + 1, y + t, [116, 104, 110], .6); } else set(x, y + t, [116, 104, 110], o ? .8 : 1.3); } },
      tela: (x, y, s) => { for (let a = 0; a < 4; a++) for (let t = 0; t < 12; t++) { const u = a / 3 * 1.5; if (t % 1 === 0) set(x + s * Math.cos(u) * t, y + Math.sin(u) * t, [150, 146, 164], .72 - t * .025); } for (const r of [4, 8, 11]) for (let a = 0; a < 1.5; a += .09) set(x + s * Math.cos(a) * r * (1 - .12 * Math.sin(a * 6) ** 2), y + Math.sin(a) * r * (1 - .12 * Math.sin(a * 6) ** 2), [150, 146, 164], .6); }
    };

    // ---------- 1. Suelo, muros y agua ----------
    const wv = (x, y) => T(x, y) ? +!!(agua((x + 1) * PW, y * PH) || agua((x - 1) * PW, y * PH) || agua(x * PW, (y + 1) * PH) || agua(x * PW, (y - 1) * PH)) : L.wet[y * LW + x] ? 1 : 0;
    const wc = z.agua, hayAgua = !!wc && L.wet.some(v => v), D0 = new Uint8Array(W * H), caps = [], faces = [], floors = [];
    const baldosa = (tx, ty) => {
      const isW = T(tx, ty); let near = isW ? 9 : 0; if (isW) for (let j = -2; j < 3; j++) for (let i = -2; i < 3; i++) if (!T(tx + i, ty + j)) near = Math.min(near, Math.max(Math.abs(i), Math.abs(j)));
      const x0 = tx * PW, y0 = ty * PH; if (near > 2) { for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) px[((y0 + y) * W + x0 + x) * 4 + 3] = 255; return; }
      // el segundo anillo de muro casi no recibe luz: se pinta a media resolución
      if (near > 1) { for (let y = 0; y < PH; y += 2) for (let x = 0; x < PW; x += 2) { const X = x0 + x, Y = y0 + y; tinta = null; const k = z.techo(X, Y, 26, x, y) * .5, c = tinta || z.alto; set(X, Y, c, k); set(X + 1, Y, c, k); set(X, Y + 1, c, k); set(X + 1, Y + 1, c, k); } tinta = null; return; }
      const N = [], t = hs(tx + 400, ty); for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) N.push(T(tx + i, ty + j) === isW ? 0 : 1); const [n0, up, n2, lf, , rt, n6, dn, n8] = N;
      // distancia al borde más cercano entre muro y suelo
      const edge = (x, y) => { let d = 26; const X = PW - 1 - x, Y = PH - 1 - y; if (lf) d = Math.min(d, x); if (rt) d = Math.min(d, X); if (up) d = Math.min(d, y); if (dn) d = Math.min(d, Y); if (n0) d = Math.min(d, Math.hypot(x, y)); if (n2) d = Math.min(d, Math.hypot(X, y)); if (n6) d = Math.min(d, Math.hypot(x, Y)); if (n8) d = Math.min(d, Math.hypot(X, Y)); return d; };
      const face = isW && dn, a0 = [[wv(tx - 1, ty - 1), wv(tx, ty - 1), wv(tx + 1, ty - 1)], [wv(tx - 1, ty), wv(tx, ty), wv(tx + 1, ty)], [wv(tx - 1, ty + 1), wv(tx, ty + 1), wv(tx + 1, ty + 1)]], mojado = hayAgua && a0.some(r => r.some(v => v));
      (face ? faces : isW ? caps : floors).push([tx, ty, lf, rt, up, dn]);
      for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
        const X = x0 + x, Y = y0 + y; SUELO.limpia();
        if (face) { const k = z.muro(X, y, x, t, Y) * (y === 0 ? 1.2 : 1), c = SUELO.tinte() || tinta || z.piedra, b = SUELO.brilla(); tinta = null; set(X, Y, c, b ? k : k * (1.08 - y * .012) * (y > 24 ? .72 : 1), b ? EM : 255); }
        else if (isW) { const e0 = edge(x, y), e = Math.max(0, Math.min(26, e0 + (e0 > 5 ? (vn(X * .13, Y * .13) - .5) * 9 : 0))), f = 1 - Math.floor(Math.max(0, Math.min(1, (e0 - 6) / 19 + (hs(X >> 1, Y) - .5) * .22)) * 6) / 12, k = z.techo(X, Y, e, x, y); set(X, Y, tinta || z.alto, k * f); tinta = null; }
        else {
          const d = edge(x, y); D0[Y * W + X] = d; let w = 0;
          if (mojado) { const u = (x + .5) / PW - .5, v = (y + .5) / PH - .5, i = u < 0 ? 0 : 1, j = v < 0 ? 0 : 1, p = u < 0 ? u + 1 : u, q = v < 0 ? v + 1 : v; w = (a0[j][i] * (1 - p) + a0[j][i + 1] * p) * (1 - q) + (a0[j + 1][i] * (1 - p) + a0[j + 1][i + 1] * p) * q + (fbm(X * .07, Y * .08) - .5) * .5; }
          if (w > .5) {      // contra la pared, el agua acaba en una orilla de piedra irregular
            const lado = Math.min(lf ? x : 99, rt ? PW - 1 - x : 99, dn ? PH - 1 - y : 99) - 1 - vn(X * .17 + 9, Y * .17) * 7; if (lado < 0) { set(X, Y, z.piedra, (lado > -1.2 ? .42 : .62) + (hs(X, Y) - .5) * .12); continue; } if (lado < 1.3) { set(X, Y, wc, 1.75, AGUA); continue; }
            set(X, Y, wc, (w < .535 ? 1.75 : w < .6 ? 1.2 : w > .86 ? .74 : .95) * (up && y < 3 ? .6 : 1), AGUA); continue; }
          const k = z.suelo(X, Y, d, x, y), b = SUELO.brilla(), c = SUELO.tinte() || tinta || z.piso; tinta = null;
          const ao = up && y < 9 ? [.38, .46, .54, .62, .7, .77, .84, .9, .96][y] : d < 3 && !up ? .74 + d * .09 : 1, orilla = w > .36 ? (w > .46 ? .5 : .74) : 1;
          set(X, Y, c, b ? k : k * ao * orilla, b ? EM : 255);
        }
      }
    };
    for (let ty = 0; ty < LH; ty++) for (let tx = 0; tx < LW; tx++) { baldosa(tx, ty); yield; }
    const libre = (x, y) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H || T(x / PW | 0, y / PH | 0)) return 0; const a = px[(y * W + x) * 4 + 3]; return a !== AGUA && a !== EM; }, charco = (x, y) => px[((y | 0) * W + (x | 0)) * 4 + 3] === AGUA && !T(x / PW | 0, y / PH | 0);

    // ---------- 2. Centro de las salas: alfombras y círculos grabados ----------
    L.rooms.forEach((r, i) => { const cx = (r.x + r.w / 2) * PW, cy = (r.y + r.h / 2) * PH, big = L.boss && r.w > 9; if (big) circulo(cx, cy, 70); else if (z.alfombra && r.w > 3 && R() < .7) alfombra(r); else if (z.sello && R() < .4) circulo(cx, cy, 30 + R(8)); });
    function circulo(cx, cy, r) { for (let y = -r - 2; y <= r + 2; y++) for (let x = -r - 2; x <= r + 2; x++) { const X = cx + x | 0, Y = cy + y * .86 | 0, q = Math.hypot(x, y); if (q > r + 1 || !libre(X, Y) || vn(X * .14, Y * .14) > .68) continue; const a = Math.atan2(y, x), on = Math.abs(q - r) < 1 || Math.abs(q - r * .84) < .8 || (q > r * .87 && q < r * .97 && hs(Math.floor(a * r * .22), Math.floor(q / 2)) > .55) || (q < r * .84 && Math.abs(Math.cos(a * 2.5) * q - r * .26) < .9); if (on) dim(X, Y, .5); else if (Math.abs(q - r - 1) < .8 && y > 0) dim(X, Y, 1.25); } }
    function alfombra(r) { const [A, B, G] = z.alfombra, x0 = (r.x + 1) * PW - 6, y0 = (r.y + 1) * PH - 2, w = (r.w - 2) * PW + 12, h = (r.h - 2) * PH + 4; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = x0 + x, Y = y0 + y, e = Math.min(x, w - 1 - x, y, h - 1 - y); if (!libre(X, Y) || fbm(X * .06, Y * .06) > .69 || (x < 3 || x > w - 4) && y % 3) continue; const u = Math.abs(x - w / 2), v = Math.abs(y - h / 2), rombo = (u + v * 1.1) % 26, c = e > 4 && e < 7 || e === 10 ? G : rombo < 1.5 ? G : rombo > 11 && rombo < 15 ? B : A; set(X, Y, c, (.86 + (Y % 2) * .1 + (hs(X, Y) - .5) * .12) * (e < 2 ? .7 : 1)); } }

    // ---------- 3. Lo que cuelga y las cascadas ----------
    for (const [tx, ty, lf, rt] of faces) {
      yield;
      const x0 = tx * PW, y0 = ty * PH, bajo = wv(tx, ty + 1) && L.wet[(ty + 1) * LW + tx];
      if (bajo && z.cascada && R() < .62) { const cx = x0 + 13 + R(-3, 3), w = R(5, 9); for (let y = 1; y < PH + 3; y++) for (let i = -w - 1; i <= w + 1; i++) { const X = cx + i + (vn(y * .2, tx) - .5) * 1.5, q = Math.abs(i) / w; if (q > 1) { if (y < PH && hs(i, y) > .5) dim(X, y0 + y, .6); } else set(X, y0 + y, z.cascada, (q > .8 ? .8 : 1.1) * (y > PH - 4 ? 1.5 : 1), CAE); } for (let i = 0; i < 34; i++) set(cx + R(-w - 4, w + 4), y0 + PH + R(-2, 7), [232, 246, 246], R(.75, 1.05), CAE); z.cuelga(S, cx - w - 3, y0, 8, R); z.cuelga(S, cx + w + 3, y0, 8, R); continue; }
      z.borde(S, x0, y0, R, set); for (let i = 0; i < z.nc; i++) z.cuelga(S, x0 + R(1, 25), y0 + 1, R(5, 20), R);
      if (z.tela && R() < .5) { if (T(tx + 1, ty + 1)) S.tela(x0 + 25, y0 + 1, -1); else if (T(tx - 1, ty + 1)) S.tela(x0, y0 + 1, 1); }
    }

    // ---------- 4. Plantas y restos, de atrás hacia delante ----------
    yield; const Q = []; for (const [tx, ty] of floors) for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) {
      const x = tx * PW + i * 5.2 + R(5) | 0, y = ty * PH + j * 5.6 + R(5.6) | 0, f = fbm(x * .03 + 40, y * .034), r = R(); if (charco(x, y)) { if (r < .05 && charco(x - 6, y) && charco(x + 6, y)) Q.push([y, () => S.nenufar(x, y)]); continue; } if (!libre(x, y)) continue;
      const d = D0[y * W + x], lecho = (z.lecho + (f - .5) * 26) * (d < 26 ? 1 : 0), orilla = hayAgua && (charco(x, y + 7) || charco(x + 8, y) || charco(x - 8, y));
      if (orilla && r < .6) Q.push([y, () => r < .25 ? S.junco(x, y, z.verde) : r < .42 ? S.mata(x, y, z.verde, 6) : S.roca(x, y, z.piedra, 5 + R(4) | 0)]);
      else if (d < lecho && r < z.den) Q.push([y, () => z.planta(S, x, y, R, d)]); else if (r > 1 - z.ralo) Q.push([y, () => z.suelto(S, x, y, R)]);
    }
    // los bordes de los lados y de abajo se comen un poco el suelo para que nada quede recto
    if (z.orla) for (const [tx, ty] of floors) for (const [dx, dy] of [[-1, 0], [1, 0], [0, 1]]) { if (!T(tx + dx, ty + dy)) continue; const mar = L.wet[ty * LW + tx], n = z.orla + (mar ? 2 : 0); for (let i = 0; i < n; i++) { const x = tx * PW + (dx ? dx < 0 ? R(-7, 1) : PW + R(-1, 7) : R(PW)) | 0, y = (ty + 1) * PH + (dy ? R(1, 8) : -R(PH)) | 0; Q.push([y + (dy ? 9 : 0), () => mar && i % 2 ? S.roca(x, y, z.piedra, 7 + R(5) | 0) : z.orilla(S, x, y, R)]); } }
    Q.sort((a, b) => a[0] - b[0]); yield; for (let i = 0; i < Q.length; i++) { Q[i][1](); if (i % 5 === 4) yield; }
    // ---------- Último repaso: donde se camina, las plantas bajan de luz y de color para que los personajes manden ----------
    for (const [tx, ty] of floors) {
      yield; for (let y = ty * PH; y < ty * PH + PH; y++) for (let x = tx * PW, o = (y * W + x) * 4; x < tx * PW + PW; x++, o += 4) if (px[o + 3] === PL) { const g = px[o] * .3 + px[o + 1] * .5 + px[o + 2] * .2, k = .88 - g / 255 * .34; for (let i = 0; i < 3; i++) px[o + i] = (px[o + i] * .78 + g * .22) * k; }
    }
    return { w: W, h: H, px };
  }
  // pasos(L) da una función: cada llamada pinta los milisegundos que se le digan y devuelve true al acabar. El ruido es compartido: al retomar se repone su semilla
  let turno = null;
  const pasos = L => { const g = trazos(L), sd = g.next().value, p = ms => { if (p.r) return true; if (turno !== p) { turno = p; SUELO.seed(sd); VEC.clear(); } const t0 = performance.now(); let n = 0; for (;;) { const q = g.next(); if (q.done) { p.r = q.value; return true; } if (ms < 1e6 && !(++n & 1) && performance.now() - t0 >= ms) return false; } }; return p; };
  const pinta = L => { const p = pasos(L); p(1e9); return p.r; }; pinta.pasos = pasos;
  pinta.noche = th => NOCHE[Math.max(0, THEMES.indexOf(th))]; return pinta;
})();
