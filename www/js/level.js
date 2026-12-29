// Generación de pisos y su conversión a caracteres.
'use strict';
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const rint = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.random() * a.length | 0];
const hex = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const LW = 32, LH = 32;

const LEVEL = (() => {
  const S = {};
  const bossOf = f => f < 1 ? null : f <= 10 ? BOSS[f] : f % 5 === 0 ? ['enterrador', 'abadesa', 'primero'][(f / 5) % 3] : null;
  S.bossOf = bossOf;
  S.themeOf = f => THEMES[f < 1 ? 0 : f <= 10 ? (f - 1) >> 1 : (f - 11) % 5];

  S.make = floor => {
    for (;;) { const L = build(floor); if (L) return L; }
  };
  function build(floor) {
    const L = { floor, th: S.themeOf(floor), t: new Uint8Array(LW * LH).fill(1), wet: new Uint8Array(LW * LH), rooms: [], props: [], items: [], foes: [], holes: [], cols: [], boss: bossOf(floor) }, prac = floor === 0, arena = L.boss || prac;   // piso 0 = sala de práctica
    const carve = (x, y, w, h) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) L.t[j * LW + i] = 0; };
    if (arena) {
      L.rooms.push({ x: 13, y: 24, w: 5, h: 4 }, { x: 9, y: 7, w: 13, h: 11 }); carve(13, 24, 5, 4); carve(15, 17, 2, 8); carve(9, 7, 13, 11);
    } else {
      const want = Math.min(9, 6 + (floor >> 2));
      for (let n = 0; n < 200 && L.rooms.length < want; n++) {
        const w = rint(4, 6), h = rint(4, 6), x = rint(2, LW - w - 3), y = rint(3, LH - h - 3);
        if (L.rooms.some(r => x < r.x + r.w + 2 && r.x < x + w + 2 && y < r.y + r.h + 2 && r.y < y + h + 2)) continue;
        L.rooms.push({ x, y, w, h });
      }
      if (L.rooms.length < 5) return null;
      L.rooms.forEach(r => carve(r.x, r.y, r.w, r.h));
      const mid = r => [r.x + (r.w >> 1), r.y + (r.h >> 1)];
      const join = (a, b) => { const [ax, ay] = mid(a), [bx, by] = mid(b); const hx = Math.random() < .5; const y = hx ? ay : by, x = hx ? bx : ax; carve(Math.min(ax, bx), y, Math.abs(ax - bx) + 2, 2); carve(x, Math.min(ay, by), 2, Math.abs(ay - by) + 2); };
      for (let i = 1; i < L.rooms.length; i++) { const [x, y] = mid(L.rooms[i]); const o = L.rooms.slice(0, i).sort((a, b) => { const [p, q] = mid(a), [r, s] = mid(b); return Math.hypot(p - x, q - y) - Math.hypot(r - x, s - y); })[0]; join(L.rooms[i], o); }
      join(pick(L.rooms), pick(L.rooms));
    }
    const at = (x, y) => x < 0 || y < 0 || x >= LW || y >= LH ? 1 : L.t[y * LW + x];
    const ctr = (x, y) => ({ x: (x + .5) * TW, y: (y + .62) * TH });
    const r0 = L.rooms[0]; L.start = ctr(r0.x + (r0.w >> 1), r0.y + (r0.h >> 1));
    // salida: la sala más lejana
    const d0 = S.field(L, L.start), far = L.rooms.map(r => [d0[(r.y + (r.h >> 1)) * LW + r.x + (r.w >> 1)], r]).sort((a, b) => b[0] - a[0]);
    if (far[far.length - 1][0] < 0) return null;
    const end = arena ? L.rooms[1] : far[0][1]; L.end = end;
    L.stairs = { ...ctr(end.x + (end.w >> 1), arena ? end.y + 2 : end.y + (end.h >> 1)), open: !arena, arm: true };
    L.down = S.field(L, L.stairs);
    const used = new Set(), K = (x, y) => y * LW + x; const mark = p => { const x = p.x / TW | 0, y = p.y / TH | 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) used.add(K(x + i, y + j)); }; mark(L.start); mark(L.stairs);
    const inRoom = new Set(); L.rooms.forEach(r => { for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) inRoom.add(K(x, y)); });
    const spot = (r, f) => { for (let n = 0; n < 40; n++) { const x = rint(r.x, r.x + r.w - 1), y = rint(r.y, r.y + r.h - 1); if (!at(x, y) && !used.has(K(x, y)) && (!f || f(x, y))) { used.add(K(x, y)); return ctr(x, y); } } return null; };
    const byWall = (x, y) => at(x, y - 1) || at(x - 1, y) || at(x + 1, y), corner = (x, y) => (at(x - 1, y) || at(x + 1, y)) && (at(x, y - 1) || at(x, y + 1));
    // agua
    if (L.th.water) L.rooms.forEach(r => { if (Math.random() < L.th.water + .3) { const cx = r.x + rnd(1, r.w - 1), cy = r.y + rnd(1, r.h - 1), q = rnd(1.6, 3); for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) if (Math.hypot(x + .5 - cx, y + .5 - cy) < q) L.wet[K(x, y)] = 1; } });
    // braseros del jefe
    if (arena) for (const [x, y] of [[11, 9], [19, 9], [11, 15], [19, 15]]) { used.add(K(x, y)); const p = ctr(x, y); const b = { k: 'brasero', ...p, lit: !prac, brz: true }; L.props.push(b); L.cols.push(b); }
    // decorado
    L.rooms.forEach((r, i) => {
      const n = arena ? (i ? 5 : 2) : rint(2, 4);
      for (let j = 0; j < n; j++) {
        const k = pick(L.th.props), sol = L.th.solid.includes(k);
        const p = spot(r, sol ? (x, y) => { for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if (!inRoom.has(K(x + a, y + b)) || at(x + a, y + b)) return false; return true; } : (x, y) => byWall(x, y) && inRoom.has(K(x, y)));
        if (!p) continue; const o = { k, ...p, solid: sol, f: Math.random() * 9 }; if (k === 'cirios' || k === 'corazon') o.glow = L.th.glow || [1, .6, .25]; L.props.push(o); if (sol) L.cols.push(o);
      }
    });
    const others = L.rooms.filter(r => r !== r0), val = 1 + (floor - 1) * .28;
    if (prac) { finish(); return L; }
    // altares y sepulcros
    if (!L.boss) for (const [k, q] of [['altar', floor > 1 ? .45 : 0], ['sepulcro', .65]]) if (Math.random() < q) { const p = spot(pick(others), byWall); if (p) L.props.push({ k, ...p, use: k, f: 0 }); }
    // cabos de vela, mejor en rincones
    for (let i = 0; i < (L.boss ? 2 : 3 + (floor > 4 ? 1 : 0)); i++) { const p = spot(L.boss ? L.rooms[i] : others[i % others.length], corner) || spot(pick(others)); if (p) L.items.push({ k: 'cabo', ...p }); }
    if (!L.boss) {
      for (let i = 0; i < 4; i++) { const p = spot(pick(L.rooms)); if (p) for (let j = 0; j < 3; j++) L.items.push({ k: 'moneda', x: p.x + (j - 1) * 5, y: p.y + (j & 1) * 3 - 2, v: Math.round(rnd(2, 4) * val), f: j }); }
      for (let i = 0; i < 2; i++) { const p = spot(others[others.length - 1 - i], byWall) || spot(pick(others)); if (p) L.items.push({ k: 'cofre', ...p, v: Math.round(rnd(14, 22) * val) }); }
      const pool = POOLS[floor <= 10 ? floor : 7 + floor % 3], n = Math.min(12, 3 + Math.round(floor * .75));
      for (let i = 0; i < n; i++) { const k = pick(pool), r = pick(others), p = spot(r, k === 'mimico' ? byWall : null); if (!p) continue; if (k === 'craneo') { if (L.foes.some(f => f.k === k)) continue; for (let j = 0; j < 3; j++) L.foes.push({ k, x: p.x + (j - 1) * 8, y: p.y + (j & 1) * 5 - 2, grp: i }); } else L.foes.push({ k, ...p }); }
      const s = spot(end); if (s) L.foes.push({ k: 'acechador', ...s });
    } else { const p = ctr(15, 11); L.foes.push({ k: L.boss, x: p.x, y: p.y }); }
    finish(); return L;
    function finish() {
    L.seen = new Uint8Array(LW * LH); L.map = new Uint8Array(LW * LH * 4);
    for (let i = 0; i < LW * LH; i++) L.map[i * 4] = L.t[i] ? 255 : 0;
    L.cols.forEach(c => { if (c.k !== 'brasero') L.map[K(c.x / TW | 0, c.y / TH | 0) * 4] = 128; });
    paint(L);
    }
  }
  // distancia en baldosas a un punto (búsqueda en anchura)
  S.field = (L, p) => {
    const D = new Int16Array(LW * LH).fill(-1), q = [(p.y / TH | 0) * LW + (p.x / TW | 0)]; D[q[0]] = 0;
    for (let i = 0; i < q.length; i++) { const c = q[i], x = c % LW; for (const n of [x ? c - 1 : -1, x < LW - 1 ? c + 1 : -1, c - LW, c + LW]) if (n >= 0 && n < LW * LH && !L.t[n] && D[n] < 0) { D[n] = D[c] + 1; q.push(n); } }
    return D;
  };
  function paint(L) {
    const w = LW * TC, h = LH * TR, px = new Uint8Array(w * h * 4), th = L.th, fl = th.floor.map(hex), wall = hex(th.wall), top = hex(th.top), wc = th.wcol ? hex(th.wcol) : null;
    const put = (x, y, c, code, k = 1) => { const o = (y * w + x) * 4; px[o] = Math.min(255, c[0] * k); px[o + 1] = Math.min(255, c[1] * k); px[o + 2] = Math.min(255, c[2] * k); px[o + 3] = code; };
    const g = s => s.charCodeAt(0) - 31, T = (x, y) => x < 0 || y < 0 || x >= LW || y >= LH ? 1 : L.t[y * LW + x];
    for (let ty = 0; ty < LH; ty++) for (let tx = 0; tx < LW; tx++) {
      const wallT = T(tx, ty), face = wallT && !T(tx, ty + 1); let near = false;
      for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (!T(tx + i, ty + j)) near = true;
      const c = fl[(tx * 7 + ty * 13 + (tx * ty)) % fl.length], sh = .85 + rnd(.3), off = ty % 2 * 6;
      for (let y = 0; y < TR; y++) for (let x = 0; x < TC; x++) {
        const X = tx * TC + x, Y = ty * TR + y;
        if (face) {
          const s = th.face[Math.min(5, y * 6 / TR | 0)][X % 10], vein = th.veins && ((X * 3 + Y * 5 + (X >> 2) * (Y & 3)) % 17 === 0);
          if (vein) put(X, Y, [255, 80, 50], g(Math.random() < .5 ? '(' : ')') | EMIT); else put(X, Y, wall, s === ' ' ? 1 : g(s), (y === 0 ? 1.25 : .9) * (.88 + rnd(.24)));
        } else if (wallT) { if (!near) { put(X, Y, [0, 0, 0], 1); continue; }
          const eb = y === TR - 1 && !T(tx, ty + 1), et = y === 0 && !T(tx, ty - 1), el = x === 0 && !T(tx - 1, ty), er = x === TC - 1 && !T(tx + 1, ty);
          if (eb || et) put(X, Y, wall, g(et ? '=' : '_'), .9); else if (el || er) put(X, Y, wall, g('|'), .9); else put(X, Y, top, C_TOP);
        } else if (L.wet[ty * LW + tx]) put(X, Y, wc, C_WATER);
        else {
          const joint = y === TR - 1 || (x + off) % TC === 0; let code = C_FLOOR, k = sh * (.9 + rnd(.2));
          if (joint) { code = g(y === TR - 1 ? (rnd() < .82 ? '_' : ' ') : (rnd() < .8 ? '|' : ':')); k = .55; }
          if (T(tx, ty - 1) && y === 0) k *= .6;
          put(X, Y, c, code, k);
        }
      }
      if (!wallT && !L.wet[ty * LW + tx] && Math.random() < .3) {      // grietas, hierba, restos
        const grass = th === THEMES[0], str = pick(grass ? ['\\|/', 'vVv', '\\|//', 'wvw', '*'] : ['_/\\_', '~-.', 'x', '-=o', '.:.', '\\_', '%']), sx = tx * TC + rint(1, 8), sy = ty * TR + rint(1, 6);
        [...str].forEach((s, i) => put(sx + i, sy, grass ? [110, 170, 80] : th.floor.map(hex)[0], g(s), grass ? .9 : 1.45));
      }
    }
    L.px = px;
  }
  S.load = L => { GFX.setLevel(LW * TC, LH * TR, L.px); GFX.setMap(LW, LH, L.map); };
  return S;
})();
