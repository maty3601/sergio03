// Copia de la partida: la convierte en un código de texto (también dentro de un archivo) y la recupera después de revisarla.
// En la app los archivos los abre y guarda Android (window.Archivos, ver MainActivity.java). En el navegador se usa el código.
'use strict';
const COPIA = (() => {
  const C = { nueva: null }, ANTES = SAVE_KEY + '.antes', CUANDO = SAVE_KEY + '.copia', AVISO = SAVE_KEY + '.aviso';
  const lee = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, pon = (k, v) => { try { localStorage.setItem(k, v); return localStorage.getItem(k) === v; } catch (e) { return false; } };
  const suma = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return (h >>> 0).toString(16).padStart(8, '0'); };
  C.app = () => !!window.Archivos;

  // ---------- Código: VELA1-<suma>-<datos>. ----------
  C.codigo = () => { const b = btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(SAVE)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); return `VELA1-${suma(b)}-${b}.`; };
  C.texto = () => `La última vela: copia de la partida del ${GAME.fecha()}.\nPara recuperarla: Ajustes, Copia de la partida. No cambies nada de lo que sigue.\n\n${C.codigo()}\n`;
  // Devuelve los datos ya revisados, o lanza un error con el motivo para mostrarlo
  C.abre = texto => {
    const t = String(texto).replace(/\s+/g, ''), m = t.match(/VELA1-([0-9a-f]{8})-([\w-]+)\./); if (!m) throw Error(/VELA1-/.test(t) ? 'El código está cortado. Cópialo entero, con el punto del final.' : /VELA\d+-/.test(t) ? 'Esa copia es de una versión más nueva del juego.' : 'Ahí no hay ninguna copia de La última vela.');
    if (suma(m[2]) !== m[1]) throw Error('La copia está dañada: le falta algo o cambió por el camino.');
    try { return limpia(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[2].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))))); } catch (e) { throw Error('La copia está dañada y no se puede leer.'); }
  };
  // Solo pasa lo que el juego conoce, con el tipo que espera: lo demás se ignora
  function limpia(d) {
    if (!d || typeof d !== 'object' || Array.isArray(d)) throw Error(); const o = {}, num = (v, x = 1e9) => typeof v === 'number' && isFinite(v) ? Math.max(0, Math.min(x, v)) : 0, dia = v => /^\d{4}-\d\d-\d\d$/.test(v) ? v : '', lista = v => Array.isArray(v) ? [...new Set(v)] : [];
    for (const k of ['oro', 'toques', 'record', 'partidas', 'tutor2', 'practica', 'saltada', 'curso', 'elige']) o[k] = num(d[k]); o.diario = num(d.diario, DIARIO.length); o.hoy = dia(d.hoy); o.dia = dia(d.dia);
    for (const k of ['retos', 'fin', 'visto', 'muertes', 'logros', 'cuenta', 'sabe', 'gracia', 'uso', 'mata', 'est']) { o[k] = {}; for (const [i, v] of Object.entries(d[k] || {})) if (/^\w{1,24}$/.test(i) && num(v)) o[k][i] = num(v); }
    const ids = Object.values(ITEMS).flat().map(i => i.id); o.tengo = [...new Set(['pala', 'harapos', 'nada', 'sebo', ...lista(d.tengo).filter(i => ids.includes(i))])]; o.usa = {}; for (const k in ITEMS) { const i = d.usa && d.usa[k]; o.usa[k] = o.tengo.includes(i) && ITEMS[k].some(q => q.id === i) ? i : ITEMS[k][0].id; }
    o.atajos = [1, ...[4, 7, 11, 14, 17, 21].filter(f => lista(d.atajos).includes(f))]; o.inicio = o.atajos.includes(d.inicio) ? d.inicio : 1; o.opciones = lista(d.opciones).filter(i => FINALES.some(f => f.id === i)); const u = d.ulti; o.ulti = u && Object.values(FOES).some(f => f.n === u.e) ? { e: u.e, n: num(u.n) } : null;
    const V = { control: ['libre', 'fijo'], frases: ['normal', 'largas', 'pausa'], calidad: ['auto', 'alta', 'media', 'ahorro'], estilo: ['pixel', 'ascii'] }; o.aj = {}; for (const [k, v] of Object.entries(SAVE.aj)) { const n = (d.aj || {})[k]; o.aj[k] = typeof n !== typeof v || V[k] && !V[k].includes(n) ? v : typeof v === 'number' ? Math.round(num(n, k === 'dif' ? 2 : 10)) : n; }
    return o;
  }
  C.resumen = d => [['Tesoro', '$' + Math.round(d.oro)], ['Piso récord', d.record], ['Partidas', d.partidas], ['Objetos', d.tengo.length], ['Logros', LOGROS.filter(l => d.logros[l.id]).length], ['Retos', RETOS.filter(r => d.retos[r.id]).length], ['Finales', FINALES.filter(f => d.fin[f.id]).length], ['Diario', d.diario]];

  // ---------- Guardar ----------
  const hecha = () => { pon(CUANDO, GAME.fecha()); if (UI.open === 'copia') UI.show('copia'); };
  C.cuando = () => { const v = lee(CUANDO); if (!v) return 'nunca'; const n = Math.round((new Date(GAME.fecha()) - new Date(v)) / 864e5); return n < 1 ? 'hoy' : n === 1 ? 'ayer' : `hace ${n} días`; };
  C.archivo = () => window.Archivos.guardar(`la-ultima-vela-${GAME.fecha()}.txt`, C.texto());
  C.copiar = async () => {
    const t = C.codigo(); let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch (e) { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;left:0;top:0;opacity:0'; document.body.append(a); a.select(); try { ok = document.execCommand('copy'); } catch (e) { } a.remove(); }
    if (ok) { hecha(); UI.toast('Código copiado. Pégalo en una nota o un chat contigo'); return; } UI.show('copia', { codigo: t }); UI.toast('Mantén el dedo sobre el código para copiarlo');
  };

  // ---------- Recuperar ----------
  C.buscar = () => window.Archivos.abrir();
  C.lee = texto => { try { C.nueva = C.abre(texto); } catch (e) { SND.play('no'); UI.toast(e.message || 'No se pudo leer la copia'); return false; } UI.show('recuperar'); return true; };
  const cambia = (texto, aviso) => { const ahora = JSON.stringify(SAVE); if (!pon(ANTES, ahora) || !pon(SAVE_KEY, texto)) { SND.play('no'); UI.toast('El teléfono no dejó guardar. Tu partida sigue igual'); return; } SAVE.save = () => { }; pon(AVISO, aviso); location.reload(); };      // save se apaga para que nada pise lo nuevo antes de recargar
  C.acepta = () => { if (C.nueva) cambia(JSON.stringify(C.nueva), 'Partida recuperada'); };
  C.hayAntes = () => !!lee(ANTES);
  C.deshacer = () => { const t = lee(ANTES); if (t) cambia(t, 'Volvió la partida de antes'); };
  C.apartar = () => pon(ANTES, JSON.stringify(SAVE));      // antes de borrar la partida
  C.aviso = () => { const t = lee(AVISO); if (!t) return; try { localStorage.removeItem(AVISO); } catch (e) { } UI.toast(t); };

  // respuesta de Android: 'guardado', 'leido' (con el texto), 'sinapp' o 'error'
  C.responde = (que, texto) => { if (que === 'guardado') { hecha(); UI.toast('Copia guardada'); } else if (que === 'leido') { if (GAME.mode !== 'play') C.lee(texto); } else { SND.play('no'); UI.toast(que === 'sinapp' ? 'Este teléfono no tiene con qué abrir archivos. Usa el código' : 'No se pudo usar ese archivo'); } };
  return C;
})();
