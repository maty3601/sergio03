// Todo lo que se puede ajustar sin tocar el motor: prendas, telas, precios, clientes y frases.
'use strict';
const COLORES = [
  ['blanco', 'Blanco', '#F6F4EF', 'claro'], ['crema', 'Vainilla', '#F3E2B8', 'claro'], ['amarillo', 'Amarillo', '#F6C935', 'amarillo'], ['mostaza', 'Mostaza', '#C98F1E', 'amarillo'],
  ['naranja', 'Naranja', '#EE7F2D', 'rojo'], ['coral', 'Coral', '#F27A6B', 'rosa'], ['rojo', 'Rojo', '#CF2A3C', 'rojo'], ['granate', 'Granate', '#7C1B33', 'rojo'],
  ['rosa', 'Rosa', '#F3A6BE', 'rosa'], ['fucsia', 'Fucsia', '#CF3A86', 'rosa'], ['lila', 'Lila', '#B9A2DE', 'morado'], ['morado', 'Morado', '#5E3A8C', 'morado'],
  ['celeste', 'Celeste', '#9CCBE6', 'azul'], ['azul', 'Azul', '#2F6FC0', 'azul'], ['marino', 'Marino', '#22305E', 'azul'], ['menta', 'Menta', '#A5DCC3', 'verde'],
  ['verde', 'Verde', '#2F8556', 'verde'], ['oliva', 'Oliva', '#737534', 'verde'], ['marron', 'Marrón', '#70462E', 'marron'], ['gris', 'Gris', '#8E93A0', 'gris'], ['negro', 'Negro', '#26232B', 'negro'],
].map(([id, n, hex, fam]) => ({ id, n, hex, fam }));

const ESTILOS = { elegante: 'elegante', fresca: 'fresco', abrigada: 'abrigado', alegre: 'alegre', sobria: 'sobrio', romantica: 'romántico', atrevida: 'atrevido', comoda: 'cómodo' };

