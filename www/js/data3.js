// Contenido de la 2.6: retos, diario, finales, objetos secretos, logros y muchas más frases.
'use strict';

// ---------- Objetos que no se venden ----------
// secreto = cómo se consigue. La tienda los enseña con candado.
ITEMS.arma.push({ id: 'cuchara', n: 'Cuchara sopera', p: 0, secreto: 'Supera 3 retos.', d: 'Daño 2. Cada golpe seguido pega más que el anterior, hasta 5 veces más. Si te dan, vuelves a empezar.', dmg: 2, rng: 18, rate: .5, racha: 1, c: [.9, .92, 1] });
ITEMS.armadura.push({ id: 'campeon', n: 'Capa de campeón', p: 0, secreto: 'Supera 10 retos.', d: '40% menos cera, corres 8% más y esquivas antes. Está bordada a mano, mal.', def: .4, spd: 1.08, rc: .8, c: '#c9952c' });
ITEMS.equipable.push({ id: 'medallon', n: 'Medallón de Remedios', p: 0, secreto: 'Completa el diario.', d: 'Las paredes huecas brillan, y cada enemigo vencido te devuelve 1 segundo.', grieta: 1, heal: 1 });
ITEMS.vela.push(
  { id: 'bengala', n: 'Bengala', p: 0, secreto: 'Supera 6 retos.', d: '3:20. La llamarada sale dos veces y empiezas con un favor raro.', t: 200, twin: 1, gift: 1, light: 1.05, c: '#fff0b0', w: '#d84a6a', l: [1, .93, .74], q: 'Soy de un solo uso. Como tus planes.' },
  { id: 'reme', n: 'Remedios', p: 0, secreto: 'Descubre cómo se llama y díselo.', d: '4:10. Te ayuda de verdad: avisa de los ataques y repone 10 s en cada piso.', t: 250, warn: 1, floor: 10, light: 1.1, c: '#ffc4d8', w: '#fff4ee', l: [1, .84, .8], q: 'Hola. Soy Remedios. Esta vez bajo porque quiero.' });

// ---------- Retos ----------
// meta = piso que hay que terminar. Las reglas: cera, sinpoder, manso, moneda, cristal, reloj, luz, masa, raros, azar, jefes, maldito, viejo
const RETOS = [
  { id: 'mecha', n: 'Media vela', d: 'Empiezas con la mitad de la cera.', meta: 3, p: 80, r: { cera: .5 }, q: '«Me has partido por la mitad. Qué detalle.»' },
  { id: 'manos', n: 'Sin trucos', d: 'Nada de poderes ni favores. Tú y la pala.', meta: 3, p: 80, r: { sinpoder: 1 }, q: '«Como en los viejos tiempos. Eran horribles.»' },
  { id: 'quieto', n: 'Brazos caídos', d: 'Tu arma no golpea. Los poderes se recargan el doble de rápido.', meta: 3, p: 100, r: { manso: 1, pcd: .5 }, q: '«Pacifismo con llamaradas. Me gusta.»' },
  { id: 'pobre', n: 'Voto de pobreza', d: 'Cada moneda que tocas te cuesta 1 segundo de cera. Los cofres, 6.', meta: 5, p: 100, r: { moneda: 1 }, q: '«Verte esquivar dinero es lo mejor que me ha pasado.»' },
  { id: 'cristal', n: 'De cristal', d: 'Un golpe apaga la vela. En cada piso, una costra de cera aguanta el primero.', meta: 3, p: 150, r: { cristal: 1 }, q: '«Un golpe. UNO. ¿Firmaste esto por los dos?»' },
  { id: 'prisa', n: 'Última misa', d: 'Termina el piso 4 antes de que el reloj llegue a cero.', meta: 4, p: 120, r: { reloj: 170 }, q: '«Corre. Yo te sigo. No tengo otra.»' },
  { id: 'oscuras', n: 'Casi a oscuras', d: 'La vela alumbra poco más de la mitad.', meta: 5, p: 100, r: { luz: .6 }, q: '«No es que alumbre poco. Es que no quiero mirar.»' },
  { id: 'multitud', n: 'Hora punta', d: 'Muchos más enemigos en cada piso.', meta: 5, p: 120, r: { masa: 2 }, q: '«¿Hoy regalan algo?»' },
  { id: 'sangre', n: 'Mala sangre', d: 'Todos los enemigos que pueden ser raros lo son.', meta: 5, p: 150, r: { raros: 30 }, q: '«Brillan. Nada bueno brilla aquí abajo. Salvo yo.»' },
  { id: 'sorpresa', n: 'Arma sorpresa', d: 'En cada piso te toca un arma distinta, al azar.', meta: 6, p: 150, r: { azar: 1 }, q: '«Te tocó un hueso. Simbólico.»' },
  { id: 'letra', n: 'Letra pequeña', d: 'Al bajar de piso solo te ofrecen favores malditos.', meta: 6, p: 150, r: { maldito: 1 }, q: '«Firma aquí. Y aquí. Y aquí, con sangre.»' },
  { id: 'junta', n: 'Junta directiva', d: 'Los seis jefes, uno detrás de otro.', meta: 6, p: 300, r: { jefes: ['enterrador', 'reyrata', 'organista', 'abadesa', 'cerero', 'primero'] }, q: '«Una reunión que sí pudo ser una carta.»' },
  { id: 'vieja', n: 'Vieja escuela', d: 'Pala, harapos, cabo de sebo y nada más. Hasta el final.', meta: 10, p: 300, r: { viejo: 1 }, q: '«Así bajé yo. Mira cómo terminé.»' }];
