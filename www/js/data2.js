// Contenido de la versión 2: objetos, enemigos, ambientes, rarezas, encuentros, frases, logros y guía.
'use strict';
const plus = (o, n) => { for (const k in n) Array.isArray(n[k]) ? o[k] = [...(o[k] || []), ...n[k]] : o[k] = n[k]; };
plus(ITEMS, {
  arma: [
    { id: 'latigo', n: 'Látigo de sacristán', p: 90, d: 'Daño 2 desde muy lejos. Silba.', dmg: 2, rng: 33, rate: .7, c: [1, .8, .55] },
    { id: 'antorcha', n: 'Antorcha', p: 150, d: 'Daño 3, quema y alumbra 12% más. La vela la odia.', dmg: 3, rng: 20, rate: .8, burn: 1, lk: 1.12, c: [1, .5, .15] },
    { id: 'cetro', n: 'Cetro con cráneo', p: 330, d: 'Daño 3. Cada golpe adelanta medio segundo la recarga de tus poderes.', dmg: 3, rng: 23, rate: .65, pcr: .5, c: [.75, .5, 1] },
    { id: 'ballesta', n: 'Ballesta de feria', p: 450, d: 'Daño 5. Dispara sola a lo lejos.', dmg: 5, rng: 60, rate: 1.05, shot: 1, c: [.9, .95, 1] },
    { id: 'tridente', n: 'Tridente de altar', p: 480, d: 'Daño 6 a todo lo que haya en línea, desde lejos.', dmg: 6, rng: 33, rate: .85, line: 1, c: [.7, .85, 1] },
    { id: 'martillo', n: 'Martillo de sellar', p: 620, d: 'Daño 11. Lento, empuja y aturde.', dmg: 11, rng: 21, rate: 1.4, stun: .9, kb: 2.2, c: [.85, .8, .7] },
    { id: 'sierra', n: 'Sierra de huesos', p: 720, d: 'Daño 3, pero no para nunca.', dmg: 3, rng: 17, rate: .2, c: [1, .6, .6] },
    { id: 'mandoble', n: 'Mandoble heredado', p: 1300, d: 'Daño 20 a todos. Pesa más que la culpa.', dmg: 20, rng: 27, rate: 1.3, all: 1, c: [.8, .9, 1] }],
  armadura: [
    { id: 'chaleco', n: 'Chaleco de bolsillos', p: 120, d: '10% menos cera por golpe y 15% más tesoro.', def: .1, gold: 1.15, c: '#b0783c' },
    { id: 'bufon', n: 'Traje de bufón', p: 200, d: '10% menos cera y esquivas 1 de cada 6 golpes. Nadie te toma en serio.', def: .1, dodge: .17, c: '#d84a8a' },
    { id: 'toga', n: 'Túnica de becario', p: 310, d: '20% menos cera y los poderes se recargan 15% antes.', def: .2, pcd: .85, c: '#3f8a62' },
    { id: 'plumas', n: 'Capa de cuervo', p: 430, d: '25% menos cera, corres más y esquivas más seguido.', def: .25, spd: 1.08, rc: .8, c: '#5a6490' },
    { id: 'mortaja', n: 'Mortaja helada', p: 620, d: '30% menos cera. Quien te golpea se congela.', def: .3, chill: 1.4, c: '#8fd0e8' },
    { id: 'clavos', n: 'Coraza de clavos', p: 740, d: '35% menos cera y devuelve el golpe.', def: .35, thorn: 3, c: '#8a5a48' },
    { id: 'manto', n: 'Manto real', p: 1150, d: '55% menos cera y 20% más tesoro. Huele a rata.', def: .55, gold: 1.2, c: '#9a2c4c' }],
  equipable: [
    { id: 'sal', n: 'Saquito de sal', p: 100, d: 'Los enemigos tardan un 30% más en notar que existes.', sneak: .7 },
    { id: 'tintero', n: 'Tintero', p: 160, d: 'Tus poderes se recargan 15% antes.', pcd: .85 },
    { id: 'dado', n: 'Dado cargado', p: 190, d: 'Barajar los favores es gratis una vez en cada elección.', dado: 1 },
    { id: 'llave', n: 'Llave maestra', p: 210, d: 'Los cofres traen 50% más tesoro y 8 segundos de cera.', llave: 1 },
    { id: 'muela', n: 'Muela del juicio', p: 250, d: 'Uno de cada diez golpes hace el triple de daño.', crit: .1 },
    { id: 'herradura', n: 'Herradura oxidada', p: 280, d: 'Los favores raros aparecen más a menudo.', luck: 1.8 },
    { id: 'cascabel', n: 'Cascabel', p: 340, d: 'Un gato negro baja contigo desde el principio.', cat: 1 },
    { id: 'pluma', n: 'Pluma de escribano', p: 400, d: 'El poder con el que empiezas ya viene en nivel 2.', pluma: 1 },
    { id: 'reloj', n: 'Reloj de arena', p: 460, d: 'La vela se gasta 12% más despacio.', drain: .88 },
    { id: 'guante', n: 'Guantelete', p: 500, d: 'Tras un bloqueo perfecto, tu siguiente golpe hace el triple.', contra: 1 },
    { id: 'saco', n: 'Saco sin fondo', p: 700, d: 'Si mueres salvas tres cuartas partes del tesoro, no la mitad.', keep: .75 }],
  vela: [
    { id: 'canela', n: 'Vela de canela', p: 170, d: '3:10. Cada enemigo vencido le devuelve 1 segundo.', t: 190, heal: 1, c: '#ff8a5a', w: '#a8603c', l: [1, .7, .5], q: 'Huelo a postre. Tú no.' },
    { id: 'cumple', n: 'Vela de cumpleaños', p: 260, d: '3:10. Gana 12 segundos cada vez que bajas de piso.', t: 190, floor: 12, c: '#ff9ad0', w: '#ffd0e8', l: [1, .74, .84], q: 'Pide un deseo. Ya sé cuál. No.' },
    { id: 'negra', n: 'Vela negra', p: 380, d: 'Dura 3 minutos. Tus poderes hacen 35% más de daño.', t: 180, pdm: 1.35, c: '#b070ff', w: '#3a2c48', l: [.86, .66, 1], q: 'Soy la que no venden en las iglesias.' },
    { id: 'doble', n: 'Vela de dos mechas', p: 500, d: '2:50. Cada llamarada sale dos veces.', t: 170, twin: 1, c: '#ffb84a', w: '#e8d0a0', l: [1, .8, .5], q: 'Somos dos. Las dos pensamos lo mismo de ti.' },
    { id: 'pozo', n: 'Vela de pantano', p: 660, d: '3:30. La llamarada envenena a los que quedan vivos.', t: 210, toxic: 1, c: '#7ae04a', w: '#c8dca0', l: [.72, 1, .55], q: 'No respires hondo. Es un consejo general.' },
    { id: 'real', n: 'Vela real', p: 1100, d: '4:20. Empiezas la partida con un favor extra.', t: 260, gift: 1, light: 1.08, c: '#ffcf5a', w: '#c83a4a', l: [1, .85, .55], q: 'Arrodíllate. No, mejor corre.' }]
});
for (const k in ITEMS) ITEMS[k].sort((a, b) => a.p - b.p);