// n: nombre, p: precio de compra (0 = ya la tienes), niv: nivel del taller, e: puntos de estilo
const CAT = {
  escote: {
    redondo: { n: 'Redondo', p: 0, niv: 1, e: { comoda: 1, sobria: 1 } },
    pico: { n: 'De pico', p: 0, niv: 1, e: { elegante: 1, atrevida: 1 } },
    cuadrado: { n: 'Cuadrado', p: 45, niv: 1, e: { romantica: 1, fresca: 1 } },
    camisero: { n: 'Camisero', p: 60, niv: 1, e: { sobria: 2, comoda: 1 } },
    barco: { n: 'Barco', p: 90, niv: 2, e: { elegante: 2 } },
    cruzado: { n: 'Cruzado', p: 95, niv: 2, e: { comoda: 1, elegante: 1, atrevida: 1 } },
    alto: { n: 'Cuello alto', p: 85, niv: 2, e: { abrigada: 2, sobria: 1, elegante: 1 } },
    corazon: { n: 'Corazón', p: 160, niv: 3, e: { atrevida: 2, romantica: 1, elegante: 1 } },
    bardot: { n: 'Hombros al aire', p: 150, niv: 3, e: { romantica: 2, atrevida: 1, fresca: 1 } },
    halter: { n: 'Halter', p: 170, niv: 3, e: { atrevida: 2, fresca: 1, elegante: 1 } },
  },
  manga: {
    sin: { n: 'Sin manga', p: 0, niv: 1, e: { fresca: 2, atrevida: 1 } },
    corta: { n: 'Corta', p: 0, niv: 1, e: { fresca: 1, comoda: 1 } },
    larga: { n: 'Larga', p: 40, niv: 1, e: { abrigada: 2, sobria: 1 } },
    farol: { n: 'Farol', p: 70, niv: 2, e: { romantica: 2, alegre: 1 } },
    casquillo: { n: 'Casquillo', p: 45, niv: 1, e: { fresca: 1, elegante: 1 } },
    mariposa: { n: 'Mariposa', p: 85, niv: 2, e: { romantica: 1, fresca: 2 } },
    obispo: { n: 'Obispo', p: 120, niv: 3, e: { romantica: 2, abrigada: 1 } },
    jamon: { n: 'Jamón', p: 150, niv: 4, e: { elegante: 1, atrevida: 2 } },
    campana: { n: 'Campana', p: 110, niv: 3, e: { elegante: 1, atrevida: 1, romantica: 1 } },
  },
  talle: {   // altura a la que se corta la cintura
    natural: { n: 'En la cintura', p: 0, niv: 1, y: 68, e: {} },
    imperio: { n: 'Imperio', p: 80, niv: 2, y: 58, e: { romantica: 1, comoda: 1 } },
    bajo: { n: 'Bajo', p: 90, niv: 2, y: 84, e: { comoda: 1, atrevida: 1 } },
  },
  falda: {
    a: { n: 'En A', p: 0, niv: 1, e: { comoda: 2 } },
    tubo: { n: 'Tubo', p: 0, niv: 1, e: { elegante: 1, sobria: 2 } },
    vuelo: { n: 'De vuelo', p: 70, niv: 1, e: { alegre: 2, romantica: 1 } },
    plisada: { n: 'Plisada', p: 90, niv: 2, e: { sobria: 1, elegante: 1, alegre: 1 } },
    volantes: { n: 'Volantes', p: 120, niv: 2, e: { alegre: 2, atrevida: 1, romantica: 1 } },
    abertura: { n: 'Con abertura', p: 110, niv: 2, e: { atrevida: 2, elegante: 1 } },
    asimetrica: { n: 'Asimétrica', p: 130, niv: 3, e: { atrevida: 1, romantica: 1, alegre: 1 } },
    peplo: { n: 'Con peplo', p: 140, niv: 3, e: { elegante: 2, sobria: 1 } },
    princesa: { n: 'Princesa', p: 240, niv: 4, e: { romantica: 2, elegante: 2 } },
    globo: { n: 'Globo', p: 140, niv: 3, e: { atrevida: 2, alegre: 1 } },
    sirena: { n: 'Sirena', p: 190, niv: 4, e: { elegante: 3, atrevida: 1 } },
  },
  largo: {
    mini: { n: 'Mini', p: 40, niv: 2, y: 107, e: { atrevida: 2, fresca: 1 } },
    corta: { n: 'Rodilla', p: 0, niv: 1, y: 119, e: { fresca: 1, alegre: 1 } },
    midi: { n: 'Media pierna', p: 0, niv: 1, y: 140, e: { comoda: 1, sobria: 1 } },
    tobillo: { n: 'Al tobillo', p: 0, niv: 1, y: 152, e: { elegante: 1, comoda: 1 } },
    larga: { n: 'Hasta el pie', p: 0, niv: 1, y: 163, e: { elegante: 2, abrigada: 1 } },
  },
  /* m: precio por metro. resbala: cuánto se va sola al coser. vel: rapidez de la máquina.
     rig: rigidez (0 se pega al cuerpo, 1 se sostiene sola). lus: brillo. tr: transparencia. d: ficha. */
  tela: {
    algodon: { n: 'Algodón', p: 0, niv: 1, m: 9, resbala: .15, vel: 1, rig: .5, lus: .08, tr: 0, d: 'Tejido firme que no se escurre ni se deshilacha: por eso se aprende a coser con él.', e: { fresca: 1, comoda: 2 } },
    lino: { n: 'Lino', p: 0, niv: 1, m: 13, resbala: .2, vel: 1, rig: .6, lus: .05, tr: 0, d: 'Fuerte, absorbente y muy transpirable. Se arruga, y esa es parte de su gracia.', e: { fresca: 3, sobria: 1 } },
    lana: { n: 'Lana', p: 50, niv: 1, m: 17, resbala: .1, vel: .85, rig: .55, lus: .02, tr: 0, d: 'Gruesa y mate. Guarda el calor y perdona casi todo.', e: { abrigada: 4, sobria: 1 } },
    punto: { n: 'Punto', p: 65, niv: 2, m: 14, resbala: .45, vel: .95, rig: .05, lus: .06, tr: 0, d: 'Se estira y no se arruga: la tela de viaje. Al coserla da de sí y hay que sujetarla.', e: { comoda: 3 } },
    vaquera: { n: 'Vaquera', p: 80, niv: 2, m: 15, resbala: .05, vel: .75, rig: .9, lus: .03, tr: 0, d: 'Sarga gruesa con diagonales. No se mueve, pero la máquina va despacio.', e: { comoda: 2, atrevida: 1 } },
    tweed: { n: 'Tweed', p: 110, niv: 2, m: 24, resbala: .1, vel: .8, rig: .8, lus: 0, tr: 0, d: 'Lana de hilos de varios colores, áspera y con cuerpo. Nació para el mal tiempo.', e: { abrigada: 3, sobria: 1, elegante: 1 } },
    crepe: { n: 'Crepé', p: 105, niv: 2, m: 26, resbala: .35, vel: 1, rig: .15, lus: .1, tr: 0, d: 'Mate, de grano fino y con muy buena caída. Se arruga poco.', e: { elegante: 2, sobria: 2 } },
    seda: { n: 'Seda', p: 130, niv: 2, m: 34, resbala: .75, vel: 1.05, rig: .2, lus: .5, tr: 0, d: 'Ligera, con brillo suave. Se escurre bajo la aguja: es de las difíciles.', e: { elegante: 3, romantica: 1 } },
    saten: { n: 'Satén', p: 150, niv: 3, m: 32, resbala: .8, vel: 1.05, rig: .4, lus: 1, tr: 0, d: 'Una cara brilla mucho y la otra es mate. Cada pliegue se ve, para bien y para mal.', e: { elegante: 3, atrevida: 1 } },
    tafetan: { n: 'Tafetán', p: 170, niv: 3, m: 33, resbala: .4, vel: 1, rig: 1, lus: .65, tr: 0, d: 'Crujiente y lustroso. Se sostiene solo, ideal para faldas con volumen.', e: { elegante: 2, romantica: 1, alegre: 1 } },
    terciopelo: { n: 'Terciopelo', p: 180, niv: 3, m: 38, resbala: .4, vel: .85, rig: .45, lus: .25, tr: 0, d: 'Pelo corto y denso que brilla en los bordes de los pliegues. De otoño e invierno.', e: { elegante: 2, abrigada: 3 } },
    gasa: { n: 'Gasa', p: 210, niv: 3, m: 30, resbala: .9, vel: 1.1, rig: .1, lus: .1, tr: .34, d: 'Casi transparente. Donde otras se sostienen, la gasa flota.', e: { romantica: 3, fresca: 2, elegante: 1 } },
    organza: { n: 'Organza', p: 220, niv: 3, m: 34, resbala: .7, vel: 1.05, rig: .95, lus: .4, tr: .4, d: 'Transparente como la gasa pero firme: no cae, hace volumen.', e: { romantica: 2, elegante: 2, atrevida: 1 } },
    tul: { n: 'Tul', p: 230, niv: 4, m: 22, resbala: .5, vel: 1.1, rig: 1, lus: .05, tr: .42, d: 'Red ligera y tiesa. Por capas da el vuelo de las faldas de baile.', e: { romantica: 4, alegre: 1 } },
    encaje: { n: 'Encaje', p: 280, niv: 4, m: 48, resbala: .6, vel: .95, rig: .4, lus: .1, tr: .22, d: 'Dibujo calado hecho de hilo. Deja ver el forro o la piel.', e: { romantica: 3, elegante: 3 } },
    brocado: { n: 'Brocado', p: 300, niv: 4, m: 55, resbala: .15, vel: .75, rig: .95, lus: .5, tr: 0, d: 'El dibujo va tejido en relieve con hilo brillante. Pesa y se nota.', e: { elegante: 4, abrigada: 1 } },
    lentejuelas: { n: 'Lentejuelas', p: 340, niv: 5, m: 62, resbala: .55, vel: .65, rig: .3, lus: 1, tr: 0, d: 'Miles de discos cosidos. Rompen agujas: se cosen despacio.', e: { atrevida: 4, elegante: 1, alegre: 1 } },
  },
  est: {
    liso: { n: 'Liso', p: 0, niv: 1, e: { sobria: 1, elegante: 1 } },
    lunares: { n: 'Lunares', p: 0, niv: 1, e: { alegre: 2 } },
    rayas: { n: 'Rayas', p: 0, niv: 1, e: { comoda: 1, fresca: 1 } },
    cuadros: { n: 'Cuadros', p: 35, niv: 1, e: { comoda: 1, alegre: 1 } },
    flores: { n: 'Flores', p: 55, niv: 1, e: { romantica: 2, alegre: 1 } },
    limones: { n: 'Limones', p: 70, niv: 2, e: { fresca: 2, alegre: 2 } },
    rombos: { n: 'Rombos', p: 80, niv: 2, e: { atrevida: 1, sobria: 1 } },
    hojas: { n: 'Hojas', p: 80, niv: 3, e: { fresca: 1, romantica: 1 } },
    estrellas: { n: 'Estrellas', p: 110, niv: 3, e: { atrevida: 2, alegre: 1 } },
    cerezas: { n: 'Cerezas', p: 75, niv: 2, e: { alegre: 2, fresca: 1 } },
    gallo: { n: 'Pata de gallo', p: 95, niv: 2, e: { sobria: 1, elegante: 1 } },
    tartan: { n: 'Tartán', p: 100, niv: 2, e: { abrigada: 1, sobria: 1, comoda: 1 } },
    cachemir: { n: 'Cachemir', p: 130, niv: 3, e: { romantica: 1, atrevida: 1, elegante: 1 } },
    leopardo: { n: 'Leopardo', p: 150, niv: 3, e: { atrevida: 3 } },
    deco: { n: 'Art déco', p: 160, niv: 4, e: { elegante: 2, atrevida: 1 } },
  },
  remate: {   // se cosen en su sitio
    cinturon: { n: 'Cinturón', p: 0, niv: 1, m: 6, e: { sobria: 1, comoda: 1 } },
    ribete: { n: 'Piquillo', p: 0, niv: 1, m: 7, e: { alegre: 1 } },
    puntilla: { n: 'Puntilla al bajo', p: 50, niv: 1, m: 12, e: { romantica: 2 } },
    fajin: { n: 'Fajín con lazo', p: 90, niv: 2, m: 14, e: { elegante: 1, romantica: 1 } },
    vivo: { n: 'Vivos', p: 40, niv: 1, m: 5, e: { sobria: 1, elegante: 1 } },
    botonadura: { n: 'Botonadura', p: 45, niv: 1, m: 8, e: { sobria: 1, comoda: 1 } },
    pompones: { n: 'Pompones', p: 65, niv: 2, m: 11, e: { alegre: 2 } },
    flecos: { n: 'Flecos', p: 120, niv: 3, m: 18, e: { atrevida: 2, alegre: 1 } },
    bordado: { n: 'Cenefa bordada', p: 150, niv: 3, m: 20, e: { romantica: 2, elegante: 1 } },
    canesu: { n: 'Puntilla al cuello', p: 70, niv: 2, m: 10, e: { romantica: 1, elegante: 1 } },
  },
  adorno: {   // se colocan donde quieras
    boton: { n: 'Botón', p: 0, niv: 1, m: 1, r: 1.7, e: { sobria: .4, comoda: .3 } },
    lazo: { n: 'Lazo', p: 0, niv: 1, m: 4, r: 4.5, e: { romantica: .7, alegre: .3 } },
    bolsillo: { n: 'Bolsillo', p: 0, niv: 1, m: 3, r: 5.5, e: { comoda: 1.2 } },
    flor: { n: 'Flor', p: 40, niv: 1, m: 5, r: 4, e: { romantica: .5, alegre: .7 } },
    parche: { n: 'Corazón', p: 45, niv: 2, m: 4, r: 4, e: { alegre: .6, atrevida: .6 } },
    perla: { n: 'Perla', p: 75, niv: 2, m: 3, r: 1.2, e: { elegante: .5 } },
    mariposa: { n: 'Mariposa', p: 80, niv: 2, m: 6, r: 4.6, e: { romantica: .6, alegre: .6 } },
    borla: { n: 'Borla', p: 70, niv: 2, m: 5, r: 4.5, e: { atrevida: .6, elegante: .4 } },
    camelia: { n: 'Camelia', p: 130, niv: 3, m: 9, r: 4.6, e: { elegante: .9, romantica: .7 } },
    cristal: { n: 'Cristal', p: 160, niv: 4, m: 7, r: 1.7, e: { elegante: .8, atrevida: .4 } },
    pluma: { n: 'Pluma', p: 95, niv: 3, m: 8, r: 8, e: { atrevida: 1.3 } },
    broche: { n: 'Broche', p: 140, niv: 3, m: 16, r: 3.4, e: { elegante: 1.6 } },
  },
};

