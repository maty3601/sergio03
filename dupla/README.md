# Dupla

Trivia para dos personas, cada una en su celular Android (12 o superior), conectadas por Bluetooth y sin internet.

## Cómo se juega
- 20 preguntas de cultura general, de fácil a difícil, con 15 segundos cada una. Los dos responden a la vez.
- Acierto: 100 puntos, hasta 50 más por rapidez y 20, 40 o 60 por racha.
- Comodines: **50/50**, **Cambiar** la pregunta y **Espiar** lo que marcó el otro. Se parte con uno de cada uno y se gana otro cada 3 aciertos seguidos. Uno por pregunta.
- Las preguntas escritas por los jugadores las responde solo quien no las escribió: hasta 3 de cada uno por partida, siempre en igual cantidad.

## Código
- `app/src/main/assets/preguntas.txt`: el banco. Una línea por pregunta: `tema|nivel|pregunta|correcta|mala|mala|mala`.
- `juego/`: reglas, sin nada de Android. `Partida.kt` corre solo en el celular que crea la partida.
- `red/`: mensajes, enlace y Bluetooth. Si cambian los mensajes o las reglas, hay que subir `VERSION_PROTOCOLO`.
- `datos/`: perfil, historial y preguntas propias, guardados en el celular. `ui/`: pantallas (Compose).

## Compilar y probar
Con JDK 17 o superior y el SDK de Android 35 en `ANDROID_HOME`:

    ./gradlew assembleRelease      # app/build/outputs/apk/release/app-release.apk
    ./gradlew testDebugUnitTest    # pruebas; deja capturas en app/build/capturas

Las pruebas juegan partidas completas entre dos sesiones por sockets de red, con cortes incluidos. El Bluetooth real solo se puede probar con dos celulares.

`pruebas.keystore` es solo para instalar el APK a mano. Para Google Play hay que crear otra clave y no subirla al repositorio.

La fuente es Instrument Sans, con licencia OFL (`app/src/main/assets/licencia_fuente.txt`).
