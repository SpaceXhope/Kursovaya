@echo off
echo ========================================
echo  Запуск LocalTunnel для порта 3000
echo ========================================
echo.
echo Это откроет новое окно с туннелем.
echo Скопируйте URL (https://xxx.loca.lt) из этого окна.
echo.
pause
start powershell -Command "lt --port 3000"
echo.
echo Туннель запущен в отдельном окне.
echo Проверьте окно для получения публичного URL.
pause