// Reto de hoy: dos reglas juntas, las mismas durante todo el día. Estas parejas no combinan
const NOCOMBINA = [['quieto', 'manos'], ['quieto', 'sorpresa'], ['manos', 'letra'], ['cristal', 'multitud'], ['cristal', 'sangre'], ['cristal', 'oscuras'], ['multitud', 'sangre'], ['manos', 'multitud']];
const PREMIOS = [[3, 'arma', 'cuchara'], [6, 'vela', 'bengala'], [10, 'armadura', 'campeon']];

// ---------- Diario: ocho páginas escondidas en las salas secretas ----------
const DIARIO = [
  ['Día 1', 'Bajo con una pala, un saco y un socio. Él dice que serán dos horas. Él siempre dice eso. Nota: la próxima vez, traer más velas.'],
  ['Día 1, más tarde', 'Tenemos una sola vela para los dos. La llevo yo, porque él tropieza. Ha tropezado nueve veces. Las cuento en voz alta, para animarlo.'],
  ['Día 2, creo', 'El Enterrador nos ofreció trabajo. Mi socio preguntó por el sueldo. Yo pregunté por qué había dos hoyos recién cavados.'],
  ['Sin fecha', 'Conocimos a uno que hace velas. Dice que ninguna dura para siempre, «salvo que alguien se quede dentro». Nos reímos mucho. Él no.'],
  ['Página mojada', 'Se acabó la cera en el piso nueve. Mi socio quería seguir. Yo también, aunque por el motivo equivocado: no quería que bajara solo.'],
  ['Letra temblorosa', 'Le pedí al cerero que me encendiera a mí. Dolió menos que lo que cobraba. Ahora alumbro yo. Mi socio lloró un rato. Luego tropezó.'],
  ['Esta letra es de otro', 'Se apagó en el piso diez. Fue un descuido. No: fui yo, que corrí. Desde entonces la enciendo para cada ladrón que baja, por si alguno la cuida mejor.'],
  ['La última', 'Si lees esto, devuélveme mi nombre. Me llamaba Remedios. Nadie me decía Reme, y a quien lo intentaba le escondía la pala.']];

// ---------- Finales ----------
const FINALES = [
  { id: 'ocupar', n: 'Ahora ardes tú', h: 'Vence al Primer Ladrón y ocupa su lugar.' },
  { id: 'liberar', n: 'Buenas noches', h: 'Vence al Primer Ladrón y libera a la vela.' },
  { id: 'negocio', n: 'Visitas guiadas', h: 'Llega al final con $400 en el saco. Todo tiene un precio.', b: 'Comprar la cripta' },
  { id: 'robar', n: 'Costumbre', h: 'Llega al final después de profanar 2 sepulcros en la misma partida.', b: 'Robarle la vela azul' },
  { id: 'nombre', n: 'Remedios', h: 'Llega al final sabiendo algo que solo cuenta el diario.', b: 'Llamarla por su nombre' },
  { id: 'jubilar', n: 'Vida tranquila', h: 'Sal por una puerta azul con $300 o más.' },
  { id: 'relevo', n: 'Turno de noche', h: 'Apágate delante del Primer Ladrón.' }];

