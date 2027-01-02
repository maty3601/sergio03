# Mandamientos

Juego 3D en el que eres el dios de dos tribus que aprenden solas (aprendizaje por refuerzo multiagente).

**Para jugar:** abre `mandamientos.html` con Chrome, Edge o Firefox. No hay que instalar nada y funciona sin internet.

## Cómo funciona
- Cada tribu comparte un cerebro (red neuronal) que se entrena mientras juegas, con MAPPO. Empieza actuando al azar.
- Cada persona tiene genes de velocidad, fuerza, vista y longevidad. Los hijos los heredan con mutaciones, así que también hay selección natural.
- Hay aldeas: recolectan madera y piedra, cultivan, construyen casas con despensa y hacen trueques. Con lo que logran pasan por cinco épocas, de Vagabundos a Gran aldea.
- Cada cría elige su nombre al hacerse mayor, con las sílabas de la lengua de su tribu, que cambia con el tiempo.
- Las historias cuentan hechos de la simulación: quién cambió qué con quién, si llegó a casa o cómo lo perdió.
- Desde la época de Agricultores cada uno toma el oficio en lo que destaca frente a su tribu (ocho en total), con su accesorio y su ventaja. Las crías aprenden algo del de su familia.
- «Pueden perder la fe», en el menú y apagada al empezar, permite que haya herejes: no rezan, ignoran las leyes y convencen a otros. Los hacen dudar el hambre, la peste, las muertes, los castigos y los desastres. Los milagros los recuperan, y quien ve uno convence a los demás unos días.
- Robar es una decisión aparte: puede salir mal, y «No deberán robar» les quita la costumbre.
- Un mandamiento es una recompensa o un castigo que sienten al cumplirlo o romperlo. Cuanta más fe tienen, más lo sienten. La fe nunca baja del 50 %: nadie deja de creer.
- Premiar y Castigar refuerzan o frenan lo que esas personas acaban de hacer.
- La partida se guarda sola en el navegador. En Menú se puede guardar en un archivo.

Teclas: espacio para pausar, 1 a 4 para la velocidad y Escape para soltar el poder.

## Código
- `src/cerebro.js` redes y entrenamiento; `src/mundo.js` simulación y reglas; `src/fe.js` dudas y herejes; `src/aldea.js` casas, trueques, épocas, nombres e historias; `src/vista.js` gráficos; `src/figuras.js` personajes y objetos; `src/juego.js` interfaz.
- Tras un cambio: `npm install` y `npm run construir` rehacen `mandamientos.html`.
- `node tests/aprende.js si 9000 7` mide si aprenden; con `no` simula el grupo de control.
- `node tests/aldeas.js` comprueba las reglas de la aldea.
- `node tests/herejes.js <nada|prohibido|duras|milagros> [semilla]` mide cómo se mueve la fe con esa opción activada.
- `node tests/pantalla.js <vistas|cerca|poderes|guardado> <carpeta>` prueba el juego en un navegador.
