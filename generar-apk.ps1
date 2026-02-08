#!/usr/bin/env pwsh

# Configuración
$projectPath = "C:\Users\UserGPC\Documents\projects\OnePush"
$projectId = "@soldierb0y/onepush-mobile"

# Colores para output
$Green = "`e[32m"
$Red = "`e[31m"
$Yellow = "`e[33m"
$Blue = "`e[34m"
$Reset = "`e[0m"

function Write-Step {
    param([string]$Message, [int]$Step, [int]$Total)
    Write-Host "${Blue}[$Step/$Total]${Reset} $Message"
}

function Write-Success {
    param([string]$Message)
    Write-Host "${Green}✓${Reset} $Message"
}

function Write-Error-Msg {
    param([string]$Message)
    Write-Host "${Red}✗${Reset} $Message"
}

# Banner
Write-Host ""
Write-Host "${Blue}╔════════════════════════════════════════════════════════════════╗${Reset}"
Write-Host "${Blue}║${Reset}        GENERADOR DE APK PARA ONEPUSH                          ${Blue}║${Reset}"
Write-Host "${Blue}║${Reset}      Aplicación de Gestión de Gastos Móvil                   ${Blue}║${Reset}"
Write-Host "${Blue}╚════════════════════════════════════════════════════════════════╝${Reset}"
Write-Host ""

Set-Location $projectPath

# Step 1: Verificar dependencias
Write-Step "Verificando dependencias..." 1 5
if ((Test-Path node_modules) -eq $false) {
    Write-Host "Instalando dependencias..."
    npm install --legacy-peer-deps
    if ($LASTEXITCODE -ne 0) {
        Write-Error-Msg "Falló la instalación de dependencias"
        Read-Host "Presiona ENTER para salir"
        exit 1
    }
}
Write-Success "Dependencias OK"

# Step 2: Generar bundle
Write-Host ""
Write-Step "Generando bundle de Android..." 2 5
npx expo export --platform android --output-dir dist
if ($LASTEXITCODE -ne 0) {
    Write-Error-Msg "Falló la exportación"
    Read-Host "Presiona ENTER para salir"
    exit 1
}
Write-Success "Bundle generado"

# Step 3: Configurar EAS
Write-Host ""
Write-Step "Configurando EAS..." 3 5
if ((Test-Path eas.json) -eq $false) {
    eas init --non-interactive --id $projectId
}

Write-Host "Generando .easignore correcto..."
$ignoreContent = @"
node_modules
.expo
dist
web-build
.git
.gradle
android/.gradle
android/build
android/app/build
android/app/src/main/assets
ios/Pods
ios/build
*.apk
*.aab
*.tar.gz
*.zip
*.rar
"@
Set-Content -Path .easignore -Value $ignoreContent
Write-Success "EAS configurado"

# Step 4: Autenticación
Write-Host ""
Write-Step "Autenticación" 4 5
Write-Host ""
Write-Host "${Yellow}IMPORTANTE: Necesitas una cuenta Expo GRATUITA${Reset}"
Write-Host "Si no tienes, crea una en: https://expo.dev/signup"
Write-Host ""
Read-Host "Presiona ENTER para continuar con la autenticación"

eas login
if ($LASTEXITCODE -ne 0) {
    Write-Error-Msg "Autenticación fallida"
    Write-Host "Por favor, ejecuta manualmente: eas login"
    Read-Host "Presiona ENTER para salir"
    exit 1
}
Write-Success "Autenticado"

# Step 5: Compilar APK
Write-Host ""
Write-Step "Compilando APK en los servidores de Expo..." 5 5
Write-Host "Esto puede tardar 5-10 minutos..."
Write-Host ""
eas build --platform android

Write-Host ""
Write-Host "${Blue}╔════════════════════════════════════════════════════════════════╗${Reset}"
Write-Host "${Blue}║${Reset}  ${Green}¡COMPLETADO! Tu APK está listo para descargar${Reset}              ${Blue}║${Reset}"
Write-Host "${Blue}║${Reset}                                                               ${Blue}║${Reset}"
Write-Host "${Blue}║${Reset}  El enlace de descarga debe estar en la salida anterior      ${Blue}║${Reset}"
Write-Host "${Blue}║${Reset}                                                               ${Blue}║${Reset}"
Write-Host "${Blue}║${Reset}  Para instalar en tu dispositivo:                            ${Blue}║${Reset}"
Write-Host "${Blue}║${Reset}  adb install nombre-del-archivo.apk                          ${Blue}║${Reset}"
Write-Host "${Blue}╚════════════════════════════════════════════════════════════════╝${Reset}"
Write-Host ""

Read-Host "Presiona ENTER para salir"
