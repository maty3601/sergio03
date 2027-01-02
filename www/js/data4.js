// Contenido de la 2.8: pisos 11 al 20, seis enemigos, tres jefes, el octavo final y las cuentas de la pantalla de estadísticas.
'use strict';

// ---------- Ambientes: pisos 11 a 13, 14 a 16 y 17 a 20 ----------
THEMES.push(
  { n: 'Las obras', mote: ['.', [.85, .68, .42], 3, 7], floor: ['#8a6c4a', '#775c40', '#967753'], wall: '#a88c66', top: '#43342a', amb: [.07, .055, .05], fog: [[1.05, .9, .65], .6], face: ['=====||===', '.:.o.||.:.', ':.:..||.o:', '=====||===', '.o:.:||:..', ':..:o||.:.'], props: ['andamio', 'andamio', 'carreta', 'picos', 'farolillo', 'barril'], solid: ['andamio'], glow: [1, .7, .28], notes: [0, 2, 3, 7, 9], root: 50 },
  { n: 'El barrio enterrado', mote: ['.', [1, .8, .45], 2, 5], floor: ['#6f6a7a', '#605b6c', '#7c7688'], wall: '#b08f78', top: '#3b3038', amb: [.06, .055, .085], fog: [[.95, .85, 1.05], .5], face: ['/\\/\\/\\/\\/\\', '|[#]||[#]|', '|[#]||[#]|', '|____||___', '| __ || __', '||__|||__|'], props: ['farola', 'portal', 'tendedero', 'tendedero', 'banco', 'barril'], solid: ['farola'], glow: [1, .74, .36], notes: [0, 3, 5, 7, 8], root: 53 },
  { n: 'El fondo', mote: ['*', [.7, .85, 1], 8, 8], floor: ['#5f657a', '#535a70', '#6c7288'], wall: '#8a93ae', top: '#23273c', amb: [.05, .06, .105], fog: [[.7, .85, 1.3], .7], face: ['\\  \\ \\  \\ ', ' \\  \\ \\  \\', '\\ \\  \\ \\  ', ' \\ \\  \\ \\ ', '\\  \\ \\  \\ ', '.:..:.:..:'], props: ['monton', 'monton', 'colmillo', 'palas', 'plato', 'huesos'], solid: ['colmillo'], glow: [.5, .75, 1.1], notes: [0, 2, 5, 7, 10], root: 45 });
Object.assign(BRILLO, { farolillo: 1, farola: 1, portal: 1, colmillo: 1 });

