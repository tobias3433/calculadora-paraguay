#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

ANDROID_JAR="tools/android-34.jar"
KEYSTORE="keystore/calculadora-paraguay.jks"
KEY_ALIAS="calculadora"
PASS_FILE="keystore/keystore-password.txt"
OUT_APK="build/calculadora-paraguay.apk"

if [ ! -f "$ANDROID_JAR" ]; then
  echo "Downloading android-34.jar..."
  mkdir -p tools
  curl -fL --retry 3 --max-time 300 -o "$ANDROID_JAR" \
    "https://raw.githubusercontent.com/Sable/android-platforms/master/android-34/android.jar"
fi

# Keep the packaged HTML in sync with the standalone web app.
if [ -f "calculadora-paraguay.html" ]; then
  cp "calculadora-paraguay.html" assets/index.html
elif [ -f "../calculadora-paraguay.html" ]; then
  cp "../calculadora-paraguay.html" assets/index.html
fi

rm -rf build/gen build/classes build/dex
mkdir -p build/gen build/classes build/dex

echo "[1/7] Generating R.java and compiling resources..."
aapt package -f -m -J build/gen \
  -M AndroidManifest.xml \
  -S res \
  -A assets \
  -I "$ANDROID_JAR"

echo "[2/7] Compiling Java sources..."
javac -source 8 -target 8 -Xlint:-options \
  -bootclasspath "$ANDROID_JAR" \
  -d build/classes \
  build/gen/py/calculadora/app/R.java \
  java/py/calculadora/app/MainActivity.java

echo "[3/7] Converting bytecode to DEX..."
d8 --release --min-api 24 --lib "$ANDROID_JAR" \
  --output build/dex \
  build/classes/py/calculadora/app/*.class

echo "[4/7] Packaging APK resources and assets..."
aapt package -f \
  -M AndroidManifest.xml \
  -S res \
  -A assets \
  -I "$ANDROID_JAR" \
  -F build/base.apk
(cd build/dex && zip -q -u ../base.apk classes.dex)

echo "[5/7] Aligning APK..."
zipalign -f -p 4 build/base.apk build/aligned.apk

echo "[6/7] Preparing signing key..."
if [ ! -f "$KEYSTORE" ]; then
  mkdir -p keystore
  if [ ! -f "$PASS_FILE" ]; then
    printf '%s' 'GuaraniPY-2026-keystore!' > "$PASS_FILE"
    chmod 600 "$PASS_FILE"
  fi
  STORE_PASS="$(cat "$PASS_FILE")"
  keytool -genkeypair -noprompt \
    -keystore "$KEYSTORE" \
    -storetype PKCS12 \
    -alias "$KEY_ALIAS" \
    -keyalg RSA \
    -keysize 2048 \
    -validity 10000 \
    -storepass "$STORE_PASS" \
    -keypass "$STORE_PASS" \
    -dname "CN=Calculadora Paraguay, OU=Personal, O=Calculadora Paraguay, L=Asuncion, ST=Central, C=PY"
fi
STORE_PASS="$(cat "$PASS_FILE")"

echo "[7/7] Signing APK..."
apksigner sign \
  --ks "$KEYSTORE" \
  --ks-key-alias "$KEY_ALIAS" \
  --ks-pass "pass:$STORE_PASS" \
  --key-pass "pass:$STORE_PASS" \
  --out "$OUT_APK" \
  build/aligned.apk

echo "Built: $OUT_APK"
