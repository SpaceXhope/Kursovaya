# Запуск LocalTunnel с отображением URL
Write-Host "========================================" -ForegroundColor Cyan
Write-Host " Запуск LocalTunnel" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Открывается новое окно с туннелем..." -ForegroundColor Yellow
Write-Host "Скопируйте URL вида: https://xxx.loca.lt" -ForegroundColor Yellow
Write-Host ""
Write-Host "Используйте этот URL в PWABuilder!" -ForegroundColor Green
Write-Host ""

Start-Process powershell -ArgumentList "-NoExit", "-Command", "lt --port 3000"

Write-Host ""
Write-Host "Нажмите Enter для закрытия этого окна (туннель продолжит работу)..." -ForegroundColor Gray
Read-Host
