# Script para configurar variables de entorno de Android para React Native

Write-Host "Configurando variables de entorno de Android..." -ForegroundColor Green

# Rutas del SDK de Android
$androidHome = "$env:USERPROFILE\AppData\Local\Android\Sdk"
$androidStudioJre = "$env:USERPROFILE\AppData\Local\Android\android-studio\jbr"

# Verificar si existen las rutas
if (-not (Test-Path $androidHome)) {
    Write-Host "ERROR: No se encontró Android SDK en $androidHome" -ForegroundColor Red
    exit 1
}

if (-not (Test-Path $androidStudioJre)) {
    Write-Host "ERROR: No se encontró JRE de Android Studio en $androidStudioJre" -ForegroundColor Red
    exit 1
}

# Configurar variables de entorno para la sesión actual
$env:ANDROID_HOME = $androidHome
$env:JAVA_HOME = $androidStudioJre

# Agregar al PATH para la sesión actual
$currentPath = $env:PATH
$androidPlatformTools = "$androidHome\platform-tools"
$androidCmdlineTools = "$androidHome\cmdline-tools\latest\bin"
$javaBin = "$androidStudioJre\bin"

if ($currentPath -notlike "*$androidPlatformTools*") {
    $env:PATH = "$currentPath;$androidPlatformTools"
}
if ($currentPath -notlike "*$androidCmdlineTools*") {
    $env:PATH = "$env:PATH;$androidCmdlineTools"
}
if ($currentPath -notlike "*$javaBin*") {
    $env:PATH = "$env:PATH;$javaBin"
}

Write-Host "Variables de entorno configuradas para esta sesión:" -ForegroundColor Yellow
Write-Host "ANDROID_HOME = $env:ANDROID_HOME" -ForegroundColor Cyan
Write-Host "JAVA_HOME = $env:JAVA_HOME" -ForegroundColor Cyan

# Verificar que todo esté funcionando
Write-Host "`nVerificando configuración..." -ForegroundColor Green

try {
    $javaVersion = & java -version 2>&1
    Write-Host "✓ Java está funcionando" -ForegroundColor Green
} catch {
    Write-Host "✗ Java no está funcionando" -ForegroundColor Red
}

try {
    $adbVersion = & adb version 2>&1
    Write-Host "✓ ADB está funcionando" -ForegroundColor Green
} catch {
    Write-Host "✗ ADB no está funcionando" -ForegroundColor Red
}

Write-Host "`nPara hacer estos cambios permanentes, ejecuta:" -ForegroundColor Yellow
Write-Host "setx ANDROID_HOME `"$androidHome`"" -ForegroundColor Cyan
Write-Host "setx JAVA_HOME `"$androidStudioJre`"" -ForegroundColor Cyan
Write-Host "`nY agrega manualmente al PATH del sistema:" -ForegroundColor Yellow
Write-Host "- $androidPlatformTools" -ForegroundColor Cyan
Write-Host "- $androidCmdlineTools" -ForegroundColor Cyan
Write-Host "- $javaBin" -ForegroundColor Cyan