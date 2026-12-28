// Contenido: objetos, enemigos, ambientes y frases.
'use strict';
const ITEMS = {
  arma: [
    { id: 'pala', n: 'Pala oxidada', p: 0, d: 'Daño 2. Tu herramienta de trabajo.', dmg: 2, rng: 19, rate: .8, c: [.8, .85, .95] },
    { id: 'atizador', n: 'Atizador', p: 70, d: 'Daño 3. Deja al enemigo ardiendo.', dmg: 3, rng: 20, rate: .85, burn: 1, c: [1, .55, .25] },
    { id: 'hueso', n: 'Hueso ajeno', p: 110, d: 'Daño 2, pero golpea casi el doble de rápido.', dmg: 2, rng: 19, rate: .45, c: [.95, .9, .75] },
    { id: 'candelabro', n: 'Candelabro', p: 180, d: 'Daño 4 a todos los que tengas cerca.', dmg: 4, rng: 21, rate: 1, all: 1, c: [1, .85, .35] },
    { id: 'campana', n: 'Campana rota', p: 280, d: 'Daño 4 y aturde. Discreta no es.', dmg: 4, rng: 27, rate: 1.2, stun: .8, all: 1, c: [1, .9, .5] },
    { id: 'cuchillo', n: 'Cuchillo de misa', p: 380, d: 'Daño 4, rapidísimo y de poco alcance.', dmg: 4, rng: 17, rate: .36, c: [.75, .95, 1] },
    { id: 'hoz', n: 'Hoz de funeral', p: 520, d: 'Daño 7 a todos, con buen alcance.', dmg: 7, rng: 25, rate: .8, all: 1, c: [.7, 1, .7] },
    { id: 'guadana', n: 'Guadaña prestada', p: 950, d: 'Daño 14. Hay que devolverla el lunes.', dmg: 14, rng: 30, rate: 1, all: 1, c: [.85, .65, 1] }],
  armadura: [
    { id: 'harapos', n: 'Harapos', p: 0, d: 'No protegen de nada. Ventilan muy bien.', def: 0, c: '#c2473c' },
    { id: 'abrigo', n: 'Abrigo grueso', p: 80, d: 'Pierdes 15% menos cera por golpe.', def: .15, c: '#5f8f58' },
    { id: 'sotana', n: 'Sotana robada', p: 150, d: '20% menos cera, y tardan más en verte.', def: .2, sneak: .7, c: '#4f6fae' },
    { id: 'peto', n: 'Peto abollado', p: 240, d: '35% menos cera, pero corres un poco menos.', def: .35, spd: .94, c: '#a3adba' },
    { id: 'costillas', n: 'Cota de costillas', p: 380, d: '40% menos cera. Las costillas no son tuyas.', def: .4, c: '#e0d3aa' },
    { id: 'sombra', n: 'Capa de sombra', p: 560, d: '30% menos cera y esquivas 1 de cada 4 golpes.', def: .3, dodge: .25, c: '#7a5ab8' },
    { id: 'cera', n: 'Armadura de cera', p: 820, d: '50% menos cera. Repone 15 s al bajar de piso.', def: .5, regen: 15, c: '#f0cf86' }],
  equipable: [
    { id: 'nada', n: 'Bolsillo vacío', p: 0, d: 'Con agujero incluido.' },
    { id: 'dedal', n: 'Dedal de cera', p: 90, d: 'Los cabos te dan 40% más de cera.', cabo: 1.4 },
    { id: 'botas', n: 'Botas de difunto', p: 130, d: 'Corres 15% más rápido.', spd: 1.15 },
    { id: 'iman', n: 'Imán de tumbas', p: 170, d: 'El tesoro cercano viene solo.', mag: 26 },
    { id: 'mecha', n: 'Mecha trenzada', p: 230, d: 'La llamarada gasta 40% menos cera.', blaze: .6 },
    { id: 'diente', n: 'Diente de oro', p: 300, d: 'Encuentras 35% más tesoro.', gold: 1.35 },
    { id: 'ojo', n: 'Ojo de vidrio', p: 360, d: 'Ves los cofres con dientes y lo que cuelga del techo.', see: 1 },
    { id: 'amuleto', n: 'Amuleto del ahorcado', p: 640, d: 'Una vez por partida, la vela se vuelve a encender.', rev: 1 }],
  vela: [
    { id: 'sebo', n: 'Cabo de sebo', p: 0, d: 'Dura 3 minutos. Tiene opiniones.', t: 180, c: '#ffb03a', w: '#fff0cc', l: [1.00, 0.78, 0.55], q: 'Aquí estoy. No aplaudas.' },
    { id: 'cobarde', n: 'Vela cobarde', p: 120, d: '3:20. Te avisa antes de cada ataque.', t: 200, warn: 1, c: '#a8f070', w: '#e4f4cc', l: [0.81, 1.00, 0.61], q: '¿Hay que bajar? ¿Seguro? ¿Y si no?' },
    { id: 'abeja', n: 'Vela de abeja', p: 200, d: '3:30. Alumbra 15% más lejos.', t: 210, light: 1.15, c: '#ffd24a', w: '#f0b84a', l: [1.00, 0.86, 0.59], q: 'Cera pura. Tú, en cambio...' },
    { id: 'iglesia', n: 'Cirio de iglesia', p: 320, d: 'Dura 4 minutos y reza por ti, sin mucha fe.', t: 240, c: '#ffc070', w: '#ffffff', l: [1.00, 0.84, 0.65], q: 'Que alguien te perdone. Yo no pienso.' },
    { id: 'fatuo', n: 'Fuego fatuo', p: 440, d: '3:20. La llamarada congela a los enemigos.', t: 200, freeze: 2.6, c: '#62c8ff', w: '#cfe8ff', l: [0.63, 0.83, 1.00], q: 'Brrr. Estoy ardiendo de frío.' },
    { id: 'maldita', n: 'Vela maldita', p: 560, d: 'Solo 2:20, pero la llamarada hace el triple de daño.', t: 140, fire: 3, light: 1.1, c: '#ff4a3a', w: '#5c2430', l: [1.00, 0.59, 0.52], q: 'Quemémoslo todo. Empecemos por ti.' },
    { id: 'pascual', n: 'Cirio pascual', p: 880, d: 'Dura 5 minutos y medio. Pesa como un muerto.', t: 330, c: '#ffe08a', w: '#fff8e8', l: [1.00, 0.89, 0.69], q: 'Soy grande, soy elegante y voy contigo. Qué lástima.' }]
};
const KINDS = { arma: 'Armas', armadura: 'Armaduras', equipable: 'Equipables', vela: 'Velas' };

