# Puntada a puntada

Juego de taller de costura para Android, en vertical y sin conexión. Inspirado en el tipo de juego de *Dressmaker* (PC), con nombre, clientes, textos, dibujos y sonido propios.

Cada encargo: escuchar al cliente, medir, diseñar, encajar el patrón en la tela, coser, adornar y cobrar. Hay 12 clientes con historia y después clientes inventados sin fin, cinco niveles de taller, diseño libre y álbum.

## Carpetas
- `www/`: el juego. Se abre con `www/index.html`, sin instalar nada.
  - `js/datos.js` prendas, telas, precios, clientes y frases (lo que se suele querer cambiar).
  - `js/dibujo.js` telas, figuras y vestidos; `js/patron.js` piezas y encaje; `js/audio.js` música y efectos.
  - `js/juego.js` guardado, reglas y puntuación; `js/pantallas.js` cada paso y los controles.
- `android/`: `ANDROID_HOME=… bash android/compilar.sh` crea `android/build/puntada-a-puntada.apk` (JDK 17+, `platforms;android-35` y `build-tools;34.0.0`).
- `pruebas/`: `node pruebas/recorrido.js <carpeta>` juega un encargo entero con toques; `node pruebas/reglas.js` revisa patrones, encargos y pagos.

`android/pruebas.keystore` solo sirve para instalar el APK a mano; Google Play necesita otra clave, privada. Tipografías Caprasimo y Hanken Grotesk, licencia OFL en `www/fuentes/LICENCIA.txt`.
