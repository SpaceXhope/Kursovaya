# Создание PNG иконок с использованием PowerShell и .NET
# Запустите: .\create-png.ps1

Add-Type -AssemblyName System.Drawing

function Create-Icon {
    param(
        [int]$Size,
        [string]$Filename
    )

    # Создаём bitmap
    $bitmap = New-Object System.Drawing.Bitmap($Size, $Size)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias

    # Фон с градиентом
    $gradient = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        (New-Object System.Drawing.Point(0, 0)),
        (New-Object System.Drawing.Point($Size, $Size)),
        [System.Drawing.Color]::FromArgb(13, 110, 253),
        [System.Drawing.Color]::FromArgb(10, 88, 202)
    )
    $graphics.FillRectangle($gradient, 0, 0, $Size, $Size)

    # Рисуем текст "RC"
    $font = New-Object System.Drawing.Font("Arial", $Size * 0.25, [System.Drawing.FontStyle]::Bold)
    $brush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
    $stringFormat = New-Object System.Drawing.StringFormat
    $stringFormat.Alignment = [System.Drawing.StringAlignment]::Center
    $stringFormat.LineAlignment = [System.Drawing.StringAlignment]::Center

    $graphics.DrawString("RC", $font, $brush, $Size / 2, $Size / 2, $stringFormat)

    # Сохраняем
    $bitmap.Save($Filename, [System.Drawing.Imaging.ImageFormat]::Png)

    # Освобождаем ресурсы
    $graphics.Dispose()
    $bitmap.Dispose()

    Write-Host "✅ Создан $Filename" -ForegroundColor Green
}

Write-Host "🎨 Создание PNG иконок..." -ForegroundColor Cyan
Write-Host ""

Create-Icon -Size 192 -Filename "icon-192.png"
Create-Icon -Size 512 -Filename "icon-512.png"

Write-Host ""
Write-Host "✨ Иконки созданы успешно!" -ForegroundColor Green
Write-Host "🔄 Перезапустите контейнер: docker compose restart" -ForegroundColor Yellow