const FOES = {
  acechador: { n: 'Acechador', hp: 14, spd: 40, dmg: 24, w: 7, gold: 9, d: 'Ojos en lo oscuro. La luz lo frena, y ataca más cuando tu vela se achica.', q: '«Lleva siglos mirándome. Al menos alguien aprecia mi trabajo.»' },
  polilla: { n: 'Polilla gigante', hp: 4, spd: 36, dmg: 7, w: 5, gold: 2, d: 'La atrae la luz y se come la cera.', q: '«No es amor. Es hambre. Lo aprendí tarde.»' },
  muerto: { n: 'Muerto ofendido', hp: 10, spd: 17, dmg: 15, w: 6, gold: 5, d: 'Lento y rencoroso. Quiere que le devuelvas lo suyo.', q: '«El sombrero es para ocasiones formales. Como matarte.»' },
  mimico: { n: 'Cofre con dientes', hp: 16, spd: 30, dmg: 22, w: 7, gold: 22, d: 'Parece un tesoro. Respira muy despacio.', q: '«Yo lo sabía. Quería ver tu cara.»' },
  monja: { n: 'Monja sin rostro', hp: 26, spd: 46, dmg: 34, w: 6, gold: 14, d: 'Solo se mueve cuando no la iluminas.', q: '«Cuando parpadeo, ella no.»' },
  sepulturero: { n: 'Sepulturero', hp: 18, spd: 20, dmg: 14, w: 7, gold: 10, d: 'Te lanza tierra que ensucia tu luz y deja hoyos en el suelo.', q: '«Ya te tomó las medidas.»' },
  craneo: { n: 'Coro de cráneos', hp: 6, spd: 15, dmg: 9, w: 5, gold: 4, d: 'Si terminan su canción, despiertan a todo el piso.', q: '«Desafinan en do menor. Es lo peor de este lugar.»' },
  ladrona: { n: 'Sombra ladrona', hp: 12, spd: 50, dmg: 0, w: 6, gold: 4, d: 'Te roba el tesoro y huye. Alcánzala y lo devuelve con intereses.', q: '«Se parece a ti, pero con talento.»' },
  sanguijuela: { n: 'Sanguijuela de cera', hp: 3, spd: 0, dmg: 0, w: 6, gold: 3, d: 'Cae del techo y bebe tu vela hasta que la quemas.', q: '«¡Quítamela, quítamela, QUÍTAMELA!»' },
  recaudador: { n: 'Recaudador', hp: 32, spd: 26, dmg: 26, w: 7, gold: 30, d: 'Cobra el impuesto de los vivos. Paga o pelea.', q: '«La muerte y los impuestos. Aquí vienen juntos.»' },
  enterrador: { n: 'Enterrador Mayor', hp: 78, spd: 20, dmg: 25, w: 11, gold: 60, boss: 1, d: 'Jefe del piso 3. Cava bajo tus pies: muévete cuando tiemble la tierra.', q: '«Veinte años en el puesto y ni una queja de los clientes.»' },
  abadesa: { n: 'La Abadesa', hp: 170, spd: 58, dmg: 36, w: 10, gold: 110, boss: 1, d: 'Jefa del piso 6. Apaga los braseros y se mueve a oscuras. Vuelve a encenderlos con tu fuego.', q: '«Su voto de silencio lo cumplen los demás.»' },
  primero: { n: 'El Primer Ladrón', hp: 300, spd: 42, dmg: 28, w: 7, gold: 250, boss: 1, d: 'Jefe del piso 10. Pelea como tú, y también lleva una vela.', q: '«No quiero hablar de él.»' }
};