plus(FOES, {
  rata: { n: 'Rata de cripta', hp: 4, spd: 46, dmg: 6, w: 5, gold: 2, d: 'Siempre viene con primas. Muerden y se apartan.', q: '«Una rata es un aviso. Cuatro son una reunión.»' },
  murcielago: { n: 'Murciélago', hp: 6, spd: 44, dmg: 9, w: 6, gold: 3, d: 'Revolotea sin sentido hasta que se lanza en línea recta.', q: '«Ciego y con mejor puntería que tú.»' },
  grumo: { n: 'Grumo de cera', hp: 12, spd: 20, dmg: 11, w: 6, gold: 4, d: 'Cera con rencor. Al morir se parte en dos, y los trozos pequeños te devuelven cera.', q: '«No lo mires así. Podría ser mi sobrino.»' },
  arana: { n: 'Araña viuda', hp: 13, spd: 26, dmg: 10, w: 7, gold: 7, d: 'Mantiene la distancia y escupe tela que te frena.', q: '«Ocho patas y ninguna vergüenza.»' },
  fantasma: { n: 'Fantasma', ghost: 1, hp: 9, spd: 21, dmg: 12, w: 7, gold: 8, d: 'Atraviesa paredes. Las armas le hacen la mitad; el fuego y los poderes, mucho más.', q: '«Está frío. Y muy dolido.»' },
  gargola: { n: 'Gárgola', hp: 24, spd: 24, dmg: 22, w: 8, gold: 12, d: 'Finge ser una estatua. Salta donde estás y se queda clavada un momento.', q: '«¿Esa estatua parpadeó?»' },
  mano: { n: 'Mano de difunto', hp: 12, spd: 40, dmg: 11, w: 6, gold: 7, d: 'Se mueve bajo tierra y sale para agarrarte. Fuera del suelo es lenta.', q: '«Solo quiere saludar. Para siempre.»' },
  monaguillo: { n: 'Monaguillo encendido', hp: 8, spd: 40, dmg: 24, w: 5, gold: 6, d: 'Corre hacia ti y estalla. Su explosión también daña a los demás.', q: '«Yo también tuve una etapa así.»' },
  becario: { n: 'Aprendiz de nigromante', hp: 14, spd: 24, dmg: 10, w: 6, gold: 13, d: 'Levanta muertos mientras se esconde. Golpéalo cuando recita y se le olvida el hechizo.', q: '«Lleva tres años de prácticas. Sin cobrar.»' },
  llorona: { n: 'Llorona', hp: 15, spd: 14, dmg: 10, w: 7, gold: 11, d: 'Su llanto sale en círculos. Rueda para atravesarlos.', q: '«Déjala. Ha tenido unos siglos difíciles.»' },
  armadura: { n: 'Armadura vacía', hp: 18, spd: 18, dmg: 14, w: 8, gold: 14, shield: 1, d: 'Su escudo para tu arma. Pégale después de su ataque, o atúrdela primero.', q: '«Dentro no hay nadie. Como en casa.»' },
  verdugo: { n: 'Verdugo', hp: 34, spd: 16, dmg: 18, w: 10, gold: 34, d: 'Lento, enorme y sin prisa. Tras dos hachazos necesita respirar.', q: '«Trabajo estable. Horario de noche.»' },
  reflejo: { n: 'Tu reflejo', hp: 26, spd: 40, dmg: 15, w: 6, gold: 26, d: 'Sale del espejo. Embiste y pega como tú, pero sin dudar. Si le ganas, deja un favor raro.', q: '«El guapo de los dos.»' },
  reyrata: { n: 'Rey Rata', hp: 86, spd: 26, dmg: 22, w: 12, gold: 65, boss: 1, d: 'Jefe del piso 3. Embiste en línea recta: haz que se estrelle contra la pared.', q: '«Su corona es robada. Respeto.»' },
  organista: { n: 'El Organista', hp: 165, spd: 34, dmg: 20, w: 10, gold: 115, boss: 1, d: 'Jefe del piso 6. Toca, dispara notas y hace brotar tubos. Cuando acaba la pieza, saluda: ahí.', q: '«Toca siempre la misma. La de tu entierro.»' },
  cerero: { n: 'Maese Cerero', hp: 185, spd: 15, dmg: 30, w: 14, gold: 120, boss: 1, d: 'Jefe del piso 6. Lanza cera hirviendo que arde en el suelo y suelta grumos.', q: '«Ese me hizo a mí. No le debo nada.»' }
});
// Enemigos posibles en cada piso; cada vez salen solo unos pocos, así dos pisos 4 no se parecen
const REPARTO = [null,
  ['polilla', 'muerto', 'rata', 'murcielago', 'muerto', 'grumo'], ['polilla', 'muerto', 'mimico', 'sanguijuela', 'rata', 'murcielago', 'grumo'], [],
  ['muerto', 'monja', 'mimico', 'craneo', 'arana', 'murcielago', 'mano', 'gargola', 'grumo', 'fantasma'], ['monja', 'craneo', 'sepulturero', 'polilla', 'fantasma', 'arana', 'gargola', 'monaguillo', 'becario', 'mano'], [],
  ['ladrona', 'sepulturero', 'sanguijuela', 'polilla', 'armadura', 'llorona', 'becario', 'mano', 'fantasma', 'rata', 'monaguillo'], ['recaudador', 'ladrona', 'monja', 'sepulturero', 'armadura', 'verdugo', 'gargola', 'llorona', 'arana', 'monaguillo'],
  ['recaudador', 'craneo', 'monja', 'ladrona', 'mimico', 'sanguijuela', 'verdugo', 'armadura', 'becario', 'llorona', 'grumo', 'fantasma'], []];
