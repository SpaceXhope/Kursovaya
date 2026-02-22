# Создание ярлыков на рабочем столе
$WshShell = New-Object -ComObject WScript.Shell
$DesktopPath = [Environment]::GetFolderPath("Desktop")
$ScriptDir = (Get-Location).Path

# Ярлык для запуска
$StartShortcut = $WshShell.CreateShortcut("$DesktopPath\Запустить систему.lnk")
$StartShortcut.TargetPath = "$ScriptDir\start.bat"
$StartShortcut.WorkingDirectory = $ScriptDir
$StartShortcut.Description = "Запустить систему дистанционного управления"
$StartShortcut.Save()

# Ярлык для остановки
$StopShortcut = $WshShell.CreateShortcut("$DesktopPath\Остановить систему.lnk")
$StopShortcut.TargetPath = "$ScriptDir\stop.bat"
$StopShortcut.WorkingDirectory = $ScriptDir
$StopShortcut.Description = "Остановить систему дистанционного управления"
$StopShortcut.Save()

Write-Host "Ярлыки созданы на рабочем столе:" -ForegroundColor Green
Write-Host "  - Запустить систему.lnk" -ForegroundColor White
Write-Host "  - Остановить систему.lnk" -ForegroundColor White
