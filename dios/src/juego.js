// Interfaz, reloj y guardado.
const G = globalThis.DIOS, { Mundo, DIA, TRIBUS, QUE, CUANDO, RIGOR, GENES, PODERES, A, NACC } = G, $ = s => document.querySelector(s);
const html = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), num = (x, d = 1) => x.toFixed(d).replace('.', ','), pc = x => Math.round(x * 100) + ' %';
const VEL = [['Pausa', 0], ['×1', 5], ['×4', 20], ['×15', 75], ['Máx.', 1e9]], CLAVE = 'mandamientos-v1', ROM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const RADIO = { premiar: 2.5, castigar: 2.5, rayo: 1.8, lluvia: 8, brote: 4, dorado: 1, alma: 0.7, lobos: 1, peste: 3, meteoro: 5, alzar: 3, hundir: 3 };
let vista; try { vista = new G.Vista($('#lienzo')); } catch (e) { $('#inicio div').innerHTML = '<h1>Falta WebGL</h1><p>Este navegador no puede mostrar gráficos 3D. Activa la aceleración por hardware en su configuración o prueba con Chrome, Edge o Firefox.</p>'; throw e; }
let m = new Mundo(), vel = 1, acum = 0, jugando = false, arma = null, raton = null, pulsado = false, aviso = '', avisoT = 0, prox = 0;
vista.poner(m); vista.quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
// Sonido sintetizado
let au; const ruido = (t, f, v, tono) => { if (!$('#sonido').checked) return; try { au = au || new AudioContext(); const n = au.currentTime, g = au.createGain(); g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(0.0001, n + t); g.connect(au.destination); if (tono) { const o = au.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(f * tono, n + t); o.connect(g); o.start(); o.stop(n + t); } else { const b = au.createBuffer(1, au.sampleRate * t, au.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = au.createBufferSource(), q = au.createBiquadFilter(); s.buffer = b; q.type = 'lowpass'; q.frequency.value = f; s.connect(q).connect(g); s.start(); } } catch { /* sin audio */ } };
const SON = { rayo: () => ruido(1.6, 900, 0.5), meteoro: () => setTimeout(() => ruido(2.4, 300, 0.9), 480), lluvia: () => ruido(1.8, 3500, 0.06), premiar: () => ruido(0.5, 520, 0.12, 1.6), castigar: () => ruido(0.5, 190, 0.2, 0.5), lobos: () => ruido(1.2, 320, 0.12, 1.5), peste: () => ruido(0.9, 120, 0.2, 0.6) };

$('#vel').innerHTML = VEL.map((v, i) => `<button data-v="${i}">${v[0]}</button>`).join('');
const ponVel = i => { vel = i; acum = 0; document.querySelectorAll('#vel button').forEach((b, k) => b.setAttribute('aria-pressed', k === i)); }; ponVel(1);
$('#vel').onclick = e => { if (e.target.dataset.v) ponVel(+e.target.dataset.v); };
const F = $('#dictar').elements; F.que.innerHTML = Object.entries(QUE).map(([k, q]) => `<option value="${k}">${q.t}</option>`).join(''); F.cuando.innerHTML = Object.entries(CUANDO).map(([k, q]) => `<option value="${k}">${q.t}</option>`).join(''); F.rigor.innerHTML = RIGOR.map((r, i) => `<option value="${i}"${i === 1 ? ' selected' : ''}>${r.t}</option>`).join('');
$('#dictar').onsubmit = e => { e.preventDefault(); if (m.mand.length >= 10) return; m.mandar({ orden: F.orden.value === '1', que: F.que.value, cuando: F.cuando.value, tribu: +F.tribu.value, rigor: +F.rigor.value }); ruido(0.25, 1400, 0.25); leyes(); };
$('#leyes').onclick = e => { const b = e.target.closest('button'); if (b) { m.derogar(+b.dataset.id); leyes(); } };
$('#poderes').innerHTML = `<button data-p="">Mirar<small>gratis</small></button>` + Object.entries(PODERES).map(([k, p]) => `<button data-p="${k}">${p.t}<small>${num(p.c, p.c < 1 ? 1 : 0)}</small></button>`).join('');
function tomar(k) { arma = k || null; document.querySelectorAll('#poderes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === (k || ''))); $('#lienzo').classList.toggle('apunta', !!arma); const X = G.Vista.MOUSE; vista.ctl.mouseButtons = arma ? { LEFT: null, MIDDLE: X.PAN, RIGHT: X.ROTATE } : { LEFT: X.ROTATE, MIDDLE: X.PAN, RIGHT: X.PAN }; vista.ctl.touches.ONE = arma ? null : 0; } tomar(null);
$('#poderes').onclick = e => { const b = e.target.closest('button'); if (b) tomar(b.dataset.p === arma ? null : b.dataset.p); };
const avisar = (t, s = 3) => { aviso = t; avisoT = performance.now() + s * 1000; };
function usar() {
  const p = raton && vista.punto(raton.x, raton.y); if (!p) return; const P = PODERES[arma];
  if (!m.infinito && m.poder < P.c) return avisar('No te queda poder. Sube despacio, y más rápido cuando rezan.');
  if (m.milagro(arma, p.x, p.y)) SON[arma]?.(); else avisar(['premiar', 'castigar', 'peste'].includes(arma) ? 'Aquí no hay nadie. Apunta a una persona.' : 'Aquí no se puede. Apunta a tierra firme.');
}
const L = $('#lienzo'); let ini = null;
L.addEventListener('pointerdown', e => { raton = { x: e.clientX, y: e.clientY }; $('#menu').hidden = true; if (e.button) return; ini = { ...raton }; if (arma) { pulsado = true; prox = 0; usar(); } });
L.addEventListener('pointermove', e => { raton = { x: e.clientX, y: e.clientY }; }); L.addEventListener('pointerleave', () => { raton = null; });
addEventListener('pointerup', e => { pulsado = false; if (ini && !arma && e.target === L && Math.hypot(e.clientX - ini.x, e.clientY - ini.y) < 5) elegir(vista.persona(e.clientX, e.clientY)); ini = null; }); L.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => { if (!jugando || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return; if (e.key === 'Escape') { tomar(null); $('#menu').hidden = true; } else if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); ponVel(vel ? 0 : 1); } else if (e.key >= '1' && e.key <= '4') ponVel(+e.key); });
function elegir(a) { if (vista.sel) vista.sel.seguido = false; vista.sel = a; vista.seguir = false; $('#seguir').checked = false; if (a) a.seguido = true; alma(); }
$('#alma').onclick = e => { if (e.target.id === 'cerrarAlma') elegir(null); }; $('#alma').onchange = e => { vista.seguir = e.target.checked; };
const ACC = { [A.DESCANSAR]: 'Descansar', [A.COMER]: 'Comer', [A.DORADO]: 'Fruto dorado', [A.ATACAR]: 'Atacar', [A.TRAICION]: 'Traicionar', [A.COMPARTIR]: 'Compartir', [A.PLANTAR]: 'Plantar', [A.REZAR]: 'Rezar', [A.AMAR]: 'Tener un hijo', [A.RECOLECTAR]: 'Recolectar', [A.COSECHAR]: 'Cosechar', [A.CONSTRUIR]: 'Construir', [A.INTERCAMBIAR]: 'Trueque', [A.ROBAR]: 'Robar' };
const enlace = h => G.trozos(h).map(p => p.nom ? `<button class="${p.t ? 'm' : 'b'}" data-alma="${p.id}">${html(p.nom)}</button>` : html(p)).join(''), fila = h => `<li class="k-${h.k}"><small>Día ${h.d}, ${String(h.h).padStart(2, '0')}:00</small>${enlace(h)}</li>`;
// Las listas solo cambian si hay algo nuevo, y se quedan quietas mientras el ratón está encima
let vistoH = '', vistoV = '';
function historias() { const u = $('#historias'), f = $('#filtro').value, L = f ? m.historias.filter(h => f.split(',').includes(h.k)) : m.historias, k = m.sem + f + (L.at(-1)?.n ?? 0); if (k === vistoH || u.matches(':hover')) return; vistoH = k; u.innerHTML = L.slice(-40).reverse().map(fila).join('') || '<li>Todavía no ha pasado nada que contar.</li>'; }
function buscar(id) { const a = m.persona(id); if (!a) return avisar('Nadie recuerda ya a esa persona.'); elegir(a); if (!a.muerto) { vista.acercar(a); vista.seguir = true; $('#seguir').checked = true; } }
$('#der').addEventListener('click', e => { const b = e.target.closest('[data-alma]'); if (b) buscar(+b.dataset.alma); });
$('#filtro').onchange = historias; $('#pest').onclick = e => { const k = e.target.dataset.t; if (!k) return; for (const b of $('#pest').children) { b.setAttribute('aria-selected', b.dataset.t === k); $('#' + b.dataset.t).hidden = b.dataset.t !== k; } panel(); };
// Nombres sobre las cabezas al acercarse y globos con lo que acaba de pasar
const V = $('#voces'), rotulos = Array.from({ length: 16 }, () => { const d = document.createElement('div'); d.className = 'rot'; V.append(d); return d; }); let globos = [];
const callar = () => { globos.forEach(g => g.o.remove()); globos = []; };
function decir(f) { if (vel > 2 || !$('#nombres').checked || f.h.k === 'don' && globos.length) return; const p = vista.pantalla(f.x, f.y, 2); if (!p || p.d > 60 || globos.length > 3 || zonas.some(z => choca(z, { left: p.x - 108, right: p.x + 108, top: p.y - 90, bottom: p.y - 18 })) || globos.some(g => Math.hypot(g.px - p.x, g.py - p.y) < 130)) return; const o = document.createElement('div'); o.className = 'glo k-' + f.h.k; o.textContent = G.relato(f.h); V.append(o); globos.push({ o, x: f.x, y: f.y, px: p.x, py: p.y, a: f.h.q[0].id, t: performance.now() + 4500 }); }
let zonas = [], zonasT = 0; const choca = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
function voces() {
  // Ningún nombre encima de otro ni detrás de un panel: si no cabe, manda el más cercano
  const t0 = performance.now(); if (t0 > zonasT) { zonasT = t0 + 300; zonas = ['#tabla', '#der', '#poderes', '#cronica', 'header'].map(s => $(s).getBoundingClientRect()).filter(r => r.width); }
  const on = jugando && $('#nombres').checked, L = []; if (on) for (const a of m.gente) { const p = vista.pantalla(a.vx ?? a.x, a.vy ?? a.y, 0.95 + 1.1 * Math.min(1, 0.5 + a.edad / 500) + (a.hereje ? 0.5 : 0)); if (p && (p.d < 26 || a === vista.sel)) L.push([a, p]); } L.sort((x, y) => (y[0] === vista.sel) - (x[0] === vista.sel) || x[1].d - y[1].d); const puestos = []; for (let i = 0; i < L.length; i++) { const [a, p] = L[i], w = a.nom.length * 3.9 + 10, r = { left: p.x - w, right: p.x + w, top: p.y - 20, bottom: p.y }; if (puestos.length > 15 || puestos.some(q => choca(q, r)) || zonas.some(q => choca(q, r))) L.splice(i--, 1); else puestos.push(r); }
  rotulos.forEach((d, i) => { const q = L[i]; d.hidden = !q; if (!q) return; if (d.textContent !== q[0].nom) d.textContent = q[0].nom; d.className = 'rot t' + q[0].t; d.style.transform = `translate(${q[1].x.toFixed(1)}px,${q[1].y.toFixed(1)}px) translate(-50%,-100%)`; });
  const n = performance.now(); globos = globos.filter(g => { const a = m.gente.find(b => b.id === g.a), p = on && n < g.t && vel < 3 && vista.pantalla(a ? a.vx ?? a.x : g.x, a ? a.vy ?? a.y : g.y, 2.3); if (!p) { g.o.remove(); return false; } g.px = p.x; g.py = p.y; g.o.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-100%)`; return true; });
}
const barra = (t, v, x = pc(v)) => `<div class="bar"><span>${t}</span><u><i style="width:${Math.max(0, Math.min(100, v * 100))}%"></i></u><span>${x}</span></div>`;
function alma() {
  const a = vista.sel, c = $('#alma'); c.hidden = !a; $('#der').classList.toggle('ficha', !!a); if (!a) return; let q = '';
  if (a.pr) { const o = [['Caminar', 0]]; for (let i = 0; i < NACC; i++) i < 8 ? o[0][1] += a.pr[i] : o.push([ACC[i], a.pr[i]]); q = '<h3>Lo que su cerebro quiere hacer</h3>' + o.sort((x, y) => y[1] - x[1]).slice(0, 4).map(x => barra(x[0], x[1])).join(''); }
  $('#almaNom').textContent = a.nom + (a.apodo ? ' ' + a.apodo : ''); const kv = a.id + ':' + (a.vida.at(-1)?.n ?? 0) + a.vida.length; if (kv !== vistoV && !$('#almaVida').matches(':hover')) { vistoV = kv; $('#almaVida').innerHTML = a.vida.slice(-8).reverse().map(fila).join('') || '<li>Su historia apenas empieza.</li>'; } const ca = a.casaRef, lle = a.muerto ? '' : G.BIENES.filter(b => a.bolsa[b]).map(b => `${G.UN[b]} ${a.bolsa[b]}`).join(', '); $('#almaNom').className = a.t ? 'm' : 'b'; $('#almaDatos').innerHTML = `<p>${a.muerto ? 'Ha muerto: ' + a.muerto : `Generación ${a.gen}, ${num(a.edad / DIA)} días, ${a.hijos} ${a.hijos === 1 ? 'hijo' : 'hijos'}${a.mal ? ', con peste' : ''}`}</p>${a.hereje ? '<p class="of"><b>Ya no cree en ti</b><br>Tus leyes no le importan. Un milagro cerca o un sacerdote pueden devolverle la fe.</p>' : ''}${m.dudas && !a.muerto && m.testigo(a) ? '<p class="of"><b>Vio un milagro</b><br>Resiste la duda y convence a otros.</p>' : ''}${a.oficio ? `<p class="of"><b>Oficio: ${G.OFICIOS[a.oficio].t.toLowerCase()}</b><br>${G.OFICIOS[a.oficio].d[0].toUpperCase() + G.OFICIOS[a.oficio].d.slice(1)}.</p>` : ''}${a.muerto ? '' : `<p>${ca ? `Vive ${ca.hab > 1 ? `con ${ca.hab - 1} más` : 'en soledad'}. En su despensa: ${G.BIENES.filter(b => ca.alm[b]).map(b => `${G.UN[b]} ${ca.alm[b]}`).join(', ') || 'nada'}` : 'No tiene casa'}. Lleva: ${lle || 'nada'}.</p>`}${barra('Energía', a.e)}${barra('Salud', Math.max(0, a.hp))}${barra('Fe', a.fe)}${q}<h3>Genes (1 = los primeros)</h3>${Object.entries(GENES).map(([k, t]) => barra(t, a.g[k] / 1.7, num(a.g[k], 2))).join('')}`;
}
// Los botones solo se crean al cambiar la lista; después se actualizan los textos, para no perder clics.
let claveLeyes = null;
function leyes() {
  const k = m.sem + ':' + m.mand.map(c => c.id).join(), L = $('#leyes');
  if (k !== claveLeyes) {
    claveLeyes = k; L.innerHTML = m.mand.length ? m.mand.map((c, i) => `<li><b>${ROM[i]}</b><div><strong>${G.frase(c)}</strong>${[0, 1].filter(t => c.tribu === 2 || c.tribu === t).map(t => `<small title="Porcentaje de ocasiones en que lo hacen"><i style="background:${t ? '#1f7fc9' : '#e04a20'}"></i><span data-c="${i}" data-t="${t}"></span></small>`).join('')}</div><button data-id="${c.id}" aria-label="Derogar ${ROM[i]}" title="Derogar">×</button></li>`).join('') : '<li class="vacio">Aún no hay ley en la isla.</li>';
    const b = $('#dictar button'), llena = m.mand.length >= 10; b.disabled = llena; b.textContent = llena ? 'La tabla está llena' : 'Grabar en piedra';
  }
  for (const o of L.querySelectorAll('[data-c]')) { const c = m.mand[o.dataset.c], t = +o.dataset.t, e = c.est[t]; o.textContent = `${TRIBUS[t].nombre}: ` + (e.base === null || m.tick - c.t0 < 200 ? 'midiendo…' : `lo hacían ${pc(e.base)}, ahora ${pc(e.ahora)}`); }
}
function grafica(id, k, dec) {
  const c = $(id), H = m.hist, w = c.clientWidth, h = c.clientHeight, D = Math.min(2, devicePixelRatio); if (!w) return; c.width = w * D; c.height = h * D; const g = c.getContext('2d'); g.scale(D, D); if (H.length < 2) return;
  const mx = Math.max(1, ...H.map(s => Math.max(...s[k]))) * 1.1, R = w - 30; g.strokeStyle = '#ffffff26'; g.beginPath(); g.moveTo(0, h - 1); g.lineTo(R, h - 1); g.stroke(); g.lineWidth = 2; g.lineJoin = 'round'; g.font = "700 13px 'Baloo 2'"; const ys = [0, 1].map(t => h - 2 - H.at(-1)[k][t] / mx * (h - 6)); if (Math.abs(ys[0] - ys[1]) < 13) { const a = ys[0] <= ys[1] ? 0 : 1, c = Math.max(12, Math.min(h - 9, (ys[0] + ys[1]) / 2)); ys[a] = c - 6.5; ys[1 - a] = c + 6.5; }
  for (let t = 0; t < 2; t++) { g.strokeStyle = g.fillStyle = t ? '#7cc0ff' : '#ff9468'; g.beginPath(); H.forEach((s, i) => g.lineTo(i / (H.length - 1) * R, h - 2 - s[k][t] / mx * (h - 6))); g.stroke(); g.fillText(num(H.at(-1)[k][t], dec), R + 4, Math.max(10, Math.min(h - 2, ys[t] + 4))); }
}
function panel() {
  const f = m.tick % DIA / DIA, h = (f * 24 + 6) % 24 | 0, s = m.hist.at(-1); $('#reloj').textContent = `Día ${m.dia}, ${String(h).padStart(2, '0')}:00${m.noche ? ', noche' : ''}`; leyes();
  if (s) { const r = (t, f) => `<tr><td>${t}</td><td>${f(0)}</td><td>${f(1)}</td></tr>`, cab = '<tr><th></th><th class="b">Brasa</th><th class="m">Marea</th></tr>'; const av = t => { const q = G.EPOCAS[m.epoca[t] + 1]; if (!q) return 'ha llegado a la última época.'; return `para ser ${q.t.toLowerCase()}: ` + Object.keys(q.p).map(k => `${k} ${Math.min(q.p[k], m.avance(t, k))} de ${q.p[k]}`).join(', ') + '.'; }; $('#tribus').innerHTML = [0, 1].map(t => `<p class="epo"><b class="${t ? 'm' : 'b'}">${TRIBUS[t].nombre}: ${G.EPOCAS[m.epoca[t]].t}</b><br>${av(t)[0].toUpperCase() + av(t).slice(1)}</p>`).join('') + `<table>${cab}${r('Casas', t => m.avance(t, 'casas'))}${r('Trueques', t => m.cuenta[t].trueques)}${r('Cosechas', t => m.cuenta[t].cosechas)}${r('Robos', t => m.cuenta[t].robos)}${m.dudas ? r('Herejes', t => m.herejes(t)) : ''}${r('Fe media', t => pc(s.fe[t]))}${r('Energía media', t => pc(s.e[t]))}${r('Asesinatos sufridos', t => m.cuenta[t].asesin)}${r('Generación', t => m.cuenta[t].gen)}${r('Lecciones del cerebro', t => m.cer[t].lecciones)}</table>`; const of = Object.keys(G.OFICIOS).map(k => [k, [0, 1].map(t => m.gente.filter(a => a.t === t && a.oficio === k).length)]).filter(x => x[1][0] + x[1][1]); $('#oficios').innerHTML = of.length ? `<h3>Oficios</h3><table>${of.map(([k, n]) => r(G.OFICIOS[k].t, t => n[t])).join('')}</table>` : ''; $('#genes').innerHTML = `<table>${Object.entries(GENES).map(([k, n]) => r('Gen: ' + n.toLowerCase(), t => num(s.g[t][k], 2))).join('')}</table>`; }
  historias(); grafica('#g1', 'p', 0); grafica('#g2', 'v', 1); $('#cronica').innerHTML = m.cronica.slice(-5).map(l => `<li class="t${l.c}">Día ${l.d}. ${html(l.t)}</li>`).join('');
  $('#poder i').style.transform = `scaleX(${m.poder / 100})`; $('#poder span').textContent = m.infinito ? 'Poder infinito' : `Poder divino: ${Math.floor(m.poder)}`; document.querySelectorAll('#poderes button').forEach(b => b.classList.toggle('caro', !!b.dataset.p && !m.infinito && m.poder < PODERES[b.dataset.p].c));
  $('#pista').textContent = performance.now() < avisoT ? aviso : arma ? PODERES[arma].d : vel === 4 ? 'Entrenando a toda velocidad. También sigue, más despacio, si cambias de pestaña.' : 'Arrastra para girar, rueda para acercarte. Haz clic en alguien para leerle la mente.'; alma();
}
// Guardado
const guarda = () => { if (!jugando) return; try { localStorage.setItem(CLAVE, JSON.stringify(m.guardar())); } catch { /* sin espacio o bloqueado */ } };
const estrenar = n => { elegir(null); callar(); vistoH = ''; m = n; vista.poner(m); $('#infinito').checked = m.infinito; $('#arca').checked = m.arca; $('#dudas').checked = m.dudas; $('#aprende').checked = true; acum = 0; panel(); };
const empezar = () => { $('#inicio').hidden = true; $('#ui').hidden = false; jugando = true; panel(); };
let previo = null; try { previo = JSON.parse(localStorage.getItem(CLAVE)); } catch { /* nada guardado */ } $('#bSeguir').hidden = !previo; if (previo) $('#bCrear').textContent = 'Crear otro mundo';
$('#bSeguir').onclick = () => { try { estrenar(Mundo.cargar(previo)); empezar(); } catch { $('#bSeguir').hidden = true; } }; $('#bCrear').onclick = () => { if (previo && !confirm('Tu mundo guardado se reemplazará por uno nuevo. ¿Seguir?')) return; empezar(); };
$('#bMenu').onclick = () => { const o = $('#menu').hidden; $('#menu').hidden = !o; $('#bMenu').setAttribute('aria-expanded', o); };
$('#infinito').onchange = e => { m.infinito = e.target.checked; }; $('#arca').checked = true; $('#arca').onchange = e => { m.arca = e.target.checked; }; $('#dudas').onchange = e => { m.permitirDudas(e.target.checked); avisar(m.dudas ? 'Ahora pueden dejar de creer en ti. Cuídalos.' : 'Todos vuelven a creer en ti.'); panel(); }; $('#aprende').onchange = e => { m.cer.forEach(c => { c.activo = e.target.checked; c.buf = []; }); m.gente.forEach(a => { a.tr = []; }); };
$('#ligero').onchange = e => { vista.ligero(e.target.checked); try { localStorage.setItem(CLAVE + '-ligero', e.target.checked ? '1' : ''); } catch { /* bloqueado */ } }; try { if (localStorage.getItem(CLAVE + '-ligero')) { $('#ligero').checked = true; vista.ligero(true); } } catch { /* bloqueado */ }
$('#bNuevo').onclick = () => { if (confirm('El mundo actual se perderá si no lo guardaste en un archivo. ¿Empezar otro?')) { estrenar(new Mundo()); $('#menu').hidden = true; } };
$('#bGuardar').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(m.guardar())], { type: 'application/json' })); a.download = `mundo-dia-${m.dia}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
$('#bCargar').onclick = () => $('#archivo').click(); $('#archivo').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { estrenar(Mundo.cargar(JSON.parse(await f.text()))); $('#menu').hidden = true; } catch { avisar('Ese archivo no es un mundo guardado de este juego.', 5); } };
setInterval(guarda, 30000); addEventListener('pagehide', guarda);
// Con la pestaña oculta el navegador para la imagen; en Máx. se sigue entrenando a ratos.
const correr = ms => { const f = performance.now() + ms; do { m.paso(); m.fx.length = 0; } while (performance.now() < f); };
setInterval(() => { if (document.hidden && jugando && vel === 4) correr(500); }, 1000);
let ant = performance.now(), ui = 0;
function cuadro(t) {
  requestAnimationFrame(cuadro); const dt = Math.min(0.1, Math.max(0, (t - ant) / 1000)); ant = t; let al = 1;
  if (!jugando) { vista.cam.position.applyAxisAngle(vista.cam.up, vista.quieto ? 0 : dt * 0.05); acum += dt * 5; if (acum >= 1) { acum = 0; m.paso(); } al = acum; }
  else if (vel === 4) correr(24);
  else if (vel) { acum += dt * VEL[vel][1]; const lim = performance.now() + 24; while (acum >= 1) { m.paso(); acum--; if (performance.now() > lim) { acum %= 1; break; } } al = acum; } else al = 1;
  if (pulsado && (arma === 'alzar' || arma === 'hundir') && t > prox) { if (prox) usar(); prox = t + 90; }
  if (vel === 4) m.fx = m.fx.filter(f => f.milagro); for (const f of m.fx.splice(0)) f.k === 'dicho' ? jugando && decir(f) : vista.efecto(f);
  const p = jugando && arma && raton && vista.punto(raton.x, raton.y); vista.cuadro(dt, al, p ? { ...p, R: RADIO[arma], c: ['castigar', 'rayo', 'meteoro', 'peste', 'lobos'].includes(arma) ? 0xff5a5a : 0xffe08a } : null);
  voces(); if (jugando && t > ui) { ui = t + 250; panel(); }
}
requestAnimationFrame(cuadro); globalThis.__juego = { get m() { return m; }, vista, ponVel, tomar, elegir };