const NIVELES = [[0, 'Taller recién abierto'], [7, 'Taller de barrio'], [18, 'Taller con lista de espera'], [32, 'Casa de costura'], [50, 'Casa de alta costura']];

/* Vestidos con nombre: si el diseño reúne las condiciones, se descubre y entra en la colección. El primero que encaja manda. */
const FAMOSOS = [
  { id: 'charleston', n: 'Charlestón', si: { talle: ['bajo'], remate: ['flecos'] }, pista: 'Talle bajo y algo que se agite al bailar', h: 'En los años veinte la cintura bajó a la cadera y los flecos marcaban el ritmo.' },
  { id: 'flamenca', n: 'Traje de flamenca', si: { falda: ['volantes', 'sirena'], est: ['lunares'], largo: ['tobillo', 'larga'] }, pista: 'Largo, con lunares y con vuelo abajo', h: 'De bata de faena andaluza a traje de feria, siempre con volantes y lunares.' },
  { id: 'baile', n: 'Vestido de baile', si: { falda: ['princesa'], largo: ['larga'], tela: ['tul', 'organza', 'tafetan', 'saten', 'seda', 'brocado'] }, pista: 'La falda más grande, hasta el suelo y en tela noble', h: 'Cuerpo ceñido y falda enorme: el volumen lo ponen el tul y el tafetán.' },
  { id: 'negrito', n: 'Vestidito negro', si: { c1: ['negro'], est: ['liso'], falda: ['tubo', 'a'], largo: ['corta', 'midi', 'mini'] }, pista: 'Un solo color, el que nunca falla, y pocas palabras', h: 'Chanel lo popularizó en 1926. Sencillo, negro y para casi todo.' },
  { id: 'envolvente', n: 'Vestido cruzado', si: { escote: ['cruzado'], tela: ['punto', 'crepe', 'seda'] }, pista: 'Se cierra sobre sí mismo, en tela que caiga', h: 'Diane von Furstenberg no lo inventó, pero en los setenta lo hizo célebre en punto.' },
  { id: 'regencia', n: 'Corte imperio', si: { talle: ['imperio'], largo: ['tobillo', 'larga'] }, pista: 'Cintura bajo el pecho y falda larga', h: 'De principios del siglo XIX: la cintura sube y la falda cae recta y ligera.' },
  { id: 'newlook', n: 'New Look', si: { falda: ['vuelo', 'princesa'], largo: ['midi'], talle: ['natural'], remate: ['cinturon', 'fajin'] }, pista: 'Cintura muy marcada y vuelo a media pierna', h: 'Dior, 1947: después de la escasez, metros y metros de falda.' },
  { id: 'camisero', n: 'Camisero', si: { escote: ['camisero'], falda: ['a', 'plisada', 'vuelo'] }, pista: 'Una camisa que siguió creciendo', h: 'Cuello, botones y falda cómoda. Un básico desde mediados del siglo XX.' },
  { id: 'sirenita', n: 'Sirena de gala', si: { falda: ['sirena'], largo: ['larga'] }, pista: 'Ceñido hasta la rodilla y luego se abre', h: 'Marca todo el cuerpo y se abre abajo, como una cola de pez.' },
  { id: 'coctel', n: 'Vestido de cóctel', si: { falda: ['tubo', 'peplo', 'globo'], largo: ['corta', 'mini'], tela: ['seda', 'saten', 'tafetan', 'terciopelo', 'brocado', 'lentejuelas'] }, pista: 'Corto, ajustado y en tela de noche', h: 'Para esa hora en que ya no es la tarde y aún no es la cena.' },
  { id: 'victoriano', n: 'Dama victoriana', si: { manga: ['jamon'], escote: ['alto', 'camisero'] }, pista: 'Cuello cerrado y mangas enormes arriba', h: 'La manga jamón es anchísima en el hombro y ceñida del codo a la muñeca.' },
  { id: 'boho', n: 'Bohemio', si: { manga: ['campana', 'obispo', 'mariposa'], est: ['cachemir', 'flores', 'hojas'], largo: ['midi', 'tobillo', 'larga'] }, pista: 'Mangas sueltas, dibujo de jardín y largo', h: 'Años setenta: mangas con aire, estampados de jardín y pocas prisas.' },
  { id: 'yeye', n: 'Años sesenta', si: { largo: ['mini'], falda: ['a', 'tubo'] }, pista: 'El largo más corto con la línea más simple', h: 'La minifalda llegó en los sesenta con líneas rectas y colores planos.' },
  { id: 'verano', n: 'Vestido de verano', si: { manga: ['sin'], tela: ['algodon', 'lino'], largo: ['corta', 'midi', 'tobillo'], falda: ['a', 'vuelo', 'volantes', 'asimetrica'] }, pista: 'Sin mangas y en tela que respire', h: 'Algodón o lino, brazos al aire y falda suelta.' },
];

