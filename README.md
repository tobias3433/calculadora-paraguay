# Calculadora Paraguay (Android)

Aplicación android liviana hecha con **WebView** que empaqueta una aplicación web autocontenida en un solo archivo HTML. Funciona sin conexión; solo usa Internet cuando se toca **Actualizar** en el conversor para obtener la cotización del dólar.

## Funciones

- **Calculadora:** operaciones básicas (`+ − × ÷`), precedencia, porcentajes, decimales con coma, cambio de signo, borrar y soporte de teclado.
- **Contador de guaraníes:** billetes de ₲2.000 a ₲100.000 y monedas de ₲50 a ₲1.000, subtotales, total general, copiar total, reinicio con deshacer y guardado automático.
- **Conversor PYG ↔ USD:** tipo de cambio editable, actualización en línea desde `open.er-api.com`, montos rápidos, intercambio de monedas y guardado del último valor.

## Estructura

- `calculadora-paraguay.html`: aplicación web completa (también se puede abrir en cualquier navegador).
- `assets/index.html`: copia empaquetada dentro del APK.
- `java/py/calculadora/app/MainActivity.java`: contenedor Android con WebView, origen local `https://appassets.local` y puente de portapapeles.
- `res/`: íconos adaptativos/legacy, colores, textos y tema.
- `tools/make-icons.mjs`: generador de íconos con PureImage.
- `build.sh`: compilación, alineación y firma del APK usando `aapt`, `javac`, `d8`, `zipalign` y `apksigner`.
- `keystore/`: clave de firma local (no se sube al repositorio).

## APK

La versión compilada se publica en la sección **Releases** del repositorio.

- Paquete: `py.calculadora.app`
- Nombre visible: **Calculadora PY**
- Versión: `1.0`
- Android mínimo: 7.0 (API 24)
- Android objetivo: 14 (API 34)

Para instalarlo, habilitá la instalación desde fuentes desconocidas para la aplicación de archivos y abrí el APK descargado.

## Compilar

Requisitos en Termux: `openjdk-21`, `aapt`, `d8`, `apksigner`, `zip`, `zipalign` y `curl`. El archivo `tools/android-34.jar` se descarga automáticamente si no existe.

```bash
chmod +x build.sh
./build.sh
```

El APK firmado queda en `build/calculadora-paraguay.apk`. La primera compilación crea automáticamente la clave de firma en `keystore/`; conservá esa carpeta para poder publicar actualizaciones compatibles.

## Licencia

Todos los derechos reservados.
