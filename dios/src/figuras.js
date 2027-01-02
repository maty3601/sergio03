// Figuras chibi: cada pieza es una sola malla con colores por vértice, para dibujar cientos a la vez.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const R = 0.5, PI = Math.PI, CREMA = 0xfff1e2, NEGRO = 0x24161c, RUBOR = 0xf58d8d;
// Prepara una pieza: color, escala, giro y posición
function z(g, c, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0]) {
  const o = new THREE.Object3D(); o.position.set(...p); o.scale.set(...s); o.rotation.set(...r); o.updateMatrix(); g.applyMatrix4(o.matrix); return color(g, c);
}
function color(g, c) { const k = new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) k.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; }
const une = L => mergeGeometries(L.flat(Infinity));
const bola = (r, n = 16) => new THREE.SphereGeometry(r, n, Math.ceil(n * 0.7)), caps = (r, h) => new THREE.CapsuleGeometry(r, h, 4, 10), cono = (r, h, n = 12) => new THREE.ConeGeometry(r, h, n), arco = (r, g) => new THREE.TorusGeometry(r, g, 5, 10, PI);
// Pega algo sobre la superficie de la cabeza, mirando hacia afuera
function cara(az, el, g, c, s = [1, 1, 1], q = R, giro = 0) { const d = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)), o = new THREE.Object3D(); o.position.copy(d).multiplyScalar(q); o.lookAt(d.multiplyScalar(5)); o.rotateZ(giro); o.scale.set(...s); o.updateMatrix(); g.applyMatrix4(o.matrix); return color(g, c); }
const torno = (p, n = 16, m = 18) => new THREE.LatheGeometry(new THREE.SplineCurve(p.map(a => new THREE.Vector2(...a))).getPoints(n), m);
const lados = f => [-1, 1].map(f).flat();