/* Peticiones: [tipo, valor, extra]. `pide` sale en la libreta; `gusto` solo se adivina leyendo lo que dice.
   cuerpo: contornos en cm (pecho, cintura, cadera). */
const CLIENTES = [
  { id: 'nieves', n: 'Nieves', of: 'panadera', piel: 1, pelo: ['mono', '#5A3423'], cara: {}, cuerpo: [98, 82, 106], trae: ['algodon', 'liso', 'gris', 'blanco'], pago: 95, motivo: 'la feria del pan',
    dice: 'Salgo del obrador a las seis y a las siete ya estoy en la feria. Algo fresco, por favor, que llevo el calor del horno metido en los huesos. Y con falda de moverse, que a mí me sacan a bailar.', pide: [['estilo', 'fresca', 4], ['largo', 'corta']], gusto: [['no', 'falda', 'tubo'], 'Con falda de tubo no hay quien baile.'] },
  { id: 'anselma', n: 'Doña Anselma', of: 'notaria jubilada', piel: 0, pelo: ['corto', '#D9D6DA'], cara: { gafas: 1, mayor: 1 }, cuerpo: [92, 80, 98], trae: ['lana', 'liso', 'marino', 'blanco'], pago: 120, motivo: 'leer un testamento',
    dice: 'Mi cuñado ha muerto y ha dejado el testamento en verso. Tengo que leerlo sin reírme. Necesito un vestido serio, muy serio. Que nadie me mire las rodillas.', pide: [['estilo', 'sobria', 5], ['est', 'liso']], gusto: [['no', 'largo', 'corta'], 'Se me ven las rodillas. Se lo advertí.'] },
  { id: 'tadea', n: 'Tadea', of: 'maestra', piel: 3, pelo: ['rizos', '#2B1B18'], cara: {}, cuerpo: [88, 70, 98], trae: ['algodon', 'rayas', 'verde', 'blanco'], pago: 130, motivo: 'la excursión del cole',
    dice: 'Veintisiete niños, un autobús y un pantano. Bolsillos. Ponga bolsillos. Y un color que se vea desde lejos, amarillo o parecido, para que no me pierdan ellos a mí.', pide: [['color', 'amarillo'], ['adorno', 'bolsillo', 2]], gusto: [['estilo', 'comoda', 4], 'Para correr detrás de Martín hace falta algo más cómodo.'] },
  { id: 'greta', n: 'Greta', of: 'farera', piel: 0, pelo: ['trenza', '#C4552B'], cara: { pecas: 1 }, cuerpo: [94, 76, 100], trae: ['lana', 'rayas', 'marino', 'blanco'], pago: 165, motivo: 'subir al faro en enero',
    dice: 'Ciento ochenta y dos escalones y un viento que se lleva las gaviotas. Que abrigue. De verdad. Si puede ser del color del mar cuando está enfadado, mejor.', pide: [['estilo', 'abrigada', 6], ['manga', 'larga']], gusto: [['color', 'azul'], 'El mar no es de este color ni borracho.'] },
  { id: 'lola', n: 'Lola Pizca', of: 'cantante de verbena', piel: 2, pelo: ['melena', '#1E1A22'], cara: { labios: '#C2203A' }, cuerpo: [96, 74, 104], trae: ['algodon', 'flores', 'rojo', 'crema'], pago: 190, motivo: 'abrir la verbena',
    dice: 'Corazón, a mí me tienen que ver desde la noria. Lunares, vuelo y alegría. Si al girar no tiro una mesa, el vestido no sirve.', pide: [['est', 'lunares'], ['estilo', 'alegre', 6]], gusto: [['si', 'falda', ['vuelo', 'volantes']], 'He girado y no se ha caído ni un vaso.'] },
  { id: 'bruna', n: 'Bruna', of: 'relojera', piel: 4, pelo: ['corto', '#1B1517'], cara: { gafas: 1 }, cuerpo: [84, 66, 90], trae: ['algodon', 'cuadros', 'marron', 'crema'], pago: 210, motivo: 'pedir matrimonio',
    dice: 'Se lo voy a pedir a las 19:42. He ensayado con el gato. Quiero algo romántico, pero que se me reconozca. No soy de flores, le doy alergia hasta a las dibujadas.', pide: [['estilo', 'romantica', 5], ['adornos', 3]], gusto: [['no', 'est', 'flores'], 'He estornudado justo al arrodillarme.'] },
  { id: 'ofelia', n: 'Ofelia', of: 'viuda por tercera vez', piel: 1, pelo: ['mono', '#8E8892'], cara: { mayor: 1, labios: '#8B1D3B' }, cuerpo: [104, 90, 110], trae: ['terciopelo', 'liso', 'negro', 'negro'], pago: 260, motivo: 'el funeral de Eusebio',
    dice: 'Negro, claro. Pero no triste: Eusebio me debía dinero. Largo hasta el suelo y elegante, que van a estar los otros dos cuñados.', pide: [['color', 'negro'], ['largo', 'larga'], ['estilo', 'elegante', 6]], gusto: [['no', 'manga', 'sin'], 'Los hombros al aire en la iglesia… me gusta, pero el cura no.'] },
  { id: 'pilar', n: 'Pilar', of: 'apicultora', piel: 2, pelo: ['trenza', '#7A4A23'], cara: { pecas: 1 }, cuerpo: [90, 74, 102], trae: ['vaquera', 'liso', 'azul', 'blanco'], pago: 240, motivo: 'la boda de su hermana',
    dice: 'Voy a ir directa de las colmenas. Nada amarillo, que me confunden con una flor, y de fruta sí, que eso les da igual. Estará el sol pegando fuerte, así que ligerito.', pide: [['estilo', 'fresca', 6], ['est', 'limones']], gusto: [['no', 'color', 'amarillo'], 'Tres abejas me han seguido hasta el banquete.'] },
  { id: 'sabela', n: 'Sabela', of: 'trapecista', piel: 3, pelo: ['mono', '#2A1A16'], cara: { labios: '#D2407A' }, cuerpo: [86, 64, 92], trae: ['algodon', 'estrellas', 'morado', 'amarillo'], pago: 330, motivo: 'la cena del circo',
    dice: 'El domador va de lentejuelas, el payaso de frac. Yo no pienso ser la discreta. Atrévase. Y corto, que ya me he enganchado bastantes veces en la lámpara.', pide: [['estilo', 'atrevida', 6], ['largo', 'corta']], gusto: [['no', 'est', 'liso'], 'Un poco soso el tejido, ¿no? Hasta el poni iba estampado.'] },
  { id: 'consuelo', n: 'Consuelo', of: 'directora de orquesta', piel: 4, pelo: ['rizos', '#5D5A63'], cara: { mayor: 1 }, cuerpo: [100, 84, 104], trae: ['seda', 'liso', 'negro', 'gris'], pago: 420, motivo: 'el concierto de invierno',
    dice: 'Estaré dos horas de espaldas al público, así que mi vestido es mi cara. Seda. Que caiga hasta el suelo. Nada de negro, que me pierdo entre los contrabajos.', pide: [['tela', 'seda'], ['largo', 'larga'], ['estilo', 'elegante', 8]], gusto: [['no', 'color', 'negro'], 'El segundo contrabajo me ha pisado sin verme.'] },
  { id: 'iria', n: 'Iria', of: 'poeta', piel: 0, pelo: ['melena', '#D8A34C'], cara: {}, cuerpo: [82, 66, 90], trae: ['gasa', 'hojas', 'menta', 'verde'], pago: 460, motivo: 'su primer recital',
    dice: 'He escrito cuarenta poemas sobre la niebla. Quiero parecer uno. Romántico y ligero, casi nada, algo que respire. En tonos claros, por favor, la niebla no es fucsia.', pide: [['estilo', 'romantica', 8], ['tela', 'gasa']], gusto: [['si', 'fam', ['claro', 'azul', 'gris', 'verde', 'morado']], 'Muy bonito, pero ¿usted ha visto alguna vez niebla de este color?'] },
  { id: 'petra', n: 'Petra', of: 'profesora de charlestón', piel: 1, pelo: ['corto', '#2A1C22'], cara: { labios: '#A91D3A' }, cuerpo: [86, 72, 92], trae: ['punto', 'rombos', 'negro', 'crema'], pago: 480, motivo: 'el concurso de baile',
    dice: 'Todo tiene que ir medio segundo por detrás de mí. Flecos, claro. Y la cintura bien abajo, en la cadera, como mi bisabuela, que ganó tres veces y se casó cuatro.', pide: [['talle', 'bajo'], ['remate', 'flecos'], ['estilo', 'atrevida', 6]], gusto: [['no', 'largo', 'larga'], 'Con esta largura he barrido la pista. Literalmente.'] },
  { id: 'macarena', n: 'Macarena', of: 'guía turística', piel: 2, pelo: ['mono', '#1B1418'], cara: { labios: '#D01F2F' }, cuerpo: [94, 72, 104], trae: ['algodon', 'lunares', 'blanco', 'rojo'], pago: 520, motivo: 'la feria de abril',
    dice: 'Trabajo con un paraguas amarillo en alto todo el año. En la feria quiero que me sigan sin paraguas. Lunares y volantes, y que llegue al tobillo por lo menos, que el albero ya lo limpio yo.', pide: [['est', 'lunares'], ['falda', 'volantes'], ['estilo', 'alegre', 7]], gusto: [['si', 'largo', ['tobillo', 'larga']], 'Se quedó corto. En la feria me preguntaron si venía del trabajo.'] },
  { id: 'marquesa', n: 'La Marquesa', of: 'marquesa, dice ella', piel: 1, pelo: ['mono', '#EDE7DC'], cara: { mayor: 1, labios: '#B3203C', perlas: 1 }, cuerpo: [96, 78, 100], trae: ['encaje', 'liso', 'granate', 'crema'], pago: 620, motivo: 'el baile del palacio',
    dice: 'Seré franca: el palacio no es mío, el título tampoco y la invitación la encontré en un taxi. Tengo que ser la más elegante del baile para que nadie pregunte. Un broche ayuda mucho a mentir.', pide: [['estilo', 'elegante', 11], ['largo', 'larga'], ['adorno', 'broche', 1]], gusto: [['si', 'tela', ['seda', 'terciopelo', 'encaje']], 'Un duque ha tocado la tela y ha levantado una ceja.'] },
];