const THEMES = [
  { n: 'Cementerio', floor: ['#5d7a4e', '#4a6a48', '#6b7a52'], wall: '#77809a', top: '#39425a', amb: [.075, .10, .17], fog: [[.7, .85, 1.1], .75], face: ['_|___|___|', '___|___|__', '_|___|___|', '___|___|__', '_|___|___|', 'vVwvVvwVvV'], props: ['tumba', 'tumba', 'cruz', 'arbol', 'lapida0', 'urna'], solid: ['arbol'], glow: null, notes: [0, 3, 7, 10, 12], root: 55 },
  { n: 'Catacumbas', floor: ['#8a7358', '#7a664f', '#94805f'], wall: '#b7a988', top: '#4a3f36', amb: [.045, .038, .055], fog: [[1, .9, .8], .35], face: ['==========', '(oo)(oo)(o', ' "" "" "" ', 'o)(oo)(oo)', '" "" "" "" ', '=|==|==|=='], props: ['huesos', 'huesos', 'urna', 'columna', 'lapida0', 'cirios'], solid: ['columna'], glow: [1, .6, .25], notes: [0, 1, 5, 7, 8], root: 49 },
  { n: 'Capilla hundida', floor: ['#7d6f8c', '#6c6180', '#8a7a94'], wall: '#8d83ac', top: '#38304e', amb: [.055, .04, .085], fog: [[.9, .7, 1.1], .5], face: ['/^\\__/^\\__', '| |  | |  ', '|+|  |+|  ', '| |__| |__', '|_|  |_|  ', '==========', ], props: ['banco', 'banco', 'columna', 'estatua', 'cirios', 'cruz'], solid: ['columna', 'estatua'], glow: [.8, .45, 1], notes: [0, 2, 3, 7, 11], root: 52 },
  { n: 'Osario inundado', floor: ['#5f7a78', '#527070', '#6e8682'], wall: '#7fa29a', top: '#28423f', amb: [.03, .075, .085], fog: [[.6, 1, 1], .7], water: .5, wcol: '#2f7f8c', face: ['_(__)_(__)', '__|____|__', '(o)_(o)_(o', '|____|____', '__|____|__', '~-~~-~-~~-'], props: ['huesos', 'columna', 'columna', 'urna', 'estatua', 'huesos'], solid: ['columna', 'estatua'], glow: [.3, 1, .85], notes: [0, 2, 5, 7, 9], root: 46 },
  { n: 'Corazón de cera', floor: ['#a56a48', '#965c42', '#b57c52'], wall: '#e0b070', top: '#6a3428', amb: [.10, .035, .03], fog: [[1.2, .6, .45], .45], face: ['(  )  ( ) ', ' )( () )( ', '( |  | ) (', ' )| (| | )', '( ) | )( (', 'UuUUuUuUUu'], props: ['estalagmita', 'estalagmita', 'cirios', 'corazon', 'huesos', 'estalagmita'], solid: ['estalagmita'], glow: [1, .35, .2], notes: [0, 1, 4, 7, 8], root: 41, veins: 1 }
];
const POOLS = [null,
  ['polilla', 'muerto', 'muerto'], ['polilla', 'muerto', 'mimico', 'sanguijuela'], ['polilla', 'muerto'],
  ['muerto', 'monja', 'mimico', 'craneo'], ['monja', 'craneo', 'sepulturero', 'polilla'], ['polilla', 'muerto'],
  ['ladrona', 'sepulturero', 'sanguijuela', 'polilla'], ['recaudador', 'ladrona', 'monja', 'sepulturero'],
  ['recaudador', 'craneo', 'monja', 'ladrona', 'mimico', 'sanguijuela'], ['polilla']];
