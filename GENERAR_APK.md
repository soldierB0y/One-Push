# 🚀 OnePush - Generación de APK - Inicio Rápido

## ⚡ Lo más rápido (3 pasos)

### 1. Crear cuenta Expo (Gratuito)
- Ve a https://expo.dev/signup
- Crea tu cuenta

### 2. Ejecuta el script
**Opción A - PowerShell (Recomendado para Windows):**
```powershell
cd "C:\Users\UserGPC\Documents\projects\OnePush"
.\generar-apk.ps1
```

**Opción B - Batch Script:**
```cmd
cd "C:\Users\UserGPC\Documents\projects\OnePush"
generar-apk.bat
```

### 3. Espera a que termine
- El APK se compilará en los servidores de Expo
- Recibirás un link de descarga cuando termine
- Toma ~5-10 minutos

---

## 📱 Instalación en dispositivo

Una vez descargues el APK:

```powershell
# En PowerShell (si tienes Android SDK/adb)
adb install "ruta\al\apk\onepush.apk"
```

O simplemente transfiere el APK al dispositivo y haz clic para instalar.

---

## ❓ Preguntas Frecuentes

**P: ¿Cuesta dinero?**
A: No, Expo ofrece compilaciones gratis.

**P: ¿Necesito Android Studio?**
A: No, Expo usa sus servidores.

**P: ¿Tarda mucho?**
A: Primer build ~5-10 min. Builds posteriores son más rápidos.

**P: ¿Puedo compartir el APK?**
A: Sí, puedes distribuirlo libremente una vez compilado.

**P: ¿Qué pasa si el build falla?**
A: Abre la consola y busca el error. La mayoría de errores provienen de:
  - npm install incompleto
  - Credenciales de Expo inválidas
  - Versión incompatible de Node

---

## 📚 Documentación Completa

Ver: `APK_BUILD_GUIDE.md`

---

## 🔄 Regenerar APK

Si cambias el código, regenera con:
```powershell
.\generar-apk.ps1
```

Automáticamente detectará los cambios y compilará una versión nueva.

---

**Última actualización:** Febrero 2026
**Estado:** Lista para generar APK ✓
