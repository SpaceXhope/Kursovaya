# Скрипт остановки системы
$ErrorActionPreference = "Continue"
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "========================================" -ForegroundColor Cyan
Write-Host " ОСТАНОВКА СИСТЕМЫ" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Останавливаем Docker контейнер
Write-Host "[1/2] Остановка Docker контейнера..." -ForegroundColor Yellow
Set-Location $ScriptDir
docker compose down 2>&1 | Out-Null
$dockerExitCode = $LASTEXITCODE

if ($dockerExitCode -eq 0) {
    Write-Host "✓ Docker контейнер остановлен" -ForegroundColor Green
} else {
    Write-Host "⚠ Docker контейнер, возможно, уже остановлен" -ForegroundColor Yellow
}

# Останавливаем Python watcher
Write-Host ""
Write-Host "[2/2] Остановка Python Watcher..." -ForegroundColor Yellow
$processes = Get-Process python -ErrorAction SilentlyContinue | Where-Object {
    $_.CommandLine -like "*python_watcher.py*" -or $_.Path -like "*python_watcher.py*"
}

if ($processes) {
    foreach ($proc in $processes) {
        Write-Host "Остановка процесса PID $($proc.Id)..." -ForegroundColor Gray
        Stop-Process -Id $proc.Id -Force
    }
    Write-Host "✓ Python Watcher остановлен" -ForegroundColor Green
} else {
    Write-Host "⚠ Python Watcher не найден (возможно, уже остановлен)" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host " СИСТЕМА ОСТАНОВЛЕНА!" -ForegroundColor Red
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Нажмите Enter для выхода..." -ForegroundColor Gray
Read-Host
