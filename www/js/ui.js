// Menús, marcador, controles y arranque.
'use strict';
const UI = (() => {
  const U = { open: null }, $ = i => document.getElementById(i), A = SAVE.aj; let toastTm, tab = 'arma', back = null, wipe = 0;
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), mmss = s => `${s / 60 | 0}:${String(s % 60 | 0).padStart(2, '0')}`;

  // ---------- Marcador ----------
  let hw = -1, hg = -1;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, anim = (e, k, d, o = {}) => { if (!calm && e && e.animate) e.animate(k, { duration: d, easing: 'ease-out', ...o }); };
  U.ouch = () => { if (A.parpadeo) anim($('pain'), [{ opacity: .6 }, { opacity: 0 }], 350); anim($('wax'), [{ transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(-3px)' }, { transform: 'none' }], 260); };
  U.hud = (w, m, g, f) => {
    w = Math.max(0, w); const n = Math.ceil(w / m * 20), s = Math.ceil(w); if (s !== hw) { hw = s; $('bar').innerHTML = `<i>${'#'.repeat(n)}</i>${'.'.repeat(20 - n)}`; $('secs').textContent = mmss(Math.max(0, s)); $('hud').classList.toggle('low', w / m < .25); }
    if (g !== hg) { if (g > hg && hg >= 0) anim($('gold'), [{ transform: 'scale(1.35)', color: '#fff6c8' }, { transform: 'none' }], 240); hg = g; $('gold').textContent = '$' + g; } if ($('lvl').textContent !== (f ? 'Piso ' + f : 'Práctica')) $('lvl').textContent = f ? 'Piso ' + f : 'Práctica';
  };
  // Frases de la vela: una a la vez, con tiempo para leerlas. El reloj solo corre mientras se juega.
  let cur = null, queue = []; U.log = [];
  const readTime = s => (2.6 + s.length * .085) * (A.frases === 'largas' ? 1.7 : 1);
  function speak(m) {
    cur = { ...m, left: readTime(m.s), age: 0 }; const b = $('say'); $('face').textContent = MOOD[m.mood] || MOOD.normal; anim($('face'), m.mood === 'enojo' || m.mood === 'susto' ? [{ transform: 'translateX(-4px) rotate(-6deg)' }, { transform: 'translateX(4px) rotate(6deg)' }, { transform: 'none' }] : [{ transform: 'translateY(-5px)' }, { transform: 'none' }], 260, { iterations: 2 }); $('line').textContent = m.s; b.classList.add('on'); for (let i = 0; i < 4; i++) setTimeout(() => SND.play('murmur'), i * 75);
    U.log.push(m.s); if (U.log.length > 3) U.log.shift(); if (m.hold || A.frases === 'pausa') { GAME.hold(true); U.talking = performance.now(); $('talk').hidden = false; b.classList.add('hold'); }
  }
  U.say = (s, mood, o = {}) => {                      // devuelve cuántos segundos estará a la vista
    const m = { s, mood, hold: o.hold }; if (!cur) speak(m); else if (o.hold) { queue = [m]; cur.left = Math.min(cur.left, .8); } else if (o.force && queue.length < 1) queue.push(m); else return cur.left; return readTime(s);
  };
  U.unhold = () => { if (!U.talking || performance.now() - U.talking < 350) return; U.talking = 0; $('talk').hidden = true; $('say').classList.remove('hold'); if (cur) cur.left = Math.min(cur.left, 1.2); GAME.hold(false); };
  U.tick = (dt, P) => {
    U.fingers();
    if (cur) { cur.left -= dt; if (cur.left <= 0) { cur = null; $('say').classList.remove('on'); if (queue.length) speak(queue.shift()); } }
    $('dodge').classList.toggle('off', P.rcd > 0); $('block').classList.toggle('held', P.guard > 0); $('fire').classList.toggle('off', P.bcd > 0);
  };
  U.hush = () => { cur = null; queue = []; U.talking = 0; $('talk').hidden = true; $('say').classList.remove('on', 'hold'); };
  let tq = [];                                        // avisos en fila, para que uno no tape a otro
  const nextToast = () => { const s = tq[0]; if (!s) { toastTm = 0; return; } $('toast').textContent = s; $('toast').classList.add('on'); toastTm = setTimeout(() => { $('toast').classList.remove('on'); tq.shift(); toastTm = setTimeout(nextToast, 350); }, tq.length > 1 ? 1700 : 2600); };
  U.toast = s => { if (tq.includes(s)) return; tq.push(s); if (!toastTm) nextToast(); };
  U.goal = s => { $('goal').hidden = !s; if (s) $('gtxt').textContent = s; };
  U.floor = (f, n) => U.toast(f ? `Piso ${f}: ${n}` : 'Sala de práctica');
  U.boss = (n, f) => { $('boss').hidden = !n; if (n) { $('bn').textContent = n; const k = Math.ceil(f * 26); $('bb').textContent = '='.repeat(k) + ' '.repeat(26 - k); } };
  let actTxt = null; U.act = a => { const s = a ? a[0] : null; if (s === actTxt) return; actTxt = s; $('tax').hidden = !s; if (s) { $('tax').textContent = s; $('tax').disabled = !!a[1]; } };

  // ---------- Pantallas ----------
  const btn = (act, txt, cls = '') => `<button data-a="${act}" class="${cls}">${txt}</button>`;
  const head = t => `<header><h2>${t}</h2>${btn('volver', 'Volver', 'sm')}</header>`;
  const step = (k, n, v) => `<div class="row"><span>${n}</span><div class="stp">${btn('menos:' + k, '-', 'sq')}<b>${'|'.repeat(v)}<u>${'|'.repeat(10 - v)}</u></b>${btn('mas:' + k, '+', 'sq')}</div></div>`;
  const tog = (k, n) => `<div class="row"><span>${n}</span>${btn('tog:' + k, A[k] ? '[x] Sí' : '[ ] No', 'sm' + (A[k] ? ' on' : ''))}</div>`;
  const opt = (k, n, o) => `<div class="row col"><span>${n}</span><div class="seg">${o.map(([v, t]) => btn(`set:${k}:${v}`, t, 'sm' + (String(A[k]) === String(v) ? ' on' : ''))).join('')}</div></div>`;
  const V = {
    inicio: () => {
      const sc = SAVE.atajos.length > 1 ? `<div class="seg">${SAVE.atajos.map(f => btn('desde:' + f, f === 11 ? 'Infinito' : 'Piso ' + f, 'sm' + (SAVE.inicio === f ? ' on' : ''))).join('')}</div>` : '';
      return `<div class="home">${sc}${btn('jugar', 'Bajar a la cripta', 'big')}<div class="tri">${btn('ver:tienda', `Tienda <em>$${SAVE.oro}</em>`)}${btn('ver:bestiario', 'Bestiario')}${btn('ver:logros', 'Logros')}</div><div class="seg">${btn('ver:guia', 'Cómo jugar', 'sm')}${btn('ver:ajustes', 'Ajustes', 'sm')}</div><p class="small">${DIF[A.dif].n}${SAVE.record ? ` · Récord: piso ${SAVE.record}` : ''}${SAVE.fin.ocupar || SAVE.fin.liberar ? ` · Finales: ${+!!SAVE.fin.ocupar + +!!SAVE.fin.liberar} de 2` : ''}</p></div>`;
    },
    tienda: () => `${head('Tienda')}<p class="purse">Tienes <b>$${SAVE.oro}</b></p><div class="seg tabs">${Object.entries(KINDS).map(([k, n]) => btn('tab:' + k, n, 'sm' + (tab === k ? ' on' : ''))).join('')}</div><ul class="list">${ITEMS[tab].map(i => {
      const own = SAVE.tengo.includes(i.id), on = SAVE.usa[tab] === i.id;
      return `<li class="${on ? 'sel' : ''}"><div><h3>${i.n}</h3><p>${i.d}</p></div>${on ? '<span class="tag">Puesto</span>' : own ? btn('usar:' + i.id, 'Usar', 'sm') : btn('comprar:' + i.id, '$' + i.p, 'sm buy' + (SAVE.oro < i.p ? ' poor' : ''))}</li>`;
    }).join('')}</ul>`,
    bestiario: () => `${head('Bestiario')}<ul class="list">${Object.entries(FOES).map(([k, f]) => SAVE.visto[k] ? `<li class="beast"><canvas data-k="${k}"></canvas><div><h3>${f.n}</h3><p>${f.d}</p><p class="q">${f.q}</p><p class="small">Vencidos: ${SAVE.muertes[k] || 0}</p></div></li>` : `<li class="beast off"><pre>  .-.\n (o o)\n  |?|</pre><div><h3>Sin descubrir</h3><p>Ilumínalo para anotarlo aquí.</p></div></li>`).join('')}</ul>`,
    ajustes: () => `${head('Ajustes')}<div class="set">${opt('dif', 'Dificultad', DIF.map((d, i) => [i, d.n]))}${step('musica', 'Música', A.musica)}${step('efectos', 'Efectos', A.efectos)}${tog('vibra', 'Vibración')}${step('brillo', 'Brillo', A.brillo)}${tog('parpadeo', 'Parpadeo y temblor')}${opt('calidad', 'Calidad', [['auto', 'Automática'], ['alta', 'Máxima'], ['ahorro', 'Ahorro']])}${opt('frases', 'Frases de la vela', [['normal', 'Normales'], ['largas', 'Más tiempo'], ['pausa', 'Con pausa']])}${opt('control', 'Control', [['libre', 'Libre'], ['fijo', 'Joystick fijo']])}${tog('zurdo', 'Modo zurdo')}${A.control === 'libre' ? tog('toque', 'Tocar la pantalla lanza fuego') : ''}${step('sens', 'Sensibilidad', A.sens)}<p class="small">${A.control === 'libre' ? 'Arrastra en cualquier parte para caminar. Un deslizamiento rápido esquiva.' : 'Joystick a un lado y botones al otro.'} Mantén Bloquear para cubrirte. ${'El modo zurdo cambia los botones de lado.'} La dificultad cambia en la próxima partida.</p>${GAME.mode === 'pause' ? '' : btn('borrar', wipe ? 'Tocar otra vez para borrar todo' : 'Borrar partida', 'danger')}</div>`,
    bienvenida: () => `<div class="mid"><h2>¿Practicas primero?</h2><p>Hay una sala tranquila donde no puedes morir. La vela te enseña a moverte, esquivar, bloquear y usar el fuego, paso a paso.</p>${btn('practicar', 'Practicar', 'big')}${btn('directo', 'Bajar sin practicar')}<p class="small">Terminarla da $40. Puedes repetirla desde «Cómo jugar».</p></div>`,
    practica: first => `<div class="mid"><h2>Práctica terminada</h2><p>La vela dice que lo hiciste «aceptable». Viniendo de ella, es un aplauso.</p>${first ? '<p>Ganaste $40 para la tienda.</p>' : ''}${btn('directo', 'Bajar a la cripta', 'big')}${btn('casa', 'Portada')}</div>`,
    favor: () => `<div class="mid"><h2>Elige un favor</h2><p>Dura hasta el final de esta partida.</p>${(GAME.offer || []).map((f, i) => btn('favor:' + i, `<b>${f.n}${GAME.favs[f.id] ? ` (ya tienes ${GAME.favs[f.id]})` : ''}</b><span>${f.d}</span>`, 'fav')).join('')}</div>`,
    guia: () => `${head('Cómo jugar')}${GAME.mode === 'pause' ? '' : btn('practicar', 'Ir a la sala de práctica', 'big')}<div class="guide">${GUIA.map(([t, p]) => `<section><h3>${t}</h3>${p.map(x => `<p>${x}</p>`).join('')}</section>`).join('')}<section><h3>Enemigos</h3>${Object.entries(FOES).filter(([k]) => SAVE.visto[k]).map(([k, f]) => `<p><b>${f.n}.</b> ${esc(TIPS[k])}</p>`).join('') || '<p>Aquí aparecerán los consejos de cada enemigo que descubras.</p>'}</section></div>`,
    logros: () => `${head('Logros')}<p class="purse">${LOGROS.filter(l => SAVE.logros[l.id]).length} de ${LOGROS.length}</p><ul class="list">${LOGROS.map(l => { const on = SAVE.logros[l.id], c = { perfecto: ['perfect', 10], esquivo: ['dodge', 25], profano: ['tomb', 5], devoto: ['altar', 5] }[l.id]; return `<li class="${on ? 'sel' : ''}"><div><h3>${l.n}</h3><p>${l.d}${c && !on ? ` Llevas ${SAVE.cuenta[c[0]] || 0}.` : ''}</p></div><span class="tag">${on ? 'Hecho' : '$' + l.p}</span></li>`; }).join('')}</ul>`,
    pausa: () => `<div class="mid"><h2>Pausa</h2><p>${esc(GAME.nick)}, la vela agradece el descanso.</p>${U.log.length ? `<div class="log"><p class="small">Lo último que dijo:</p>${U.log.map(s => `<p>${esc(s)}</p>`).join('')}</div>` : ''}${Object.keys(GAME.favs).length ? `<p class="small">Favores: ${FAVORES.filter(f => GAME.favs[f.id]).map(f => f.n + (GAME.favs[f.id] > 1 ? ` x${GAME.favs[f.id]}` : '')).join(', ')}</p>` : ''}${btn('seguir', 'Seguir', 'big')}<div class="seg">${btn('ver:guia', 'Cómo jugar')}${btn('ver:ajustes', 'Ajustes')}</div>${GAME.prac ? btn('casa', 'Salir de la práctica', 'danger') : `${btn('rendir', 'Abandonar partida', 'danger')}<p class="small">Si abandonas, salvas la mitad: $${Math.floor(GAME.gold / 2)}.</p>`}</div>`,
    fin: d => `<div class="mid"><h2>${d.how === 'escape' ? 'Saliste con vida' : 'Se apagó la vela'}</h2><p>${d.how === 'escape' ? 'La vela sostiene que fue gracias a ella.' : d.cause ? pick(DEATHS.golpe).replace('{e}', esc(d.cause)) : pick(DEATHS.oscuridad)}</p>
      <dl><div><dt>Piso</dt><dd>${d.floor}</dd></div><div><dt>Tiempo</dt><dd>${mmss(d.time)}</dd></div><div><dt>Vencidos</dt><dd>${d.kills}</dd></div><div><dt>Salvaste</dt><dd class="g">$${d.keep}${d.how === 'escape' ? '' : `<small> de $${d.gold}</small>`}</dd></div></dl>${btn('jugar', 'Otra vez', 'big')}${btn('ver:tienda', `Tienda <em>$${SAVE.oro}</em>`)}${btn('casa', 'Portada')}</div>`,
    final: () => `<div class="mid story"><h2>El Primer Ladrón cae</h2><p>Al deshacerse deja una vela azul, y la tuya se queda callada por primera vez.</p><p>«Yo también bajé con una pala y un saco. Cuando llegué aquí, alguien tenía que alumbrar al siguiente. Ese alguien fui yo.»</p><p>«Ahora te toca elegir, ${esc(GAME.nick || 'Lumbrera')}. Y no te lo digo con sarcasmo.»</p>${btn('final:ocupar', 'Ocupar su lugar', 'big')}${btn('final:liberar', 'Apagarla y liberarla', 'big')}</div>`,
    ocupar: () => `<div class="mid story"><h2>Ahora ardes tú</h2><p>La cera te sube por los pies. No duele. La vela, que ya no es vela, se sacude el polvo y se echa tu saco al hombro.</p><p>«Gracias», dice, y sube la escalera sin mirar atrás.</p><p>Mucho después, alguien nuevo baja con una pala. Tropieza en el primer escalón.</p><p>Suspiras. Ya tienes un par de cosas que decirle.</p>${fin()}</div>`,
    liberar: () => `<div class="mid story"><h2>Buenas noches</h2><p>«Vas a tener que subir a oscuras», dice. «Diez pisos. Sin mí.»</p><p>«Lo sé.»</p><p>«Eres idiota.» Una pausa. «Gracias.»</p><p>Soplas. Entre el humo, por un momento, hay alguien de pie con una pala y una sonrisa torcida.</p><p>Subes a tientas. Nada te ataca. En lo oscuro, todos se han quitado el sombrero.</p>${fin()}</div>`
  };
  const fin = () => `<p class="small">Se abrió el descenso infinito. Salvaste todo tu tesoro.</p>${btn('casa', 'Volver a la portada', 'big')}`;
  U.show = (n, d) => {
    const s = $('scr'); s.innerHTML = V[n](d); s.dataset.v = n; s.hidden = false; s.scrollTop = 0; s.classList.toggle('in', !U.re); U.open = n === 'inicio' ? null : n; $('hud').hidden = $('ctl').hidden = true; if (n !== 'pausa') U.hush(); $('say').classList.remove('on'); layout();
    const g = s.querySelector('dd.g'); if (g && !calm) { const m = g.firstChild, t0 = performance.now(), up = () => { const q = Math.min(1, (performance.now() - t0) / 800); m.nodeValue = '$' + Math.round(d.keep * (1 - (1 - q) ** 3)); if (q < 1 && s.contains(g)) requestAnimationFrame(up); }; up(); }
    s.querySelectorAll('canvas[data-k]').forEach(c => portrait(c, c.dataset.k));
  };
  U.hide = () => {  $('scr').hidden = true; U.open = null; $('hud').hidden = false; if (cur) $('say').classList.add('on'); layout(); };
  const redraw = () => { const y = $('scr').scrollTop, n = $('scr').dataset.v; const q = document.activeElement && document.activeElement.dataset.a; U.re = true; U.show(n); U.re = false; $('scr').scrollTop = y; if (q) { const b = [...$('scr').querySelectorAll('button')].find(b => b.dataset.a === q); if (b) b.focus({ preventScroll: true }); } };
  // retrato en letras para el bestiario
  function portrait(c, k) {
    const n = { ladrona: 'sombra', primero: 'primer', mimico: 'cofre' }[k] || k, s = ART.S[n][0][k === 'mimico' ? 3 : k === 'acechador' ? ART.F.hit : 0], w = 7, h = 12, ey = ART.S[n + 'Ojos'], x = c.getContext('2d'); c.width = s.w * w; c.height = s.h * h; x.font = '700 11.6px ui-monospace,Menlo,Consolas,"DejaVu Sans Mono","Droid Sans Mono",monospace';
    for (const [q, tint] of [[s], ey && k !== 'acechador' ? [ey[0][0], '#ff9a3c'] : [null]]) if (q) for (let j = 0; j < q.h; j++) for (let i = 0; i < q.w; i++) { const o = ((q.v + j) * 1024 + q.u + i) * 4, d = ART.data, g = (d[o + 3] & 127); if (!g) continue; x.fillStyle = tint || `rgb(${d[o] * .22},${d[o + 1] * .2},${d[o + 2] * .22})`; if (!tint) x.fillRect(i * w, j * h, w, h); x.fillStyle = tint || `rgb(${d[o]},${d[o + 1]},${d[o + 2]})`; x.fillText(String.fromCharCode(g + 31), i * w, j * h + 9.5); }
  }

  // ---------- Botones ----------
  const kindOf = id => Object.keys(ITEMS).find(k => ITEMS[k].some(i => i.id === id));
  function act(a) {
    const [k, p, q] = a.split(':'); SND.start(); if (k !== 'comprar') SND.play('ui'); if (k !== 'borrar') wipe = 0;
    switch (k) {
      case 'jugar': if (!SAVE.practica && !SAVE.saltada) { U.show('bienvenida'); break; } play(SAVE.inicio); break; case 'directo': SAVE.saltada = 1; play(SAVE.inicio); break; case 'practicar': play(0); break; case 'favor': GAME.choose(+p); break; case 'desde': SAVE.inicio = +p; SAVE.save(); redraw(); break;
      case 'ver': back = $('scr').dataset.v; if (back === 'fin') back = 'inicio'; U.show(p); break; case 'volver': if (back === 'pausa') U.show('pausa'); else { if (GAME.mode !== 'title') GAME.title(); U.show('inicio'); } break;
      case 'casa': GAME.title(); U.show('inicio'); break; case 'seguir': GAME.pause(false); break; case 'rendir': GAME.cause = 'La cobardía'; GAME.causeT = GAME.elapsed; GAME.finish('muerte'); break;
      case 'tab': tab = p; redraw(); break; case 'usar': SAVE.usa[kindOf(p)] = p; SAVE.save(); redraw(); break;
      case 'comprar': { const i = ITEMS[tab].find(i => i.id === p); if (SAVE.oro < i.p) { SND.play('no'); U.toast(`Te faltan $${i.p - SAVE.oro}`); break; } SAVE.oro -= i.p; SAVE.tengo.push(p); SAVE.usa[tab] = p; SAVE.save(); if (SAVE.tengo.length >= 15) { GAME.prac = null; GAME.award('coleccion'); } SND.play('buy'); redraw(); break; }
      case 'menos': case 'mas': A[p] = Math.max(p === 'sens' || p === 'brillo' ? 1 : 0, Math.min(10, A[p] + (k === 'mas' ? 1 : -1))); applySet(); break; case 'tog': A[p] = !A[p]; if (p === 'vibra' && A.vibra && navigator.vibrate) navigator.vibrate(40); applySet(); break; case 'set': A[p] = p === 'dif' ? +q : q; applySet(); break;
      case 'borrar': if (!wipe) { wipe = 1; redraw(); } else { wipe = 0; SAVE.wipe(); GAME.title(); U.show('inicio'); U.toast('Partida borrada'); } break;
      case 'final': SAVE.fin[p] = 1; SAVE.elige = 0; SAVE.save(); if (SAVE.fin.ocupar && SAVE.fin.liberar) GAME.award('finales'); SND.play(p === 'liberar' ? 'out' : 'win'); U.show(p); break;
    }
  }
  const play = f => { U.hush(); U.log = []; U.hide(); GAME.start(f); };
  function applySet() { SAVE.save(); SND.volume(A.musica / 10, A.efectos / 10); GAME.quality(); redraw(); }

  // ---------- Controles ----------
  const IN = GAME.input, keys = {}; let stick = null, sx = 0, sy = 0, x0 = 0, y0 = 0, t0 = 0, moved = 0;
  const layout = () => { $('ctl').hidden = $('hud').hidden; $('base').hidden = A.control !== 'fijo'; document.body.classList.toggle('left', A.zurdo); };
  const ring = (x, y, on) => { const r = $('ring'); r.classList.toggle('on', on); r.style.transform = `translate(${x - 52}px,${y - 52}px)`; };
  const reach = () => 58 - A.sens * 4;
  let lx = 0, ly = 0;
  function drive(x, y) {
    lx = x; ly = y; let dx = x - sx, dy = y - sy; const d = Math.hypot(dx, dy), r = reach(); moved = Math.max(moved, d);
    if (d > r * 1.35 && A.control === 'libre') { sx = x - dx / d * r * 1.35; sy = y - dy / d * r * 1.35; ring(sx, sy, true); }      // la base sigue al dedo
    const k = d < 6 ? 0 : Math.min(1, .35 + .65 * (d - 6) / (r * .7)); if (moved > 6) { IN.x = d ? dx / d * k : 0; IN.y = d ? dy / d * k : 0; }
    $('knob').style.transform = `translate(${d ? dx / d * Math.min(d, 40) : 0}px,${d ? dy / d * Math.min(d, 40) : 0}px)`;
  }
  // Los tres botones comparten zona: gana el más cercano al dedo, y fallar por poco nunca hace otra cosa.
  const held = {};
  const nearest = (x, y) => {
    let best = null, bd = 1e9; for (const id of ['block', 'dodge', 'fire']) { const r = $(id).getBoundingClientRect(), d = Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2) - r.width / 2; if (d < bd) { bd = d; best = id; } }
    return bd < 26 ? best : null;
  };
  const press = id => { $(id).classList.add('hit'); if (id === 'block') { IN.block = true; IN.pulse = true; } else if (id === 'dodge') IN.dodge = { x: 0, y: 0 }; else IN.blaze = true; };
  const release = pid => { const id = held[pid]; if (!id) return; delete held[pid]; $(id).classList.remove('hit'); if (id === 'block' && !Object.values(held).includes('block')) IN.block = false; };
  // al volver de una pausa, los dedos que siguen apoyados siguen contando
  U.fingers = () => { if (stick !== null && !IN.x && !IN.y && moved > 6) drive(lx, ly); if (Object.values(held).includes('block')) IN.block = true; };
  const pad = $('gl');
  pad.addEventListener('pointerdown', e => {
    if (GAME.mode !== 'play') return; SND.start(); e.preventDefault(); try { pad.setPointerCapture(e.pointerId); } catch (x) { }
    const b = nearest(e.clientX, e.clientY); if (b) { held[e.pointerId] = b; press(b); return; } if (stick !== null) return;
    if (A.control === 'fijo') { const bs = $('base').getBoundingClientRect(), cx = bs.left + bs.width / 2, cy = bs.top + bs.height / 2; if (Math.hypot(e.clientX - cx, e.clientY - cy) > 110) return; sx = cx; sy = cy; } else { sx = e.clientX; sy = e.clientY; }
    stick = e.pointerId; t0 = e.timeStamp; x0 = lx = e.clientX; y0 = ly = e.clientY; moved = 0; $('knob').style.transform = ''; ring(sx, sy, true); if (A.control === 'fijo') { moved = 20; drive(e.clientX, e.clientY); }
  });
  pad.addEventListener('pointermove', e => { if (e.pointerId === stick) drive(e.clientX, e.clientY); });
  const up = e => {
    release(e.pointerId); if (e.pointerId !== stick) return; const dx = e.clientX - x0, dy = e.clientY - y0, d = Math.hypot(dx, dy), t = e.timeStamp - t0;
    if (e.type === 'pointerup' && GAME.mode === 'play') { if (d > 45 && t < 190) IN.dodge = { x: dx / d, y: dy / d }; else if (A.toque && A.control === 'libre' && moved < 10 && t < 260) IN.blaze = true; }
    stick = null; IN.x = IN.y = 0; ring(sx, sy, false);
  };
  pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up); pad.addEventListener('lostpointercapture', up);
  const KM = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' };
  const key = (e, v) => { if (e.code === 'Escape' && v) { U.back(); return; } const k = KM[e.code]; if (k) keys[k] = v; if (!v && (e.code === 'KeyE' || e.code === 'KeyL')) IN.block = false; if (GAME.mode !== 'play') return; if (e.code === 'KeyF') { if (v && !e.repeat) IN.act = true; return; } if (e.code === 'ShiftLeft' || e.code === 'KeyK') { if (v && !e.repeat) IN.dodge = { x: 0, y: 0 }; return; } if (e.code === 'KeyE' || e.code === 'KeyL') { IN.block = v; if (v && !e.repeat) IN.pulse = true; return; } if (e.code === 'Space') { e.preventDefault(); if (v && !e.repeat) IN.blaze = true; return; } if (!k) return; e.preventDefault(); IN.x = (keys.r ? 1 : 0) - (keys.l ? 1 : 0); IN.y = (keys.d ? 1 : 0) - (keys.u ? 1 : 0); };
  addEventListener('keydown', e => key(e, true)); addEventListener('keyup', e => key(e, false)); addEventListener('blur', () => { for (const k in keys) keys[k] = false; IN.block = false; });
  // botón atrás de Android: devuelve true si el juego lo usó
  U.back = () => { if (U.talking) { U.unhold(); return true; } const v = $('scr').hidden ? null : $('scr').dataset.v; if (GAME.mode === 'play') { GAME.pause(true); return true; } if (v === 'pausa') { GAME.pause(false); return true; } if (['tienda', 'bestiario', 'ajustes', 'guia', 'logros'].includes(v)) { act('volver'); return true; } if (v === 'fin' || v === 'ocupar' || v === 'liberar' || v === 'bienvenida' || v === 'practica') { act('casa'); return true; } return v === 'final' || v === 'favor'; };
  U.sleep = z => { if (z) { GAME.pause(true); SND.hold(true); } else SND.hold(false); };

  U.boot = () => {
    if (!GFX.init($('gl'))) { $('load').textContent = 'Este dispositivo no permite WebGL 2, que el juego necesita para dibujar la luz.'; return; }
    ART.build(); $('load').remove(); SND.volume(A.musica / 10, A.efectos / 10); GAME.quality(); GAME.title(); U.show(SAVE.elige ? 'final' : 'inicio'); if (SAVE.curso > 0) { SAVE.oro += SAVE.curso; U.toast(`Partida interrumpida: salvaste $${SAVE.curso}`); SAVE.curso = 0; SAVE.save(); if (!SAVE.elige) U.show('inicio'); } requestAnimationFrame(GAME.frame);
    document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) act(b.dataset.a); }); $('pause').onclick = () => GAME.pause(true); $('tax').onclick = () => { IN.act = true; }; $('gskip').onclick = () => { if (GAME.prac) GAME.prac.skip = true; };
    $('talk').onclick = () => U.unhold();
    let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(GFX.resize, 120); }); document.addEventListener('visibilitychange', () => U.sleep(document.hidden));
    $('gl').addEventListener('webglcontextlost', e => { e.preventDefault(); }); $('gl').addEventListener('webglcontextrestored', () => location.reload()); document.addEventListener('contextmenu', e => e.preventDefault());
  };
  return U;
})();
