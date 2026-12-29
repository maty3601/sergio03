// Dibujos: cada figura se traza con vectores y se convierte en caracteres
// eligiendo, para cada celda, la letra cuya forma más se parece (2x4 muestras).
'use strict';
const ART = (() => {
  const A = {}, SP = {}, AW = 1024, AH = 1024, atlas = { width: AW, height: AH, data: new Uint8Array(AW * AH * 4) };
  let shelfX = 0, shelfY = 1, shelfH = 0, vecs = null;
  const SS = 3, GWc = 12, GHc = 21;                // sobremuestreo y tamaño del glifo de referencia
  // 1ª fila: el alfabeto suelto, para partículas
  for (let i = 0; i < GLYPHS; i++) atlas.data.set([255, 255, 255, i + 1], i * 4);

  function shapes() {
    const im = GFX.drawGlyphs(GWc, GHc); vecs = []; const mx = new Float32Array(8);
    for (let g = 0; g < GLYPHS; g++) {
      const v = new Float32Array(8), ox = g % 16 * GWc, oy = (g >> 4) * GHc;
      for (let y = 0; y < GHc; y++) for (let x = 0; x < GWc; x++)
        v[(y * 4 / GHc | 0) * 2 + (x * 2 / GWc | 0)] += im.data[((oy + y) * im.width + ox + x) * 4];
      vecs.push(v); v.forEach((q, i) => mx[i] = Math.max(mx[i], q));
    }
    const m = Math.max(...mx); vecs.forEach(v => v.forEach((q, i) => v[i] = q / (m * .82)));
  }
  function match(v) {
    let b = 0, bd = 1e9;
    for (let g = 1; g < GLYPHS; g++) { const q = vecs[g]; let d = 0; for (let i = 0; i < 8; i++) { const e = v[i] - q[i]; d += e * e; if (d > bd) break; } if (d < bd) { bd = d; b = g; } }
    return b;
  }
  function alloc(w, h) {
    if (shelfX + w > AW) { shelfX = 0; shelfY += shelfH; shelfH = 0; }
    if (shelfY + h > AH) throw Error('lámina llena');
    const r = { u: shelfX, v: shelfY, w, h }; shelfX += w; shelfH = Math.max(shelfH, h); return r;
  }
  // Pincel con trazos cortos. Unidades: celda = 4 x 7
  function brush(c, m) {
    const B = { c };
    const both = f => { f(c); if (B.em) f(m); };
    B.e = (x, y, rx, ry, col, rot = 0) => both(q => { q.fillStyle = col; q.beginPath(); q.ellipse(x, y, Math.abs(rx), Math.abs(ry ?? rx), rot, 0, 7); q.fill(); });
    B.p = (col, d) => both(q => { q.fillStyle = col; q.fill(new Path2D(d)); });
    B.l = (col, w, d) => both(q => { q.strokeStyle = col; q.lineWidth = w; q.lineCap = q.lineJoin = 'round'; q.stroke(new Path2D(d)); });
    B.E = f => { B.em = true; f(); B.em = false; };
    B.r = (x, y, w, h, col) => both(q => { q.fillStyle = col; q.fillRect(x, y, w, h); });
    B.t = (s, x, y, px, col, font = 'Georgia,"Noto Serif",serif') => both(q => { q.font = `700 ${px}px ${font}`; q.textAlign = 'center'; q.textBaseline = 'alphabetic'; q.fillStyle = col; q.fillText(s, x, y); });
    return B;
  }
  function raster(w0, h0, draw, flip, slot) {
    const w = Math.ceil(w0 * DEN), h = Math.ceil(h0 * DEN), ox = (w * 4 / DEN - w0 * 4) / 2, oy = h * 7 / DEN - h0 * 7;
    const cw = w * 2 * SS, chh = h * 4 * SS, mk = () => { const k = document.createElement('canvas'); k.width = cw; k.height = chh; const x = k.getContext('2d', { willReadFrequently: true }); if (flip) { x.translate(cw, 0); x.scale(-1, 1); } x.scale(SS / 2 * DEN, SS * 4 / 7 * DEN); x.translate(ox, oy); return x; };
    const c = mk(), m = mk(); draw(brush(c, m));
    const D = c.getImageData(0, 0, cw, chh).data, M = m.getImageData(0, 0, cw, chh).data, r = slot || alloc(w, h), v = new Float32Array(8);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let R = 0, G = 0, Bb = 0, al = 0, em = 0;
      for (let sy = 0; sy < 4; sy++) for (let sx = 0; sx < 2; sx++) {
        let a = 0, lum = 0;
        for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) {
          const p = (((y * 4 + sy) * SS + j) * cw + (x * 2 + sx) * SS + i) * 4, k = D[p + 3] / 255;
          a += k; lum += k * (D[p] * .35 + D[p + 1] * .45 + D[p + 2] * .2) / 255; R += D[p] * k; G += D[p + 1] * k; Bb += D[p + 2] * k; em += M[p + 3] / 255;
        }
        const n = SS * SS; al += a; v[sy * 2 + sx] = Math.min(1, (a * .06 + Math.pow(lum / n, 1.25) * n * 1.3) / n);
      }
      const o = ((r.v + y) * AW + r.u + x) * 4, tot = SS * SS * 8;
      if (al < tot * .2) { atlas.data.fill(0, o, o + 4); continue; }
      const g = match(v), b = 1.22; atlas.data[o] = Math.min(255, R / al * b); atlas.data[o + 1] = Math.min(255, G / al * b); atlas.data[o + 2] = Math.min(255, Bb / al * b);
      atlas.data[o + 3] = (g + 1) | (em > al * .5 ? EMIT : 0);
    }
    return r;
  }
  // bake: figura con cuadros y dos sentidos. Devuelve [derecha[], izquierda[]]
  function bake(name, w, h, frames, fn, old) {
    const mk = d => Array.from({ length: frames }, (_, f) => raster(w, h, B => fn(B, f), d, old && old[+d][f]));
    return SP[name] = [mk(false), mk(true)];
  }
  function one(name, w, h, fn, old) { return SP[name] = raster(w, h, fn, false, old); }

  // ---------- Personajes ----------
  const sw = f => Math.sin(f * Math.PI / 2);
  const mix = (c, k) => { const n = parseInt(c.slice(1), 16); return '#' + [16, 8, 0].map(s => Math.round(Math.min(255, (n >> s & 255) * k)).toString(16).padStart(2, '0')).join(''); };
  function thief(cloak, o = {}) {
    const dk = mix(cloak, .55), lt = mix(cloak, 1.35), skin = o.skin || '#f0b68c', sack = o.sack || '#c49a5c';
    return (B, f) => {
      const s = sw(f), b = Math.abs(s) * 1.5;
      B.l('#5b4030', 6, `M26 72 L${25 + 7 * s} 84`); B.l('#6d4e39', 6, `M35 72 L${35 - 7 * s} 84`);
      B.e(27 + 7 * s, 87, 6, 3.5, '#8a5a38'); B.e(37 - 7 * s, 87, 6, 3.5, '#a06a42');
      B.c.translate(0, -b);
      B.e(14, 51, 12, 16, mix(sack, .6)); B.e(15, 49, 10, 13, sack); B.p(sack, 'M15 38L10 29L22 32Z'); B.l('#fff0b0', 2, 'M10 46L16 52');
      B.p(cloak, 'M22 34Q17 58 14 78L30 75L46 79Q46 56 40 34Z'); B.p(dk, 'M22 36Q17 60 14 78L25 76Q24 56 29 38Z');
      B.l(lt, 2, 'M40 40Q44 58 44 76'); B.l('#3a2618', 4, 'M19 60L45 61'); B.r(31, 58, 6, 6, '#ffd35a');
      B.l(cloak, 8, 'M36 43L48 51'); B.e(51, 52, 4, 4, skin);
      B.p(cloak, 'M15 36Q10 10 30 4Q24 0 16 3Q30 -4 40 7Q48 14 46 30L42 39Z'); B.p(dk, 'M15 36Q11 14 28 6Q20 20 24 37Z');
      B.p('#170d12', 'M27 34Q24 13 38 12Q47 16 45 34Q36 40 27 34Z');
      B.e(33, 22, 3.6, 4.2, o.eye || '#ffffff'); B.e(42, 22, 3, 4.2, o.eye || '#ffffff');
      if (!o.eye) { B.e(34.6, 23, 1.5, 2, '#000'); B.e(43, 23, 1.4, 2, '#000'); }
      B.e(43, 29, 6, 4, skin); B.e(45, 28, 2.5, 1.6, '#ffe0c0'); B.l('#c0705a', 1.6, 'M33 35L41 36');
    };
  }
  A.thief = (cloak, o, name = 'thief') => { const old = SP[name]; bake(name, 16, 13, 4, thief(cloak, o), old); if (A.ready) GFX.setSprites(atlas); };
  // vela en la mano: 3 largos, 3 parpadeos
  function candle(col, wax, L, f) {
    return B => {
      const h = [8, 15, 23][L], y = 47 - h, k = [0, 1.5, -1.5][f], g = [0, 2, -1][f];
      B.r(6, y, 8, h, wax); B.r(6, y, 3, h, mix(wax, .7)); B.l(mix(wax, 1.2), 2.5, `M13 ${y + 2}L13 ${y + 6}`);
      B.E(() => { B.p(col, `M4 ${y - 3}Q3 ${y - 9} ${10 + k} ${y - 19 - g}Q17 ${y - 9} 16 ${y - 3}Q10 ${y + 3} 4 ${y - 3}Z`); B.p('#fffbe0', `M7 ${y - 2}Q7 ${y - 7} ${10 + k * .6} ${y - 12}Q14 ${y - 6} 13 ${y - 2}Q10 ${y + 1} 7 ${y - 2}Z`); });
    };
  }
  A.candle = (col, wax, name = 'candle') => { const old = SP[name]; SP[name] = [0, 1, 2].map(L => [0, 1, 2].map(f => raster(5, 7, candle(col, wax, L, f), false, old && old[L][f]))); if (A.ready) GFX.setSprites(atlas); };

  const hair = (B, col, n, x0, x1, y, len) => { for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * i / (n - 1); B.l(col, 2, `M${x} ${y}L${x + (i % 2 ? 3 : -3)} ${y + len * (.6 + (i * 7 % 5) / 8)}`); } };
  function stalker(B, f) {
    const s = sw(f), atk = f === 4; if (atk) B.c.translate(6, 6);
    B.p('#5d4d78', 'M24 44Q12 70 16 118L26 104L33 119L42 105L52 118Q58 70 48 44Z'); B.p('#37294f', 'M24 46Q12 70 16 118L26 104L32 60Z');
    B.l('#8d7ab0', 5, `M26 50Q${8 - 5 * s} 66 ${12 + 4 * s} 92`); B.l('#a390c8', 5, atk ? 'M46 50Q66 44 70 28' : `M47 50Q${68 + 5 * s} 66 ${62 - 4 * s} 92`);
    for (const d of [-5, 0, 5]) { B.l('#e4dcf4', 2.2, `M${12 + 4 * s} 92L${12 + 4 * s + d} 102`); B.l('#e4dcf4', 2.2, atk ? `M70 28L${70 + d} 17` : `M${62 - 4 * s} 92L${62 - 4 * s + d} 102`); }
    B.e(38, 26, 17, 24, '#d9cfe8'); B.p('#9486ae', 'M22 20Q20 50 38 50Q28 40 30 4Q22 10 22 20Z');
    B.p('#120a18', 'M24 34Q38 42 54 33Q52 48 39 49Q27 48 24 34Z');
    for (let i = 0; i < 6; i++) { B.p('#fffdf0', `M${26 + i * 4.6} 36L${28.3 + i * 4.6} 43L${30.4 + i * 4.6} 37Z`); if (i < 5) B.p('#fffdf0', `M${28 + i * 4.6} 48L${30.3 + i * 4.6} 42L${32.6 + i * 4.6} 48Z`); }
    B.e(31, 22, 6.5, 7, '#1a0f22'); B.e(46, 22, 6, 7, '#1a0f22');
  }
  // los ojos van aparte: es lo único que se ve en lo oscuro
  const eyes = (w, h, a) => B => B.E(() => a.forEach(([x, y, rx, ry]) => B.e(x, y, rx, ry, '#ffffff')));
  function moth(B, f) {
    const k = [1, .55, .25][f];
    B.p('#b08a6a', `M32 24Q${32 - 30 * k} ${-4} ${32 - 31 * k} 20Q${32 - 26 * k} 34 32 32Z`); B.p('#d8b48e', `M34 24Q${34 + 30 * k} -4 ${34 + 31 * k} 20Q${34 + 26 * k} 34 34 32Z`);
    B.p('#8a6248', `M32 30Q${32 - 24 * k} 32 ${32 - 18 * k} 47Q28 44 32 38Z`); B.p('#a87c5c', `M34 30Q${34 + 24 * k} 32 ${34 + 18 * k} 47Q38 44 34 38Z`);
    B.e(33 - 19 * k, 17, 5 * k, 5, '#4a1f2c'); B.e(33 + 19 * k, 17, 5 * k, 5, '#4a1f2c'); B.e(33 - 19 * k, 17, 2 * k, 2, '#ffe08a'); B.e(33 + 19 * k, 17, 2 * k, 2, '#ffe08a');
    B.e(33, 32, 5, 13, '#efe0c8'); B.l('#7a5a44', 1.5, 'M29 30L37 30M29 36L37 36'); B.l('#efe0c8', 1.5, 'M31 20Q27 12 22 12M35 20Q39 12 44 12');
  }
  function bones(B, f) {
    const s = sw(f), c = '#e6dcc0', d = '#a09572';
    B.l(d, 4, `M27 62L${24 + 6 * s} 86`); B.l(c, 4, `M34 62L${36 - 6 * s} 86`); B.e(26 + 6 * s, 88, 5, 2.5, d); B.e(39 - 6 * s, 88, 5, 2.5, c);
    B.l(c, 3.5, 'M31 34L31 62'); for (let i = 0; i < 4; i++) B.l(i % 2 ? d : c, 2.8, `M${20 + i} ${38 + i * 6}Q31 ${43 + i * 6} ${42 - i} ${38 + i * 6}`); B.l(c, 5, 'M25 62L37 62');
    B.l(d, 3.5, `M21 38L${13 + 3 * s} 52L${24 + 3 * s} 56`); B.l(c, 3.5, `M41 38L${49 + 2 * s} 48L${58 + 2 * s} ${42 - 3 * s}`); B.l(c, 1.8, `M${58 + 2 * s} ${42 - 3 * s}l5 -5m-5 5l6 0m-6 0l4 4`);
    B.p('#7d4a68', 'M18 36L31 44L44 36L40 33L22 33Z'); B.e(32, 18, 13, 13.5, c); B.p(c, 'M24 26L42 26L40 35L27 35Z'); B.p(d, 'M19 18Q18 32 27 35L27 8Q19 10 19 18Z');
    B.e(28, 18, 3.8, 4.6, '#1b1014'); B.e(39, 18, 3.8, 4.6, '#1b1014'); B.p('#1b1014', 'M33 24L36 24L34.5 28Z'); B.l('#1b1014', 1.5, 'M27 31L41 31M31 29L31 34M35 29L35 34M39 29L39 34');
    B.p('#3c3a48', 'M16 8L48 6L48 10L16 12Z'); B.p('#565468', 'M22 9L23 -6L41 -7L42 7Z');
  }
  function chest(B, f) {                              // 0 cerrado, 1 abierto, 2-3 con dientes
    const w = '#a5682f', dk = '#6b3d1c', g = '#ffd35a', m = f > 1, op = f === 0 ? 0 : f === 1 ? 10 : f === 2 ? 9 : 17;
    if (f) { B.r(6, 28 - op, 48, op + 6, '#14080c'); if (f === 1) B.E(() => B.e(30, 27, 18, 5, '#ffcf4a')); }
    B.c.save(); B.c.translate(0, -op); B.p(w, 'M4 26Q4 9 14 9L46 9Q56 9 56 26Z'); B.p(dk, 'M4 26Q4 9 14 9L18 9Q12 14 12 26Z'); B.r(4, 22, 52, 4, g); B.r(16, 9, 4, 17, g); B.r(40, 9, 4, 17, g); B.c.restore();
    B.r(4, 29, 52, 22, w); B.r(4, 29, 10, 22, dk); B.r(4, 38, 52, 2, dk); B.r(4, 47, 52, 4, g); B.r(16, 29, 4, 22, g); B.r(40, 29, 4, 22, g); B.r(26, 27, 8, 9, '#fff0a0'); B.r(29, 30, 2, 4, '#201008');
    if (m) { for (let i = 0; i < 7; i++) { B.p('#fff8e4', `M${7 + i * 7} ${26 - op}l3.5 8l3.5 -8Z`); B.p('#fff8e4', `M${7 + i * 7} 31l3.5 -8l3.5 8Z`); } B.p('#e0475a', `M24 28Q30 24 38 28Q44 ${44 + op * .3} 54 ${42 + op * .4}Q46 52 36 45Q30 38 24 28Z`); }
  }
  function nun(big) {
    return (B, f) => {
      const s = sw(f) * 2, k = '#4b4964', d = '#2a2839', w = '#f4efe6';
      B.p(k, `M22 40Q10 70 8 117L22 113L34 119L48 113L62 117Q60 70 48 40Z`); B.p(d, 'M22 40Q10 70 8 117L22 113Q24 70 30 44Z'); B.l('#6e6b8e', 2, `M${40 + s} 60L${44 + s} 112`);
      B.p(k, 'M16 48Q12 6 35 4Q58 6 54 48L46 52L24 52Z'); B.p(w, 'M22 44Q18 12 35 11Q52 12 48 44Q36 54 22 44Z');
      B.p('#cfc6bb', 'M26 38Q24 17 35 17Q46 17 44 38Q35 45 26 38Z'); B.p('#e9e0d5', 'M31 38Q28 18 36 17Q46 17 44 38Q38 43 31 38Z');   // cara lisa
      if (big) { B.l('#241018', 3, 'M29 36Q35 41 42 36'); B.p('#d8433b', 'M31 6L35 -4L39 6Z'); }
      B.p(w, 'M22 46Q35 62 48 46L46 58Q35 66 24 58Z'); B.l('#ffd35a', 2.5, 'M35 60L35 78M30 66L40 66');
      B.l(k, 9, `M22 58Q18 76 32 82`); B.l(k, 9, 'M49 58Q53 76 38 82'); B.e(35, 82, 6, 4, '#e9e0d5');
    };
  }
  function digger(B, f) {
    const s = sw(f), c = '#7c6a4c', d = '#4c3f2c', atk = f === 4;
    B.l('#4a4252', 8, `M28 78L${26 + 6 * s} 98`); B.l('#5c5266', 8, `M42 78L${44 - 6 * s} 98`); B.e(28 + 6 * s, 101, 8, 4, '#3a2a20'); B.e(48 - 6 * s, 101, 8, 4, '#4e3a2c');
    B.p(c, 'M18 42Q10 66 14 86L54 86Q58 62 50 40Z'); B.p(d, 'M18 42Q10 66 14 86L28 86Q24 60 28 42Z'); B.l('#c2a878', 2, 'M36 44L36 84'); B.e(41, 56, 1.6, 2, '#ffd35a'); B.e(41, 68, 1.6, 2, '#ffd35a');
    B.e(34, 30, 14, 14, '#9fb08a'); B.e(30, 32, 9, 11, '#74855f'); B.e(42, 34, 7, 4.5, '#b9c9a0'); B.p('#e8e0c8', 'M28 38Q36 56 46 38Z');
    B.p('#2f2a38', 'M10 21L58 17L58 22L10 26Z'); B.p('#464056', 'M20 20L22 2L46 0L49 17Z'); B.l('#d8433b', 3, 'M21 17L48 14');
    if (atk) { B.l('#a5682f', 4, 'M30 60L70 24'); B.p('#c8d0dc', 'M66 14L80 20L76 34L64 30Z'); B.e(48, 45, 5, 5, '#9fb08a'); } else { B.l('#a5682f', 4, 'M60 34L60 86'); B.p('#c8d0dc', 'M53 84L67 84L66 98L60 105L54 98Z'); B.p('#7e8796', 'M53 84L58 84L58 102L54 98Z'); B.l(c, 9, 'M46 48L58 60'); B.e(60, 60, 5, 5, '#9fb08a'); }
  }
  function skull(B, f) {
    const o = f * 5; B.e(22, 18, 18, 17, '#efe6cc'); B.p('#a59a78', 'M4 18Q4 34 14 36L16 3Q4 7 4 18Z'); B.p('#efe6cc', 'M11 28L34 28L32 37L13 37Z'); B.p('#d8ceb0', `M12 ${38 + o}L33 ${38 + o}L30 ${45 + o}L15 ${45 + o}Z`);
    if (f) B.r(14, 37, 17, o + 2, '#2a0c14'); B.e(15, 20, 5, 6, '#1b1014'); B.e(30, 20, 5, 6, '#1b1014'); B.p('#1b1014', 'M21 28L25 28L23 32Z'); B.l('#1b1014', 1.4, 'M16 33L16 38M21 33L21 38M26 33L26 38M31 33L31 38');
  }
  function leech(B, f) {
    const s = f * 3; B.p('#f0dcae', `M4 ${26 - s}Q8 ${6 + s} 22 ${10 - s}Q38 ${2 + s} 44 ${18 + s}Q50 30 38 33L10 34Q2 34 4 ${26 - s}Z`); B.p('#c79a62', `M4 ${26 - s}Q2 34 10 34L30 33Q14 30 12 ${14 + s}Q6 16 4 ${26 - s}Z`);
    B.l('#fff6dc', 2, `M16 ${14}Q24 10 34 ${10 + s}`); B.e(38, 21 + s * .5, 6, 7, '#5c1420'); for (const a of [0, 1, 2, 3]) B.e(38 + Math.cos(a * 1.57) * 4, 21 + s * .5 + Math.sin(a * 1.57) * 5, 1.4, 1.6, '#fff');
  }
  function taxman(B, f) {
    const s = sw(f) * 2;
    B.p('#8a3550', 'M24 42Q12 74 10 112L30 106L52 112Q54 70 46 42Z'); B.p('#541c30', 'M24 42Q12 74 10 112L24 108Q24 70 30 44Z'); B.l('#ffd35a', 3, 'M36 44L38 106'); B.r(15, 74, 35, 5, '#ffd35a');
    B.e(35, 28, 13, 15, '#e6dcc0'); B.p('#a59a78', 'M22 28Q22 42 30 43L30 14Q22 18 22 28Z'); B.e(31, 27, 4, 5, '#1b1014'); B.e(42, 27, 4, 5, '#1b1014'); B.l('#ffd35a', 1.8, 'M36 27a6 6 0 1 0 12 0a6 6 0 1 0 -12 0'); B.l('#1b1014', 1.6, 'M29 38L42 37');
    B.p('#f8f2e2', 'M18 24Q16 8 35 7Q54 8 52 24L54 40L47 40L47 22Q35 14 24 22L23 40L16 40Z'); B.l('#c9bda0', 1.5, 'M19 28L23 28M19 34L23 34M48 28L52 28M48 34L52 34');
    B.l('#8a3550', 8, 'M44 54L62 48'); B.e(64, 47, 4, 4, '#e6dcc0'); B.l('#ffd35a', 2.4, `M52 ${40 + s}L78 ${40 - s}M65 32L65 46`); for (const [x, y] of [[53, 40 + s], [77, 40 - s]]) { B.l('#ffd35a', 1.2, `M${x} ${y}L${x - 5} ${y + 17}M${x} ${y}L${x + 5} ${y + 17}`); B.p('#ffd35a', `M${x - 7} ${y + 17}L${x + 7} ${y + 17}Q${x} ${y + 25} ${x - 7} ${y + 17}Z`); }
  }
  function gravedigger(B, f) {                       // jefe del piso 3
    const s = sw(f), atk = f === 4, c = '#8b6a45', d = '#523a24';
    B.l('#4a4252', 15, `M42 122L${40 + 8 * s} 152`); B.l('#5e5570', 15, `M66 122L${70 - 8 * s} 152`); B.e(43 + 8 * s, 160, 14, 7, '#38291f'); B.e(76 - 8 * s, 160, 14, 7, '#54402f');
    B.p(c, 'M22 66Q4 98 18 136L90 136Q100 92 82 62Z'); B.p(d, 'M22 66Q4 98 18 136L44 136Q34 96 40 66Z'); B.p('#d8c8a0', 'M46 78L78 78L84 134L42 134Z'); B.p('#b3a27a', 'M46 78L54 78L52 134L42 134Z'); B.e(66, 112, 7, 9, '#7a5c3c'); B.l('#5c2f28', 3, 'M54 92L62 99M72 90L68 100');
    B.e(56, 44, 25, 25, '#a9bb90'); B.e(47, 47, 15, 19, '#75875e'); B.p('#a9bb90', 'M40 52L82 50L78 72L46 74Z'); B.e(72, 48, 9, 6, '#c4d4a8'); B.p('#1c0f10', 'M48 60Q64 70 80 58L76 68Q62 76 50 68Z'); for (let i = 0; i < 4; i++) B.p('#fff4d0', `M${52 + i * 7} 62l3 7l3 -7Z`);
    B.e(54, 38, 6, 5, '#1c0f10'); B.e(72, 37, 6, 5, '#1c0f10'); B.l('#5b6b48', 4, 'M46 29L60 33M80 28L68 32');
    B.p('#2b2636', 'M14 26L98 18L99 26L15 34Z'); B.p('#474159', 'M30 25L34 -2L78 -4L84 18Z'); B.l('#d8433b', 5, 'M31 19L83 13');
    if (atk) { B.l('#a5682f', 7, 'M50 100L112 36'); B.p('#d4dce8', 'M104 18L128 28L122 52L100 44Z'); B.p('#8e98a8', 'M104 18L112 22L108 47L100 44Z'); B.l(c, 16, 'M82 78L92 60'); B.e(94, 56, 9, 9, '#a9bb90'); } else { B.l('#a5682f', 7, 'M104 50L104 128'); B.p('#d4dce8', 'M92 124L116 124L115 148L104 160L93 148Z'); B.p('#8e98a8', 'M92 124L100 124L100 155L93 148Z'); B.l(c, 16, 'M82 78L102 94'); B.e(104, 95, 9, 9, '#a9bb90'); }
  }
  function abbess(B, f) { B.c.save(); B.c.scale(1.42, 1.38); nun(true)(B, f); B.c.restore(); B.l('#c9a94a', 5, 'M84 34L84 164'); B.p('#e4c765', 'M74 36L94 36L84 14Z'); B.p('#8f7430', 'M74 36L81 36L84 14Z'); B.e(84, 112, 8, 6, '#e9e0d5'); B.l('#4b4964', 13, 'M68 84L82 108'); }

  // ---------- Escenario ----------
  const P = {
    altar: [15, 10, (B, f) => { B.p('#6d6480', 'M8 66L12 30L48 30L52 66Z'); B.p('#4b4460', 'M8 66L12 30L22 30L20 66Z'); B.r(4, 22, 52, 9, '#a79cc0'); B.r(2, 62, 56, 7, '#8478a0'); B.l(f ? '#5a5268' : '#e8c24a', 3, 'M30 36L30 56M23 43L37 43'); for (const x of [12, 30, 48]) { B.r(x - 3, 11, 6, 11, '#efe0bc'); if (!f) B.E(() => B.e(x, 6, 3.4, 5, '#ffb84a')); } }, 2],
    sepulcro: [18, 9, (B, f) => { B.p('#777f92', 'M6 60L6 28L66 28L66 60Z'); B.p('#4c5262', 'M6 60L6 28L18 28L18 60Z'); if (f) { B.p('#0c0a10', 'M10 30L62 30L58 22L14 22Z'); B.p('#a2aabb', 'M42 30L70 8L74 14L50 40Z'); } else { B.p('#a2aabb', 'M2 28L10 16L62 16L70 28Z'); B.l('#5b6274', 2.5, 'M36 17L36 27M28 21L44 21'); } B.l('#3a3f4d', 2.5, 'M24 38L56 38M24 46L48 46'); }, 2],
    tumba: [11, 9, B => { B.p('#8d93a3', 'M6 60L6 24Q6 4 22 4Q38 4 38 24L38 60Z'); B.p('#565b6a', 'M6 60L6 24Q6 4 22 4Q14 8 14 24L14 60Z'); B.l('#2c2f3a', 2.5, 'M25 16L25 34M18 22L32 22M18 42L32 42M20 48L30 48'); B.p('#5f8a4c', 'M0 62L4 54L9 61L15 55L22 62L30 54L36 61L42 55L44 63Z'); }],
    cruz: [10, 13, B => { B.p('#8d93a3', 'M16 88L16 38L4 38L4 26L16 26L16 6L26 6L26 26L38 26L38 38L26 38L26 88Z'); B.p('#565b6a', 'M16 88L16 6L20 6L20 88Z'); B.p('#6b7080', 'M8 91L10 80L33 80L36 91Z'); }],
    arbol: [20, 19, B => { const c = '#6e5548', d = '#41302a'; B.p(c, 'M32 132Q38 96 34 70L46 70Q46 100 56 132Z'); B.p(d, 'M32 132Q38 96 34 70L39 70Q42 100 41 132Z'); B.l(c, 6, 'M39 76Q28 54 12 46M42 74Q44 46 36 14M44 76Q58 52 72 48'); B.l(c, 3, 'M24 53Q22 38 8 28M40 40Q50 26 58 10M60 54Q64 38 76 30M37 28Q28 18 22 6M14 47L2 52'); B.e(44, 96, 4, 7, '#1a1010'); }],
    columna: [12, 16, B => { B.r(4, 100, 40, 11, '#8a8294'); B.r(4, 2, 40, 9, '#a59db0'); B.r(10, 11, 28, 90, '#8f8799'); B.r(10, 11, 9, 90, '#544d60'); B.r(31, 11, 4, 90, '#beb6ca'); B.l('#544d60', 1.8, 'M24 14L24 98M11 40L37 40M11 72L37 72'); }],
    huesos: [13, 6, B => { for (const [x, y, r] of [[12, 28, 9], [26, 25, 10], [40, 29, 8], [26, 11, 8]]) { B.e(x, y, r, r, '#d6cba8'); B.e(x - 3, y, 2.4, 2.8, '#1b1014'); B.e(x + 4, y, 2.4, 2.8, '#1b1014'); } B.l('#b0a47e', 3.5, 'M2 39L20 34M32 38L51 35'); }],
    urna: [8, 8, B => { B.p('#b06a4a', 'M10 8L22 8L20 16Q32 26 24 48L22 54L10 54L8 48Q0 26 12 16Z'); B.p('#6e3c2a', 'M10 8L13 8L14 16Q4 28 13 54L10 54L8 48Q0 26 12 16Z'); B.l('#f0c07a', 2, 'M5 28L27 28M7 36L26 36'); }],
    banco: [22, 7, B => { B.r(4, 8, 80, 9, '#8f5c34'); B.r(4, 15, 80, 3, '#55331c'); B.r(2, 26, 84, 8, '#a86e40'); B.r(6, 18, 5, 29, '#6b4426'); B.r(76, 18, 5, 29, '#6b4426'); B.r(2, 34, 84, 3, '#55331c'); }],
    estatua: [13, 17, B => { const c = '#9aa0ac', d = '#5a5f6c'; B.r(6, 100, 40, 18, d); B.r(4, 98, 44, 6, c); B.p(c, 'M16 98Q12 60 18 38L36 38Q42 64 36 98Z'); B.p(d, 'M16 98Q12 60 18 38L24 38Q22 66 24 98Z'); B.p(c, 'M18 40Q-2 26 4 70Q14 66 18 56ZM35 40Q55 26 49 70Q38 66 35 56Z'); B.e(27, 26, 9, 11, c); B.p(d, 'M18 26Q18 14 27 14L25 36Z'); B.l(d, 2, 'M22 27L25 27M30 27L33 27'); }],
    cirios: [14, 9, (B, f) => { [[10, 30, 30], [22, 18, 42], [34, 26, 34], [46, 38, 22]].forEach(([x, y, h], i) => { B.r(x - 4, y, 8, h, '#ead9b0'); B.r(x - 4, y, 3, h, '#b39a68'); B.E(() => B.p('#ffb23e', `M${x - 4} ${y - 2}Q${x - 3} ${y - 9} ${x + ((f + i) % 3 - 1) * 1.5} ${y - 14}Q${x + 5} ${y - 7} ${x + 4} ${y - 2}Z`)); }); B.p('#c9b283', 'M2 62Q4 54 28 55Q52 54 54 62Z'); }, 3],
    brasero: [13, 13, (B, f) => { B.l('#6a6474', 4, 'M12 88L20 50M40 88L32 50M26 88L26 50'); B.p('#8a8294', 'M6 38L46 38Q42 56 26 56Q10 56 6 38Z'); B.p('#4d475a', 'M6 38L16 38Q16 52 26 56Q10 56 6 38Z'); if (f < 3) B.E(() => { B.p('#ff8a2e', `M8 38Q4 22 ${16 + f * 2} 12Q20 20 24 ${6 - f * 2}Q32 14 ${36 - f * 2} 16Q48 26 44 38Z`); B.p('#ffe58a', `M16 38Q14 28 ${25 + f} 20Q38 30 35 38Z`); }); }, 4],
    estalagmita: [14, 14, B => { B.p('#efd8a8', 'M3 97L10 52L14 66L24 6L32 58L38 34L45 72L53 97Z'); B.p('#b98a5a', 'M3 97L10 52L14 66L24 6L23 60L18 97ZM38 34L38 78L32 97L31 60Z'); B.l('#fff4d6', 2, 'M27 34L31 70M41 52L46 84'); }],
    corazon: [18, 13, (B, f) => { const k = f * 2; B.p('#a8323c', `M36 86Q${2 - k} 58 8 30Q12 14 26 18Q34 20 36 30Q40 14 54 16Q70 22 64 46Q56 70 36 86Z`); B.E(() => { B.l('#ff5a4a', 3, 'M36 32Q28 50 36 82M34 50Q22 46 16 34M36 60Q50 52 56 34'); }); B.l('#efd8a8', 6, 'M28 18L24 2M46 16L52 2'); }, 2],
    cabo: [5, 5, B => { B.r(5, 14, 11, 17, '#fff0cc'); B.r(5, 14, 4, 17, '#d8bd88'); B.p('#fff0cc', 'M2 33Q3 27 10 28Q18 27 19 33Z'); B.l('#40302a', 2, 'M10 14L11 8'); }],
    moneda: [4, 3, (B, f) => { B.e(8, 11, [6, 4, 1.8, 4][f], 7, '#ffd64a'); B.e(8, 11, [3, 2, .8, 2][f], 4, '#fff3a8'); }, 4],
    escalera: [16, 8, B => { B.p('#0a060c', 'M4 4L60 4L60 54L4 54Z'); for (let i = 0; i < 6; i++) B.r(6 + i * 3, 6 + i * 8, 52 - i * 6, 5, ['#c8bfd8', '#a79dba', '#867c9a', '#665c7a', '#483f5a', '#2e2740'][i]); B.l('#8d84a0', 3, 'M3 3L61 3L61 55M3 3L3 55'); }],
    tapa: [16, 8, B => { B.p('#6a6278', 'M4 6L60 6L60 54L4 54Z'); B.p('#474055', 'M4 6L12 6L12 54L4 54Z'); B.l('#ffcf5a', 2.5, 'M32 14L32 46M20 26L44 26'); B.e(32, 30, 12, 13, '#8d84a0'); B.l('#2a2434', 2, 'M27 28L30 28M35 28L38 28M27 36L37 36'); }],
    puerta: [15, 15, B => { B.p('#857c94', 'M2 105L2 34Q4 3 30 3Q56 3 58 34L58 105Z'); B.E(() => { B.p('#9fd4ff', 'M11 105L11 38Q13 12 30 12Q47 12 49 38L49 105Z'); B.p('#eef9ff', 'M20 105L20 44Q21 24 30 24Q39 24 40 44L40 105Z'); }); }],
    hoyo: [13, 6, B => { B.e(26, 22, 25, 18, '#6b4e34'); B.e(26, 23, 19, 13, '#0b0608'); }],
    tierra: [4, 3, B => { B.e(8, 10, 7, 8, '#8a6440'); B.e(6, 8, 3, 3, '#c09060'); }],
    lapida0: [13, 7, B => { B.p('#6b7080', 'M4 46L8 18L46 18L49 46Z'); B.p('#9aa0ae', 'M8 18L12 8L42 8L46 18Z'); B.l('#3d414d', 2, 'M18 13L36 13'); }],
    pala: [12, 12, B => { B.l('#a5682f', 4, 'M8 8L32 56'); B.p('#c8d0dc', 'M25 56L38 50L45 70L38 80L29 72Z'); }]
  };
  function bigCandle(f) {                            // vela ancha y derretida en un candelero con asa
    return B => {
      const k = [0, 4, -4][f], g = [0, 5, -3][f];
      B.l('#8a5f24', 9, 'M146 236Q176 214 170 244Q164 264 140 254'); B.l('#e0ab4c', 4, 'M147 233Q172 215 167 242');
      B.e(86, 252, 82, 20, '#6e4a1c'); B.e(86, 246, 82, 19, '#d39c40'); B.e(86, 244, 66, 13, '#7a5220'); B.l('#ffe29a', 3, 'M14 250Q40 264 84 264');
      B.p('#f3e3bc', 'M34 128Q30 116 46 118Q58 108 74 114Q92 104 108 112Q126 106 136 120Q146 126 141 142L146 236Q150 250 128 248Q112 256 92 249Q70 257 52 249Q26 252 28 236Z');
      B.p('#c39d64', 'M34 128Q32 118 48 119Q42 150 47 190Q50 226 54 249Q26 252 28 236Z');
      B.p('#fff8e6', 'M118 114Q136 112 135 130L137 172Q136 186 129 184Q122 182 124 168Q124 140 118 132Z'); B.p('#fff8e6', 'M52 118Q64 112 68 122L67 146Q64 156 58 153Q53 148 55 136Z'); B.l('#b98a5a', 2, 'M121 134Q125 160 122 174Q128 192 138 182M53 134Q51 152 60 157Q68 155 69 144');
      B.p('#fff8e6', 'M20 244Q22 230 34 232Q38 214 44 232Q50 246 38 252Q22 254 20 244Z');
      B.e(66, 180, 19, 18, '#4a2618'); B.e(107, 177, 19, 19, '#4a2618'); B.e(66, 180, 14, 14, '#ffffff'); B.e(107, 177, 14, 15, '#ffffff'); B.e(71, 183, 7, 8, '#120609'); B.e(112, 181, 7, 8, '#120609');
      B.p('#d9bc84', 'M47 180Q48 160 66 160Q84 160 85 177Z'); B.p('#d9bc84', 'M89 171Q93 156 107 156Q122 156 126 168Z');
      B.l('#3a1a10', 8, 'M48 155Q64 150 82 159'); B.l('#3a1a10', 8, 'M92 146Q106 132 126 142'); B.l('#3a1a10', 8, 'M62 220Q90 236 118 208'); B.l('#3a1a10', 6, 'M111 202L124 211');
      B.l('#3a241c', 5, 'M88 113Q86 102 91 95');
      B.E(() => { B.p('#ff8a28', `M62 88Q50 56 ${84 + k} ${6 - g}Q92 34 104 38Q128 66 114 90Q90 110 62 88Z`); B.p('#ffc94a', `M71 90Q64 64 ${86 + k * .7} ${32 - g}Q112 64 106 90Q90 102 71 90Z`); B.p('#fffbe0', `M79 92Q77 74 ${90 + k * .4} 58Q102 76 99 92Q90 99 79 92Z`); });
    };
  }
  A.build = () => {
    shapes();
    A.thief('#c2473c'); A.candle('#ffb03a', '#fff0cc');
    A.thief('#3f3560', { skin: '#5d4f88', sack: '#4b4070', eye: '#c9b8ff' }, 'sombra');
    A.thief('#5aa0c8', { skin: '#cfe8f4', sack: '#7fb4cc', eye: '#e8fbff' }, 'primer'); A.candle('#6fd0ff', '#d8f0ff', 'velaAzul');
    bake('acechador', 20, 17, 5, stalker); bake('acechadorOjos', 20, 17, 1, eyes(20, 17, [[31, 22, 3.6, 4.2], [46, 22, 3.6, 4.2]]));
    bake('polilla', 17, 7, 3, moth); bake('muerto', 17, 13, 4, bones); bake('muertoOjos', 17, 13, 1, eyes(17, 13, [[28, 18, 2, 2.4], [39, 18, 2, 2.4]]));
    bake('cofre', 15, 8, 4, chest); bake('monja', 18, 17, 4, nun(false)); bake('sepulturero', 21, 15, 5, digger); bake('sepultureroOjos', 21, 15, 1, eyes(21, 15, [[33, 28, 2, 2.4], [42, 28, 2, 2.4]]));
    bake('craneo', 11, 8, 2, skull); bake('craneoOjos', 11, 8, 1, eyes(11, 8, [[15, 20, 2.6, 3], [30, 20, 2.6, 3]])); bake('sanguijuela', 13, 5, 2, leech);
    bake('recaudador', 21, 16, 4, taxman); bake('recaudadorOjos', 21, 16, 1, eyes(21, 16, [[31, 27, 2, 2.6], [42, 27, 2, 2.6]]));
    bake('enterrador', 33, 24, 5, gravedigger); bake('enterradorOjos', 33, 24, 1, eyes(33, 24, [[54, 38, 3, 3], [72, 37, 3, 3]]));
    bake('abadesa', 26, 24, 4, abbess);
    for (const n in P) { const [w, h, fn, fr = 1] = P[n]; SP[n] = Array.from({ length: fr }, (_, f) => raster(w, h, B => fn(B, f))); }
    SP.velon = [0, 1, 2].map(f => raster(44, 39, bigCandle(f)));
    one('titulo', 72, 24, B => { B.t('La última', 144, 62, 62, '#f0e2c0'); B.t('vela', 144, 146, 104, '#ffb85a'); });
    GFX.setSprites(atlas); A.ready = true; A.used = shelfY + shelfH;
  };
  A.icon = () => one('icono', 24, 24, B => { B.c.translate(3, 18); B.c.scale(.51, .55); bigCandle(0)(B); });   // solo para generar el icono de la app
  A.S = SP; A.mix = mix; A.data = atlas.data;
  return A;
})();