// ---------- Logros ----------
LOGROS.push(
  { id: 'secreto1', n: 'Pared sospechosa', d: 'Encuentra una sala secreta.', p: 40 },
  { id: 'secreto10', n: 'Topo', d: 'Encuentra 10 salas secretas.', p: 150, c: ['secreto', 10] },
  { id: 'diario', n: 'Lectura ajena', d: 'Reúne las 8 páginas del diario.', p: 200 },
  { id: 'reto1', n: 'Porque sí', d: 'Supera un reto.', p: 40 },
  { id: 'reto6', n: 'Sin necesidad', d: 'Supera 6 retos distintos.', p: 150 },
  { id: 'reto13', n: 'Nada que demostrar', d: 'Supera todos los retos.', p: 500 },
  { id: 'hoy7', n: 'Costumbre diaria', d: 'Supera 7 retos del día.', p: 200, c: ['hoy', 7] },
  { id: 'finales7', n: 'Todas las respuestas', d: 'Mira los siete finales.', p: 400 },
  { id: 'dedo', n: 'Dedo inquieto', d: 'Molesta a la vela en la portada hasta que se rinda.', p: 20 },
  { id: 'apenas', n: 'De milagro', d: 'Baja una escalera con menos de 8 segundos de cera.', p: 60 },
  { id: 'racha3', n: 'Ni me tocaron', d: 'Baja 3 pisos seguidos sin que te golpeen.', p: 120 },
  { id: 'cuberteria', n: 'Cubertería', d: 'Vence a un jefe con la cuchara.', p: 150 });

GUIA.push(
  ['Retos', ['Están en la portada. Cada uno cambia una regla y pide terminar cierto piso. Empiezas siempre en el piso 1, con lo que lleves puesto.', 'La primera vez pagan completo; después, la cuarta parte. Superar 3, 6 y 10 regala objetos que no se venden.', 'El reto de hoy junta dos reglas al azar, cambia cada día y paga una vez.']],
  ['Secretos', ['Algunas paredes están huecas. Si la vela siente una corriente de aire, prueba con una llamarada.', 'Dentro puede haber tesoro, cera o una página del diario. El tiempo sigue corriendo.', 'Hay siete finales. Las pistas están en Archivo, en la hoja «Finales».']]);

