#!/bin/bash
# Compila el APK solo con el SDK de Android, sin Gradle ni descargas.
# Necesita JDK 17+, y ANDROID_HOME con platforms;android-35 y build-tools;34.0.0
set -euo pipefail
cd "$(dirname "$0")"; B="$ANDROID_HOME/build-tools/34.0.0"; J="$ANDROID_HOME/platforms/android-35/android.jar"; S=app/src/main
T=$(mktemp -d); O=build; mkdir -p "$O" "$T/clases"; rm -f "$O/puntada-a-puntada.apk"
v() { grep -oP "$1 '?\K[^';]+" app/build.gradle | head -1; }
sed "s|<manifest |<manifest package=\"com.puntadaapuntada\" |" $S/AndroidManifest.xml > "$T/AndroidManifest.xml"
"$B/aapt2" compile --dir $S/res -o "$T/res.zip"
"$B/aapt2" link -o "$T/base.apk" -I "$J" --manifest "$T/AndroidManifest.xml" -A ../www --min-sdk-version "$(v minSdk)" --target-sdk-version "$(v targetSdk)" \
  --version-code "$(v versionCode)" --version-name "$(v versionName)" "$T/res.zip"
javac -nowarn -source 17 -target 17 -classpath "$J" -d "$T/clases" $(find $S/java -name '*.java')
"$B/d8" --release --min-api "$(v minSdk)" --lib "$J" --output "$T" $(find "$T/clases" -name '*.class')
(cd "$T" && zip -q base.apk classes.dex)
"$B/zipalign" -f 4 "$T/base.apk" "$T/alineado.apk"
"$B/apksigner" sign --ks pruebas.keystore --ks-key-alias pruebas --ks-pass pass:android --key-pass pass:android --out "$O/puntada-a-puntada.apk" "$T/alineado.apk"
echo "Listo: android/$O/puntada-a-puntada.apk"