export function capucha(t, col) {
  const th = 0.98, Q = R * 1.14, zb = Math.cos(th) * Q - 0.02, rb = Math.sin(th) * Q, L = [z(new THREE.SphereGeometry(Q, 22, 13, 0, 2 * PI, th, PI - th).rotateX(PI / 2), col, [0, 0.02, -0.02]), z(new THREE.TorusGeometry(rb, 0.055, 6, 24), CREMA, [0, 0.02, zb])];
  if (t === 0) L.push(lados(s => [z(cono(0.19, 0.38), col, [s * 0.34, 0.55, -0.02], [1, 1, 0.6], [0, 0, -s * 0.42]), z(cono(0.11, 0.25), CREMA, [s * 0.335, 0.53, 0.07], [1, 1, 0.5], [0, 0, -s * 0.42])]));
  else {
    L.push(z(cono(0.25, 0.46), col, [0, 0.7, -0.12], [0.38, 1, 1], [-0.35, 0, 0]), lados(s => cara(s * 1.2, 0.42, bola(0.055, 8), NEGRO, [1, 1, 0.3], Q)));
    for (let i = -2; i <= 2; i++) { const a = i * 0.27, q = rb - 0.08; L.push(z(cono(0.062, 0.12, 4), 0xffffff, [Math.sin(a) * q, 0.02 + Math.cos(a) * q, zb + 0.045], [1, 1, 0.6], [0, 0, PI - a])); }
  }
  return une(L);
}
export function cuerpo(t, col) {
  const L = [z(torno([[0, 0], [0.27, 0], [0.31, 0.06], [0.3, 0.16], [0.24, 0.36], [0.17, 0.5], [0, 0.55]]), col, [0, 0.16, 0]), z(bola(0.17, 18), CREMA, [0, 0.38, 0.17], [0.95, 1.1, 0.78], [-0.25, 0, 0])];
  if (t === 0) L.push(z(bola(0.17, 12), col, [0.12, 0.42, -0.42], [0.95, 1.6, 0.95], [-0.7, 0, -0.4]), z(bola(0.125, 12), CREMA, [0.2, 0.6, -0.57], [0.95, 1.15, 0.95], [-0.7, 0, -0.4]));
  else L.push(z(cono(0.2, 0.42), col, [0, 0.34, -0.42], [0.4, 1, 1], [-1.9, 0, 0]), z(cono(0.13, 0.3), col, [0, 0.5, -0.56], [0.4, 1, 1], [-0.5, 0, 0]));
  return une(L);
}
export const cabeza = () => z(bola(R, 18), 0xffffff, [0, 0, 0], [1.04, 0.94, 1]);
export const flequillo = () => une([-0.62, -0.2, 0.22, 0.62].map(a => { const d = new THREE.Vector3(Math.sin(a) * 0.9, 0.8 - Math.abs(a) * 0.22, 0.72).normalize().multiplyScalar(R * 0.93); return z(bola(0.15, 12), 0xffffff, [d.x, d.y, d.z], [1, 0.8, 0.6]); }));
export const manga = () => z(caps(0.078, 0.14), 0xffffff, [0, -0.12, 0]), mano = () => z(bola(0.085, 10), 0xffffff, [0, -0.26, 0]), pie = () => z(caps(0.09, 0.06), 0xffffff);
// Expresiones: abiertos, felices, cerrados (rezo y descanso) y enojo
export function gesto(k) {
  const el = -0.1, az = 0.4, L = [lados(s => cara(s * 0.68, el - 0.22, bola(0.07, 10), RUBOR, [1.15, 0.7, 0.12], R * 1.005))], boca = (r, g, a, y) => cara(a, y, arco(r, g), NEGRO, [1, 1, 1], R, PI);
  if (k === 'abierto' || k === 'enojo') L.push(lados(s => [cara(s * az, el, bola(0.068, 12), NEGRO, [1, 1.25, 0.3], R), cara(s * az - 0.045, el + 0.07, bola(0.024, 8), 0xffffff, [1, 1, 0.4], R + 0.02)]));
  else L.push(lados(s => cara(s * az, el, arco(0.075, 0.018), NEGRO, [1, 1, 1], R, k === 'feliz' ? 0 : PI)));
  if (k === 'enojo') L.push(lados(s => cara(s * az, el + 0.24, new THREE.CapsuleGeometry(0.018, 0.13, 3, 6).rotateZ(PI / 2), NEGRO, [1, 1, 0.6], R, s * 0.45)), cara(0, el - 0.24, arco(0.045, 0.013), NEGRO));
  else if (k === 'feliz') L.push(cara(0, el - 0.24, bola(0.055, 10), 0xc24453, [1.1, 0.9, 0.2], R - 0.01)); else L.push(lados(s => boca(0.03, 0.011, s * 0.06, el - 0.19)));
  return une(L);
}
export const mata = () => une([[0, 0.36, 0, 0.46], [0.4, 0.25, 0.08, 0.33], [-0.4, 0.26, 0.05, 0.35], [0.12, 0.26, 0.33, 0.33], [-0.15, 0.62, -0.05, 0.3]].map(a => z(bola(a[3], 10), 0xffffff, a.slice(0, 3), [1, 0.92, 1])).concat(lados(s => z(bola(0.034, 6), NEGRO, [0.12 + s * 0.11, 0.28, 0.645]))));
export const bayas = () => une([[0.1, 0.62, 0.36], [0.47, 0.46, 0.33], [-0.42, 0.5, 0.32], [-0.1, 0.38, 0.6], [-0.1, 0.9, 0.15], [-0.35, 0.5, -0.32], [0.3, 0.5, -0.4], [0.68, 0.34, 0]].map(p => z(bola(0.1, 6), 0xffffff, p)));
export const tronco = () => z(new THREE.CylinderGeometry(0.14, 0.22, 1.2, 10), 0xffffff, [0, 0.55, 0]);
export const copa = () => une([[0, 1.65, 0, 0.72], [0.55, 1.4, 0.1, 0.46], [-0.55, 1.42, 0.1, 0.48], [0, 2.15, 0, 0.46]].map(a => z(bola(a[3], 18), 0xffffff, a.slice(0, 3))).concat([[0.35, 1.9, 0.62], [-0.52, 1.75, 0.5], [0.72, 1.45, 0.5], [0.3, 1.9, -0.6], [-0.5, 1.4, -0.4]].map(p => z(bola(0.11, 10), 0xff8a5c, p)), lados(s => [z(bola(0.05, 8), NEGRO, [s * 0.17, 1.6, 0.7], [1, 1.3, 0.5]), z(bola(0.06, 8), RUBOR, [s * 0.33, 1.47, 0.64], [1.1, 0.7, 0.4])]), [z(arco(0.05, 0.014), NEGRO, [0, 1.52, 0.72], [1, 1, 1], [0, 0, PI])]));
export function lobo() { // mira hacia +x, como el rumbo de la simulación
  const c = 0x8a8fb5, l = 0xf3f1f6, q = [0, 0.68, 0.18], e = (x, y, w) => [q[0] + x, q[1] + y, q[2] + w];
  return une([z(bola(0.3), c, [0, 0.34, -0.18], [0.95, 0.9, 1.25]), [[-0.14, 0.05], [0.14, 0.05], [-0.14, -0.4], [0.14, -0.4]].map(a => z(caps(0.078, 0.08), l, [a[0], 0.11, a[1]])), z(bola(0.38, 20), c, q, [1.05, 0.92, 0.95]), z(bola(0.17, 12), l, e(0, -0.11, 0.29), [1.1, 0.8, 0.8]), z(bola(0.05, 8), NEGRO, e(0, -0.05, 0.43), [1.2, 0.8, 0.7]),
    lados(s => [z(cono(0.14, 0.3), c, e(s * 0.24, 0.36, 0), [1, 1, 0.6], [0, 0, -s * 0.3]), z(bola(0.055, 8), NEGRO, e(s * 0.18, 0.04, 0.335), [1, 1.3, 0.4]), z(bola(0.019, 6), 0xffffff, e(s * 0.18 - 0.015, 0.075, 0.36)), z(caps(0.014, 0.09).rotateZ(PI / 2), NEGRO, e(s * 0.18, 0.15, 0.335), [1, 1, 1], [0, 0, s * 0.45])]), z(bola(0.14, 10), l, [0, 0.5, -0.62], [0.8, 1.5, 0.8], [-0.6, 0, 0])]).rotateY(PI / 2);
}
export function totem(t, col) {
  const L = [z(new THREE.CylinderGeometry(1.35, 1.6, 0.35, 28), 0xc4b6ae, [0, 0.08, 0])], B = (y, w, c, d) => { L.push(z(new THREE.CapsuleGeometry(w, 0.36, 8, 24), c, [0, y, 0], [1, 0.84, 0.92]), lados(s => [z(bola(0.075, 10), NEGRO, [s * 0.22, y + 0.04, w * 0.92 - 0.03], [1, d ? 0.25 : 1.25, 0.5]), z(bola(0.075, 10), RUBOR, [s * 0.37, y - 0.1, w * 0.92 - 0.13], [1.1, 0.65, 0.5])]), z(arco(0.065, 0.018), NEGRO, [0, y - 0.07, w * 0.92], [1, 1, 1], [0, 0, PI])); };
  B(0.86, 0.7, col, 1); B(1.82, 0.6, CREMA, 0); B(2.68, 0.52, col, 1);
  if (t === 0) L.push(lados(s => [z(cono(0.22, 0.5), col, [s * 0.32, 3.25, 0], [1, 1, 0.6], [0, 0, -s * 0.35]), z(cono(0.12, 0.32), CREMA, [s * 0.315, 3.22, 0.08], [1, 1, 0.5], [0, 0, -s * 0.35])])); else L.push(z(cono(0.32, 0.75), col, [0, 3.35, -0.08], [0.38, 1, 1], [-0.3, 0, 0]));
  for (let i = 0; i < 8; i++) L.push(z(bola(0.2, 10), 0xa59aa0, [Math.cos(i * PI / 4) * 0.6, 0.06, 2.9 + Math.sin(i * PI / 4) * 0.6], [1, 0.8, 1]));
  return une(L);
}
export const llama = () => { const f = (w, h, c, d) => z(torno([[0, 0], [w, 0.1 * h], [w * 0.9, 0.35 * h], [w * 0.35, 0.72 * h], [0, h]], 14, 16), c, [0, 0, d]); return une([f(0.42, 1.15, 0xff8a34, 0), f(0.3, 0.72, 0xffc55a, 0.16), lados(s => z(bola(0.042, 8), NEGRO, [s * 0.1, 0.26, 0.45]))]); };
export const flor = () => une([...Array(5)].map((_, i) => z(bola(0.055, 5), 0xffffff, [Math.cos(i * 1.257) * 0.075, 0.13, Math.sin(i * 1.257) * 0.075], [1, 0.5, 1])).concat([z(bola(0.045, 5), 0xffb52e, [0, 0.15, 0])]));
export const hierba = () => une([-1, 0, 1].map(j => z(cono(0.04, 0.26, 5), 0xffffff, [j * 0.07, 0.11, 0], [1, 1, 1], [0, 0, -j * 0.35])));
export const nube = () => une([[0, 0, 1], [1.1, -0.2, 0.75], [-1.1, -0.2, 0.8], [0.4, 0.5, 0.7]].map(a => z(bola(a[2], 12), 0xffffff, [a[0], a[1], 0])));
export const corazon = () => une([lados(s => z(bola(0.1, 10), 0xffffff, [s * 0.075, 0.04, 0], [1, 1, 0.6])), z(cono(0.155, 0.24), 0xffffff, [0, -0.1, 0], [1, 1, 0.5], [PI, 0, 0])]);
export const piedra = () => z(bola(0.5, 9), 0xffffff, [0, 0, 0], [1, 0.75, 0.9]);
// ---- Oficios: van sobre la capucha (o la cara), en el sistema de la cabeza
export function oficio(k) {
  const a = [0, 0, 0], L = [];
  if (k === 'cultivo') L.push(z(new THREE.CylinderGeometry(0.66, 0.74, 0.05, 24), 0xf3d68c), z(new THREE.SphereGeometry(0.4, 18, 8, 0, 2 * PI, 0, PI / 2), 0xf3d68c, [0, 0.01, 0], [1, 0.85, 1]), z(new THREE.TorusGeometry(0.4, 0.045, 6, 22).rotateX(PI / 2), 0xe5566f, [0, 0.06, 0]));
  if (k === 'construccion') L.push(z(new THREE.SphereGeometry(0.5, 20, 9, 0, 2 * PI, 0, PI / 2), 0xffd23f, [0, -0.08, 0], [1, 0.84, 1]), z(new THREE.CylinderGeometry(0.54, 0.56, 0.05, 22), 0xffd23f, [0, -0.07, 0.05]), z(caps(0.07, 0.42).rotateX(PI / 2), 0xfff3c4, [0, 0.32, 0], [1.1, 0.7, 1]));
  if (k === 'guardia') L.push(z(new THREE.SphereGeometry(0.5, 20, 9, 0, 2 * PI, 0, PI / 2), 0xc9cfdd, [0, -0.08, 0], [1, 0.82, 1]), z(new THREE.TorusGeometry(0.5, 0.05, 6, 24).rotateX(PI / 2), 0x8f97ad, [0, -0.07, 0]), [-0.28, -0.1, 0.1, 0.28].map(q => z(bola(0.13, 9), 0xe8415d, [0, 0.42 - q * q * 1.2, q], [0.6, 1.3, 1])));
  if (k === 'comercio') L.push(z(new THREE.CylinderGeometry(0.3, 0.38, 0.42, 20), 0x7b4bc4, [0, 0.16, 0]), z(new THREE.CylinderGeometry(0.4, 0.4, 0.08, 20), 0x5d35a0, [0, -0.03, 0]), z(new THREE.CylinderGeometry(0.13, 0.13, 0.05, 16).rotateX(PI / 2), 0xffcf4a, [0, 0.16, 0.36]));
  if (k === 'recoleccion') L.push(z(new THREE.CylinderGeometry(0.42, 0.53, 0.15, 24, 1, true), 0x3fae6a, [0, -0.06, 0]), lados(s => z(bola(0.13, 9), 0x66cf80, [0.1 + s * 0.09, 0.14, 0.42], [0.55, 1.35, 0.35], [-0.2, 0, -s * 0.55])));
  if (k === 'cuidados') for (let i = 0; i < 9; i++) { const q = i * 2 * PI / 9; L.push(z(bola(0.115, 9), [0xffffff, 0xff9fc2, 0xffe07a][i % 3], [Math.sin(q) * 0.48, -0.03, Math.cos(q) * 0.48]), z(bola(0.05, 6), 0xffb52e, [Math.sin(q) * 0.58, 0, Math.cos(q) * 0.58])); }
  if (k === 'fe') L.push(z(new THREE.TorusGeometry(0.36, 0.055, 8, 28).rotateX(PI / 2), 0xffd95a, [0, 0.52, 0.08]));
  if (k === 'robo') return une([lados(s => cara(s * 0.4, -0.08, bola(0.155, 14), 0x5b4b80, [1.3, 0.95, 0.1], R * 1.0)), cara(0, -0.08, bola(0.1, 10), 0x5b4b80, [1.3, 0.6, 0.12], R * 1.005)]);
  return une(L).rotateX(-0.12).translate(0, 0.44, -0.07);
}
// Nube de la duda, sobre la cabeza de quien dejó de creer
export const duda = () => une([[0, 0, 0.17], [0.19, -0.03, 0.13], [-0.19, -0.03, 0.13], [0.07, 0.1, 0.13]].map(a => z(bola(a[2], 10), 0x7a7396, [a[0], a[1], 0], [1, 0.85, 0.85])).concat(lados(s => [z(bola(0.026, 7), NEGRO, [s * 0.07, 0.01, 0.145], [1, 1.2, 0.5]), z(caps(0.01, 0.05).rotateZ(PI / 2), NEGRO, [s * 0.075, 0.065, 0.14], [1, 1, 1], [0, 0, s * 0.5])])));
// ---- Aldea
const ojitos = (x, y, w, k = 1) => lados(s => [z(bola(0.05 * k, 7), NEGRO, [x + s * 0.14 * k, y, w], [1, 1.25, 0.5]), z(bola(0.055 * k, 7), RUBOR, [x + s * 0.27 * k, y - 0.09 * k, w - 0.04 * k], [1.1, 0.65, 0.4])]);
export const trigal = () => une([[-0.22, -0.12, 0.1], [0.05, 0.14, 0], [0.25, -0.1, -0.12], [-0.05, -0.2, 0.05]].map(a => [z(new THREE.CylinderGeometry(0.022, 0.03, 0.7, 5), 0x9fd06a, [a[0], 0.35, a[1]], [1, 1, 1], [0, 0, a[2]]), z(bola(0.085, 7), 0xffffff, [a[0] - a[2] * 0.4, 0.78, a[1]], [0.9, 1.9, 0.9], [0, 0, a[2]]), z(cono(0.05, 0.34, 4), 0x8cc65c, [a[0] + 0.07, 0.22, a[1]], [1, 1, 0.4], [0, 0, -0.5])]));
export const arbol = () => une([z(new THREE.CylinderGeometry(0.13, 0.2, 1, 9), 0x94705f, [0, 0.45, 0]), [[0, 1.45, 0, 0.62], [0.45, 1.22, 0.1, 0.42], [-0.45, 1.25, 0.08, 0.44], [0.05, 1.95, 0, 0.42]].map((a, i) => z(bola(a[3], 12), i % 2 ? 0xffb9d2 : 0xffa6c5, a.slice(0, 3))), ojitos(0, 1.42, 0.6)]);
export const mineral = () => une([z(bola(0.48, 11), 0xa9a3bd, [0, 0.28, 0], [1.1, 0.85, 0.95]), z(bola(0.3, 9), 0x958fac, [0.46, 0.18, 0.1], [1, 0.85, 1]), [[-0.25, 0.68, -0.05, 0.3], [0.05, 0.78, -0.12, -0.1], [0.3, 0.6, -0.1, -0.5]].map(a => z(cono(0.1, 0.42, 5), 0x9be8f0, [a[0], a[1], a[2]], [1, 1, 1], [0, 0, a[3]])), ojitos(0, 0.33, 0.46, 0.9)]);
export const saco = () => une([z(bola(0.2, 10), 0xd9b183, [0, 0.17, 0], [1, 0.95, 0.85]), z(cono(0.11, 0.16, 8), 0xc79a69, [0, 0.4, 0], [1, 1, 1], [PI, 0, 0]), z(new THREE.TorusGeometry(0.065, 0.024, 5, 10).rotateX(PI / 2), 0xe5688a, [0, 0.34, 0])]);
// Casas: cuerpo crema y techo con orejas de zorro o aleta de tiburón. Crecen de nivel 1 a 3.
export function casa(t, col, n) {
  const k = [1, 1.18, 1.18][n - 1], alto = n === 3 ? 0.95 : 0, L = [z(new THREE.CylinderGeometry(0.82, 0.9, 0.95, 18), CREMA, [0, 0.45, 0]), z(new THREE.CylinderGeometry(0.98, 1.02, 0.12, 18), 0xb9abb6, [0, 0.04, 0])];
  if (n === 3) L.push(z(new THREE.CylinderGeometry(0.93, 0.93, 0.12, 18), col, [0, 0.95, 0]), z(new THREE.CylinderGeometry(0.72, 0.8, 0.9, 18), CREMA, [0, 1.4, 0]));
  L.push(z(new THREE.SphereGeometry(1.06, 22, 9, 0, 2 * PI, 0, PI / 2), col, [0, 0.88 + alto, 0], [1, 0.86, 1]), z(new THREE.TorusGeometry(1.03, 0.07, 6, 24).rotateX(PI / 2), CREMA, [0, 0.9 + alto, 0]));
  if (t === 0) L.push(lados(s => [z(cono(0.3, 0.62), col, [s * 0.55, 1.78 + alto, 0], [1, 1, 0.6], [0, 0, -s * 0.4]), z(cono(0.17, 0.4), CREMA, [s * 0.545, 1.75 + alto, 0.1], [1, 1, 0.5], [0, 0, -s * 0.4])])); else L.push(z(cono(0.42, 0.85), col, [0, 2 + alto, -0.1], [0.3, 1, 1], [-0.3, 0, 0]));
  L.push(ojitos(0, 1.28 + alto, 0.97, 1.3), z(new THREE.CapsuleGeometry(0.26, 0.28, 5, 14), 0x8a5f4d, [0, 0.3, 0.76], [1, 1, 0.8]), z(bola(0.04, 6), 0xffd36b, [0.13, 0.36, 0.95]));
  if (n > 1) L.push(z(new THREE.CylinderGeometry(0.12, 0.14, 0.6, 9), 0xb98a7a, [-0.55, 1.75 + alto, -0.45]), lados(s => [z(caps(0.13, 0.25).rotateZ(PI / 2), 0xb07c5e, [s * 0.62, 0.16, 0.85]), z(bola(0.1, 7), s < 0 ? 0xff9fbd : 0xffe07a, [s * 0.62, 0.34, 0.87])]));
  return une(L).scale(k, k, k);
}
export const ventana = n => { const k = [1, 1.18, 1.18][n - 1], L = [lados(s => z(bola(0.15, 10), 0xffffff, [s * 0.58, 0.55, 0.62], [0.9, 1, 0.5], [0, s * 0.75, 0]))]; if (n === 3) L.push(lados(s => z(bola(0.13, 10), 0xffffff, [s * 0.32, 1.42, 0.7], [0.9, 1, 0.4], [0, s * 0.4, 0]))); return une(L).scale(k, k, k); };
export function mercado(col) { const L = [z(new THREE.BoxGeometry(2.1, 0.75, 0.8), 0xc59672, [0, 0.38, 0]), lados(s => z(new THREE.CylinderGeometry(0.06, 0.06, 1.9, 7), 0x94705f, [s * 0.98, 0.95, -0.35]))]; for (let i = 0; i < 6; i++) L.push(z(caps(0.17, 0.95).rotateX(PI / 2), i % 2 ? CREMA : col, [-0.88 + i * 0.352, 1.85, 0.05], [1, 0.55, 1], [0.28, 0, 0])); [0xff6f91, 0xffd36b, 0xff6f91, 0x9be8f0, 0xffd36b].forEach((c, i) => L.push(z(bola(0.16, 9), c, [-0.72 + i * 0.36, 0.86, 0.1]))); return une([L, ojitos(0, 0.45, 0.42, 1.2)]); }
export const pozo = col => une([z(new THREE.CylinderGeometry(0.62, 0.68, 0.6, 16), 0xb4aabf, [0, 0.3, 0]), z(new THREE.CylinderGeometry(0.48, 0.48, 0.04, 16), 0x62c3e2, [0, 0.6, 0]), lados(s => z(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 7), 0x94705f, [s * 0.58, 0.95, 0])), z(cono(0.95, 0.6, 16), col, [0, 1.85, 0]), ojitos(0, 0.34, 0.66, 1.1)]);
