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
    corazon: { n: 'Corazón', p: 160, niv: 3, e: { atrevida: 2, romantica: 1, elegante: 1 } },
  },
  manga: {
    sin: { n: 'Sin manga', p: 0, niv: 1, e: { fresca: 2, atrevida: 1 } },
    corta: { n: 'Corta', p: 0, niv: 1, e: { fresca: 1, comoda: 1 } },
    larga: { n: 'Larga', p: 40, niv: 1, e: { abrigada: 2, sobria: 1 } },
    farol: { n: 'Farol', p: 70, niv: 2, e: { romantica: 2, alegre: 1 } },
    campana: { n: 'Campana', p: 110, niv: 3, e: { elegante: 1, atrevida: 1, romantica: 1 } },
  },
  falda: {
    a: { n: 'En A', p: 0, niv: 1, e: { comoda: 2 } },
    tubo: { n: 'Tubo', p: 0, niv: 1, e: { elegante: 1, sobria: 2 } },
    vuelo: { n: 'De vuelo', p: 70, niv: 1, e: { alegre: 2, romantica: 1 } },
    plisada: { n: 'Plisada', p: 90, niv: 2, e: { sobria: 1, elegante: 1, alegre: 1 } },
    volantes: { n: 'Volantes', p: 120, niv: 2, e: { alegre: 2, atrevida: 1, romantica: 1 } },
    globo: { n: 'Globo', p: 140, niv: 3, e: { atrevida: 2, alegre: 1 } },
    sirena: { n: 'Sirena', p: 190, niv: 4, e: { elegante: 3, atrevida: 1 } },
  },
  largo: {
    corta: { n: 'Rodilla', p: 0, niv: 1, y: 119, e: { fresca: 1, alegre: 1 } },
    midi: { n: 'Media pierna', p: 0, niv: 1, y: 140, e: { comoda: 1, sobria: 1 } },
    larga: { n: 'Hasta el pie', p: 0, niv: 1, y: 163, e: { elegante: 2, abrigada: 1 } },
  },
  // m: precio por metro. resbala: cuánto se va sola al coser. vel: rapidez de la máquina
  tela: {
    algodon: { n: 'Algodón', p: 0, niv: 1, m: 9, resbala: .15, vel: 1, d: 'Dócil y barato', e: { fresca: 1, comoda: 2 } },
    lino: { n: 'Lino', p: 0, niv: 1, m: 13, resbala: .2, vel: 1, d: 'Ligero, con trama', e: { fresca: 3, sobria: 1 } },
    lana: { n: 'Lana', p: 50, niv: 1, m: 17, resbala: .1, vel: .85, d: 'Gruesa y calentita', e: { abrigada: 4, sobria: 1 } },
    vaquera: { n: 'Vaquera', p: 80, niv: 2, m: 15, resbala: .05, vel: .75, d: 'Dura: se cose despacio', e: { comoda: 2, atrevida: 1 } },
    seda: { n: 'Seda', p: 130, niv: 2, m: 34, resbala: .75, vel: 1.05, d: 'Brilla y se escurre', e: { elegante: 3, romantica: 1 } },
    terciopelo: { n: 'Terciopelo', p: 180, niv: 3, m: 38, resbala: .4, vel: .85, d: 'Denso y profundo', e: { elegante: 2, abrigada: 3 } },
    gasa: { n: 'Gasa', p: 210, niv: 3, m: 30, resbala: .9, vel: 1.1, d: 'Casi no pesa', e: { romantica: 3, fresca: 2, elegante: 1 } },
    encaje: { n: 'Encaje', p: 280, niv: 4, m: 48, resbala: .6, vel: .95, d: 'Calado, muy delicado', e: { romantica: 3, elegante: 3 } },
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
  },
  remate: {   // se cosen en su sitio
    cinturon: { n: 'Cinturón', p: 0, niv: 1, m: 6, e: { sobria: 1, comoda: 1 } },
    ribete: { n: 'Cinta al bajo', p: 0, niv: 1, m: 7, e: { alegre: 1 } },
    puntilla: { n: 'Puntilla al bajo', p: 50, niv: 1, m: 12, e: { romantica: 2 } },
    fajin: { n: 'Fajín con lazo', p: 90, niv: 2, m: 14, e: { elegante: 1, romantica: 1 } },
    canesu: { n: 'Puntilla al cuello', p: 70, niv: 2, m: 10, e: { romantica: 1, elegante: 1 } },
  },
  adorno: {   // se colocan donde quieras
    boton: { n: 'Botón', p: 0, niv: 1, m: 1, r: 1.7, e: { sobria: .4, comoda: .3 } },
    lazo: { n: 'Lazo', p: 0, niv: 1, m: 4, r: 4.5, e: { romantica: .7, alegre: .3 } },
    bolsillo: { n: 'Bolsillo', p: 0, niv: 1, m: 3, r: 5.5, e: { comoda: 1.2 } },
    flor: { n: 'Flor', p: 40, niv: 1, m: 5, r: 4, e: { romantica: .5, alegre: .7 } },
    parche: { n: 'Corazón', p: 45, niv: 2, m: 4, r: 4, e: { alegre: .6, atrevida: .6 } },
    perla: { n: 'Perla', p: 75, niv: 2, m: 3, r: 1.2, e: { elegante: .5 } },
    pluma: { n: 'Pluma', p: 95, niv: 3, m: 8, r: 8, e: { atrevida: 1.3 } },
    broche: { n: 'Broche', p: 140, niv: 3, m: 16, r: 3.4, e: { elegante: 1.6 } },
  },
};

const NIVELES = [[0, 'Taller recién abierto'], [7, 'Taller de barrio'], [18, 'Taller con lista de espera'], [32, 'Casa de costura'], [50, 'Casa de alta costura']];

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
