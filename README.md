# La última vela

Juego de fantasía oscura para Android dibujado con letras de colores. Llevas a un ladrón de tumbas y a su vela sarcástica por una cripta de diez pisos. La vela es tu luz, tu tiempo y tu vida.

## Carpetas
- `www/`: el juego. Se abre con `www/index.html`, sin instalar ni compilar nada.
  - `js/gl.js` luz, sombras y resplandor (WebGL 2); `js/art.js` figuras; `js/data.js` objetos, enemigos y frases.
  - `js/level.js` pisos; `js/game.js` partida; `js/ui.js` menús y controles; `js/audio.js` música y efectos.
- `android/`: aplicación que incluye `www/`. `bash android/compilar.sh` crea `android/build/la-ultima-vela.apk` (JDK 17 o superior y SDK de Android en `ANDROID_HOME`). También hay archivos de Gradle para abrirlo en Android Studio, aún sin probar.
- `tests/`: pruebas con Playwright. `node tests/ui.js` revisa menús y controles; `sh tests/bots.sh` juega partidas aceleradas.

Para cambiar precios, daño, vida o frases basta con editar `www/js/data.js`.

`android/pruebas.keystore` es solo para instalar el APK a mano. Para Google Play hay que crear otra clave y no subirla al repositorio.

Pruebas añadidas en la 1.2: `node tests/arreglos.js` (un caso por fallo corregido, la práctica completa y todos los favores) y `node tests/vistas.js <carpeta>` (capturas de las pantallas nuevas).

## Otro juego en este repositorio
`costura/`: *Puntada a puntada*, un taller de costura para Android. Es independiente de este; ver `costura/README.md`.
