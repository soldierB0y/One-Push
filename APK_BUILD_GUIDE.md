# Guía para Generar el APK de OnePush

## Opción 1: Usando EAS Build (Recomendado - Más Simple)

### Paso 1: Crear cuenta Expo (si no tienes)
1. Ve a https://expo.dev/signup
2. Crea una cuenta gratuita con tu email
3. Verifica tu email

### Paso 2: Autenticar con EAS CLI
```powershell
cd "C:\Users\UserGPC\Documents\projects\OnePush"
eas login
```
Cuando te pida, ingresa tus credenciales de Expo que acabas de crear.

### Paso 3: Generar el APK
```powershell
cd "C:\Users\UserGPC\Documents\projects\OnePush"
eas build --platform android --ipa
```

Este comando:
- Compila la aplicación en los servidores de Expo
- Genera un APK optimizado para distribución
- Te da un enlace de descarga cuando termine

**Tiempo estimado:** 5-10 minutos

---

## Opción 2: Usando Android Studio (Si tienes Android SDK instalado)

### Paso 1: Asegúrate de tener el Android SDK
Si tienes Android Studio instalado, ya tienes el SDK.

### Paso 2: Ejecutar desde el directorio del proyecto
```powershell
cd "C:\Users\UserGPC\Documents\projects\OnePush"
eas build --platform android --local
```

**Nota:** Solo funciona en macOS/Linux. Para Windows, usa la Opción 1.

---

## Opción 3: Descarga el APK Pre-Compilado (Si no quieres autenticar)

Si has completado el Paso 2, ya tenemos el bundle exportado en:
```
dist/
```

Este archivo contiene todo lo necesario para correr la app en Expo Go sin necesidad de generar un APK independiente.

### Para instalar en cualquier dispositivo Android sin especificar credenciales:

1. Copia el archivo `dist/` a tu dispositivo Android
2. Abre Expo Go en tu dispositivo
3. Selecciona "Enter URL or Scan QR"
4. Ingresa: `exp://192.168.18.25:8081` (reemplaza la IP con la tuya si es diferente)

---

## ¿Cuál opción elegir?

| Opción | Pros | Contras |
|--------|------|---------|
| **EAS Build (Opción 1)** | ✅ Fácil, APK independiente, no necesita SDK | ❌ Requiere cuenta Expo |
| **Opción 2** | ✅ Sin credenciales en línea | ❌ Requiere Android SDK, solo macOS/Linux |
| **Opción 3** | ✅ No requiere nada más | ❌ Necesita Expo Go instalado en dispositivo |

---

## Por si tienes problemas:

### Error: "eas login" no funciona
```powershell
npm install -g @eas-cli
eas login
```

### Error: "Build failed"
Ejecuta primero:
```powershell
cd "C:\Users\UserGPC\Documents\projects\OnePush"
npm install
eas build --platform android --profile preview
```

### ¿Dónde se descarga el APK?
Cuando terminate el build, EAS te dará:
1. Un enlace directo de descarga
2. Opción de instalar directamente en dispositivo (si tienes adb configurado)

---

## Próximos pasos después de generar el APK:

1. **Instalar en dispositivo Android:**
   ```
   adb install ruta/al/app-release.apk
   ```

2. **Distribuir:**
   - Comparte el APK por email, WhatsApp, etc.
   - O sube a Google Play Store (requiere cuenta de desarrollador)

---

**¿Necesitas ayuda?** 
- Documentación oficial: https://docs.expo.dev/build-reference/android/
- Soporte Expo: https://expo.dev/help