const TOPE = { verdugo: 1, becario: 1, recaudador: 1, craneo: 1, llorona: 2, monja: 2, rata: 2, gargola: 3, ladrona: 2, mano: 3, mimico: 2, monaguillo: 3 };      // cuántos por piso como mucho
const JEFES = { 3: ['enterrador', 'reyrata'], 6: ['abadesa', 'organista', 'cerero'], 10: ['primero'] };
// Rarezas: un enemigo común con algo extra y mejor botín
const RAROS = {
  veloz: { n: 'veloz', c: [1, 1, .45], spd: 1.45, hp: 1, d: 'corre mucho más' },
  hierro: { n: 'de hierro', c: [.75, .85, 1], hp: 1.1, arm: .55, d: 'aguanta casi el doble' },
  ardiente: { n: 'ardiente', c: [1, .5, .2], hp: 1.2, d: 'deja fuego a su paso' },
  colosal: { n: 'colosal', c: [1, .75, .6], hp: 2, dmg: 1.25, spd: .9, sc: 1.3, d: 'es enorme' },
  sediento: { n: 'con sed', c: [1, .3, .45], hp: 1.3, d: 'se cura cuando te golpea' },
  dorado: { n: 'de oro', c: [1, .85, .3], hp: 1.2, gold: 3, d: 'vale una fortuna' },
  inestable: { n: 'inestable', c: [.6, 1, .5], hp: 1, d: 'estalla al morir' }
};
// Lo que puede pasar en un piso
const MODOS = [
  { id: 'niebla', n: 'Niebla espesa', d: 'Ves menos, pero hay más tesoro.', light: .84, gold: 1.5 },
  { id: 'roja', n: 'Luna roja', d: 'Todo corre más. Cada enemigo vencido te da 2 segundos.', spd: 1.18, heal: 2 },
  { id: 'helada', n: 'Helada', d: 'La vela se gasta más despacio, y tú también.', drain: .7, slow: .92 },
  { id: 'brujas', n: 'Noche de brujas', d: 'Tus poderes se recargan el doble de rápido.', pcd: 2 },
  { id: 'luto', n: 'Día de luto', d: 'Casi todos están en otro entierro.', foes: .55 },
  { id: 'plaga', n: 'Plaga', d: 'Ratas por todas partes, y todas con monedas.', rats: 3, gold: 1.2 },
  { id: 'trampas', n: 'Suelo traicionero', d: 'Hay pinchos. También un cofre de más.', traps: 9, chests: 1 },
  { id: 'mercado', n: 'Noche de mercado', d: 'Hay un mercader en este piso.', force: 'mercader' },
  { id: 'velorio', n: 'Velorio', d: 'Más cabos de vela y más dolientes.', cabos: 2, foes: 1.25 },
  { id: 'raros', n: 'Mala sangre', d: 'Hay enemigos raros, con mejor botín.', elite: 3 }];