// ---------- Enemigos ----------
plus(FOES, {
  picapedrero: { n: 'Picapedrero', hp: 20, spd: 19, dmg: 15, w: 8, gold: 14, d: 'Clava el pico y abre una grieta que corre hacia ti. De cerca, pega como todos: mal y fuerte.', q: '«Cobra por metro. Por eso no para.»' },
  vagoneta: { n: 'Vagoneta maldita', hp: 20, spd: 17, dmg: 18, w: 9, gold: 13, d: 'Embiste en línea recta y arrolla a quien sea, también a los suyos. Contra la pared se queda volcada.', q: '«Sin frenos. Como tú, pero con ruedas.»' },
  sereno: { n: 'Sereno', hp: 19, spd: 27, dmg: 13, w: 7, gold: 15, d: 'Vigila las calles con un farol y un chuzo muy largo. Tres estocadas: la tercera tarda a propósito.', q: '«Las doce y nada está sereno.»' },
  chinchinero: { n: 'Chinchinero', hp: 16, spd: 31, dmg: 11, w: 7, gold: 15, d: 'Lleva el bombo a la espalda y gira. Cada golpe suelta un círculo. Después se marea.', q: '«Toca para nadie. Y aun así pasa el sombrero.»' },
  hoyo: { n: 'Hoyo hambriento', hp: 22, spd: 25, dmg: 18, w: 9, gold: 16, d: 'Un agujero con dientes. Aspira todo lo que tiene cerca y muerde. Rueda para soltarte.', q: '«Por fin un hoyo que viene a buscarte.»' },
  ciego: { n: 'Peón ciego', hp: 17, spd: 40, dmg: 13, w: 8, gold: 15, d: 'No ve: oye. Salta tres veces hacia donde hiciste ruido. Si te quedas quieto, te pierde.', q: '«Lleva tanto cavando que se le olvidó mirar.»' },
  capataz: { n: 'El Capataz', hp: 225, spd: 34, dmg: 23, w: 11, gold: 150, boss: 1, d: 'Jefe del piso 13. Silba y caen piedras, silba y pasan vagones. Cuando se queda sin aire, pégale.', q: '«Nos ofreció contrato. Indefinido. Muy indefinido.»' },
  casera: { n: 'La Casera', hp: 200, spd: 40, dmg: 21, w: 9, gold: 190, boss: 1, d: 'Jefa del piso 16. Llaves, escobazos y portazos. Cuando se enfada se quita la chancla, y la chancla vuelve.', q: '«Nadie le debe nada. Nadie vivo.»' },
  cava: { n: 'El Que Cava', hp: 260, spd: 30, dmg: 27, w: 13, gold: 300, boss: 1, d: 'Está en el piso 20, al fondo de todo. Cavó la cripta entera con esa pala. A mitad de la pelea silba, y alguien viene.', q: '«No está enfadado. Está ocupado.»' }
});
Object.assign(JEFES, { 13: ['capataz'], 16: ['casera'], 20: ['cava'] });
REPARTO.push(
  ['picapedrero', 'vagoneta', 'muerto', 'rata', 'murcielago', 'sepulturero', 'armadura'], ['picapedrero', 'vagoneta', 'sepulturero', 'mimico', 'craneo', 'grumo', 'verdugo', 'rata'], [],
  ['sereno', 'chinchinero', 'fantasma', 'ladrona', 'rata', 'llorona'], ['sereno', 'chinchinero', 'recaudador', 'ladrona', 'gargola', 'armadura', 'arana', 'monja'], [],
  ['ciego', 'hoyo', 'mano', 'murcielago', 'sanguijuela', 'fantasma'], ['ciego', 'hoyo', 'picapedrero', 'gargola', 'llorona', 'becario', 'mano'], ['ciego', 'hoyo', 'sereno', 'chinchinero', 'vagoneta', 'verdugo', 'monja'], []);
Object.assign(TOPE, { picapedrero: 3, vagoneta: 2, sereno: 3, chinchinero: 2, hoyo: 2, ciego: 3 });
// Del 21 en adelante sale cualquiera, pero siempre al menos dos de los de abajo
const REPARTO21 = [['picapedrero', 'vagoneta', 'sereno', 'chinchinero', 'hoyo', 'ciego'], ['monja', 'craneo', 'sepulturero', 'armadura', 'verdugo', 'llorona', 'becario', 'gargola', 'mano', 'fantasma', 'arana', 'recaudador', 'ladrona', 'mimico', 'monaguillo', 'rata', 'murcielago']];

plus(TIPS, {
  picapedrero: 'Un picapedrero. Cuando clave el pico, la grieta corre recta hacia ti: un paso al lado y pasa de largo.',
  vagoneta: 'Esa vagoneta va sin nadie. Ponte delante de una pared y quítate al final: se vuelca y es toda tuya.',
  sereno: 'Un sereno. Da tres estocadas. La última tarda más, para que ruedes antes de tiempo. No le creas.',
  chinchinero: 'Un chinchinero. Suelta tres círculos al compás: rueda con cada golpe de bombo. Luego se marea.',
  hoyo: '¡Ese hoyo tiene dientes! Te va a aspirar: corre hacia fuera o rueda.',
  ciego: 'No te ve. Te oye. Si te quedas quieto un momento, saltará donde ya no estás.',
  capataz: 'El Capataz. Un silbido: mira el suelo, caen piedras. Líneas rojas: va a pasar un vagón. Cuando jadee, pégale.',
  casera: 'La Casera tira llaves en abanico y da portazos que salen en círculo. Rueda a través. Y cuidado con la chancla.',
  cava: 'El Que Cava. Su pala abre surcos en todas direcciones: métete entre dos. Cuando se apoye a descansar, aprovecha.'
});