// Piezas para inventar clientes cuando se acaban los de la historia
const AZAR = {
  nombres: ['Remedios', 'Jimena', 'Aurora', 'Vega', 'Candela', 'Mirta', 'Olalla', 'Renata', 'Delfina', 'Salomé', 'Triana', 'Elvira', 'Noa', 'Paz', 'Casilda', 'Zoraida'],
  oficios: ['librera', 'taxista', 'veterinaria', 'pescadera', 'arquitecta', 'florista', 'astrónoma', 'ferroviaria', 'dentista', 'cartera', 'carpintera', 'pianista'],
  motivos: [
    ['la boda de un ex', 'Va a ir todo el pueblo y él también. Quiero algo {e}. Que se arrepienta con educación.', ['elegante', 'atrevida']],
    ['un viaje en tren de dos días', 'Cuarenta horas de asiento y una maleta pequeña. Lo quiero {e}, que voy a dormir con él puesto.', ['comoda', 'abrigada']],
    ['conocer a sus suegros', 'Me han dicho que son especiales. No sé qué significa eso. Hágame algo {e} y ya veremos.', ['sobria', 'romantica']],
    ['las fiestas de agosto', 'Cuatro noches de orquesta y churros. Algo {e}, y que las manchas se noten poco.', ['alegre', 'fresca']],
    ['una entrevista de trabajo', 'Son tres jefes y una planta de plástico. Necesito algo {e}. La planta me da igual.', ['sobria', 'elegante']],
    ['una merienda en el río', 'Habrá tortilla, mosquitos y mi prima cantando. Lo quiero {e}.', ['fresca', 'romantica', 'alegre']],
    ['el estreno de su obra', 'Hago de árbol, pero después hay cóctel. Algo {e} para cuando deje de ser árbol.', ['atrevida', 'elegante', 'romantica']],
  ],
};

const REACCION = {
  5: ['No me lo quito ni para dormir.', 'Me he mirado al espejo y me he saludado de usted.', 'Esto no es un vestido, es una venganza. Gracias.'],
  4: ['Me encanta. Voy a contarlo en la peluquería.', 'Muy bien rematado, sí señor.', 'Ha acertado casi en todo.'],
  3: ['Está bien. Con buena luz, está bien.', 'Sirve. Gracias.', 'Bueno, para salir del paso.'],
  2: ['Hmm. ¿Esto es del derecho o del revés?', 'Me pondré un abrigo encima.'],
  1: ['He visto cortinas más favorecedoras.', 'Se lo regalaré a mi hermana. No nos hablamos.'],
};
