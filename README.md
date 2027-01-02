# La última vela

Juego de fantasía oscura para Android en pixel art, con filtro de televisor antiguo (en Ajustes se puede volver al dibujo con letras). Llevas a un ladrón de tumbas y a su vela sarcástica por una cripta de veinte pisos, y después sin fondo. La vela es tu luz, tu tiempo y tu vida.

## Carpetas
- `www/`: el juego. Se abre con `www/index.html`, sin instalar ni compilar nada.
  - `js/gl.js` luz, sombras, efectos y filtro (WebGL 2); `js/acabado.js` acabado visual del estilo píxel (sombras de figuras, relieve, niebla, agua, color de cine): va aparte y, si se apaga o falla, `gl.js` dibuja como en la 2.0; `js/art.js` y `js/art2.js` figuras; `js/pixel.js` ruido y materiales del suelo, y letra en píxel; `js/iconos.js` iconos; `js/data.js`, `js/data2.js`, `js/data3.js` y `js/data4.js` (pisos 11 al 20 y estadísticas) objetos, enemigos, retos, diario, finales y frases.
  - `js/almas.js` enemigos y jefes de la 2.2 en estilo píxel (hierro oxidado, huesos y ojos de brasa). Solo dibujo: sin este archivo vuelven los de siempre. El estilo ASCII usa los de `art.js` y `art2.js`
  - `js/ladron.js` el ladrón de la 2.3 en estilo píxel, con un traje distinto por armadura (`KITS`). Solo dibujo; `HOLD` dice dónde va la vela en cada postura. El estilo ASCII usa el de `art.js`
  - `js/armas.js` las 16 armas en estilo píxel (2.4), dibujadas hacia la derecha con la mano en (0,0); `js/decorado.js` los objetos del escenario (árboles, tumbas, estatuas…); `js/escena.js` pinta cada piso según su zona (`ZONA`): rocas, plantas, orillas, cascadas, alfombras. Solo dibujo: dónde se anda lo decide `level.js`. El ASCII usa los dibujos de `art.js` y `art2.js`
  - Cuadros de paso de los golpes: `TAJO` (ladrón) y `PASO` (enemigos) en `js/art.js`. Necesitan una lámina de 2048×3072; si el móvil no la admite, los enemigos usan los cuadros de antes
  - `js/level.js` pisos; `js/game.js` partida; `js/poderes.js` poderes, favores y encuentros; `js/enemigos.js` enemigos y jefes de la 2.0; `js/secretos.js` reglas de los retos, salas secretas, diario y finales (2.6); `js/hondo.js` enemigos, jefes e historia de los pisos 11 al 20, del 21 en adelante y los números de las estadísticas (2.8); `js/copia.js` copia de la partida en archivo o código (2.7); `js/ui.js` menús y controles; `js/audio.js` todo el sonido, generado al momento: un tema por jefe (`TEMAS`), voces (`VOCES`), armas (`ARMAS`) y ambiente por zona (`ZONAS`).
- `android/`: aplicación que incluye `www/`. `MainActivity.java` muestra el juego y abre o guarda el archivo de la copia. `bash android/compilar.sh` crea `android/build/la-ultima-vela.apk` (JDK 17 o superior y SDK de Android en `ANDROID_HOME`). También hay archivos de Gradle para abrirlo en Android Studio, aún sin probar.
- `tests/`: pruebas con Playwright. `node tests/ui.js` revisa menús y controles; `sh tests/bots.sh` juega partidas aceleradas.

Para cambiar precios, daño, vida o frases basta con editar `www/js/data.js`, `www/js/data2.js` y `www/js/data3.js`.

`android/pruebas.keystore` es solo para instalar el APK a mano. Para Google Play hay que crear otra clave y no subirla al repositorio.

Pruebas añadidas en la 1.2: `node tests/arreglos.js` (un caso por fallo corregido, la práctica completa y todos los favores) y `node tests/vistas.js <carpeta>` (capturas de las pantallas nuevas).

Pruebas de la 2.0: `node tests/nuevo.js` (cada poder, enemigo, jefe, encuentro y modo de piso), `node tests/efectos.js <carpeta> poderes|jefes|encuentros` (capturas en acción), `node tests/duelo.js <enemigo>` (dificultad de un enemigo) y `python3 tests/resumen.py <salida de bots.sh>` (duración por piso).

La letra Jersey 10 (`www/letra/`) usa la licencia libre SIL OFL.

Pruebas de la 2.1: `node tests/acabado.js` (el acabado no cambia la partida, cada efecto se apaga, un móvil sin soporte sigue jugando, calidades y contador de FPS).

Pruebas de la 2.2: `node tests/almas.js` (los 29 enemigos tienen dibujo en todas sus posturas, caben en la lámina, no se pisan y los que se esconden no brillan).

Pruebas de la 2.4: `node tests/escena.js` (las 10 zonas, el decorado, los cuadros de paso y el arranque con texturas de 2048) y `node tests/armas.js` (las 16 armas, sus fotos y una pelea con cada una).

Versión 2.5: el piso siguiente se prepara a ratos mientras se juega (`GAME.prox`, `LEVEL.pinta`, `ESCENA.pasos`), límite de 60 FPS en Ajustes (`SAVE.aj.tope`), y los objetos altos se transparentan cuando tapan a alguien. Prueba: `node tests/fluido.js`. Las pruebas que avanzan el reloj a mano en saltos de menos de 12 ms deben apagar el límite.

Pruebas de la 2.7: `node tests/copia.js` (la copia va y vuelve sin perder nada, rechaza lo dañado y se puede deshacer) y `mvn -f tests/android/pom.xml test` (la parte de Android, sin teléfono; la primera vez descarga unos 300 MB). Si se añade un campo nuevo a `SAVE`, hay que añadirlo también a `limpia` en `js/copia.js` y a `LLENA` en la prueba.

Pruebas de la 2.6: `node tests/contenido.js` (cada reto, las salas secretas, el diario, los siete finales y que una partida guardada antigua siga sirviendo), `node tests/sonido.js` (graba el audio en memoria y mide volumen, parecido y coste), `node tests/equilibrio.js jefes|comunes` (porcentaje de victorias por enemigo) y `node tests/bot.js reto:<id> 5` (si un reto se puede superar).

Pruebas de la 2.3: `node tests/ladron.js` (un traje por armadura, nada recortado, la vela siempre en la mano, retratos en la tienda y partidas con las 14).