const BOSS = { 3: 'enterrador', 6: 'abadesa', 10: 'primero' };

const INSULTS = ['Manos de Mantequilla', 'Excelencia', 'Futuro Cadáver', 'Don Tropiezos', 'Sacacorchos', 'Majestad del Polvo', 'Cerebro de Musgo', 'Campeón', 'Rey de las Ratas', 'Medio Plan', 'Suspiro de Topo', 'Genio Incomprendido', 'Pies de Plomo', 'Señor Mala Idea', 'Heredero de Nada', 'Bolsillos Tristes', 'Relleno de Ataúd', 'Lumbrera', 'Error Ambulante', 'Tesoro de tu Madre'];
const SAY = {
  start: ['Otra vez abajo, {n}. Qué ilusión.', 'Bien, {n}. Tú cavas, yo juzgo.', 'Regla uno, {n}: no te mueras. Regla dos: ya veremos.', 'Vamos, {n}. Los muertos no se roban solos.'],
  blaze: ['¡Eso era MI cera!', '¡Fuego! Qué bien me siento.', 'Cada llamarada me quita años.', 'Úsame, úsame. Total, solo me consumo.'],
  miss: ['Precioso. No le diste a nadie.', 'Acabas de vencer al aire.', 'El suelo ha aprendido la lección.'],
  hit: ['¡Eso me dolió a MÍ!', 'Esquivar era gratis.', '¿Lo hiciste a propósito?', 'Pierdo cera, tú pierdes dignidad.', 'Ahí va mi cintura.'],
  gold: ['Robar a los muertos. Precioso.', 'Ese ya no lo iba a usar.', 'Brilla casi tanto como yo.', 'Tu madre estaría... informada.'],
  cabo: ['Mmm, primo Alberto.', 'Un pariente. No preguntes.', '¡Cera! Vuelvo a tener cintura.', 'Canibalismo, técnicamente.'],
  low: ['No quiero alarmarte, pero veo una luz al final. Soy yo.', 'Me quedo sin cintura, {n}.', 'Si me apago, algo te encuentra. Yo solo aviso.'],
  crit: ['¡Cera, busca CERA!', 'Fue un placer. Mentira.', 'Oigo respirar. No somos nosotros.'],
  kill: ['Descansa en pedazos.', 'Uno menos. Quedan todos.', 'Ha perdido la forma. Literalmente.', 'Se le cayeron las letras.'],
  idle: ['¿Admiras el paisaje o esperas un permiso?', 'Me estoy derritiendo, {n}. No es metáfora.', 'Podemos quedarnos quietos. El Acechador también sabe.'],
  dark: ['Ahí hay alguien. Saluda.', 'Esos ojos no son míos.', 'No mires. Bueno, mira.', 'Nos sigue. Seguro que es por mí.'],
  mimic: ['Ese cofre... no, nada. Adelante.', '¿Los cofres respiran? Pregunto.', 'Qué cofre tan bien puesto. Qué raro.'],
  down: ['Más abajo. Siempre más abajo.', 'Huele a humedad y a malas decisiones.', 'Otro piso, otro error.', 'Cuidado con el escalón. Con todos.'],
  ladrona: ['¡Te robaron! Qué irónico.', '¡Corre! Se lleva NUESTRO tesoro.'],
  leech: ['¡QUÍTAMELA! ¡FUEGO, YA!'], monja: ['No parpadees. Yo intentaré no hacerlo.', 'No tiene cara. Tú tienes una y tampoco ayuda.'],
  craneo: ['Van a cantar. Cállalos. Por favor.'], alarm: ['Genial, despertaron a todos.'], tierra: ['¡Tierra en mi llama! ¡Qué asco!'],
  tax: ['Quiere el 30%. Es más barato que morirse.'], paid: ['Legal y todo. Me das vergüenza.'], evade: ['Evasión fiscal en una tumba. Audaz.'],
  warn: ['¡AHÍ VIENE!', '¡Muévete, muévete!', '¡A tu lado! ¡AY!'], revive: ['¿Yo otra vez? El amuleto tiene un gusto pésimo.'],
  enterrador: ['Es el dueño del local, {n}. Cuando tiemble el suelo, CORRE.', '¡Debajo! ¡Está debajo!'], abadesa: ['A la luz no se mueve. Enciende los braseros con tu fuego.', '¡Los apagó! ¡Enciende uno!'],
  primero: ['No... Él no. {n}, no lo escuches.', 'Lleva mi... lleva una vela. Qué casualidad.'], bosswin: ['Ganaste. Estoy tan sorprendida como tú.'],
  door: ['Puerta azul: te vas con todo. Escalera: sigues conmigo.'], spare: ['Esto ya lo viví.', 'Aquí abajo todo me suena.'],
  perfect: ['Eso fue... ¿a propósito?', 'Bloqueo perfecto. Voy a fingir que no lo vi.', 'Mira, sabe usar los brazos.'],
  storm: ['Llueve. Encantador. Soy una VELA.']
};
const DEATHS = {
  oscuridad: ['La vela se apagó. Algo te encontró.', 'Última frase de la vela: «te lo dije».'],
  golpe: ['{e} apagó la vela.', '{e} te dejó a oscuras.'],
};
const TUTOR = [                                    // el juego se detiene hasta que las lees
  { t: 1.5, s: 'Arrastra el dedo y caminas. Hasta ahí llegas, supongo. El arma golpea sola cuando te acercas.' },
  { t: 9, s: 'Si ves un «!» rojo, alguien va a golpear. Desliza el dedo rápido o pulsa Esquivar: mientras ruedas, nada te toca.' },
  { t: 17, s: '¿No quieres rodar? Mantén pulsado Bloquear. Si lo haces justo antes del golpe, lo dejas aturdido.' },
  { t: 25, s: 'Un toque corto, o el botón Fuego, y escupo una llamarada. Me cuesta cera, así que apunta bien.' },
  { t: 34, s: 'Mis chispas se van hacia la escalera. Es corriente de aire, no magia. Y si ves cabos de vela, tráelos: son mi cintura.' }];
const MOOD = { normal: '(-_¬)', susto: '(O_O)', enojo: '(>_<)', feliz: '(^_-)', triste: '(;_;)' };