// ---------- Frases ----------
INSULTS.push('Aprendiz de Difunto', 'Gloria Local', 'Mano Larga', 'Cliente Habitual', 'Sonrisa de Lápida', 'Plan B', 'Poeta del Tropiezo', 'Saco de Nervios', 'Alteza de la Mugre', 'Media Suela');
plus(SAY, {
  start: ['Mismo agujero, {n}. Distinto día. Creo.', 'Baja tú primero. Ah, no, que voy en tu mano.', 'Hoy tengo un buen presentimiento, {n}. Nunca acierto.', 'Procura no gastarme en tonterías. O sea, en ti.', 'Traes cara de llegar al piso dos.'],
  blaze: ['¡Fuera de mi luz!', 'Eso se llama carácter, {n}.', 'Huele a quemado. De nada.', '¿Viste sus caras? Yo tampoco. Ya no tienen.'],
  miss: ['Calentaste la habitación. Gracias.', 'Un aplauso para la pared.', 'Ahí no había nadie, {n}. Ahora tampoco.'],
  hit: ['¡Mi lado bueno!', 'Eso llevaba mi nombre. Y tu culpa.', '¿Te pagan por recibir?', 'Uy. Eso deja marca. En mí.', 'Rodar, {n}. Se llama rodar.', 'La cara no es un escudo.'],
  gold: ['Herencia anticipada.', 'El muerto no pidió recibo.', 'Tintinea como mi paciencia.', 'Si pesa mucho, suelta la dignidad.'],
  cabo: ['Ese era de la familia. Delicioso.', 'Ñam. No me mires así.', 'Con eso aguanto otro ratito de ti.', 'Tía Brígida. Siempre tan dulce.'],
  low: ['{n}, soy más charco que vela.', 'Poca cera. Mucha fe. Mala mezcla.', 'Se me están viendo los tobillos.'],
  crit: ['¡Soy una MECHA, {n}! ¡Solo una mecha!', 'Si sales de esta, me debes una cintura.', '¡Un cabo! ¡Mi reino por un cabo!'],
  kill: ['Se desarmó solito. Casi.', 'Barre tú. Yo no tengo brazos.', 'Le debías dinero, ¿no?', 'Otro que no deja reseña.', 'Cayó como tu reputación.', 'Por fin descansa. De verdad.'],
  idle: ['¿Meditas o te dormiste? Yo ardo igual.', 'Cada segundo que pasa soy más bajita.', 'Si esperas una señal, es esta: muévete.', 'Yo cuento las gotas. Van cuarenta.'],
  dark: ['No estamos solos, {n}. Ojalá.', 'Algo se acaba de esconder. Mal.', 'Ese ruido no fuiste tú, ¿verdad?', 'Alguien cuenta nuestros pasos.'],
  down: ['Cuesta abajo. Tu especialidad.', 'Este piso lo recordaba más feo.', 'Si ves la salida, avisa. Es broma. No hay.', 'Un piso más lejos de tu cama.'],
  spare: ['Ya queda menos. De mí, sobre todo.', 'Por aquí pasé yo. Con piernas.'],
  poder: ['¡Otra vez! ¡Otra vez!', 'Eso no lo enseñan en seminario.', 'Cuidado, casi pareces competente.'],
  perfect: ['¡Eso! Y sin mirar. ¿Miraste?', 'Le dolió más que a ti. Novedad.', 'Guárdate ese. Cuéntalo en la cena.'],
  storm: ['Si me cae una gota, demando a la nube.', 'Ese trueno estaba afinado.'],
  bosswin: ['Hay que llamar a Recursos Humanos. A lo que quede.', 'Se acabó. Respira, {n}. Uno de los dos puede.', 'Lo lograste. No sé qué hacer con esta emoción.'],
  saltar: ['Rechazas regalos. Qué raro eres.', 'Más para mí. Gracias.'],
  altar: ['Le di una parte de mí a un mueble. Por ti.'],
  raro: ['Brilla mucho para estar tan muerto.'],
  // el lugar: una por cada zona, en el orden de THEMES
  zona0: ['Cementerio. Aire fresco, vecinos tranquilos.', 'Cuidado con las flores. Están para otros.', 'Aquí enterraron a mi dentista. Bien hecho.'],
  zona1: ['Catacumbas. Nadie ordena por aquí desde la peste.', 'Tantos huesos y ni un perro.', 'Las paredes te sonríen. Literalmente.'],
  zona2: ['Una capilla. Quítate el sombrero. Ah, no tienes.', 'Aquí sí me quieren. Mira cuántas primas.', 'Baja la voz. Alguien podría despertar. Alguien va a despertar.'],
  zona3: ['Agua. Mi enemiga personal.', 'Si me sueltas aquí, te persigo.', 'Huesos flotando. Sopa del día.'],
  zona4: ['Las paredes laten. No las toques. ¿Las tocaste?', 'Hogar, dulce y espantoso hogar.', 'De aquí salí yo. No preguntes cómo.'],
  zona5: ['Calabazas. Una me acaba de guiñar.', 'Un huerto sin sol. ¿Qué podría salir mal?', 'No comas nada. No TOQUES nada.'],
  zona6: ['Una biblioteca. Por fin un lugar inflamable.', 'No me acerques a los libros, {n}. Ni a las ideas.', 'Silencio, por favor. Va por ti.'],
  zona7: ['Qué frío. Se me congela el sarcasmo.', 'Pisa con cuidado. Pisa como si supieras.', 'Aquí los muertos se conservan. Envidia pura.'],
  zona8: ['Alcantarillas. Respira por otro lado.', 'Eso que flota te está saludando.', 'Huele a tus decisiones.'],
  zona9: ['Calderas. Aquí la fresca soy yo.', '¿Quién paga tanta leña? ¿Y con qué?', 'Hace un calor que derrite. No me hace gracia.'],
  // situaciones
  ricos: ['Trescientas monedas. Camina como si no sonaras.', 'Llevas una fortuna y los mismos calcetines.'],
  limpio: ['Dos pisos sin un rasguño. ¿Quién eres y qué hiciste con {n}?', 'Ni te rozan. Empiezo a sospechar de ti.'],
  limpio3: ['Tres pisos intactos. Voy a tener que inventar insultos nuevos.'],
  mitad: ['Ya vas por la mitad. Ahora se pone de mal humor.', 'Se está enfadando. Más.', 'Medio jefe. El otro medio es el que duele.'],
  casi: ['¡Ya casi! ¡No hagas nada tuyo!', '¡Un golpe más! ¡O dos! ¡No sé contar!', '¡Está temblando! ¿O eres tú?'],
  masa: ['¡Todos de una vez! Qué ahorro.', 'Eso fue un entierro colectivo.', '¡Otra ronda!'],
  uf: ['Uf. Vi pasar mi vida. Sale una pala.', 'Eso estuvo cerca. Muy cerca. Cerquísima.'],
  apenas: ['Ocho segundos, {n}. OCHO. No me hables.', 'La próxima vez apúrate antes de que sea un drama.'],
  vengar: ['{e} te ganó {c} veces seguidas. Yo solo llevo la cuenta.', 'Si ves a {e}, hoy prueba a ganar.', '{e}: {c}. Tú: cero. Va la revancha.', 'Van {c} con {e}. A este paso le pones tu apellido.'],
  // secretos
  grieta: ['¿Sientes ese aire? Viene de la pared. Y las paredes no respiran.', 'Hay corriente en ese muro. Me despeina. Dame fuego.', 'Esa pared suena a hueco. Como tú.'],
  abierta: ['¡Lo sabía! Las paredes huecas son lo mío.', 'Toc, toc. Nadie en casa. Mejor.'],
  secreto: ['Nadie ha estado aquí en siglos. Se nota en la decoración.', 'Un cuarto secreto. Y tú lo vas a contar, seguro.', 'Mira cuánto polvo. Polvo importante.'],
  pagina: ['Esa letra... No, nada. No la leas en voz alta.', 'Es un papel viejo. Tíralo. No, espera. Guárdalo.', 'No sé de quién será. ¿Por qué me miras?'],
  pagina8: ['...', 'No digas nada todavía. Dímelo abajo.'],
  repetida: ['Aquí ya no quedan secretos. Solo cosas caras.'],
  // retos
  reto: ['¿No era bastante difícil? Claro que no. Para ti nunca.', 'Esto lo elegiste tú. Quiero que quede por escrito.', 'Un reto. Como si bajar aquí no lo fuera.'],
  retomoneda: ['¡Suéltala! ¡Me cuesta cera!', 'Un segundo por esa moneda. ¿Valió la pena?'],
  retoreloj: ['¡Medio minuto! ¡Corre como si te debiera dinero!'],
  retoarma: ['¿Y eso qué es? ¿Con eso vamos a pelear?', 'Cada piso peor armados. Me encanta.']
});
// Al empezar, a veces comenta lo que llevas puesto
const SAY_LLEVA = {
  pala: ['La pala. Lo clásico nunca pasa de moda. Ni de óxido.'], atizador: ['Un atizador. Por fin alguien respeta al fuego.'], hueso: ['¿De quién es ese hueso? No, no me digas.'], candelabro: ['Trajiste un candelabro. ¿Me estás reemplazando?', 'Hola, primo. El de metal, digo.'],
  campana: ['Una campana. Sigilo cero. Estilo, todo.'], cuchillo: ['Un cuchillo de misa. Podéis ir en pedazos.'], hoz: ['Con esa hoz pareces alguien importante. De lejos.'], guadana: ['La guadaña. Si aparece la dueña, yo no te conozco.'], latigo: ['Un látigo. No voy a preguntar.'],
  antorcha: ['Una antorcha. ¿Otra llama? ¿En serio? ¿Delante de mí?'], cetro: ['Un cetro. Ya te crees de la realeza.'], ballesta: ['Ballesta. Para pelear con cobardía y a distancia.'], tridente: ['¿Tridente? Falta el mar. Y los músculos.'], martillo: ['Ese martillo pesa más que tus estudios.'],
  sierra: ['Una sierra. Hoy vienes con ganas de limpiar.'], mandoble: ['Espada a dos manos. Te sobran manos para llevarme a mí, ¿no?'], cuchara: ['Una cuchara. Vamos a morir, pero con sopa.', 'Diez pisos con una cuchara. Te admiro. Te temo.'],
  sotana: ['Te queda bien la sotana. Te queda robada.'], peto: ['Con ese peto suenas a cocina cayéndose.'], costillas: ['Llevas las costillas por fuera. Atrevido.'], sombra: ['Capa de sombra. Muy misterioso. Se te ve el saco.'], cera: ['¿Eso es cera? ¿De QUIÉN es esa cera?'], campeon: ['Campeón, dice la capa. Con falta de ortografía.'],
  cascabel: ['Trajiste al gato. Por fin buena compañía.', 'El gato. Al fin alguien listo en este equipo.'], amuleto: ['El amuleto del ahorcado. Combina con tu futuro.'], dado: ['Un dado cargado. Hasta la suerte la robas.'], saco: ['Un saco sin fondo. Como tus deudas.'], medallon: ['Ese medallón... ¿Dónde lo encontraste? Da igual. Cuídalo.'], reloj: ['Un reloj de arena. Gracias por recordarme que me muero.']
};
// Lo que dice en la portada, según cuándo vuelves
const SALUDOS = {
  primera: ['Hola. Soy una vela. Sí, hablo. Supéralo.'],
  normal: ['¿Otra vez tú? Ya había guardado las formas.', 'Hay muchos pisos esperándote. Y un acantilado de malas decisiones.', 'Toca el botón, no muerdo. Los de abajo sí.', 'Me estaba derritiendo de ganas de verte. Es la cera.', 'Hoy bajamos hasta el final. Lo digo siempre.', 'Trae la pala. Yo traigo la actitud.', 'Huelo a humo y a oportunidad.', 'Un ratito y lo dejas. Claro que sí.'],
  noche: ['Es de madrugada. Los muertos y tú, despiertos.', '¿No duermes? Abajo todos duermen. Más o menos.', 'Bonita hora para cavar. Muy discreta.'],
  manana: ['Buenos días. Es un decir.', 'Café y cripta. Sanísimo.'],
  dias: ['{d} días sin venir. Me hice amiga de una polilla. Me la comí.', '{d} días. Conté cada gota. Son muchas.', 'Volviste. {d} días después. No es que mirara la puerta.'],
  racha: ['Ayer también viniste. Cuidado, casi es cariño.'],
  muerte: ['{e} manda saludos.', '{e} todavía presume de lo de la última vez.', 'Pregunta por ti {e}. Con una sonrisa.'],
  fecha: { '10-31': ['Noche de brujas. Abajo no se nota la diferencia.'], '11-1': ['Día de Todos los Santos. Tú no cuentas.'], '11-2': ['Día de Muertos. Trae flores. Y una excusa.'], '12-24': ['Nochebuena. Yo hago de árbol.'], '12-25': ['Feliz Navidad. Te envolví una lápida.'], '12-31': ['Último día del año. Como todos, pero con uvas.'], '1-1': ['Año nuevo. Mismos errores. Empieza por el piso uno.'], '2-14': ['San Valentín. Cena a la luz de mí misma.'] },
  toque: ['¿Qué?', 'Eso es mi cara.', 'Quema. Te lo digo por educación.', '¿Necesitas algo o solo molestas?', 'Cada toque es una gota menos. Mía.', 'Voy a empezar a cobrarte.', '¿En tu casa también tocas el fuego?', 'Hay un botón enorme ahí abajo. ENORME.', 'Muy bien. Muy maduro.', 'Está bien. Tú ganas. Toma veinte monedas y déjame arder en paz.'],
  harta: ['No.', 'Ya te di dinero.', 'Zzz.', 'Estoy en mi descanso.']
};