const ENCUENTROS = ['mercader', 'pozo', 'atril', 'espejo', 'jaula', 'tahur'];

// Ambientes alternativos: en cada partida toca uno de los dos en cada tramo
THEMES.push(
  { n: 'Huerto de calabazas', mote: ['.', [1, .6, .2], 4, 5], floor: ['#7d6a3e', '#6b5c38', '#87743f'], wall: '#93805e', top: '#4a3c28', amb: [.085, .075, .12], fog: [[1.1, .8, .6], .6], face: ['|-|-|-|-|-', '| | | | | ', '|-|-|-|-|-', '| | | | | ', '|-|-|-|-|-', 'vVwvVvwVvV'], props: ['calabaza', 'calabaza', 'barril', 'arbol', 'cruz', 'tumba'], solid: ['arbol'], glow: [1, .55, .15], notes: [0, 3, 5, 7, 10], root: 58, grass: 1 },
  { n: 'Biblioteca prohibida', mote: ['.', [.8, .6, 1], 2, 5], floor: ['#7a5a44', '#6c4f3e', '#87654a'], wall: '#a07a58', top: '#3c2a24', amb: [.05, .04, .07], fog: [[.9, .8, 1], .3], face: ['==========', '|I|II|I|II', 'I|II|I|II|', '==========', '|II|I|II|I', '=|==|==|=='], props: ['librero', 'librero', 'telarana', 'columna', 'barril', 'cirios'], solid: ['columna'], glow: [1, .7, .35], notes: [0, 2, 3, 7, 8], root: 51 },
  { n: 'Cripta helada', mote: ['*', [.6, .8, 1], -5, 8], floor: ['#7f97ab', '#70889e', '#8ea5b6'], wall: '#a8c4d8', top: '#34495c', amb: [.05, .075, .11], fog: [[.8, 1, 1.25], .65], face: ['/\\__/\\__/\\', '| |  | |  ', '|*|  |*|  ', '| |__| |__', '|_|  |_|  ', 'VvVVvVvVVv'], props: ['hielo', 'hielo', 'estatua', 'columna', 'lapida0', 'banco'], solid: ['hielo', 'columna', 'estatua'], glow: [.5, .8, 1], notes: [0, 2, 7, 9, 12], root: 54 },
  { n: 'Alcantarillas', mote: ['o', [.5, .8, .2], 5, 5], floor: ['#667052', '#59634a', '#727c5a'], wall: '#8a9468', top: '#333c2a', amb: [.05, .07, .035], fog: [[.8, 1, .5], .7], water: .55, wcol: '#5a8a2e', face: ['_|___|___|', '___|___|__', '(_)_|_(_)_', '___|___|__', '_|___|___|', '~-~~-~-~~-'], props: ['tubo', 'tubo', 'barril', 'hongo', 'hongo', 'huesos'], solid: ['tubo'], glow: [.3, 1, .75], notes: [0, 1, 3, 6, 7], root: 44 },
  { n: 'Las calderas', mote: ['\'', [1, .5, .15], 20, 10], floor: ['#8a5c50', '#7a5048', '#986858'], wall: '#b08070', top: '#4c2c2a', amb: [.095, .04, .025], fog: [[1.2, .7, .45], .4], face: ['#=#==#=#==', '==#==#=#=#', '|_||_||_||', '==#=#==#==', '#==#==#=#=', 'nnNnnNnNnn'], props: ['horno', 'horno', 'cadena', 'barril', 'estalagmita', 'cirios'], solid: ['horno', 'estalagmita'], glow: [1, .45, .15], notes: [0, 1, 5, 6, 8], root: 43, veins: 1 });
