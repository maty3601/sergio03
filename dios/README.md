# Mandamientos

Juego 3D en el que eres el dios de dos tribus que aprenden solas (aprendizaje por refuerzo multiagente).

**Para jugar:** abre `mandamientos.html` con Chrome, Edge o Firefox. No hay que instalar nada y funciona sin internet.

## Cómo funciona
- Cada tribu comparte un cerebro (red neuronal) que se entrena mientras juegas, con MAPPO. Empieza actuando al azar.
- Cada persona tiene genes de velocidad, fuerza, vista y longevidad. Los hijos los heredan con mutaciones, así que también hay selección natural.
- Un mandamiento es una recompensa o un castigo que sienten al cumplirlo o romperlo. Cuanta más fe tienen, más lo sienten. La fe nunca baja del 50 %: nadie deja de creer.
- Premiar y Castigar refuerzan o frenan lo que esas personas acaban de hacer.
- La partida se guarda sola en el navegador. En Menú se puede guardar en un archivo.

Teclas: espacio para pausar, 1 a 4 para la velocidad y Escape para soltar el poder.

## Código
- `src/cerebro.js` redes y entrenamiento; `src/mundo.js` simulación y reglas; `src/vista.js` gráficos; `src/figuras.js` personajes y objetos; `src/juego.js` interfaz.
- Tras un cambio: `npm install` y `npm run construir` rehacen `mandamientos.html`.
- `node tests/aprende.js si 9000 7` mide si aprenden; con `no` simula el grupo de control.
- `node tests/pantalla.js <vistas|cerca|poderes|guardado> <carpeta>` prueba el juego en un navegador.
