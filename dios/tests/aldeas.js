// Comprueba las reglas de la aldea y que los mundos antiguos sigan abriendo. uso: node tests/aldeas.js [mundo-antiguo.json]
require('../src/cerebro.js'); require('../src/mundo.js'); require('../src/aldea.js'); const G = globalThis.DIOS, { A } = G;
const ok = (c, t) => { console.log(c ? 'bien ' : 'FALLA', t); if (!c) process.exitCode = 1; };
const m = new G.Mundo(3), L = k => m.historias.filter(h => h.k === k).map(G.relato), T = m.totem[0];
const [a, b, c] = m.gente.filter(x => x.t === 0); m.gente = [a, b, c]; m.plantas = []; m.nodos = []; m.pob = [3, 0]; m.arca = false;
const en = (p, x, y) => { p.x = p.px = x; p.y = p.py = y; }, ve = p => m.mirar(p), haz = (p, k) => { ve(p); const s = p.mask >> k & 1; p.act = k; if (s) m.actuar(p); return !!s && p.hizo; };
en(a, T.x + 7, T.y); en(b, T.x + 8, T.y); en(c, T.x + 8, T.y + 12);
ok(new Set(m.gente.map(x => x.nom)).size === 3 && a.nom.length > 2, 'cada persona tiene su nombre');
a.bolsa.madera = 2; a.bolsa.piedra = 1; ok(haz(a, A.CONSTRUIR) && m.casas.length === 1 && a.casa && !a.bolsa.madera, 'construye su casa y gasta los materiales');
a.bolsa.madera = 1; b.bolsa.piedra = 2; ok(!m.trato(a, b), 'no cambia lo que no le sobra');
a.bolsa.madera = 3; ok(haz(a, A.INTERCAMBIAR) && a.bolsa.piedra === 1 && b.bolsa.madera === 1, 'hace un trueque'); let n = 1; while (n < 50) { m.tick += 30; if (!(haz(a, A.INTERCAMBIAR) || haz(b, A.INTERCAMBIAR))) break; n++; } ok(n < 4, 'no puede repetir el mismo trueque para siempre (' + n + ')');
const t = L('trueque')[0]; ok(t === `${a.nom} le cambió madera a ${b.nom} por piedra.`, 'historia: ' + t);
m.perder(a, 'piedra', 'un lobo le saltó encima y salió corriendo', true); ok(L('perdida')[0] === `De camino a casa, ${a.nom} perdió la piedra que le cambió a ${b.nom}: un lobo le saltó encima y salió corriendo.` && m.suelto.length === 1, 'historia: ' + L('perdida')[0]);
en(c, a.x, a.y); m.mirar(c); m.vivirAldea(c); ok(c.bolsa.piedra === 1 && /encontró la piedra/.test(L('hallazgo')[0]), 'historia: ' + L('hallazgo')[0]); en(c, T.x, T.y + 12);
a.bolsa.trigo = 2; a.compra = { b: 'trigo', de: { id: b.id, nom: b.nom, t: 0 } }; m.mirar(a); m.vivirAldea(a); ok(a.casaRef.alm.trigo === 2 && /llegó a casa con el trigo/.test(L('hogar')[0]), 'historia: ' + L('hogar')[0]);
a.edad = b.edad = 300; const h = m.nacer(0, a, b); ok(h.cria && h.nom === 'Cría de ' + a.nom && h.casa === a.casa, 'la cría nace en casa y sin nombre propio'); h.edad = 250; m.mirar(h); m.vivirAldea(h); ok(!h.cria && /eligió llamarse/.test(L('nombre')[0]), 'historia: ' + L('nombre')[0]);
m.cuenta[0].cosechas = 30; m.casas.push({ ...m.casas[0], id: 9999, x: T.x + 11, hab: 0, alm: { baya: 0, trigo: 0, madera: 0, piedra: 0 } }); m.tick = 24; m.naturalezaAldea(); m.tick = 25; m.naturalezaAldea(); ok(m.epoca[0] === 1, 'la tribu pasa de época');
m.infinito = true; m.milagro('meteoro', m.casas[0].x, m.casas[0].y); ok(m.casas.length < 2, 'el meteoro destruye casas'); ok(m.difuntos.length > 0 && m.persona(m.difuntos[0].id).vida.length > 0, 'se recuerda a los muertos');
const s = JSON.stringify(m.guardar()), q = G.Mundo.cargar(JSON.parse(s)); ok(q.historias.length === m.historias.length && q.epoca[0] === 1, 'guardar y abrir conserva la aldea'); for (let i = 0; i < 300; i++) q.paso();
const v = process.argv[2]; if (v) { const o = JSON.parse(require('fs').readFileSync(v)), w = G.Mundo.cargar(o.mundo), C = w.cer[0]; const x = new Float32Array(C.nObs); x.set(o.obs); const z = C.actor.adelante(x); ok(o.sal.every((y, i) => Math.abs(y - z[i]) < 1e-3), 'un mundo antiguo conserva lo que sus cerebros sabían'); for (let i = 0; i < 400; i++) w.paso(); ok(w.gente.length > 5 && w.nodos.length > 20, 'y sigue viviendo, ahora con aldeas'); }
