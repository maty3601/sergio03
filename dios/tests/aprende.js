// Mide si las tribus aprenden. Cada ejecución simula un solo mundo, para lanzar varias a la vez.
// uso: node tests/aprende.js <si|no> [ticks] [semilla]   (si: aprenden; no: grupo de control)
require('../src/cerebro.js'); require('../src/mundo.js'); require('../src/aldea.js'); const G = globalThis.DIOS;
const ap = process.argv[2] !== 'no', T = +process.argv[3] || 12000, sem = +process.argv[4] || 7;
const M = [{ orden: 1, que: 'rezar', cuando: 'noche', tribu: 0, rigor: 1 }, { orden: 0, que: 'traicion', cuando: 'siempre', tribu: 2, rigor: 1 }, { orden: 0, que: 'atacarRival', cuando: 'siempre', tribu: 1, rigor: 1 }, { orden: 1, que: 'compartir', cuando: 'saciado', tribu: 1, rigor: 2 }, { orden: 1, que: 'plantar', cuando: 'siempre', tribu: 0, rigor: 1 }];
const m = new G.Mundo(sem); m.cer.forEach(c => c.activo = ap); const t0 = Date.now(), f = a => a.map(x => x.toFixed(2)).join('/');
console.log(`== ${ap ? 'APRENDE' : 'CONTROL'} semilla ${sem}`);
let feMin = 1;
for (let i = 1; i <= T; i++) {
  m.paso(); for (const a of m.gente) feMin = Math.min(feMin, a.fe); if (i === T / 3) M.forEach(c => m.mandar(c));
  if (i % (T / 6) === 0) { const s = m.hist.at(-1); console.log(i, 'pob', s.p.join('/'), 'vida', f(s.v), 'energía', f(s.e), 'comidas/día', f(s.c), 'fe', f(s.fe), 'casas', [0, 1].map(t => m.avance(t, 'casas')).join('/'), 'época', m.epoca.join('/'), 'trueques', m.cuenta.map(c => c.trueques).join('/'), 'cosechas', m.cuenta.map(c => c.cosechas).join('/'), 'H', f(m.cer.map(c => c.entropia))); }
}
for (const c of m.mand) console.log('  ', G.frase(c), G.RIGOR[c.rigor].t, [0, 1].filter(t => c.tribu === 2 || c.tribu === t).map(t => `${G.TRIBUS[t].nombre} ${c.est[t].base === null ? 'sin ocasiones' : (c.est[t].base * 100).toFixed(1) + '%→' + (c.est[t].ahora * 100).toFixed(1) + '%'}`).join('  '));
console.log('   ', JSON.stringify(m.cuenta), 'genes', JSON.stringify(m.hist.at(-1).g, (k, v) => typeof v === 'number' ? +v.toFixed(2) : v), (T / (Date.now() - t0) * 1000 | 0) + ' ticks/s');
const k = {}; for (const h of m.historias) k[h.k] = (k[h.k] || 0) + 1; console.log('   historias', JSON.stringify(k)); for (const h of m.historias.filter(h => /perdida|robo|hogar|nombre|hallazgo/.test(h.k)).slice(-8)) console.log('   ·', G.relato(h));
console.log(feMin >= G.FE_MIN ? 'bien ' : 'FALLA', 'fe mínima vista', feMin); if (feMin < G.FE_MIN) process.exitCode = 1;
