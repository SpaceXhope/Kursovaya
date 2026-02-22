const fs = require('fs');
const path = require('path');
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const port = 3000;

// Auth configuration
const authPassword = process.env.AUTH_PASSWORD || 'changeme';

// Socket.IO Authentication middleware
io.use((socket, next) => {
    const token = socket.handshake.auth.token;

    if (!token) {
        return next(new Error('Требуется аутентификация'));
    }

    const auth = Buffer.from(token, 'base64').toString();
    const [username, password] = auth.split(':');

    if (password === authPassword) {
        next();
    } else {
        next(new Error('Неверный пароль'));
    }
});

io.on('connection', (socket) => {
    console.log(`[SOCKET] Клиент подключен: ${socket.id}`);

    socket.on('disconnect', () => {
        console.log(`[SOCKET] Клиент отключен: ${socket.id}`);
    });

    // Отправляем начальный статус
    socket.emit('status', { message: 'Подключено к системе дистанционного управления' });
});

// Путь к общей папке Syncthing: через SHARED_DIR в Docker, иначе — локальный путь
const sharedDir = process.env.SHARED_DIR || "C:\\Users\\SpaceXhope\\MyCrossPlatformSystem\\shared"; 

// -----------------------------------------------------
// ПОСРЕДНИК АУТЕНТИФИКАЦИИ
// -----------------------------------------------------
function authMiddleware(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        res.setHeader('WWW-Authenticate', 'Basic realm="Remote Control System"');
        return res.status(401).json({ status: 'ERROR', message: 'Требуется аутентификация' });
    }

    const auth = Buffer.from(authHeader.split(' ')[1], 'base64').toString();
    const [username, password] = auth.split(':');

    // Принимаем любое имя пользователя, проверяем только пароль
    if (password === authPassword) {
        next();
    } else {
        res.status(401).json({ status: 'ERROR', message: 'Неверный пароль' });
    }
}

// -----------------------------------------------------
// 1. ЭНДДПОИНТ ДЛЯ ОТДАЧИ HTML (http://IP:3000/)
// -----------------------------------------------------
app.get('/', (req, res) => {
    const htmlFilePath = path.join(__dirname, 'index.html');
    if (fs.existsSync(htmlFilePath)) {
        res.sendFile(htmlFilePath);
    } else {
        res.status(404).send("Ошибка: Файл index.html не найден в папке worker.");
    }
});

// -----------------------------------------------------
// 2. API: Получение списка файлов (/files)
// -----------------------------------------------------
app.get('/files', authMiddleware, (req, res) => {
    try {
        const files = fs.readdirSync(sharedDir)
            .filter(name => !name.startsWith('SIGNAL__') && !name.startsWith('.') && !name.endsWith('.signal') && name !== '.stfolder');

        res.json({ status: 'SUCCESS', files: files });
    } catch (error) {
        console.error(`[ERROR] Не удалось получить список файлов: ${error.message}`);
        res.status(500).json({ status: 'ERROR', message: 'Ошибка при чтении папки.' });
    }
});

// -----------------------------------------------------
// 3. API: Скачивание файла для телефона (/download)
// -----------------------------------------------------
app.get('/download/:filename', authMiddleware, (req, res) => {
    const filename = req.params.filename;
    const filePath = path.join(sharedDir, filename);

    if (fs.existsSync(filePath)) {
        console.log(`[DOWNLOAD] Отправка файла: ${filename}`);
        res.download(filePath, filename, (err) => {
            if (err) {
                console.error(`[DOWNLOAD ERROR] ${err}`);
                // Ошибки обычно происходят, если соединение закрыто клиентом
            }
        });
    } else {
        res.status(404).send(`Файл ${filename} не найден.`);
    }
});

// -----------------------------------------------------
// 4. API: Запуск команд на ПК (/run)
// -----------------------------------------------------
function createSignalFile(command, targetFileName) {
    const signalFileName = `SIGNAL__${command.toUpperCase()}__${targetFileName}.signal`;
    const signalFilePath = path.join(sharedDir, signalFileName);

    try {
        fs.writeFileSync(signalFilePath, 'COMMAND_SIGNAL', 'utf8');
        console.log(`[SIGNAL CREATED] -> ${signalFileName}`);

        // Emit event to all connected clients
        io.emit('command', {
            command: command,
            file: targetFileName,
            status: 'SUCCESS',
            timestamp: new Date().toISOString()
        });

        return { status: 'SUCCESS', message: `Сигнал ${signalFileName} успешно создан.` };
    } catch (error) {
        console.error(`[ERROR] Не удалось создать сигнальный файл: ${error.message}`);

        // Emit error event
        io.emit('command', {
            command: command,
            file: targetFileName,
            status: 'ERROR',
            message: error.message,
            timestamp: new Date().toISOString()
        });

        return { status: 'ERROR', message: `Ошибка записи: ${error.message}` };
    }
}

app.get('/run/:command/:file', authMiddleware, (req, res) => {
    const { command, file } = req.params;
    
    const allowedCommands = ['excel', 'word', 'run_script', 'vscode', 'run_sort'];
    if (!allowedCommands.includes(command.toLowerCase())) {
        res.status(400).send({ status: 'ERROR', message: `Неизвестная команда: ${command}` });
        return;
    }

    const result = createSignalFile(command, file);
    
    // Перенаправляем пользователя обратно на главную страницу с сообщением
    res.redirect(`/?status=success&cmd=${command}`); 
});

// Запуск HTTP сервера
server.listen(port, () => {
    console.log(`[API] HTTP Server запущен на порту ${port}`);
    console.log(`[SOCKET] WebSocket Server готов к подключениям`);
});