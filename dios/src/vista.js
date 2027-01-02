// Vista 3D de la isla (Three.js). Solo lee la simulación; nunca la modifica.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const G = globalThis.DIOS, { N, DIA, A } = G, M = N + 1, C = (...a) => new THREE.Color(...a);
const O = new THREE.Object3D(), P = new THREE.Object3D(), Q = new THREE.Matrix4(), tinte = C();

class Vista {
  constructor(lienzo) {
    const r = this.r = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
    const e = this.e = new THREE.Scene(); e.fog = new THREE.Fog(0x9cc4cc, 90, 230); e.background = C(0x9cc4cc);
    this.cam = new THREE.PerspectiveCamera(42, 1, 0.5, 400); this.cam.position.set(0, 44, 56);
    const c = this.ctl = new OrbitControls(this.cam, lienzo); c.enableDamping = true; c.dampingFactor = 0.08; c.minDistance = 6; c.maxDistance = 120; c.maxPolarAngle = 1.42; c.target.set(0, 0, 3);
    this.sol = new THREE.DirectionalLight(0xffffff, 3); this.sol.castShadow = true; const s = this.sol.shadow; s.mapSize.set(2048, 2048); s.bias = -0.0006; s.normalBias = 0.05;
    Object.assign(s.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 10, far: 170 }); e.add(this.sol, this.sol.target);
    this.cielo = new THREE.HemisphereLight(0xcfe8f0, 0x5a5238, 1.2); e.add(this.cielo);
    const est = []; for (let i = 0; i < 700; i++) { const a = Math.random() * 6.28, h = Math.random() * 0.95 + 0.04, q = Math.sqrt(1 - h * h); est.push(Math.cos(a) * q * 210, h * 210, Math.sin(a) * q * 210); }
    this.estrellas = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(est, 3)), new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, fog: false })); e.add(this.estrellas);
    // Mar
    this.mar = new THREE.Mesh(new THREE.PlaneGeometry(460, 460, 92, 92).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x1d6f7c, roughness: 0.28, metalness: 0.1, transparent: true, opacity: 0.86, flatShading: true })); this.mar.receiveShadow = true; e.add(this.mar);
    // Terreno
    const g = new THREE.PlaneGeometry(N, N, N, N).rotateX(-Math.PI / 2); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(M * M * 3), 3));
    this.suelo = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95 })); this.suelo.receiveShadow = this.suelo.castShadow = true; e.add(this.suelo);
    const fondo = new THREE.Mesh(new THREE.PlaneGeometry(460, 460).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x2c6463, roughness: 0.95 })); fondo.position.y = -3.05; e.add(fondo);
    const ins = (geo, n, op, color = true) => { const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.85, flatShading: true }, op)), n); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; m.count = 0; if (color) m.setColorAt(0, C(1, 1, 1)); e.add(m); return m; };
    const bola = (x, y, z, r, d = 0) => new THREE.IcosahedronGeometry(r, d).translate(x, y, z), caja = (x, y, z, a, b, c) => new THREE.BoxGeometry(a, b, c).toNonIndexed().translate(x, y, z);
    this.mata = ins(mergeGeometries([bola(0, 0.35, 0, 0.55), bola(0.35, 0.25, 0.2, 0.36), bola(-0.32, 0.24, -0.18, 0.38)]), 400, {});
    this.baya = ins(mergeGeometries([[0.1, 0.9, 0.1], [0.5, 0.55, 0.3], [-0.45, 0.5, -0.3], [-0.25, 0.65, 0.42], [0.3, 0.62, -0.42], [0.66, 0.3, 0.05], [-0.68, 0.3, 0.02]].map(p => bola(...p, 0.11))), 400, { color: 0xe23d5b, emissive: 0x5a0a1c }, false);
    this.tronco = ins(new THREE.CylinderGeometry(0.13, 0.24, 1.8, 6).translate(0, 0.9, 0), 40, { color: 0x6d5138 }, false);
    this.copa = ins(mergeGeometries([bola(0, 2.3, 0, 0.9, 1), bola(0.6, 1.9, 0.2, 0.55, 1), bola(-0.55, 1.95, -0.2, 0.6, 1)]), 40, { emissive: 0xc88a10, emissiveIntensity: 0.75 });
    this.roca = ins(new THREE.DodecahedronGeometry(0.5), 90, { color: 0x8b8c86 }, false);
    const T = G.TOPE * 2 + 60;
    this.cuerpo = ins(new THREE.CylinderGeometry(0.13, 0.25, 0.62, 7).translate(0, 0.31, 0), T, {}); this.cabeza = ins(new THREE.IcosahedronGeometry(0.18, 1), T, {});
    this.pelo = ins(new THREE.SphereGeometry(0.2, 7, 4, 0, 6.3, 0, 1.5).rotateX(-0.35), T, {}); const miem = new THREE.BoxGeometry(0.1, 0.42, 0.1).translate(0, -0.19, 0); this.brazo = ins(miem, T * 2, {}); this.pierna = ins(miem, T * 2, {});
    this.lobo = ins(mergeGeometries([caja(0, 0.48, 0, 0.9, 0.3, 0.28), caja(0.58, 0.64, 0, 0.32, 0.26, 0.24), caja(0.8, 0.58, 0, 0.2, 0.12, 0.13), caja(-0.6, 0.56, 0, 0.36, 0.1, 0.1), ...[[0.33, 0.1], [0.33, -0.1], [-0.33, 0.1], [-0.33, -0.1]].map(p => caja(p[0], 0.18, p[1], 0.09, 0.36, 0.08)), caja(0.52, 0.82, 0.08, 0.08, 0.14, 0.06), caja(0.52, 0.82, -0.08, 0.08, 0.14, 0.06)]), 60, { color: 0x34383f }, false);
    // Tótems y hogueras
    this.totems = G.TRIBUS.map((t, k) => {
      const g = new THREE.Group(), mat = c => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.8 }), pon = (geo, c, x, y, z) => { const m = new THREE.Mesh(geo, mat(c)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
      pon(new THREE.CylinderGeometry(1.5, 1.8, 0.35, 9), 0x7d7a70, 0, 0.1, 0);
      for (let i = 0; i < 3; i++) { const y = 0.85 + i * 1.02; pon(k ? new THREE.CylinderGeometry(0.5 - i * 0.05, 0.56 - i * 0.05, 1, 6) : new THREE.BoxGeometry(1 - i * 0.12, 1, 0.9 - i * 0.1), i % 2 ? 0xd9ceb4 : t.color, 0, y, 0).rotation.y = k ? i * 0.5 : (i - 1) * 0.12; for (const s of [-1, 1]) pon(new THREE.BoxGeometry(0.16, 0.16, 0.12), 0x1c1a18, s * 0.2, y + 0.14, 0.48); }
      if (k) pon(new THREE.TorusGeometry(0.55, 0.13, 6, 14), 0xd9ceb4, 0, 4, 0); else for (const s of [-1, 1]) pon(new THREE.ConeGeometry(0.2, 1.1, 5), 0xd9ceb4, s * 0.55, 3.75, 0).rotation.z = -s * 0.7;
      const f = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.1, 6).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: 0xffa030 })); f.position.set(0, 0.1, 2.9); g.add(f); for (let i = 0; i < 7; i++) pon(new THREE.DodecahedronGeometry(0.2), 0x66645e, Math.cos(i * 0.9) * 0.6, 0.05, 2.9 + Math.sin(i * 0.9) * 0.6);
      const l = new THREE.PointLight(0xff9040, 0, 17, 1.6); l.position.set(0, 1.6, 2.9); g.add(l); e.add(g); return { g, f, l };
    });
    // Efectos
    this.NP = 900; this.part = []; this.pg = new THREE.BufferGeometry(); this.pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.NP * 3), 3)); this.pg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(this.NP * 3), 3));
    const pts = new THREE.Points(this.pg, new THREE.PointsMaterial({ size: 0.32, vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false })); pts.frustumCulled = false; e.add(pts);
    const ll = new Float32Array(1800); this.llg = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(ll, 3)); this.agua = new THREE.LineSegments(this.llg, new THREE.LineBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.55 })); this.agua.frustumCulled = false; e.add(this.agua); this.gotas = Array.from({ length: 300 }, () => [Math.sqrt(Math.random()) * 8, Math.random() * 6.28, Math.random()]);
    this.anim = []; this.destello = new THREE.PointLight(0xdfeaff, 0, 60, 1); e.add(this.destello);
    const aro = (c, o) => { const m = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(49 * 6), 3)), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, side: THREE.DoubleSide, depthTest: false })); const ix = []; for (let i = 0; i < 48; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); m.geometry.setIndex(ix); m.frustumCulled = false; m.visible = false; m.renderOrder = 5; e.add(m); return m; };
    this.cursor = aro(0xffe08a, 0.85); this.marca = aro(0xffffff, 0.9);
    this.medida(); addEventListener('resize', () => this.medida());
  }
  medida() { const w = innerWidth, h = innerHeight; this.r.setPixelRatio(Math.min(devicePixelRatio, 1.75)); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  poner(m) { this.m = m; this.terr = -1; this.anim.forEach(a => a.o && this.e.remove(a.o)); this.anim = []; this.part = []; }
  aro(o, x, y, R, g = 0.14) { const p = o.geometry.attributes.position; for (let i = 0; i <= 48; i++) { const a = i / 48 * 6.2832; for (let k = 0; k < 2; k++) { const q = R - k * g, X = x + Math.cos(a) * q, Y = y + Math.sin(a) * q; p.setXYZ(i * 2 + k, X - N / 2, Math.max(0, this.m.alt(X, Y)) + 0.1, Y - N / 2); } } p.needsUpdate = true; o.visible = true; }
  terreno() {
    const m = this.m, g = this.suelo.geometry, p = g.attributes.position, c = g.attributes.color; this.terr = m.terr;
    const arena = C(0xdcc38c), pasto = C(0x7fa650), prado = C(0x5c8b45), roca = C(0x8d8777), nieve = C(0xe6e4dc), hondo = C(0x2f6a69);
    for (let i = 0; i < M * M; i++) { const h = m.h[i]; p.setY(i, h); const v = ((i * 7919) % 97) / 97, t = h + (v - 0.5) * 0.35; if (t < 0) tinte.copy(arena).lerp(hondo, Math.min(1, -t / 1.4)); else if (t < 0.35) tinte.copy(arena); else if (t < 1.5) tinte.copy(pasto).lerp(prado, (t - 0.35) / 1.15); else if (t < 2.8) tinte.copy(prado).lerp(roca, (t - 1.5) / 1.3); else tinte.copy(roca).lerp(nieve, Math.min(1, (t - 2.8) / 1.2)); tinte.multiplyScalar(0.94 + v * 0.1); c.setXYZ(i, tinte.r, tinte.g, tinte.b); }
    p.needsUpdate = c.needsUpdate = true; g.computeBoundingSphere();
    this.totems.forEach((t, k) => { const q = m.totem[k]; t.g.position.set(q.x - N / 2, m.alt(q.x, q.y), q.y - N / 2); });
    const r = G.azar(m.sem + 5); let n = 0; for (let i = 0; i < 400 && n < 90; i++) { const x = r() * N, y = r() * N, h = m.alt(x, y), s = 0.4 + r() * 1.1; if (h < 1.5 && !(h > -0.2 && h < 0.15)) continue; O.position.set(x - N / 2, h, y - N / 2); O.rotation.set(r() * 3, r() * 3, 0); O.scale.set(s, s * 0.7, s); O.updateMatrix(); this.roca.setMatrixAt(n++, O.matrix); } this.roca.count = n; this.roca.instanceMatrix.needsUpdate = true;
  }
  // Punto de la isla bajo el ratón
  punto(mx, my) {
    const v = new THREE.Vector3(mx / innerWidth * 2 - 1, 1 - my / innerHeight * 2, 0.5).unproject(this.cam).sub(this.cam.position).normalize(), o = this.cam.position;
    for (let d = 1; d < 260; d += 0.25) { const x = o.x + v.x * d + N / 2, y = o.z + v.z * d + N / 2, z = o.y + v.y * d, dentro = x >= 0 && y >= 0 && x <= N && y <= N; if (dentro && z <= Math.max(0, this.m.alt(x, y))) return { x, y }; if (z < -3) return null; } return null;
  }
  persona(mx, my) { let b = null, d = 26; const v = new THREE.Vector3(); for (const a of this.m.gente) { v.set(a.x - N / 2, this.m.alt(a.x, a.y) + 0.5, a.y - N / 2).project(this.cam); if (v.z > 1) continue; const q = Math.hypot((v.x + 1) / 2 * innerWidth - mx, (1 - v.y) / 2 * innerHeight - my); if (q < d) { d = q; b = a; } } return b; }
  chispa(x, y, n, col, vel = 2, alto = 3, z = 0.5) { const c = C(col), h = Math.max(0, this.m.alt(x, y)) + z; for (let i = 0; i < n; i++) { if (this.part.length >= this.NP) this.part.shift(); const a = Math.random() * 6.28, v = Math.random() * vel; this.part.push({ x: x - N / 2, y: h, z: y - N / 2, u: Math.cos(a) * v, v: Math.random() * alto, w: Math.sin(a) * v, t: 0.5 + Math.random() * 0.7, c }); } }
  efecto(f) {
    const { x, y } = f, h = Math.max(0, this.m.alt(x, y));
    if (!f.milagro) { const q = { muerte: [8, 0xb9b4ac, 1, 2], golpe: [5, 0xff4030, 2, 2], oro: [14, 0xffd040, 2, 4], don: [6, 0xffe9a0, 1, 3], vida: [14, 0xffb8d0, 1.5, 3] }[f.k]; if (q) this.chispa(x, y, ...q); return; }
    const onda = (col, R, t = 0.9) => { const m = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: col, transparent: true, side: THREE.DoubleSide, depthWrite: false })); m.position.set(x - N / 2, h + 0.4, y - N / 2); this.meter(m, t, (k) => { m.scale.setScalar(0.2 + R * k); m.material.opacity = 1 - k; }); };
    if (f.k === 'premiar') { onda(0xffe08a, 2.5); this.chispa(x, y, 40, 0xffe08a, 2.5, 5); } else if (f.k === 'castigar') { onda(0xd0304a, 2.5); this.chispa(x, y, 30, 0xd0304a, 2.5, 2); } else if (f.k === 'rayo') this.rayo(x, y, h);
    else if (f.k === 'meteoro') { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1.5, 0), new THREE.MeshBasicMaterial({ color: 0xff8a30 })); this.meter(m, 0.5, k => { const q = 1 - k; m.position.set(x - N / 2 + q * 24, h + q * 46, y - N / 2 - q * 12); m.rotation.x += 0.3; this.chispa(m.position.x + N / 2, m.position.z + N / 2, 3, 0xffb050, 1, 1, m.position.y); }, () => { onda(0xff9040, 9, 1.1); this.chispa(x, y, 220, 0xff7a2a, 9, 12); this.chispa(x, y, 120, 0x5b5148, 6, 9); this.destello.position.set(x - N / 2, h + 6, y - N / 2); this.destello.intensity = 900; this.temblor = 1; }); }
    else if (f.k === 'alzar' || f.k === 'hundir') this.chispa(x, y, 5, f.k === 'alzar' ? 0xa58a5c : 0x8fd6e2, 3, 2); else onda({ peste: 0x8fc34a, lobos: 0x555c66, lluvia: 0x8fd0ff }[f.k] || 0xffe08a, f.k === 'lluvia' ? 8 : 3);
  }
  meter(o, t, f, fin) { this.e.add(o); this.anim.push({ o, t, d: 0, f, fin }); }
  rayo(x, y, h) {
    const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: 0xeaf2ff, transparent: true }); let a = new THREE.Vector3(x - N / 2, h, y - N / 2);
    for (let i = 0; i < 12; i++) { const b = new THREE.Vector3(x - N / 2 + (Math.random() - 0.5) * (1 + i * 0.5), h + (i + 1) * 3, y - N / 2 + (Math.random() - 0.5) * (1 + i * 0.5)), L = a.distanceTo(b), c = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.07, L, 5), mat); c.position.copy(a).add(b).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); g.add(c); a = b; }
    this.destello.position.set(x - N / 2, h + 5, y - N / 2); this.destello.intensity = 600; this.temblor = 0.4; this.chispa(x, y, 50, 0xdfeaff, 4, 6); this.meter(g, 0.35, k => { mat.opacity = Math.random() < 0.3 ? 0.3 : 1 - k * k; });
  }
  luz(t) {
    const f = (this.m.tick + t) % DIA / DIA, an = f / 0.66 * Math.PI, sol = Math.sin(an), dia = Math.max(0, Math.min(1, f > 0.66 ? (f - 0.96) * 12 : sol * 3)), bajo = f < 0.66 ? Math.pow(1 - Math.min(1, Math.max(0, sol)), 3) : 0;
    const d = f < 0.66 ? [Math.cos(an) * 70, 18 + sol * 62, 34] : [-30, 66, 26]; this.sol.position.set(...d); this.sol.color.set(0x8fb0ff).lerp(tinte.set(0xfff1da).lerp(C(0xff8d4a), bajo), dia); this.sol.intensity = 0.75 + dia * 2.2; this.cielo.intensity = 0.5 + dia * 0.85;
    const c = C(0x0c1830).lerp(C(0x9fcad2).lerp(C(0xe9a076), bajo * 0.8), dia); this.e.background.copy(c); this.e.fog.color.copy(c); this.estrellas.material.opacity = 1 - dia; this.estrellas.visible = dia < 0.95; this.mar.material.color.set(0x14394f).lerp(C(0x1f7f8a), dia); return dia;
  }
  cuadro(dt, al, cur) {
    const m = this.m, T = performance.now() / 1000; this.dt = dt; if (this.terr !== m.terr) this.terreno();
    const dia = this.luz(al); this.totems.forEach((t, k) => { const q = 1 + Math.sin(T * 9 + k) * 0.12 + Math.sin(T * 23) * 0.07; t.f.scale.set(1, q, 1); t.l.intensity = (1 - dia * 0.85) * 60 * q; });
    const mp = this.mar.geometry.attributes.position; for (let i = 0; i < mp.count; i++) { const x = mp.getX(i), z = mp.getZ(i); mp.setY(i, Math.sin(x * 0.35 + T) * 0.05 + Math.sin(z * 0.5 + T * 1.3) * 0.05 - 0.03); } mp.needsUpdate = true;
    // Plantas
    let n = 0, d = 0; const verde = C(0x3f7a3a), cult = C(0x9fb83c), oro = C(0xffc93a), seco = C(0x6b6a4a);
    for (const p of m.plantas) { O.position.set(p.x - N / 2, m.alt(p.x, p.y), p.y - N / 2); O.rotation.set(0, p.x * 9, 0); if (p.o) { if (d >= 40) continue; O.scale.setScalar(1); O.updateMatrix(); this.tronco.setMatrixAt(d, O.matrix); this.copa.setMatrixAt(d, O.matrix); this.copa.setColorAt(d++, tinte.copy(seco).lerp(oro, p.f)); continue; } if (n >= 400) continue; O.scale.setScalar(p.v ? 0.34 + p.f * 0.3 : 0.5 + p.f * 0.35); O.updateMatrix(); this.mata.setMatrixAt(n, O.matrix); this.mata.setColorAt(n, p.v ? cult : verde); P.position.copy(O.position); P.rotation.copy(O.rotation); P.scale.setScalar(p.f < 0.25 ? 0.001 : O.scale.x); P.updateMatrix(); this.baya.setMatrixAt(n++, P.matrix); }
    this.mata.count = this.baya.count = n; this.tronco.count = this.copa.count = d; for (const o of [this.mata, this.baya, this.tronco, this.copa]) this.listo(o);
    this.personas(al, T);
    n = 0; for (const l of m.lobos) { if (n >= 60) break; const x = l.px + (l.x - l.px) * al, y = l.py + (l.y - l.py) * al; O.position.set(x - N / 2, m.alt(x, y) + Math.abs(Math.sin(T * 12 + n)) * 0.08, y - N / 2); O.rotation.set(0, -l.rumbo, 0); O.scale.setScalar(1.1); O.updateMatrix(); this.lobo.setMatrixAt(n++, O.matrix); } this.lobo.count = n; this.listo(this.lobo);
    // Lluvia
    const la = this.llg.attributes.position; let k = 0; const nl = m.lluvias.length; if (nl) for (let i = 0; i < 300; i++) { const l = m.lluvias[i % nl], q = this.gotas[i], z = 14 * (1 - (q[2] + T * 1.5) % 1), x = l.x + Math.cos(q[1]) * q[0] - N / 2, y = l.y + Math.sin(q[1]) * q[0] - N / 2; la.setXYZ(k++, x, z, y); la.setXYZ(k++, x, z + 0.7, y); } this.llg.setDrawRange(0, k); la.needsUpdate = true;
    // Partículas y animaciones
    const pp = this.pg.attributes.position, pc = this.pg.attributes.color; this.part = this.part.filter(p => (p.t -= dt) > 0); this.part.forEach((p, i) => { p.v -= 7 * dt; p.x += p.u * dt; p.y += p.v * dt; p.z += p.w * dt; pp.setXYZ(i, p.x, p.y, p.z); pc.setXYZ(i, p.c.r, p.c.g, p.c.b); }); this.pg.setDrawRange(0, this.part.length); pp.needsUpdate = pc.needsUpdate = true;
    for (const a of this.anim.slice()) { a.d += dt; const q = Math.min(1, a.d / a.t); a.f(q); if (q >= 1) { this.e.remove(a.o); a.o.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); this.anim.splice(this.anim.indexOf(a), 1); a.fin?.(); } }
    this.destello.intensity *= Math.exp(-dt * 9);
    if (cur) { this.cursor.material.color.set(cur.c); this.aro(this.cursor, cur.x, cur.y, cur.R); } else this.cursor.visible = false;
    const s = this.sel; if (s && !s.muerto) { const x = s.px + (s.x - s.px) * al, y = s.py + (s.y - s.py) * al; this.aro(this.marca, x, y, 0.65, 0.09); if (this.seguir) { const v = new THREE.Vector3(x - N / 2, m.alt(x, y) + 0.6, y - N / 2).sub(this.ctl.target).multiplyScalar(1 - Math.exp(-dt * 5)); this.ctl.target.add(v); this.cam.position.add(v); } } else this.marca.visible = false;
    this.ctl.update(); const t = this.ctl.target; t.x = Math.max(-36, Math.min(36, t.x)); t.z = Math.max(-36, Math.min(36, t.z));
    let tx = 0; if (this.temblor > 0.01 && !this.quieto) { tx = (Math.random() - 0.5) * this.temblor; this.temblor *= Math.exp(-dt * 5); this.cam.position.y += tx; } this.r.render(this.e, this.cam); this.cam.position.y -= tx;
  }
  listo(o) { o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; }
  personas(al, T) {
    const m = this.m, piel = [0xe8b48c, 0xb97a50, 0x8a5434, 0xf0c8a4].map(c => C(c)), pel = [0x2b1d16, 0x6b3f20, 0x15151a, 0xa9712f].map(c => C(c)), tr = G.TRIBUS.map(t => C(t.color)), mal = C(0x8fc34a), blanco = C(0xd8d4cc); let n = 0;
    const pieza = (mesh, i, x, y, z, rx, rz, c) => { P.position.set(x, y, z); P.rotation.set(rx, 0, rz); P.scale.setScalar(1); P.updateMatrix(); Q.multiplyMatrices(O.matrix, P.matrix); mesh.setMatrixAt(i, Q); mesh.setColorAt(i, c); };
    for (const a of m.gente) {
      if (n >= this.cuerpo.instanceMatrix.count) break; const x = a.px + (a.x - a.px) * al, y = a.py + (a.y - a.py) * al, mov = a.act < 8, rez = a.act === A.REZAR, des = a.act === A.DESCANSAR, ata = a.act === A.ATACAR || a.act === A.TRAICION, come = a.act === A.COMER || a.act === A.DORADO, f = T * 11 + a.id, w = mov ? Math.sin(f) * 0.75 : 0;
      // Giro y postura suavizados para que el cambio de conducta no dé saltos
      const k = 1 - Math.exp(-this.dt * 10); a.gv = a.gv === undefined ? a.rumbo : a.gv + Math.atan2(Math.sin(a.rumbo - a.gv), Math.cos(a.rumbo - a.gv)) * k; a.zv = (a.zv || 0) + ((rez ? -0.2 : des ? -0.28 : 0) - (a.zv || 0)) * k;
      const e = (0.55 + 0.45 * Math.min(1, a.edad / 250)) * (0.86 + a.g.fuerza * 0.2) * 1.15; O.position.set(x - N / 2, Math.max(0, m.alt(x, y)) + a.zv * e + (mov ? Math.abs(Math.sin(f)) * 0.05 : 0), y - N / 2); O.rotation.set(0, Math.PI / 2 - a.gv, 0); O.scale.setScalar(e); O.updateMatrix();
      const ropa = tinte.copy(tr[a.t]).multiplyScalar(0.72 + (a.id % 7) * 0.07).clone(), cara = a.mal ? mal : piel[a.id % 4], pelo = a.edad > 1400 * a.g.vida ? blanco : pel[(a.id >> 2) % 4], inc = rez ? 0.25 + Math.sin(T * 2.5 + a.id) * 0.15 : ata ? 0.3 : 0;
      pieza(this.cuerpo, n, 0, 0.36, 0, inc, 0, ropa); pieza(this.cabeza, n, 0, 1.13, inc * 0.75, inc, 0, cara); pieza(this.pelo, n, 0, 1.16, inc * 0.75 - 0.02, inc, 0, pelo);
      const b = rez ? [-2.7, -2.7] : ata ? [-1.6 + Math.sin(T * 18 + a.id) * 0.9, 0.3] : come ? [-2 + Math.sin(T * 8 + a.id) * 0.3, -0.9] : a.act === A.COMPARTIR || a.act === A.AMAR ? [-1.4, -1.4] : a.act === A.PLANTAR ? [-0.9, -0.9] : [-w, w];
      pieza(this.brazo, n * 2, 0.21, 0.94, inc * 0.5, b[0], 0.12, cara); pieza(this.brazo, n * 2 + 1, -0.21, 0.94, inc * 0.5, b[1], -0.12, cara); const s = rez || des ? -1.35 : 0; pieza(this.pierna, n * 2, 0.09, 0.4, 0, s + w, 0, cara); pieza(this.pierna, n * 2 + 1, -0.09, 0.4, 0, s - w, 0, cara); n++;
    }
    this.cuerpo.count = this.cabeza.count = this.pelo.count = n; this.brazo.count = this.pierna.count = n * 2; for (const o of [this.cuerpo, this.cabeza, this.pelo, this.brazo, this.pierna]) this.listo(o);
  }
}
Vista.MOUSE = THREE.MOUSE; G.Vista = Vista;
