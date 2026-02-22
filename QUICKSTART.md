# Быстрый запуск системы

## Запуск в один клик

Два ярлыка на рабочем столе:

- **Запустить систему** - запускает всю систему
- **Остановить систему** - останавливает всю систему

## Что происходит при запуске

1. Проверяется наличие Docker
2. Запускается API-сервер в Docker (порт 3000)
3. Открывается отдельное окно с Python Watcher
4. Система готова к работе!

## Доступ к интерфейсу

- На ПК: http://localhost:3000
- В локальной сети: http://<локальный_IP_ПК>:3000

## Требования

- Docker Desktop (запущен)
- Python 3.7+
- Windows

## Структура файлов

```
MyCrossPlatformSystem/
├── start.bat              # Запуск системы
├── stop.bat               # Остановка системы
├── start.ps1              # PowerShell скрипт запуска
├── stop.ps1               # PowerShell скрипт остановки
├── create_shortcuts.ps1   # Создание ярлыков
├── docker-compose.yml     # Конфигурация Docker
├── python_watcher.py      # Python watcher
└── shared/                # Папка для файлов
```

## Первый запуск

1. Настройте пароль в файле `.env`:
   ```
   AUTH_PASSWORD=ваш_безопасный_пароль
   ```

2. Запустите систему:
   ```powershell
   .\start.bat
   ```

3. Откройте http://localhost:3000 в браузере

4. Введите пароль

5. Готово! 🎉

## Поиск помощи

- Смотрите [README.md](README.md) для полной документации
- Смотрите [AUTH_SETUP.md](AUTH_SETUP.md) для настройки аутентификации
- Смотрите [WEBSOCKET_FEATURE.md](WEBSOCKET_FEATURE.md) для информации о WebSocket
- Смотрите [RESPONSIVE_DESIGN.md](RESPONSIVE_DESIGN.md) для информации о дизайне