const BRILLO = { cirios: 1, corazon: 1, horno: 1, hongo: 1, calabaza: 1 };      // decorado que alumbra

INSULTS.push('Conde de la Pala', 'Vergüenza de Topo', 'Casi Héroe', 'Abono Futuro', 'Visitante Frecuente', 'Cabeza de Cabo', 'Sin Seguro', 'Pulgares Torpes', 'Duque del Barro', 'Ceniza con Patas');
plus(SAY, {
  start: ['Diez pisos, {n}. O tres. Seamos realistas.', 'Trae el saco. Yo traigo el desprecio.'], blaze: ['Ardor de estómago, versión profesional.', 'Ahí va mi juventud.'], miss: ['Muy decorativo.'],
  hit: ['Apunta: eso se esquivaba.', 'Con la cara no se bloquea, {n}.'], gold: ['Cling. La banda sonora de tu alma.', 'Más para el saco.'], cabo: ['Era joven. Estaba rico.'], low: ['Veo borroso. Tú siempre te ves borroso.'], crit: ['¡Me voy por el desagüe!'],
  kill: ['Ya estaba muerto, pero ahora se nota.', 'Siguiente.', 'Que pase el próximo.'], idle: ['Tómate tu tiempo. Es el mío.'], dark: ['Algo respira a compás. No somos nosotros.'], down: ['Yo no bajaría. Pero nadie me pregunta.', 'Este piso huele peor. Lo echaba de menos.'],
  poder: ['¡Eso sí que fue elegante!', 'Magia. Qué vulgar. Otra vez.', 'Te queda mejor que la pala.', 'No sabía que podías hacer eso. Tú tampoco.'], vacio: ['¿Contra quién? No hay nadie.', 'Guárdalo para alguien que exista.'], poderlv: ['Ahora hace más ruido. Me gusta.', 'Has leído la segunda página. Qué orgullo.'],
  nuevo: ['Un truco nuevo. Apúntame a otro lado.', 'Eso lo aprendes en una cripta, no en la escuela.'], raro: ['Ese es raro. Más que tú, digo.', 'Mira cómo brilla. Mala señal, buen botín.'],
  reyrata: ['Lleva corona. Que no se te suba a la cabeza: embiste recto.', '¡Que se estrelle él, no tú!'], organista: ['Otra vez esa canción. Espera a que salude y pégale.', '¡Desafina! ¡Digo, cuidado con los tubos!'], cerero: ['Ese... ese me hizo. Cuidado con la cera que tira: quema.', '¡No pises los charcos!'],
  mercader: ['Precios de cementerio.', 'Regatea. No, mejor no hables.'], pozo: ['Has tirado dinero a un agujero. Otra vez.'], pozobien: ['Funcionó. No te acostumbres.'], pozomal: ['Abajo había alguien. Ahora arriba.'],
  atril: ['Leerlo me dolió a mí. Qué sorpresa.'], espejo: ['Eres tú, pero con mejor postura.'], espejobien: ['Le ganaste a tu reflejo. Terapia barata.'], jaula: ['Un gato. Por fin alguien con criterio.'], tahurgana: ['Ganaste. Sospechoso.'], tahurpierde: ['Apostaste contra un esqueleto en su casa.'],
  reliquia: ['¡Pesa! Y... acabas de despertar a todo el piso.'], pergamino: ['Un pergamino. Con faltas de ortografía.'], tela: ['¡Telaraña! Me da alergia.'], agarra: ['¡Te tiene del tobillo!'], estallar: ['¡Va a estallar! ¡FUERA!'], gargola: ['¡La estatua! ¡Lo SABÍA!'],
  becario: ['Está recitando. Interrúmpelo.'], fusion: ['Espera. Esas dos cosas juntas no deberían funcionar.'], saltar: ['¿Nada? Qué digno. Toma cera.'], tienda: ['Un placer hacer negocios con un muerto.']
});
DEATHS.oscuridad.push('Todo negro. La vela tenía razón, que es lo peor.', 'Nadie vio cómo terminó. Literalmente.'); DEATHS.golpe.push('{e} te añadió a la decoración.', 'Causa de la muerte: {e}. Y tus decisiones.');
TUTOR.splice(4, 0, { t: 31, s: 'El botón redondo de la derecha es tu poder. Casi no gasta cera, pero tarda en recargarse: úsalo mucho.' }); TUTOR[5].t = 40;
PRACTICA.splice(6, 0, { s: 'Te presto un poder. Es el botón nuevo, a la derecha: púlsalo cuando haya alguien cerca. Tarda unos segundos en volver. En cada partida eliges con cuál bajas y encuentras más.', g: 'Usa tu poder contra el muerto' });
PRACTICA[3].s = 'También puedes cubrirte. Mantén pulsado Bloquear cuando salga el «!»: pierdes solo una cuarta parte de la cera.';
plus(TIPS, {
  rata: 'Ratas. Muerden y se apartan. Júntalas y usa fuego o un poder.',
  murcielago: 'Un murciélago. Cuando se quede quieto en el aire, va a lanzarse recto: muévete de lado.',
  grumo: 'Un grumo de cera. Al morir se parte en dos. Los pequeños me devuelven cera, así que no los dejes escapar.',
  arana: 'Una araña. Su tela te frena. Acércate en zigzag o rueda.',
  fantasma: 'Un fantasma. Tu arma apenas lo toca: usa Fuego o un poder.',
  gargola: '¡Esa estatua se movió! Salta al círculo del suelo: sal de ahí y pégale mientras está clavada.',
  mano: 'Una mano bajo tierra. Cuando el círculo se ponga rojo, sal de él. Luego aprovecha: fuera del suelo no corre.',
  monaguillo: '¡Ese va a estallar! Aléjate del círculo, o mátalo antes. Si revienta junto a otros, mejor.',
  becario: 'Un aprendiz de nigromante. Ve a por él primero: si lo golpeas mientras recita, no levanta a nadie.',
  llorona: 'Una llorona. Su llanto crece en círculos: rueda justo cuando te alcance.',
  armadura: 'Una armadura vacía. El escudo para tu arma. Espera su golpe, esquiva y pégale entonces. El fuego y los poderes sí le entran.',
  verdugo: 'El verdugo da dos hachazos y se cansa. Esquiva los dos y es todo tuyo.',
  reflejo: 'Tu reflejo. Se echa atrás, embiste y luego duda un segundo. Ese segundo es tuyo.',
  reyrata: 'El Rey Rata embiste en línea recta. Ponte delante de una pared y quítate al final: se queda aturdido.',
  organista: 'El Organista toca y luego saluda. Esquiva las notas, sal de los círculos y pégale cuando se incline.',
  cerero: 'Maese Cerero lanza cera a los círculos y la deja ardiendo. Muévete siempre y no pises el fuego.'
});
LOGROS.forEach(l => { if (l.id === 'jefe3') l.d = 'Vence al jefe del piso 3.'; if (l.id === 'jefe6') l.d = 'Vence al jefe del piso 6.'; });
LOGROS.push(
  { id: 'poder', n: 'Manos de bruja', d: 'Usa poderes 50 veces.', p: 50, c: ['poder', 50] },
  { id: 'maestro', n: 'Tercera página', d: 'Lleva un poder al nivel 3.', p: 80 },
  { id: 'dospoder', n: 'Ambidiestro', d: 'Lleva dos poderes de nivel 3 a la vez.', p: 150 },
  { id: 'grimorio', n: 'Ratón de biblioteca', d: 'Usa todos los poderes al menos una vez.', p: 200 },
  { id: 'fusion', n: 'Mala mezcla', d: 'Consigue una fusión de favores.', p: 80 },
  { id: 'maldito', n: 'Letra pequeña', d: 'Acepta un favor maldito.', p: 40 },
  { id: 'rareza', n: 'Cazador de rarezas', d: 'Vence a 15 enemigos raros.', p: 80, c: ['raro', 15] },
  { id: 'gato', n: 'Siete vidas', d: 'Libera al gato de su jaula.', p: 40 },
  { id: 'espejo', n: 'Enemigo íntimo', d: 'Vence a tu reflejo.', p: 60 },
  { id: 'apuesta', n: 'La casa pierde', d: 'Gánale tres veces al tahúr.', p: 70, c: ['tahur', 3] },
  { id: 'deseo', n: 'Dinero al agua', d: 'Tira monedas a 8 pozos.', p: 40, c: ['pozo', 8] },
  { id: 'reliquia', n: 'Esto va a un museo', d: 'Sal con vida de un piso después de tomar una reliquia.', p: 60 },
  { id: 'estrella', n: 'Olé', d: 'Haz que el Rey Rata se estrelle contra la pared.', p: 60 },
  { id: 'masacre', n: 'Limpieza general', d: 'Vence a 5 enemigos en menos de 2 segundos.', p: 80 },
  { id: 'jefes', n: 'Currículum', d: 'Vence a los seis jefes.', p: 250 },
  { id: 'trescientos', n: 'Oficio', d: 'Vence a 300 enemigos en total.', p: 120, c: ['total', 300] },
  { id: 'trastero2', n: 'Museo privado', d: 'Ten 30 objetos de la tienda.', p: 250 },
  { id: 'dificil', n: 'Cabeza dura', d: 'Vence al Primer Ladrón en difícil.', p: 300 });
