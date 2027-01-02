// Mide cómo se mueve la fe cuando pueden perderla. Un mundo por ejecución.
// uso: node tests/herejes.js <nada|prohibido|duras|milagros> [semilla] [segundos]
for (const f of ['cerebro', 'mundo', 'aldea', 'fe']) require('../src/' + f + '.js'); const G = globalThis.DIOS, [, , modo = 'nada', sem = 7, seg = 50] = process.argv, m = new G.Mundo(+sem);
const ley = (que, orden = 0) => ({ orden, que, cuando: 'siempre', tribu: 2, rigor: 2 }), L = { nada: [], milagros: [ley('rezar')], prohibido: [ley('rezar')], duras: ['comer', 'amar', 'descansar', 'recolectar'].map(q => ley(q)) }[modo];
m.permitirDudas(true); const fin = Date.now() + seg * 1000, R = [], C = {};
const con = m.contar; m.contar = function (k, t, ...r) { if (k === 'fe') { const c = t.replace(/\{\d\}/g, '…'); C[c] = (C[c] || 0) + 1; } return con.call(this, k, t, ...r); };
while (Date.now() < fin) {
  m.paso(); m.fx.length = 0; if (m.tick === 600) L.forEach(c => m.mandar(c));
  if (modo === 'milagros' && m.tick === 2400) { m.mand = []; m.mandar(ley('rezar', 1)); }
  if (modo === 'milagros' && m.tick > 2400 && m.tick % 60 === 0) { const h = m.gente.find(a => a.hereje); if (h) m.milagro('lluvia', h.x, h.y); }
  if (m.tick % 600 === 0) { const A = m.gente.filter(a => !a.cria); R.push(`d${m.dia}: fe ${(A.reduce((s, a) => s + a.fe, 0) / A.length * 100).toFixed(0)}% herejes ${m.herejes(0)}+${m.herejes(1)} de ${A.length}`); }
}
console.log(`== ${modo} ${sem}\n${R.join(' | ')}\n${Object.entries(C).sort((a, b) => b[1] - a[1]).map(([k, n]) => `   ${n} × ${k}`).join('\n')}`);
