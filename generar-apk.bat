@echo off
setlocal enabledelayedexpansion

echo.
echo ╔════════════════════════════════════════════════════════════════╗
echo ║        GENERADOR DE APK PARA ONEPUSH                          ║
echo ║      Aplicación de Gestión de Gastos Móvil                   ║
echo ╚════════════════════════════════════════════════════════════════╝
echo.

cd /d "C:\Users\UserGPC\Documents\projects\OnePush"

echo [1/5] Verificando dependencias...
if not exist node_modules (
    echo Instalando dependencias...
    call npm install --legacy-peer-deps
    if !errorlevel! neq 0 (
        echo ERROR: Falló la instalación de dependencias
        pause
        exit /b 1
    )
)
echo ✓ Dependencias OK

echo.
echo [2/5] Generando bundle de Android...
call npx expo export --platform android --output-dir dist
if !errorlevel! neq 0 (
    echo ERROR: Falló la exportación
    pause
    exit /b 1
)
echo ✓ Bundle generado

echo.
echo [3/5] Configurando EAS...
if not exist eas.json (
    call eas init --non-interactive --id @soldierb0y/onepush-mobile
)

echo Generando .easignore correcto...
(
echo node_modules
echo .expo
echo dist
echo web-build
echo .git
echo .gradle
echo android/.gradle
echo android/build
echo android/app/build
echo android/app/src/main/assets
echo ios/Pods
echo ios/build
echo *.apk
echo *.aab
echo *.tar.gz
echo *.zip
echo *.rar
) > .easignore
echo ✓ EAS configurado

echo.
echo [4/5] Autenticación...
echo.
echo IMPORTANTE: Necesitas una cuenta Expo GRATUITA
echo Si no tienes, crea una en: https://expo.dev/signup
echo.
echo Presiona ENTER para continuar con la autenticación...
pause

call eas login
if !errorlevel! neq 0 (
    echo ERROR: Autenticación fallida
    echo Por favor, ejecuta manualmente: eas login
    pause
    exit /b 1
)
echo ✓ Autenticado

echo.
echo [5/5] Compilando APK en los servidores de Expo...
echo Esto puede tardar 5-10 minutos...
echo.
call eas build --platform android

echo.
echo ╔════════════════════════════════════════════════════════════════╗
echo ║  ¡COMPLETADO! Tu APK está listo para descargar              ║
echo ║                                                               ║
echo ║  El enlace de descarga debe estar en la salida anterior      ║
echo ║                                                               ║
echo ║  Para instalar en tu dispositivo:                            ║
echo ║  adb install nombre-del-archivo.apk                          ║
echo ╚════════════════════════════════════════════════════════════════╝
echo.
pause
