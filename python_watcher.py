import os
import time
import subprocess
from datetime import datetime


def get_shared_dir() -> str:
    shared = os.environ.get("SHARED_DIR")
    if shared:
        return shared
    # Локальный путь по умолчанию (как в worker.js)
    return r"C:\Users\SpaceXhope\MyCrossPlatformSystem\shared"


def get_logs_dir() -> str:
    # Логи по умолчанию рядом с проектом
    default_logs = r"C:\Users\SpaceXhope\MyCrossPlatformSystem\logs"
    return os.environ.get("WATCHER_LOGS_DIR", default_logs)


SHARED_DIR = get_shared_dir()
LOGS_DIR = get_logs_dir()
os.makedirs(LOGS_DIR, exist_ok=True)

LOG_FILE = os.path.join(LOGS_DIR, "ЛОГ_WATCHER_GENERAL.txt")


def log(message: str) -> None:
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    line = f"[{timestamp}] {message}"
    print(line)
    try:
        with open(LOG_FILE, "a", encoding="utf-8") as f:
            f.write(line + "\n")
    except Exception:
        # Не мешаем основному потоку, если запись лога не удалась
        pass


def parse_signal_filename(filename: str):
    # Ожидаемый формат: SIGNAL__COMMAND__original_name.ext.signal
    if not (filename.startswith("SIGNAL__") and filename.endswith(".signal")):
        return None, None

    core = filename[len("SIGNAL__") : -len(".signal")]
    parts = core.split("__", 1)
    if len(parts) != 2:
        return None, None

    command = parts[0].strip().upper()
    original_name = parts[1].strip()
    return command, original_name


def open_with_default_app(path: str) -> None:
    log(f"[ACTION] Open default app -> {path}")
    try:
        os.startfile(path)  # type: ignore[attr-defined]
    except AttributeError:
        # os.startfile доступен только на Windows; на всякий случай fallback
        subprocess.Popen(["xdg-open", path])


def launch_word(path: str) -> None:
    log(f"[ACTION: Word Start] Файл: {path}")
    open_with_default_app(path)


def launch_excel(path: str) -> None:
    log(f"[ACTION: Excel Start] Файл: {path}")
    open_with_default_app(path)


def launch_vscode(path: str) -> None:
    log(f"[ACTION: VSCode Start] Файл: {path}")
    try:
        subprocess.Popen(["code", path])
    except FileNotFoundError:
        # Если code не в PATH, откроем ассоциированным приложением
        open_with_default_app(path)


def run_python_script(path: str) -> None:
    log(f"[ACTION: Python Script] Запуск: {path}")
    subprocess.Popen(["python", path], cwd=os.path.dirname(path))


def run_sort(path: str) -> None:
    # Простейшая сортировка строк в файле (in-place)
    log(f"[ACTION: Run Sort] Файл: {path}")
    try:
        with open(path, "r", encoding="utf-8") as f:
            lines = f.readlines()
        lines_sorted = sorted(lines)
        with open(path, "w", encoding="utf-8") as f:
            f.writelines(lines_sorted)
        log("[ACTION: Run Sort] Завершено успешно")
    except Exception as exc:
        log(f"[ERROR] Run Sort failed: {exc}")


def handle_signal_file(filename: str) -> None:
    command, original_name = parse_signal_filename(filename)
    full_signal_path = os.path.join(SHARED_DIR, filename)

    if not command or not original_name:
        log(f"[WARN] Некорректное имя сигнального файла: {filename}")
        # Удаляем, чтобы не зациклиться
        try:
            os.remove(full_signal_path)
        except OSError:
            pass
        return

    target_path = os.path.join(SHARED_DIR, original_name)

    if not os.path.exists(target_path):
        log(f"[ERROR] Целевой файл не найден: {target_path}")
        try:
            os.remove(full_signal_path)
        except OSError:
            pass
        return

    log(f"[SIGNAL] Команда: {command}, файл: {target_path}")

    try:
        if command == "WORD":
            launch_word(target_path)
        elif command == "EXCEL":
            launch_excel(target_path)
        elif command == "VSCODE":
            launch_vscode(target_path)
        elif command == "RUN_SCRIPT":
            run_python_script(target_path)
        elif command == "RUN_SORT":
            run_sort(target_path)
        else:
            log(f"[WARN] Неизвестная команда: {command}")
    except Exception as exc:
        log(f"[ERROR] Ошибка при выполнении команды {command}: {exc}")
    finally:
        # После обработки удаляем сигнальный файл
        try:
            os.remove(full_signal_path)
        except OSError:
            pass


def main() -> None:
    log(f"[START] Watcher запущен. SHARED_DIR={SHARED_DIR}")

    if not os.path.isdir(SHARED_DIR):
        log(f"[ERROR] Папка SHARED_DIR не существует: {SHARED_DIR}")
        return

    while True:
        try:
            for name in os.listdir(SHARED_DIR):
                if name.startswith("SIGNAL__") and name.endswith(".signal"):
                    handle_signal_file(name)
        except Exception as exc:
            log(f"[ERROR] Внешний цикл: {exc}")

        time.sleep(1.0)


if __name__ == "__main__":
    main()