// ---------- Frases ----------
INSULTS.push('Arrendatario Moroso', 'Peón de Nadie', 'Turista del Abismo', 'Suela Gastada', 'Excavación Fallida', 'Su Hondísima', 'Medio Cubo');
plus(SAY, {
  capataz: ['Ese silbato era para nosotros. Creo que nos contrató.', 'El jefe de obra. Mira el suelo cuando silbe.'], casera: ['La Casera. Sonríe. No, mejor no sonrías.', 'Nos va a cobrar el mes entero, {n}.'], cava: ['Es él. El que hizo todo esto. Con ESA pala.', 'No te mira. Ni siquiera dejó de cavar.'],
  dinamita: ['¿Eso es dinamita? ¿Aquí ABAJO? ¿Quién le da permiso?'], chancla: ['¡LA CHANCLA! ¡Corre, que vuelve!'], perro: ['Silbó. Y algo viene corriendo. Con cuatro patas.'], cansado: ['Se paró a respirar. Yo no aguantaría ni una hora de su turno.'],
  zona10: ['Andamios. La cripta todavía está en obras. Qué desastre.', 'Polvo, tablas y nadie con casco.', 'Cuidado con ese poste. Creo que sostiene todo lo demás.'],
  zona11: ['Un barrio entero aquí abajo. Con farolas y todo.', 'Hay luz en las ventanas. No mires quién la enciende.', 'Las calles están limpias. Eso es lo que más miedo da.'],
  zona12: ['Aquí se acaban las paredes que hizo alguien. Lo demás es pala.', 'Qué silencio. Se oye hasta mi cera.', 'Hace frío, y no es del que se quita con fuego.'],
  // la historia del que cavó: una por piso
  piso11: ['Esto no estaba la última vez. Alguien sigue cavando.'], piso12: ['Los planos dicen «más abajo». Solo dicen eso. En todas las hojas.'], piso13: ['El que manda aquí tampoco sabe para qué cavan. Nadie se atreve a preguntar.'],
  piso14: ['El pueblo se hundió cuando les cavaron debajo. Nadie se mudó. Qué gente.'], piso15: ['Los vecinos se quejan del de abajo. Dicen que trabaja de noche. Aquí siempre es de noche.'], piso16: ['En la puerta dice «se aceptan mascotas». Está escrito con mucho cariño. Qué raro.'],
  piso17: ['Marcas de pala. Miles. Y todas de la misma mano.'], piso18: ['Hay una tabla clavada: «Aquí no. Más hondo». Y otra igual. Y otra.'], piso19: ['¿Oyes? Silba. No es a nosotros. Está llamando a alguien.'], piso20: ['Una caja de madera. Chiquita. Eso no es para una persona, {n}.'],
  piso21: ['¿Un cementerio? Bajamos tanto que dimos la vuelta.', 'Debajo del fondo hay más. Claro que hay más.', 'Aquí casi no hay aire. Voy a durar menos en cada piso. Camina.'],
  marca: ['Nadie ha llegado tan abajo. No sé si es un cumplido.', 'Piso nuevo. Lo anoto en mi cera.', '¡Récord! Nadie va a creerte. Yo estaba y no me lo creo.'],
  vagonazo: ['¡Atropelló a los suyos! Me cae bien ese carro.'],
  start: ['Dicen que hay algo más abajo del final. Dicen tonterías. O no.', 'Hoy traje cera extra de paciencia. Poca.', 'Si encuentras el fondo, salúdalo de mi parte.'],
  kill: ['Otro que ya no paga arriendo.', 'Ese tenía turno hasta las seis.', 'Se lo llevó la pala.'], down: ['¿Todavía queda más abajo? ¿Quién cavó esto?', 'Otro escalón menos para el final. Si es que hay.'], idle: ['Hasta el que cava descansa menos que tú.']
});
Object.assign(SAY_LLEVA, { pala: [...SAY_LLEVA.pala, 'La pala. Alguien ahí abajo tiene una igual. Más grande.'] });
SALUDOS.normal.push('Anoche oí cavar. Debajo de todo. Debajo de mí.', 'El último piso no era el último. Me siento estafada.');
DEATHS.golpe.push('{e} te hizo un hueco. Literalmente.'); DEATHS.oscuridad.push('La vela se acabó. Abajo, alguien siguió cavando.');

