# Скрипт запуска всей системы
$ErrorActionPreference = "Continue"
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "========================================" -ForegroundColor Cyan
Write-Host " ЗАПУСК СИСТЕМЫ ДИСТАНЦИОННОГО УПРАВЛЕНИЯ" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Рабочая директория: $ScriptDir" -ForegroundColor Gray
Write-Host ""

# Проверяем наличие Docker
Write-Host "[1/3] Проверка Docker..." -ForegroundColor Yellow
try {
    $dockerVersion = docker --version 2>$null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Docker найден: $dockerVersion" -ForegroundColor Green
    } else {
        throw "Docker не найден"
    }
} catch {
    Write-Host "✗ Ошибка: Docker не установлен или не запущен!" -ForegroundColor Red
    Write-Host "Пожалуйста, установите Docker Desktop и запустите его." -ForegroundColor Yellow
    Write-Host "Нажмите Enter для выхода..."
    Read-Host
    exit 1
}

# Запускаем Docker контейнер
Write-Host ""
Write-Host "[2/3] Запуск API-сервера в Docker..." -ForegroundColor Yellow
Set-Location $ScriptDir
$output = docker compose up -d 2>&1
$dockerExitCode = $LASTEXITCODE

if ($dockerExitCode -eq 0) {
    Write-Host "✓ API-сервер запущен на http://localhost:3000" -ForegroundColor Green
} else {
    Write-Host "✗ Ошибка запуска Docker контейнера!" -ForegroundColor Red
    Write-Host "Вывод команды:" -ForegroundColor Gray
    Write-Host $output -ForegroundColor DarkGray
    Write-Host "Нажмите Enter для выхода..."
    Read-Host
    exit 1
}

# Запускаем Python watcher
Write-Host ""
Write-Host "[3/3] Запуск Python Watcher..." -ForegroundColor Yellow

# Проверяем наличие Python
try {
    $pythonVersion = python --version 2>$null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Python найден: $pythonVersion" -ForegroundColor Green
    } else {
        throw "Python не найден"
    }
} catch {
    Write-Host "✗ Ошибка: Python не установлен!" -ForegroundColor Red
    Write-Host "Пожалуйста, установите Python 3.7+" -ForegroundColor Yellow
    Write-Host "Нажмите Enter для выхода..."
    Read-Host
    exit 1
}

# Запускаем watcher в отдельном окне
Write-Host "Запуск watcher в отдельном окне..." -ForegroundColor Gray
try {
    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = "python"
    $psi.Arguments = "python_watcher.py"
    $psi.UseShellExecute = $true
    $psi.WindowStyle = "Normal"
    $psi.WorkingDirectory = $ScriptDir
    [System.Diagnostics.Process]::Start($psi)
    Write-Host "✓ Python Watcher запущен в отдельном окне" -ForegroundColor Green
} catch {
    Write-Host "✗ Ошибка запуска Python Watcher: $_" -ForegroundColor Red
    Write-Host "Нажмите Enter для выхода..."
    Read-Host
    exit 1
}

# Итог
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host " СИСТЕМА ЗАПУЩЕНА!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "🌐 Веб-интерфейс: http://localhost:3000" -ForegroundColor White
Write-Host "📁 Папка для файлов: .\shared\" -ForegroundColor White
Write-Host ""
Write-Host "Окно Watcher будет открыто отдельно. Не закрывайте его!" -ForegroundColor Yellow
Write-Host "Для остановки системы: Ctrl+C или закройте это окно" -ForegroundColor Gray
Write-Host ""
Write-Host "Нажмите Enter для выхода (система продолжит работу)..." -ForegroundColor Gray
Read-Host