GUIA.splice(5, 0,
  ['Poderes', ['Al empezar cada partida eliges un poder, y puedes llevar dos a la vez. Están en los botones redondos de encima de Fuego. En teclado son el 1 y el 2.', 'Cada uso gasta un poco de cera y luego tarda unos segundos en recargarse.', 'Si vuelves a elegir uno que ya tienes, sube de nivel, hasta el 3. También salen en los pergaminos y en algunos encuentros.']]);
GUIA.find(g => g[0] === 'Favores')[1] = ['Cada vez que bajas de piso eliges una de tres cartas: favores o poderes. Duran hasta el final de la partida y se suman.', 'Los raros cambian tu forma de jugar. Los malditos dan mucho y quitan algo. Algunas parejas de favores hacen aparecer una fusión.', 'Puedes barajar las cartas pagando con tesoro, o no elegir ninguna y quedarte con 15 segundos de cera.'];
GUIA.find(g => g[0] === 'Altares y sepulcros')[0] = 'Encuentros'; GUIA.find(g => g[0] === 'Encuentros')[1].push('También puedes cruzarte con un mercader, un pozo de los deseos, un libro prohibido, un espejo, un tahúr o un gato enjaulado. El botón te dice siempre qué cuesta.', 'Una reliquia vale mucho, pero al tomarla despiertas a todo el piso.');
GUIA.splice(GUIA.findIndex(g => g[0] === 'Encuentros') + 1, 0, ['Cada piso es distinto', ['Algunos pisos tienen una condición, como niebla o luna roja. Se anuncia al llegar.', 'Los enemigos con un color raro y estrellas encima son más duros, pero dejan mucho más tesoro y a veces un pergamino.']]);