// ---------- Final, logros y guía ----------
FINALES.push({ id: 'hueso', n: 'Bastante hondo', h: 'En el piso 20 está quien cavó la cripta. Véncelo y échale una mano.' });
LOGROS.push(
  { id: 'jefe13', n: 'Huelga general', d: 'Vence al Capataz, en el piso 13.', p: 250 },
  { id: 'jefe16', n: 'Te devuelvo las llaves', d: 'Vence a la Casera, en el piso 16.', p: 300 },
  { id: 'jefe20', n: 'Tocar fondo', d: 'Vence a El Que Cava, en el piso 20.', p: 400 },
  { id: 'infinito', n: 'El fondo tenía fondo', d: 'Llega al piso 25.', p: 400 });
{
  const L = id => LOGROS.find(l => l.id === id); L('jefes').d = 'Vence a los nueve jefes.'; L('finales7').d = 'Mira los ocho finales.'; L('hondo').n = 'Más abajo que abajo'; RETOS.find(r => r.id === 'junta').d = 'Seis jefes, uno detrás de otro.';
  const s = GUIA.find(g => g[0] === 'Secretos')[1]; s[s.length - 1] = s[s.length - 1].replace('siete', 'ocho');
}
GUIA.splice(GUIA.findIndex(g => g[0] === 'Retos'), 0, ['Debajo del piso 10', ['Vencer al Primer Ladrón abre los pisos 11 al 20, con tres zonas nuevas. Puedes empezar directo ahí desde la portada.', 'Hay jefes en los pisos 13, 16 y 20, y cada uno abre un atajo.', 'Del 21 en adelante no hay final: en cada piso pegan más fuerte y la vela se gasta más rápido. Hay un jefe cada cinco. Arriba ves tu récord.']]);

// ---------- Estadísticas ----------
// Cada fila: nombre, valor y lo que opina la vela. s: los números ya sumados (ver G.cuentas en hondo.js)
const CUENTAS = [
  ['Partidas', s => s.partidas, s => s.partidas < 1 ? 'Cero. Perfecto. Déjalo así.' : s.partidas < 10 ? 'Todavía puedes fingir que es casualidad.' : s.partidas < 50 ? 'Ya te guardan el sitio abajo.' : 'A estas alturas vives aquí.'],
  ['Tiempo bajo tierra', s => s.tiempo, s => s.t < 600 ? 'Menos que una siesta.' : s.t < 7200 ? 'Con eso se aprende a cocinar. Digo.' : s.t < 36000 ? 'Yo ardí todo ese rato. De nada.' : 'El sol pregunta por ti.'],
  ['Mejor piso', s => s.record || '-', s => !s.record ? 'Hay que bajar para que cuente.' : s.record < 4 ? 'Desde ahí todavía se ve el cielo.' : s.record < 11 ? 'No está mal. Está profundo, que no es lo mismo.' : s.record < 21 ? 'Más abajo que el final. Qué necesidad.' : 'Ya ni hay carteles por ahí.'],
  ['Arma favorita', s => s.arma, s => s.armaQ || 'Aún no te casas con ninguna.'],
  ['Vela favorita', s => s.vela, s => s.velaQ || 'Más te vale que sea yo.'],
  ['Quien más te apaga', s => s.asesino, s => !s.asesinoN ? 'Nadie todavía. Sospechoso.' : s.asesinoN < 3 ? `Van ${s.asesinoN}. Puede ser mala suerte.` : s.asesinoN < 10 ? `Van ${s.asesinoN}. Ya es una relación.` : `Van ${s.asesinoN}. Invítale algo, por lo menos.`],
  ['Enemigos vencidos', s => s.total, s => s.total < 50 ? 'Un comienzo tímido.' : s.total < 500 ? 'El barrio empieza a murmurar.' : 'Queda menos gente abajo que arriba.'],
  ['Tu víctima habitual', s => s.victima, s => s.victimaN ? `${s.victimaN} veces. Algo te hizo.` : 'Ninguna. Qué paz.'],
  ['Jefes vencidos', s => s.jefes, s => !s.jefes ? 'Te esperan sentados.' : s.jefes < 10 ? 'Y ninguno dejó carta de recomendación.' : 'Están pensando en sindicarse.'],
  ['Golpes esquivados', s => s.esquivos, s => s.esquivos < 25 ? 'Los otros los paré yo. Con la cara.' : 'Ruedas mejor de lo que caminas.'],
  ['Bloqueos perfectos', s => s.perfectos, s => s.perfectos < 10 ? 'Fueron sin querer. Tranquilo, no digo nada.' : 'Vale, eso sí que sabes hacerlo.'],
  ['Tesoro salvado', s => '$' + s.ganado, s => s.ganado < 300 ? 'Los muertos eran más pobres que tú.' : s.ganado < 5000 ? 'Y sigues con los mismos zapatos.' : 'Podrías comprarte una lámpara. Ni se te ocurra.'],
  ['Cabos encontrados', s => s.cabos, s => s.cabos ? 'Tengo que dejar de comerme a la familia.' : 'Tengo hambre.']];
