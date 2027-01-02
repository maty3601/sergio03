// Iconos en píxel para botones, cartas y la cara de la vela. Cada uno se traza en un lienzo de 32 x 32.
'use strict';
const ICONO = (() => {
  const D = {
    rayo: B => { B.p('#a6d9ff', 'M18 2L7 18H15L10 30L25 13H17L22 2Z'); B.p('#ffffff', 'M17 5L11 16H17L15 22L21 15H15Z'); },
    mano: B => { B.p('#8dffcf', 'M9 30L8 20L2 14Q2 10 6 11L10 14V6Q12 2 14 6V12V4Q16 0 18 4V12V6Q20 2 22 6V13V9Q25 6 26 10V20Q25 27 22 30Z'); B.l('#3f9a78', 1.8, 'M14 12V16M18 12V16M22 13V16'); },
    puas: B => { B.p('#fff2c0', 'M2 30L7 12L12 30ZM10 30L16 2L22 30ZM20 30L25 12L30 30Z'); B.p('#bfa878', 'M7 12L12 30H8ZM16 2L22 30H17ZM25 12L30 30H26Z'); },
    lapida: B => { B.p('#aab4cc', 'M6 30V12Q6 3 16 3Q26 3 26 12V30Z'); B.p('#6f7890', 'M21 5Q26 8 26 12V30H21Z'); B.l('#3f465c', 2.6, 'M14 9V21M10 13H18'); },
    paso: B => { B.p('#b48cff', 'M19 3Q28 6 28 16L30 30H15Q13 14 19 3Z'); B.e(22, 13, 3.4, 2.8, '#241438'); B.e(23, 13, 1.5, 1.5, '#ffffff'); B.l('#8a62c4', 2.6, 'M2 9H11M5 17H12M1 25H11'); },
    campana: B => { B.p('#ffd86a', 'M16 3Q25 6 25 18L29 25H3L7 18Q7 6 16 3Z'); B.p('#c48a2c', 'M20 5Q25 8 25 18L29 25H22Z'); B.e(16, 28, 3.4, 2.6, '#fff0b0'); B.e(16, 3, 2, 2, '#c48a2c'); },
    esbirro: B => { B.e(16, 13, 12, 11, '#f2e8c8'); B.r(9, 20, 14, 9, '#f2e8c8'); B.e(11, 14, 3.4, 4, '#1a1020'); B.e(21, 14, 3.4, 4, '#1a1020'); B.p('#1a1020', 'M16 18L14 22H18Z'); B.l('#8a7a58', 1.6, 'M13 25V29M16 25V29M19 25V29'); },
    enjambre: B => { B.p('#ffc2f4', 'M16 12Q4 -2 2 10Q2 18 14 18Q5 22 9 29Q15 29 16 19Q17 29 23 29Q27 22 18 18Q30 18 30 10Q28 -2 16 12Z'); B.e(8, 10, 2.4, 2.4, '#c86ab4'); B.e(24, 10, 2.4, 2.4, '#c86ab4'); B.e(16, 16, 2.4, 8, '#6a3a68'); },
    arena: B => { B.p('#ffe6a0', 'M8 6H24L17 16L24 26H8L15 16Z'); B.p('#e0902c', 'M10 26L16 19L22 26ZM12 11H20L16 15Z'); B.r(5, 2, 22, 4, '#a8703a'); B.r(5, 26, 22, 4, '#a8703a'); },
    senuelo: B => { B.r(9, 13, 14, 17, '#fff0cc'); B.r(18, 13, 5, 17, '#d8b98a'); B.p('#ffb03a', 'M16 0Q24 8 16 13Q8 8 16 0Z'); B.l('#8a2a2a', 2, 'M11 17L14 20M14 17L11 20M18 17L21 20M21 17L18 20M13 25H19'); },
    lluvia: B => { for (const [x, y] of [[8, 3], [23, 8], [14, 18]]) { B.p('#ffb45a', `M${x} ${y}Q${x + 7} ${y + 9} ${x} ${y + 12}Q${x - 7} ${y + 9} ${x} ${y}Z`); B.e(x - 1, y + 8, 1.3, 1.8, '#fff0c0'); } },
    costra: B => { B.p('#ffe9b0', 'M16 2L28 6Q28 22 16 30Q4 22 4 6Z'); B.p('#c9a25a', 'M16 2L28 6Q28 22 16 30Z'); B.l('#8a6a34', 2, 'M16 8V23M10 13H22'); },
    mordisco: B => { B.p('#e2404a', 'M2 11Q16 -2 30 11Q26 29 16 29Q6 29 2 11Z'); B.p('#3a0a14', 'M6 12Q16 5 26 12Q23 25 16 25Q9 25 6 12Z'); B.p('#ffffff', 'M7 11L10 20L13 9ZM19 9L22 20L25 11ZM12 25L14 20L16 25ZM16 25L18 20L20 25Z'); },
    cuchillas: B => { B.p('#d8f4ff', 'M28 2L27 9L13 22L10 19L23 5Z'); B.p('#7fa8c0', 'M28 2L27 9L13 22L12 20Z'); B.l('#ffd64a', 2.6, 'M8 17L15 24'); B.l('#8a5a34', 3.6, 'M9 23L4 28'); },
    grito: B => { B.e(10, 16, 8.5, 11, '#ff9ac8'); B.e(10, 17, 4.6, 7, '#4a1030'); B.l('#ffd8ea', 2.6, 'M21 9Q25 16 21 23M27 4Q34 16 27 28'); },
    frasco: B => { B.p('#9ac0d8', 'M12 7H20V13Q28 17 27 24Q26 30 16 30Q6 30 5 24Q4 17 12 13Z'); B.p('#ff7a20', 'M6 20H26Q28 28 16 28Q4 28 6 20Z'); B.p('#ffd060', 'M11 21Q16 17 21 21Q20 26 16 26Q12 26 11 21Z'); B.r(11, 2, 10, 5, '#8a5a34'); },
    fosa: B => { B.e(16, 16, 15, 15, '#4a2a80'); B.e(16, 16, 11, 11, '#8a52e0'); B.e(16, 16, 6.5, 6.5, '#12061e'); B.l('#dcb8ff', 2.2, 'M16 3Q29 4 28 16M16 29Q3 28 4 16'); },
    doble: B => { B.p('#3f78b8', 'M2 30Q2 8 11 5Q20 8 19 30Z'); B.p('#8cd0ff', 'M12 30Q12 5 21 2Q31 5 30 30Z'); B.e(21, 12, 4, 3.6, '#10243a'); B.e(22, 12, 1.6, 1.6, '#ffffff'); },
    soborno: B => { B.e(12, 20, 10, 10, '#ffd64a'); B.e(12, 20, 6.5, 6.5, '#b87a18'); B.e(12, 20, 3.5, 3.5, '#ffe88a'); B.e(23, 9, 7.5, 7.5, '#ffe88a'); B.l('#b87a18', 2.2, 'M23 5V13'); },
    aliento: B => { B.p('#ff6a18', 'M1 16Q14 12 31 2Q26 16 31 30Q14 20 1 16Z'); B.p('#ffb83a', 'M7 16Q18 13 28 7Q24 16 28 25Q18 19 7 16Z'); B.p('#fff6c8', 'M14 16Q20 14 25 12Q23 16 25 20Q20 18 14 16Z'); },
    fuego: B => { B.p('#ff7a20', 'M16 1Q20 9 26 14Q30 24 22 30H10Q2 25 6 15Q10 16 10 11Q15 8 16 1Z'); B.p('#ffd060', 'M16 11Q24 18 21 29H11Q8 23 13 19Q16 16 16 11Z'); B.e(16, 25, 3, 4, '#fffbe0'); },
    bloquear: B => { B.p('#c8d4e8', 'M16 2L28 6Q28 22 16 30Q4 22 4 6Z'); B.p('#7c8aa8', 'M16 2L28 6Q28 22 16 30Z'); B.p('#e2553f', 'M14 7H18V13H24V17H18V24H14V17H8V13H14Z'); },
    esquivar: B => { B.l('#f0e2c0', 4.4, 'M25 10A11 11 0 1 0 27 20'); B.p('#f0e2c0', 'M30 3V15H18Z'); },
    pausa: B => { B.r(7, 5, 6, 22, '#f0e2c0'); B.r(19, 5, 6, 22, '#f0e2c0'); }
  };
  const F = { normal: ['M8 15H14M18 15H24', 0], feliz: ['M8 16Q11 12 14 16M18 15H24', 1], enojo: ['M8 13L14 16M24 13L18 16', 2], susto: null, triste: ['M8 16L14 14M24 16L18 14', 2] };
  const cara = mood => B => {
    B.p('#ff9a2c', 'M16 -6Q22 1 16 6Q10 1 16 -6Z'); B.p('#fff0b0', 'M16 -1Q19 3 16 5Q13 3 16 -1Z'); B.p('#fff0cc', 'M3 32V11Q5 7 10 9Q16 5 22 9Q28 7 29 11V32Z'); B.p('#d8b98a', 'M24 8Q28 7 29 11V32H24Z'); const f = F[mood], c = '#4a1c14';
    if (!f) { for (const x of [11, 21]) { B.e(x, 16, 4, 4.4, c); B.e(x, 16, 2.6, 3, '#ffffff'); B.e(x, 16, 1.2, 1.2, c); } B.e(16, 26, 3, 3.4, c); return; }
    if (mood === 'normal' || mood === 'feliz') { for (const x of mood === 'feliz' ? [21] : [11, 21]) { B.e(x, 18, 2, 2.4, c); } } else for (const x of [11, 21]) B.e(x, 19, 1.9, 2.2, c);
    B.l(c, 2, f[0]); B.l(c, 2, ['M12 26H18L21 24', 'M10 24Q16 30 22 24', 'M11 27Q16 23 21 27'][f[1]]); if (mood === 'triste') B.p('#6ac0ff', 'M9 21Q6 26 9 27Q12 26 9 21Z');
  };
  const made = {}; const I = (n, px = 2) => { const k = made[n] || (made[n] = D[n] ? ART.pix(8, 32 / 7, D[n]) : ART.pix(8, 38 / 7, B => { B.c.translate(0, 6); cara(n.slice(5))(B); })); return `<img class="ico" alt="" src="${k.url}" style="width:${k.w * px}px;height:${k.h * px}px">`; };
  I.has = n => !!D[n]; return I;
})();
// Figuras de los efectos, solo para el estilo píxel
ART.more(({ prop }) => {
  if (!ART.px) return; const lit = f => (B, q) => B.E(() => f(B, q)), turn = f => (B, q) => B.E(() => { for (const c of [B.c, B.m]) { c.translate(24, 24.5); c.rotate(q * Math.PI / 8); } f(B); });
  prop('fxPua', 5, 11, (B, f) => { B.c.scale(.84, .73); const y = [78, 42, 6][f]; B.p('#fff2c0', `M3 105L12 ${y}L21 105Z`); B.p('#c4a878', `M12 ${y}L21 105H13Z`); B.p('#e2d2a4', `M5 105L0 ${y + 42}L10 105ZM20 105L25 ${y + 50}L15 105Z`); }, 3);
  prop('fxCuchillo', 12, 7, turn(B => { B.p('#e4f8ff', 'M-20 0L-12 -5H8V5H-12Z'); B.p('#8ab4cc', 'M-20 0L-12 5H8V0Z'); B.r(7, -8, 4, 16, '#ffd64a'); B.r(11, -3, 10, 6, '#8a5a34'); }), 16);
  prop('fxVirote', 12, 7, turn(B => { B.r(-16, -1.6, 28, 3.2, '#a8743c'); B.p('#e8f2ff', 'M22 0L10 -6V6Z'); B.p('#e2553f', 'M-20 -6H-10L-7 0L-10 6H-20L-16 0Z'); }), 16);
  prop('fxCraneo', 7, 4, lit(B => { B.e(14, 12, 11, 10, '#fff2d0'); B.r(7, 18, 14, 8, '#fff2d0'); B.e(9, 13, 3.4, 4, '#2a1420'); B.e(19, 13, 3.4, 4, '#2a1420'); B.p('#2a1420', 'M14 17L12 20H16Z'); B.l('#b89c70', 1.8, 'M11 22V26M14 22V26M17 22V26'); }));
  prop('fxPolilla', 6, 3, lit((B, f) => { const w = f ? 4 : 11; B.e(12 - w * .62, 9, w * .62, 7, '#ffd0f4'); B.e(12 + w * .62, 9, w * .62, 7, '#ffd0f4'); B.e(12, 11, 2, 7, '#8a4a84'); }), 2);
  prop('fxTela', 6, 3.4, lit((B, f) => { B.e(12, 12, 9, 9, '#f4f4ff'); B.l('#a8a8c8', 2, f ? 'M4 8L20 16M6 19L17 4M12 3V21' : 'M3 13H21M7 5L18 19M18 5L6 19'); }), 2);
  prop('fxNota', 6, 4, lit((B, f) => { B.e(8, 21, 6, 4.6, '#ffffff'); B.r(11, 3, 3.4, 19, '#ffffff'); if (f) { B.p('#ffffff', 'M11 3L23 6V12L11 9Z'); } else B.p('#ffffff', 'M12 3Q16 9 22 11Q22 16 18 18Q19 12 12 11Z'); }), 2);
  prop('fxBola', 6, 3.4, lit((B, f) => { B.e(12, 12, 10 - f, 10 - f, '#b0b0b0'); B.e(12, 12, 7, 7, '#ffffff'); B.p('#d8d8d8', f ? 'M12 0L15 6H9Z' : 'M3 3L9 6L6 9Z'); }), 2);
  // pisos 11 al 20: llave, chancla, piedra que cae y cartucho
  prop('fxLlave', 12, 7, turn(B => { B.e(-11, 0, 9, 9, '#ffcf5a'); B.e(-11, 0, 4.6, 4.6, '#5a3a10'); B.r(-3, -2.6, 24, 5.2, '#ffcf5a'); B.r(-3, .6, 24, 2, '#a8742a'); B.r(11, 2, 4, 7, '#ffcf5a'); B.r(17, 2, 4, 9, '#ffcf5a'); }), 16);
  prop('fxChancla', 12, 7, turn(B => { B.p('#5a1230', 'M-21 0Q-21 -10 -10 -9Q6 -6 14 -9Q23 -8 23 0Q23 8 14 9Q6 6 -10 9Q-21 10 -21 0Z'); B.p('#ff7aa8', 'M-18 0Q-18 -7 -9 -6.4Q6 -3 14 -6.4Q20 -6 20 0Q20 6 14 6.4Q6 3 -9 6.4Q-18 7 -18 0Z'); B.l('#ffe6f0', 3, 'M0 -6.5Q12 -3 15 0Q12 3 0 6.5'); B.e(-11, 0, 3, 3, '#ffcf5a'); }), 16);
  prop('fxRoca', 11, 6, (B, f) => { B.c.translate(22, 21); B.c.rotate(f * .9); B.p('#3a3038', 'M-19 4L-15 -11L-2 -18L13 -13L19 1L12 15L-4 18L-16 13Z'); B.p('#8a7868', 'M-16 3L-12 -10L-2 -15L10 -11L8 0L-4 6Z'); B.p('#b8a48c', 'M-12 -8L-2 -14L7 -11L2 -5L-8 -2Z'); B.p('#5e5048', 'M-4 6L8 0L10 -11L16 1L10 13L-3 15Z'); B.l('#2a2228', 1.6, 'M-10 0L-4 6L-6 13M8 0L12 6'); }, 4);
  prop('fxDinamita', 10, 6, (B, f) => { B.c.translate(20, 21); B.m.translate(20, 21); for (const c of [B.c, B.m]) c.rotate((f >> 1) * .5 - .25); for (const y of [-7, 0, 7]) { B.r(-14, y - 3, 24, 6, '#c82a3a'); B.r(-14, y + .6, 24, 2.4, '#7a1420'); B.r(7, y - 3, 3, 6, '#f0d0a0'); } B.r(-6, -11, 5, 22, '#3a2a1c'); B.l('#e0d0a0', 2, 'M10 0Q15 -4 14 -10'); B.E(() => { B.e(14, -12, f % 2 ? 5 : 3.6, f % 2 ? 5 : 3.6, '#ffb02a'); B.e(14, -12, 2, 2, '#ffffff'); }); }, 4);
  prop('fxGarra', 9, 5, lit(B => { B.p('#8dffcf', 'M4 34Q2 20 6 8L11 18L13 3L17 17L21 2L23 18L30 8Q34 20 30 34Q18 24 4 34Z'); B.p('#e0fff2', 'M6 8L11 18H7ZM13 3L17 17H13ZM21 2L23 18H20Z'); }));
  prop('fxGota', 4, 4, lit(B => { B.p('#ffb45a', 'M8 0Q16 16 8 26Q0 16 8 0Z'); B.e(7, 18, 2.4, 4, '#fff0c0'); }));
  prop('fxFrasco', 8, 5, (B, f) => { if (f) { B.c.translate(32, 34); B.c.rotate(Math.PI); } B.p('#9ac0d8', 'M12 7H20V13Q28 17 27 24Q26 32 16 32Q6 32 5 24Q4 17 12 13Z'); B.p('#ff7a20', 'M6 20H26Q28 30 16 30Q4 30 6 20Z'); B.r(11, 2, 10, 6, '#8a5a34'); }, 2);
  prop('fxBoca', 12, 3.4, lit((B, f) => { if (!f) { B.p('#ff5a62', 'M2 14Q24 -12 46 14Z'); B.p('#ffffff', 'M4 12L9 24L14 12ZM15 12L19 20L23 12ZM25 12L29 20L33 12ZM34 12L39 24L44 12Z'); } else { B.p('#ff5a62', 'M2 10Q24 34 46 10Z'); B.p('#ffffff', 'M9 12L13 2L18 12ZM20 12L24 4L28 12ZM30 12L35 2L39 12Z'); } }), 2);
});
