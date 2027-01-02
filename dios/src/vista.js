// Vista 3D de la isla (Three.js). Solo lee la simulación; nunca la modifica.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import * as Fig from './figuras.js';
const G = globalThis.DIOS, { N, DIA, A } = G, M = N + 1, C = (...a) => new THREE.Color(...a);
const O = new THREE.Object3D(), P = new THREE.Object3D(), Q = new THREE.Matrix4(), Cab = new THREE.Matrix4(), tinte = C();

class Vista {
  constructor(lienzo) {
    const r = this.r = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 0.95;
    const e = this.e = new THREE.Scene(); e.fog = new THREE.Fog(0x9cc4cc, 95, 230); e.background = C(0x9cc4cc);
    const pm = new THREE.PMREMGenerator(r); e.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
    this.cam = new THREE.PerspectiveCamera(42, 1, 0.5, 400); this.cam.position.set(0, 39, 50);
    const c = this.ctl = new OrbitControls(this.cam, lienzo); c.enableDamping = true; c.dampingFactor = 0.08; c.minDistance = 6; c.maxDistance = 120; c.maxPolarAngle = 1.42; c.target.set(0, 0, 3);
    this.sol = new THREE.DirectionalLight(0xffffff, 3); this.sol.castShadow = true; const s = this.sol.shadow; s.mapSize.set(2048, 2048); s.bias = -0.0006; s.normalBias = 0.05; s.radius = 3;
    Object.assign(s.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 10, far: 170 }); e.add(this.sol, this.sol.target);
    this.cielo = new THREE.HemisphereLight(0xcfe8f0, 0x5a5238, 1.2); e.add(this.cielo);
    const est = []; for (let i = 0; i < 700; i++) { const a = Math.random() * 6.28, h = Math.random() * 0.95 + 0.04, q = Math.sqrt(1 - h * h); est.push(Math.cos(a) * q * 210, h * 210, Math.sin(a) * q * 210); }
    this.estrellas = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(est, 3)), new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, fog: false })); e.add(this.estrellas);
    // Mar
    this.mar = new THREE.Mesh(new THREE.PlaneGeometry(460, 460, 92, 92).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x5fb8d8, roughness: 0.45, transparent: true, opacity: 0.8, envMapIntensity: 0.5 })); this.mar.receiveShadow = true; e.add(this.mar);
    // Terreno
    const g = new THREE.PlaneGeometry(N, N, N, N).rotateX(-Math.PI / 2); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(M * M * 3), 3));
    this.suelo = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, envMapIntensity: 0.6 })); this.suelo.receiveShadow = this.suelo.castShadow = true; e.add(this.suelo);
    const fondo = new THREE.Mesh(new THREE.PlaneGeometry(460, 460).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x4fa9c9, roughness: 1, envMapIntensity: 0.6 })); fondo.position.y = -3.05; e.add(fondo);
    const ins = (geo, n, op = {}) => { const m = new THREE.InstancedMesh(geo, op.basico ? new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }) : new THREE.MeshPhysicalMaterial(Object.assign({ vertexColors: true, roughness: 0.42, clearcoat: 0.45, clearcoatRoughness: 0.35 }, op)), n); m.castShadow = !op.basico; m.receiveShadow = !op.basico; m.frustumCulled = false; m.count = 0; m.setColorAt(0, C(1, 1, 1)); e.add(m); return m; };
    const mate = { roughness: 0.75, clearcoat: 0 }, T = G.TOPE * 2 + 60;
    this.mata = ins(Fig.mata(), 400, { roughness: 0.5, clearcoat: 0.25 }); this.baya = ins(Fig.bayas(), 400); this.tronco = ins(Fig.tronco(), 40, mate); this.copa = ins(Fig.copa(), 40, { emissive: 0xb87400, emissiveIntensity: 0.3 });
    this.roca = ins(Fig.piedra(), 90, mate); this.flor = ins(Fig.flor(), 260, mate); this.hierba = ins(Fig.hierba(), 420, mate); this.flor.castShadow = this.hierba.castShadow = false;
    this.capucha = G.TRIBUS.map((t, k) => ins(Fig.capucha(k, t.color), T)); this.cuerpo = G.TRIBUS.map((t, k) => ins(Fig.cuerpo(k, t.color), T));
    this.cabeza = ins(Fig.cabeza(), T, { clearcoat: 0.15, roughness: 0.55 }); this.pelo = ins(Fig.flequillo(), T, { clearcoat: 0.2, roughness: 0.55 }); this.manga = ins(Fig.manga(), T * 2); this.mano = ins(Fig.mano(), T * 2, { clearcoat: 0.15, roughness: 0.55 }); this.pie = ins(Fig.pie(), T * 2);
    this.gestos = Object.fromEntries(['abierto', 'feliz', 'cerrado', 'enojo'].map(k => [k, ins(Fig.gesto(k), T, { ...mate })])); for (const k in this.gestos) this.gestos[k].castShadow = false;
    this.fruta = ins(new THREE.SphereGeometry(0.13, 12, 9).setAttribute('color', new THREE.BufferAttribute(new Float32Array(130 * 3).fill(1), 3)), T); this.corazon = ins(Fig.corazon(), T, { basico: true }); this.lobo = ins(Fig.lobo(), 60);
    this.oficios = Object.fromEntries(Object.keys(G.OFICIOS).map(k => [k, ins(Fig.oficio(k), T, k === 'fe' ? { basico: true } : mate)]));
    this.duda = ins(Fig.duda(), T, mate);
    // Aldea
    this.trigal = ins(Fig.trigal(), 400, mate); this.arbol = ins(Fig.arbol(), 90, mate); this.mineral = ins(Fig.mineral(), 90, mate); this.saco = ins(Fig.saco(), T + 90, mate);
    this.casas = G.TRIBUS.map((t, k) => [1, 2, 3].map(n => ins(Fig.casa(k, t.color, n), 70, { roughness: 0.55, clearcoat: 0.25 }))); this.ventanas = [1, 2, 3].map(n => ins(Fig.ventana(n), 140, { basico: true }));
    // Nubes alrededor de la isla, luna y luciérnagas
    this.nube = ins(Fig.nube(), 14, { basico: true }); this.nube.material.fog = false; this.nubes = Array.from({ length: 14 }, (_, i) => [i * 0.449 + Math.random() * 0.2, 105 + Math.random() * 40, 2 + Math.random() * 22, 4 + Math.random() * 4]);
    this.luna = new THREE.Mesh(new THREE.SphereGeometry(8, 24, 18), new THREE.MeshBasicMaterial({ color: 0xffefc4, fog: false, toneMapped: false, transparent: true })); this.luna.position.set(-50, 62, -165); e.add(this.luna);
    const pun = document.createElement('canvas'); pun.width = pun.height = 32; const px = pun.getContext('2d'); px.fillStyle = '#fff'; px.arc(16, 16, 15, 0, 7); px.fill(); this.punto_ = new THREE.CanvasTexture(pun);
    this.lucg = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(80 * 3), 3)); this.luc = new THREE.Points(this.lucg, new THREE.PointsMaterial({ color: 0xfff3a0, size: 0.2, map: this.punto_, alphaTest: 0.01, transparent: true, depthWrite: false })); this.luc.frustumCulled = false; e.add(this.luc); this.lucs = Array.from({ length: 80 }, () => [Math.random() * N, Math.random() * N, Math.random() * 6.28]);
    // Tótems y hogueras
    this.totems = G.TRIBUS.map((t, k) => {
      const g = new THREE.Group(), m = new THREE.Mesh(Fig.totem(k, t.color), new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.42, clearcoat: 0.45, clearcoatRoughness: 0.35 })); m.castShadow = m.receiveShadow = true; g.add(m);
      const f = new THREE.Mesh(Fig.llama(), new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })); f.position.set(0, 0.06, 2.9); g.add(f); const l = new THREE.PointLight(0xffa060, 0, 17, 1.6); l.position.set(0, 1.7, 2.9); g.add(l); e.add(g); const extra = [[Fig.mercado(t.color), -4.2, 0.6, 0.5], [Fig.pozo(t.color), 3.9, 0.4, 0]].map(([geo, dx, dz, r]) => { const o = new THREE.Mesh(geo, m.material); o.castShadow = o.receiveShadow = true; o.rotation.y = r; o.visible = false; e.add(o); return { o, dx, dz }; }); return { g, f, l, extra };
    });
    // Efectos
    this.NP = 900; this.part = []; this.pg = new THREE.BufferGeometry(); this.pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.NP * 3), 3)); this.pg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(this.NP * 3), 3));
    const pts = new THREE.Points(this.pg, new THREE.PointsMaterial({ size: 0.34, map: this.punto_, alphaTest: 0.01, vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false })); pts.frustumCulled = false; e.add(pts);
    const ll = new Float32Array(1800); this.llg = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(ll, 3)); this.agua = new THREE.LineSegments(this.llg, new THREE.LineBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.55 })); this.agua.frustumCulled = false; e.add(this.agua); this.gotas = Array.from({ length: 300 }, () => [Math.sqrt(Math.random()) * 8, Math.random() * 6.28, Math.random()]);
    this.anim = []; this.destello = new THREE.PointLight(0xdfeaff, 0, 60, 1); e.add(this.destello);
    const aro = (c, o) => { const m = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(49 * 6), 3)), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, side: THREE.DoubleSide, depthTest: false })); const ix = []; for (let i = 0; i < 48; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); m.geometry.setIndex(ix); m.frustumCulled = false; m.visible = false; m.renderOrder = 5; e.add(m); return m; };
    this.cursor = aro(0xffe08a, 0.85); this.marca = aro(0xffffff, 0.9);
    this.medida(); addEventListener('resize', () => this.medida());
  }
  // Gráficos ligeros: menos resolución, sin sombras ni barniz
  ligero(si) { this.lig = si; this.r.shadowMap.enabled = !si; this.sol.castShadow = !si; this.e.traverse(o => { const q = o.material; if (!q) return; if (q.clearcoat !== undefined) { q.userData.barniz ??= q.clearcoat; q.clearcoat = si ? 0 : q.userData.barniz; } q.needsUpdate = true; }); this.medida(); }
  medida() { const w = innerWidth, h = innerHeight; this.r.setPixelRatio(this.lig ? Math.min(1, devicePixelRatio) : Math.min(devicePixelRatio, 1.75)); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  poner(m) { this.m = m; this.terr = -1; this.anim.forEach(a => a.o && this.e.remove(a.o)); this.anim = []; this.part = []; }
  aro(o, x, y, R, g = 0.14) { const p = o.geometry.attributes.position; for (let i = 0; i <= 48; i++) { const a = i / 48 * 6.2832; for (let k = 0; k < 2; k++) { const q = R - k * g, X = x + Math.cos(a) * q, Y = y + Math.sin(a) * q; p.setXYZ(i * 2 + k, X - N / 2, Math.max(0, this.m.alt(X, Y)) + 0.1, Y - N / 2); } } p.needsUpdate = true; o.visible = true; }
  terreno() {
    const m = this.m, g = this.suelo.geometry, p = g.attributes.position, c = g.attributes.color; this.terr = m.terr;
    const arena = C(0xf7ddb0), pasto = C(0x9ad67f), prado = C(0x74bd72), alto = C(0xb9c58f), nieve = C(0xfff6ec), espuma = C(0xe9fbff), hondo = C(0x4fa9c9);
    for (let i = 0; i < M * M; i++) { const h = m.h[i]; p.setY(i, h); const v = ((i * 7919) % 97) / 97, t = h + (v - 0.5) * 0.12; if (h < 0.02) tinte.copy(espuma).lerp(hondo, Math.min(1, (0.02 - h) / 0.5)); else if (t < 0.3) tinte.copy(arena); else if (t < 0.5) tinte.copy(arena).lerp(pasto, (t - 0.3) / 0.2); else if (t < 1.6) tinte.copy(pasto).lerp(prado, (t - 0.5) / 1.1); else if (t < 3) tinte.copy(prado).lerp(alto, (t - 1.6) / 1.4); else tinte.copy(alto).lerp(nieve, Math.min(1, (t - 3) / 1.2)); tinte.multiplyScalar(0.98 + v * 0.03); c.setXYZ(i, tinte.r, tinte.g, tinte.b); }
    p.needsUpdate = c.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
    this.totems.forEach((t, k) => { const q = m.totem[k]; t.g.position.set(q.x - N / 2, m.alt(q.x, q.y), q.y - N / 2); for (const x of t.extra) x.o.position.set(q.x + x.dx - N / 2, m.alt(q.x + x.dx, q.y + x.dz), q.y + x.dz - N / 2); });
    const r = G.azar(m.sem + 5); let n = 0; for (let i = 0; i < 400 && n < 90; i++) { const x = r() * N, y = r() * N, h = m.alt(x, y), s = 0.4 + r() * 1.1; if (h < 1.5 && !(h > -0.2 && h < 0.15)) continue; O.position.set(x - N / 2, h, y - N / 2); O.rotation.set(r() * 3, r() * 3, 0); O.scale.set(s, s * 0.7, s); O.updateMatrix(); this.roca.setColorAt(n, C(0xb9b0bb)); this.roca.setMatrixAt(n++, O.matrix); } this.roca.count = n; this.listo(this.roca);
    let nf = 0, nh = 0; const pet = [0xffffff, 0xffe07a, 0xffb3cb, 0xcdbcff].map(c => C(c)), brizna = C(0x69b568); for (let i = 0; i < 2600 && (nf < 260 || nh < 420); i++) { const x = r() * N, y = r() * N, h = m.alt(x, y), q = r(); if (h < 0.5 || h > 3) continue; O.position.set(x - N / 2, h, y - N / 2); O.rotation.set(0, r() * 6, 0); O.scale.setScalar(0.9 + r() * 0.6); O.updateMatrix(); if (q < 0.38 && nf < 260) { this.flor.setColorAt(nf, pet[r() * 4 | 0]); this.flor.setMatrixAt(nf++, O.matrix); } else if (nh < 420) { this.hierba.setColorAt(nh, brizna); this.hierba.setMatrixAt(nh++, O.matrix); } } this.flor.count = nf; this.hierba.count = nh; this.listo(this.flor); this.listo(this.hierba);
  }
  // Punto de la isla bajo el ratón
  punto(mx, my) {
    const v = new THREE.Vector3(mx / innerWidth * 2 - 1, 1 - my / innerHeight * 2, 0.5).unproject(this.cam).sub(this.cam.position).normalize(), o = this.cam.position;
    for (let d = 1; d < 260; d += 0.25) { const x = o.x + v.x * d + N / 2, y = o.z + v.z * d + N / 2, z = o.y + v.y * d, dentro = x >= 0 && y >= 0 && x <= N && y <= N; if (dentro && z <= Math.max(0, this.m.alt(x, y))) return { x, y }; if (z < -3) return null; } return null;
  }
  persona(mx, my) { let b = null, d = 26; const v = new THREE.Vector3(); for (const a of this.m.gente) { v.set((a.vx ?? a.x) - N / 2, this.m.alt(a.x, a.y) + 0.7, (a.vy ?? a.y) - N / 2).project(this.cam); if (v.z > 1) continue; const q = Math.hypot((v.x + 1) / 2 * innerWidth - mx, (1 - v.y) / 2 * innerHeight - my); if (q < d) { d = q; b = a; } } return b; }
  chispa(x, y, n, col, vel = 2, alto = 3, z = 0.5) { const c = C(col), h = Math.max(0, this.m.alt(x, y)) + z; for (let i = 0; i < n; i++) { if (this.part.length >= this.NP) this.part.shift(); const a = Math.random() * 6.28, v = Math.random() * vel; this.part.push({ x: x - N / 2, y: h, z: y - N / 2, u: Math.cos(a) * v, v: Math.random() * alto, w: Math.sin(a) * v, t: 0.5 + Math.random() * 0.7, c }); } }
  efecto(f) {
    const { x, y } = f, h = Math.max(0, this.m.alt(x, y));
    if (!f.milagro) { const q = { muerte: [8, 0xb9b4ac, 1, 2], golpe: [5, 0xff4030, 2, 2], oro: [14, 0xffd040, 2, 4], don: [6, 0xffe9a0, 1, 3], vida: [14, 0xffb8d0, 1.5, 3], epoca: [160, 0xffd36b, 7, 14] }[f.k]; if (q) this.chispa(x, y, ...q); return; }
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
    const d = f < 0.66 ? [Math.cos(an) * 70, 18 + sol * 62, 34] : [-30, 66, 26]; this.sol.position.set(...d); this.sol.color.set(0x8fb0ff).lerp(tinte.set(0xfff1da).lerp(C(0xff9f6a), bajo), dia); this.sol.intensity = 0.7 + dia * 1.5; this.cielo.intensity = 0.55 + dia * 0.35; this.e.environmentIntensity = 0.3 + dia * 0.2; this.cielo.color.set(0xa79cff).lerp(C(0xffffff), dia); this.cielo.groundColor.set(0x6a4a70).lerp(C(0xe8c9a8), dia); this.luna.material.opacity = 1 - dia; this.luna.visible = dia < 0.95; this.luc.material.opacity = 1 - dia; this.luc.visible = dia < 0.95; this.noct = 1 - dia;
    const c = C(0x4b3f7a).lerp(C(0xa9dff7).lerp(C(0xffbfa2), bajo * 0.85), dia); this.e.background.copy(c); this.e.fog.color.copy(c); this.estrellas.material.opacity = 1 - dia; this.estrellas.visible = dia < 0.95; this.mar.material.color.set(0x5a68c0).lerp(C(0x62c3e2), dia); return dia;
  }
  cuadro(dt, al, cur) {
    const m = this.m, T = performance.now() / 1000; this.dt = dt; if (this.terr !== m.terr) this.terreno();
    const dia = this.luz(al); this.totems.forEach((t, k) => { const q = 1 + Math.sin(T * 9 + k) * 0.12 + Math.sin(T * 23) * 0.07; t.f.scale.set(2 - q, q, 2 - q); t.l.intensity = (1 - dia * 0.85) * 60 * q; });
    const mp = this.mar.geometry.attributes.position; for (let i = 0; i < mp.count; i++) { const x = mp.getX(i), z = mp.getZ(i); mp.setY(i, Math.sin(x * 0.35 + T) * 0.05 + Math.sin(z * 0.5 + T * 1.3) * 0.05 - 0.03); } mp.needsUpdate = true;
    const nb = tinte.set(0x8f84c4).lerp(C(0xffffff), dia).clone(); this.nubes.forEach((v, i) => { const a = v[0] + T * 0.004; O.position.set(Math.cos(a) * v[1], v[2], Math.sin(a) * v[1]); O.rotation.set(0, Math.PI / 2 * 3 - a, 0); O.scale.setScalar(v[3]); O.updateMatrix(); this.nube.setMatrixAt(i, O.matrix); this.nube.setColorAt(i, nb); }); this.nube.count = 14; this.listo(this.nube);
    if (this.luc.visible) { const lp = this.lucg.attributes.position; this.lucs.forEach((l, i) => { const x = l[0] + Math.sin(T * 0.4 + l[2]) * 1.5, y = l[1] + Math.cos(T * 0.3 + l[2] * 2) * 1.5, h = m.alt(x, y); lp.setXYZ(i, x - N / 2, h > 0.1 ? h + 1 + Math.sin(T + l[2] * 3) * 0.5 : -9, y - N / 2); }); lp.needsUpdate = true; }
    // Plantas
    let n = 0, d = 0, tg = 0; const maduro = C(0xffc94d), tierno = C(0xbfe07a), verde = C(0x4fa876), oro = C(0xffc53d), seco = C(0xb79a78), cafe = C(0x94705f), rosa = C(0xff6f91);
    for (const p of m.plantas) { O.position.set(p.x - N / 2, m.alt(p.x, p.y), p.y - N / 2); O.rotation.set(0, Math.sin(p.x * 9) * 0.7, p.o ? 0 : Math.sin(T * 1.3 + p.x) * 0.03); if (p.o) { if (d >= 40) continue; O.scale.setScalar(1); O.updateMatrix(); this.tronco.setMatrixAt(d, O.matrix); this.tronco.setColorAt(d, cafe); this.copa.setMatrixAt(d, O.matrix); this.copa.setColorAt(d++, tinte.copy(seco).lerp(oro, p.f)); continue; } if (p.v) { if (tg >= 400) continue; O.scale.setScalar(0.35 + p.f * 0.75); O.updateMatrix(); this.trigal.setMatrixAt(tg, O.matrix); this.trigal.setColorAt(tg++, tinte.copy(tierno).lerp(maduro, p.f)); continue; } if (n >= 400) continue; O.scale.setScalar(0.5 + p.f * 0.35); O.updateMatrix(); this.mata.setMatrixAt(n, O.matrix); this.mata.setColorAt(n, verde); P.position.copy(O.position); P.rotation.copy(O.rotation); P.scale.setScalar(p.f < 0.25 ? 0.001 : O.scale.x); P.updateMatrix(); this.baya.setColorAt(n, rosa); this.baya.setMatrixAt(n++, P.matrix); }
    this.mata.count = this.baya.count = n; this.tronco.count = this.copa.count = d; this.trigal.count = tg; for (const o of [this.mata, this.baya, this.tronco, this.copa, this.trigal]) this.listo(o);
    this.aldea(T);
    this.personas(al, T);
    n = 0; for (const l of m.lobos) { if (n >= 60) break; const x = l.px + (l.x - l.px) * al, y = l.py + (l.y - l.py) * al; O.position.set(x - N / 2, m.alt(x, y) + Math.abs(Math.sin(T * 12 + n)) * 0.14, y - N / 2); O.rotation.set(0, -l.rumbo, Math.sin(T * 12 + n) * 0.08); O.scale.setScalar(1.15); O.updateMatrix(); this.lobo.setColorAt(n, C(1, 1, 1)); this.lobo.setMatrixAt(n++, O.matrix); } this.lobo.count = n; this.listo(this.lobo);
    // Lluvia
    const la = this.llg.attributes.position; let k = 0; const nl = m.lluvias.length; if (nl) for (let i = 0; i < 300; i++) { const l = m.lluvias[i % nl], q = this.gotas[i], z = 14 * (1 - (q[2] + T * 1.5) % 1), x = l.x + Math.cos(q[1]) * q[0] - N / 2, y = l.y + Math.sin(q[1]) * q[0] - N / 2; la.setXYZ(k++, x, z, y); la.setXYZ(k++, x, z + 0.7, y); } this.llg.setDrawRange(0, k); la.needsUpdate = true;
    // Partículas y animaciones
    const pp = this.pg.attributes.position, pc = this.pg.attributes.color; this.part = this.part.filter(p => (p.t -= dt) > 0); this.part.forEach((p, i) => { p.v -= 7 * dt; p.x += p.u * dt; p.y += p.v * dt; p.z += p.w * dt; pp.setXYZ(i, p.x, p.y, p.z); pc.setXYZ(i, p.c.r, p.c.g, p.c.b); }); this.pg.setDrawRange(0, this.part.length); pp.needsUpdate = pc.needsUpdate = true;
    for (const a of this.anim.slice()) { a.d += dt; const q = Math.min(1, a.d / a.t); a.f(q); if (q >= 1) { this.e.remove(a.o); a.o.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); this.anim.splice(this.anim.indexOf(a), 1); a.fin?.(); } }
    this.destello.intensity *= Math.exp(-dt * 9);
    if (cur) { this.cursor.material.color.set(cur.c); this.aro(this.cursor, cur.x, cur.y, cur.R); } else this.cursor.visible = false;
    const s = this.sel; if (s && !s.muerto) { const x = s.vx ?? s.x, y = s.vy ?? s.y; this.aro(this.marca, x, y, 0.65, 0.09); if (this.seguir) { const v = new THREE.Vector3(x - N / 2, m.alt(x, y) + 0.6, y - N / 2).sub(this.ctl.target).multiplyScalar(1 - Math.exp(-dt * 5)); this.ctl.target.add(v); this.cam.position.add(v); } } else this.marca.visible = false;
    this.ctl.update(); const t = this.ctl.target; t.x = Math.max(-36, Math.min(36, t.x)); t.z = Math.max(-36, Math.min(36, t.z));
    let tx = 0; if (this.temblor > 0.01 && !this.quieto) { tx = (Math.random() - 0.5) * this.temblor; this.temblor *= Math.exp(-dt * 5); this.cam.position.y += tx; } this.r.render(this.e, this.cam); this.cam.position.y -= tx;
  }
  // Árboles, piedra, casas y lo que quedó tirado por el suelo
  aldea(T) {
    const m = this.m, blanco = C(0xffffff), luz = C(0x8fb6c9).lerp(C(0xffdf80), this.noct || 0), pon = (o, c) => { o.count = c; this.listo(o); }; let a = 0, p = 0;
    for (const q of m.nodos) { const s = 0.62 + q.n * 0.13, ar = q.k === 'madera'; O.position.set(q.x - N / 2, m.alt(q.x, q.y), q.y - N / 2); O.rotation.set(0, Math.sin(q.x * 7) * 0.7, ar ? Math.sin(T * 1.1 + q.x) * 0.02 : 0); O.scale.setScalar(s * (ar ? 1.15 : 0.95)); O.updateMatrix(); const M0 = ar ? this.arbol : this.mineral, i = ar ? a++ : p++; if (i >= 90) continue; M0.setMatrixAt(i, O.matrix); M0.setColorAt(i, blanco); }
    pon(this.arbol, Math.min(90, a)); pon(this.mineral, Math.min(90, p)); const nc = [[0, 0, 0], [0, 0, 0]], nv = [0, 0, 0];
    for (const c of m.casas) { const k = c.n - 1, i = nc[c.t][k]; if (i >= 70) continue; nc[c.t][k]++; c.sale = Math.min(1, (c.sale ?? 1) + this.dt * 2); O.position.set(c.x - N / 2, m.alt(c.x, c.y) - 0.04, c.y - N / 2); O.rotation.set(0, Math.sin(c.x * 5) * 0.5, 0); O.scale.setScalar(1.12); O.updateMatrix(); this.casas[c.t][k].setMatrixAt(i, O.matrix); this.casas[c.t][k].setColorAt(i, blanco); this.ventanas[k].setMatrixAt(nv[k], O.matrix); this.ventanas[k].setColorAt(nv[k]++, c.hab === 0 ? C(0x6b6480) : luz); }
    for (let t = 0; t < 2; t++) { for (let k = 0; k < 3; k++) pon(this.casas[t][k], nc[t][k]); this.totems[t].extra.forEach((x, i) => { x.o.visible = m.epoca[t] >= 3 + i; }); } this.ventanas.forEach((v, k) => pon(v, nv[k]));
    this.ns = 0; for (const q of m.suelto) { O.position.set(q.x - N / 2, Math.max(0, m.alt(q.x, q.y)), q.y - N / 2); O.rotation.set(0, q.x * 5, 0.25); O.scale.setScalar(1); O.updateMatrix(); this.saco.setMatrixAt(this.ns, O.matrix); this.saco.setColorAt(this.ns++, blanco); }
  }
  // Punto de la pantalla sobre una persona o un lugar; null si queda detrás de la cámara
  pantalla(x, y, alto) { const v = this.v3 || (this.v3 = new THREE.Vector3()); v.set(x - N / 2, Math.max(0, this.m.alt(x, y)) + alto, y - N / 2); const d = v.distanceTo(this.cam.position); v.project(this.cam); return v.z > 1 || Math.abs(v.x) > 1 || Math.abs(v.y) > 1 ? null : { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight, d }; }
  acercar(a) { const t = this.ctl.target, d = this.cam.position.distanceTo(t), x = (a.vx ?? a.x) - N / 2, z = (a.vy ?? a.y) - N / 2, q = this.cam.position.clone().sub(t).multiplyScalar(Math.min(1, 15 / d)); t.set(x, this.m.alt(a.x, a.y) + 0.6, z); this.cam.position.copy(t).add(q); }
  listo(o) { o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; }
  personas(al, T) {
    const m = this.m, piel = [0xffdcc2, 0xc98a5f, 0x8f5b3e, 0xf3c49c].map(c => C(c)), pel = [0x6b3d28, 0x2b1c1c, 0xe0a24f, 0xb5532e, 0x4b3a6a].map(c => C(c)), tr = G.TRIBUS.map(t => C(t.color)), mal = C(0xa9d48a), cana = C(0xeeeaf2), rosa = C(0xff6f91), oro = C(0xffc53d), k = 1 - Math.exp(-this.dt * 10), g = m.gente;
    const no = {}; for (const o in this.oficios) no[o] = 0; const nt = [0, 0], ng = { abierto: 0, feliz: 0, cerrado: 0, enojo: 0 }; let n = 0, nf = 0, nc = 0, nd = 0;
    const pieza = (mesh, i, M0, x, y, z, rx, rz, c, e = 1) => { P.position.set(x, y, z); P.rotation.set(rx, 0, rz); P.scale.setScalar(e); P.updateMatrix(); Q.multiplyMatrices(M0, P.matrix); mesh.setMatrixAt(i, Q); mesh.setColorAt(i, c); };
    // Con cabezas tan grandes, los que están muy juntos se apartan un poco. Solo en la imagen.
    for (const a of g) { a.bx = a.px + (a.x - a.px) * al; a.by = a.py + (a.y - a.py) * al; a.sx = a.sx || 0; a.sy = a.sy || 0; a.ex = a.ey = 0; }
    for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) { const a = g[i], b = g[j]; let dx = a.bx + a.sx - b.bx - b.sx, dy = a.by + a.sy - b.by - b.sy, d = dx * dx + dy * dy; if (d > 0.72) continue; if (d < 1e-4) { dx = Math.cos(a.id); dy = Math.sin(a.id); d = 1; } d = Math.sqrt(d); const q = (0.85 - Math.min(0.85, d)) * 0.5 / d; a.ex += dx * q; a.ey += dy * q; b.ex -= dx * q; b.ey -= dy * q; }
    for (const a of g) {
      if (n >= this.cabeza.instanceMatrix.count) break; const c = a.act, mov = c < 8, rez = c === A.REZAR, des = c === A.DESCANSAR, ata = c === A.ATACAR || c === A.TRAICION, come = c === A.COMER || c === A.DORADO, don = c === A.COMPARTIR || c >= A.INTERCAMBIAR, am = c === A.AMAR, f = T * 11 + a.id, w = mov ? Math.sin(f) : 0;
      a.sx = (a.sx + a.ex * k) * (1 - 0.1 * k); a.sy = (a.sy + a.ey * k) * (1 - 0.1 * k); const sl = Math.hypot(a.sx, a.sy); if (sl > 1.2) { a.sx *= 1.2 / sl; a.sy *= 1.2 / sl; } let x = a.bx + a.sx, y = a.by + a.sy; for (const c of m.casas) { const dx = x - c.x, dy = y - c.y, q = dx * dx + dy * dy; if (q < 2.6) { const h = Math.sqrt(q) || 1e-3, f = (1.61 - h) / h; x += (q < 1e-4 ? 1 : dx) * f; y += dy * f; } } if (m.alt(x, y) < 0.05) { a.sx = a.sy = 0; x = a.bx; y = a.by; } a.vx = x; a.vy = y;
      // Giro y postura suavizados para que el cambio de conducta no dé saltos
      a.gv = a.gv === undefined ? a.rumbo : a.gv + Math.atan2(Math.sin(a.rumbo - a.gv), Math.cos(a.rumbo - a.gv)) * k; a.sen = (a.sen || 0) + ((rez || des ? 1 : 0) - (a.sen || 0)) * k;
      const e = (0.55 + 0.45 * Math.min(1, a.edad / 250)) * (0.86 + a.g.fuerza * 0.2) * 1.04, resp = Math.sin(T * 2.4 + a.id) * 0.015; O.position.set(x - N / 2, Math.max(0, m.alt(x, y)) + (mov ? Math.abs(w) * 0.09 : am ? Math.abs(Math.sin(T * 7)) * 0.12 : 0) - a.sen * 0.1 * e, y - N / 2); O.rotation.set(0, Math.PI / 2 - a.gv, w * 0.1); O.scale.set(e * (1 - resp), e * (1 + resp), e * (1 - resp)); O.updateMatrix(); const R0 = O.matrix;
      const som = 0.9 + (a.id % 7) * 0.025, ropa = tinte.copy(tr[a.t]).multiplyScalar(som).clone(), luz = C(som, som, som), cara = a.mal ? mal : piel[a.id % 4], pelo = a.edad > 1400 * a.g.vida ? cana : pel[(a.id >> 2) % 5], inc = rez ? 0.12 + Math.sin(T * 2.5 + a.id) * 0.1 : des ? 0.14 + Math.sin(T * 1.5 + a.id) * 0.05 : ata ? 0.12 : 0;
      const q = nt[a.t]++; pieza(this.cuerpo[a.t], q, R0, 0, 0, 0, 0, 0, luz);
      P.position.set(0, 1.06, 0.02 + inc * 0.25); P.rotation.set(inc, 0, mov ? -w * 0.05 : come ? Math.sin(T * 9 + a.id) * 0.04 : des ? 0.12 : 0); P.scale.setScalar(1); P.updateMatrix(); Cab.multiplyMatrices(R0, P.matrix);
      pieza(this.capucha[a.t], q, Cab, 0, 0, 0, 0, 0, luz); pieza(this.cabeza, n, Cab, 0, 0, 0, 0, 0, cara); pieza(this.pelo, n, Cab, 0, 0, 0, 0, 0, pelo);
      if (a.oficio) pieza(this.oficios[a.oficio], no[a.oficio]++, Cab, 0, a.oficio === 'fe' ? Math.sin(T * 2 + a.id) * 0.03 : 0, 0, 0, 0, tinte.set(0xffffff));
      if (a.hereje) pieza(this.duda, nd++, Cab, 0, 1 + Math.sin(T * 1.8 + a.id) * 0.04, 0, 0, 0, tinte.set(0xffffff), 1.25);
      const ges = rez || des || a.mal ? 'cerrado' : ata ? 'enojo' : come || don || am || (a.edad < 250 && !(a.id % 3)) ? 'feliz' : 'abierto'; pieza(this.gestos[ges], ng[ges]++, Cab, 0, 0, 0, 0, 0, tinte.set(0xffffff));
      const b = rez ? [-1, -1, -0.34] : ata ? [-1.7 + Math.sin(T * 18 + a.id) * 0.9, 0.3, 0.3] : come ? [-1.45, -1.45, -0.45] : don || am ? [-1.4, -1.4, -0.06] : c === A.PLANTAR || c >= A.RECOLECTAR && c < A.INTERCAMBIAR ? [-0.9 + Math.sin(T * 10) * 0.3, -0.9 - Math.sin(T * 10) * 0.3, 0.1] : [-w * 0.8, w * 0.8, 0.42];
      for (let i = 0; i < 2; i++) { const s = i ? -1 : 1; pieza(this.manga, n * 2 + i, R0, s * 0.19, 0.56, 0.02, b[i], s * b[2], ropa); pieza(this.mano, n * 2 + i, R0, s * 0.19, 0.56, 0.02, b[i], s * b[2], cara); pieza(this.pie, n * 2 + i, R0, s * 0.13, 0.1 + a.sen * 0.07, a.sen * 0.24 + s * w * 0.15, a.sen * 1.4, 0, ropa); }
      const nb = m.sumaBolsa(a.bolsa); if (nb) pieza(this.saco, this.ns++, R0, 0, 0.32, -0.36, 0.1, 0, tinte.set(0xffffff), 0.85 + nb * 0.06);
      if (come || don) pieza(this.fruta, nf++, R0, 0, 0.64, 0.48 + (don ? 0.06 : 0), 0, 0, c === A.DORADO ? oro : rosa); if (am || c === A.COMPARTIR) pieza(this.corazon, nc++, R0, 0.1, 2 + Math.sin(T * 5 + a.id) * 0.08, 0, 0, Math.sin(T * 3) * 0.2, rosa, 1.5); n++;
    }
    const pon = (o, c) => { o.count = c; this.listo(o); }; for (let t = 0; t < 2; t++) { pon(this.capucha[t], nt[t]); pon(this.cuerpo[t], nt[t]); } for (const o of [this.cabeza, this.pelo]) pon(o, n); for (const o of [this.manga, this.mano, this.pie]) pon(o, n * 2); for (const k in ng) pon(this.gestos[k], ng[k]); for (const o in no) pon(this.oficios[o], no[o]); pon(this.fruta, nf); pon(this.duda, nd); pon(this.saco, this.ns); pon(this.corazon, nc);
  }
}
Vista.MOUSE = THREE.MOUSE; G.Vista = Vista;
