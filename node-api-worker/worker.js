const fs = require('fs');
const path = require('path');
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const formidable = require('formidable');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const port = 3000;

// Auth configuration
const authPassword = process.env.AUTH_PASSWORD || 'changeme';

// Middleware для обработки JSON и URL-encoded данных
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Socket.IO Authentication middleware
io.use((socket, next) => {
    const token = socket.handshake.auth.token;

    if (!token) {
        return next(new Error('Требуется аутентификация'));
    }

    try {
        const auth = Buffer.from(token, 'base64').toString();
        const [username, password] = auth.split(':');

        if (password === authPassword) {
            next();
        } else {
            next(new Error('Неверный пароль'));
        }
    } catch (error) {
        next(new Error('Ошибка аутентификации'));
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

    try {
        const parts = authHeader.split(' ');
        if (parts.length !== 2 || parts[0] !== 'Basic') {
            return res.status(400).json({ status: 'ERROR', message: 'Неверный формат авторизации' });
        }

        const auth = Buffer.from(parts[1], 'base64').toString();
        const [username, password] = auth.split(':');

        // Принимаем любое имя пользователя, проверяем только пароль
        if (password === authPassword) {
            next();
        } else {
            res.status(401).json({ status: 'ERROR', message: 'Неверный пароль' });
        }
    } catch (error) {
        res.status(400).json({ status: 'ERROR', message: 'Ошибка авторизации' });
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
// PWA: Отдача статических файлов
// -----------------------------------------------------
app.get('/manifest.json', (req, res) => {
    const manifestPath = path.join(__dirname, 'manifest.json');
    if (fs.existsSync(manifestPath)) {
        res.sendFile(manifestPath);
    } else {
        res.status(404).json({ error: 'manifest.json не найден' });
    }
});

app.get('/sw.js', (req, res) => {
    const swPath = path.join(__dirname, 'sw.js');
    if (fs.existsSync(swPath)) {
        res.sendFile(swPath);
    } else {
        res.status(404).send('sw.js не найден');
    }
});

// Отдача иконок
app.get('/icon-192.png', (req, res) => {
    const iconPath = path.join(__dirname, 'icon-192.png');
    if (fs.existsSync(iconPath)) {
        res.sendFile(iconPath);
    } else {
        res.status(404).send('icon-192.png не найден');
    }
});

app.get('/icon-512.png', (req, res) => {
    const iconPath = path.join(__dirname, 'icon-512.png');
    if (fs.existsSync(iconPath)) {
        res.sendFile(iconPath);
    } else {
        res.status(404).send('icon-512.png не найден');
    }
});

app.get('/favicon.svg', (req, res) => {
    const faviconPath = path.join(__dirname, 'favicon.svg');
    if (fs.existsSync(faviconPath)) {
        res.sendFile(faviconPath);
    } else {
        res.status(404).send('favicon.svg не найден');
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

// -----------------------------------------------------
// 5. FILE MANAGER API
// -----------------------------------------------------

// Получить список файлов с информацией
app.get('/api/files', authMiddleware, (req, res) => {
    try {
        const files = fs.readdirSync(sharedDir, { withFileTypes: true });
        const fileList = [];

        files.forEach(file => {
            const filePath = path.join(sharedDir, file.name);
            const stats = fs.statSync(filePath);

            fileList.push({
                name: file.name,
                type: file.isDirectory() ? 'folder' : 'file',
                size: stats.size,
                modified: stats.mtime,
                extension: file.isFile() ? path.extname(file.name) : null
            });
        });

        res.json({ status: 'SUCCESS', files: fileList });
    } catch (error) {
        console.error('[FILE MANAGER ERROR]', error);
        res.status(500).json({ status: 'ERROR', message: error.message });
    }
});

// Загрузить файл
app.post('/api/files/upload', authMiddleware, (req, res) => {
    console.log('[UPLOAD] Начало загрузки файла');

    // Используем formidable для обработки multipart/form-data
    const formidable = require('formidable');
    const form = new formidable.IncomingForm({
        uploadDir: sharedDir,
        keepExtensions: true,
        maxFileSize: 100 * 1024 * 1024 // 100MB
    });

    form.parse(req, (err, fields, files) => {
        if (err) {
            console.error('[UPLOAD ERROR]', err);
            res.status(500).json({ status: 'ERROR', message: err.message });
            return;
        }

        const uploadedFile = files.file;
        if (!uploadedFile) {
            res.status(400).json({ status: 'ERROR', message: 'Файл не загружен' });
            return;
        }

        // Переименовываем файл в оригинальное имя
        const oldPath = uploadedFile.filepath;
        const newPath = path.join(sharedDir, uploadedFile.originalFilename || uploadedFile.newFilename);

        fs.rename(oldPath, newPath, (renameErr) => {
            if (renameErr) {
                console.error('[UPLOAD RENAME ERROR]', renameErr);
                res.status(500).json({ status: 'ERROR', message: renameErr.message });
                return;
            }

            console.log(`[UPLOAD SUCCESS] Файл загружен: ${uploadedFile.originalFilename}`);

            // Отправляем уведомление через WebSocket
            io.emit('file', {
                action: 'upload',
                filename: uploadedFile.originalFilename,
                status: 'SUCCESS',
                timestamp: new Date().toISOString()
            });

            res.json({ status: 'SUCCESS', filename: uploadedFile.originalFilename });
        });
    });
});

// Удалить файл
app.delete('/api/files/:filename', authMiddleware, (req, res) => {
    const filename = req.params.filename;
    const filePath = path.join(sharedDir, filename);

    try {
        // Проверяем, что путь находится в папке shared (защита от path traversal)
        const normalizedPath = path.normalize(filePath);
        const normalizedShared = path.normalize(sharedDir);
        if (!normalizedPath.startsWith(normalizedShared)) {
            res.status(403).json({ status: 'ERROR', message: 'Доступ запрещён' });
            return;
        }

        if (!fs.existsSync(filePath)) {
            res.status(404).json({ status: 'ERROR', message: 'Файл не найден' });
            return;
        }

        // Удаляем файл или папку
        const stats = fs.statSync(filePath);
        if (stats.isDirectory()) {
            fs.rmSync(filePath, { recursive: true, force: true });
        } else {
            fs.unlinkSync(filePath);
        }

        console.log(`[DELETE] Удалён: ${filename}`);

        // Отправляем уведомление через WebSocket
        io.emit('file', {
            action: 'delete',
            filename: filename,
            status: 'SUCCESS',
            timestamp: new Date().toISOString()
        });

        res.json({ status: 'SUCCESS', message: 'Файл удалён' });
    } catch (error) {
        console.error('[DELETE ERROR]', error);
        res.status(500).json({ status: 'ERROR', message: error.message });
    }
});

// Переименовать файл
app.put('/api/files/:filename', authMiddleware, (req, res) => {
    const oldFilename = req.params.filename;
    const newFilename = req.body.newFilename;

    if (!newFilename) {
        res.status(400).json({ status: 'ERROR', message: 'Новое имя не указано' });
        return;
    }

    const oldPath = path.join(sharedDir, oldFilename);
    const newPath = path.join(sharedDir, newFilename);

    try {
        // Проверяем путь
        const normalizedOld = path.normalize(oldPath);
        const normalizedNew = path.normalize(newPath);
        const normalizedShared = path.normalize(sharedDir);

        if (!normalizedOld.startsWith(normalizedShared) || !normalizedNew.startsWith(normalizedShared)) {
            res.status(403).json({ status: 'ERROR', message: 'Доступ запрещён' });
            return;
        }

        if (!fs.existsSync(oldPath)) {
            res.status(404).json({ status: 'ERROR', message: 'Файл не найден' });
            return;
        }

        if (fs.existsSync(newPath)) {
            res.status(409).json({ status: 'ERROR', message: 'Файл с таким именем уже существует' });
            return;
        }

        fs.renameSync(oldPath, newPath);

        console.log(`[RENAME] Переименован: ${oldFilename} -> ${newFilename}`);

        // Отправляем уведомление через WebSocket
        io.emit('file', {
            action: 'rename',
            oldFilename: oldFilename,
            newFilename: newFilename,
            status: 'SUCCESS',
            timestamp: new Date().toISOString()
        });

        res.json({ status: 'SUCCESS', message: 'Файл переименован' });
    } catch (error) {
        console.error('[RENAME ERROR]', error);
        res.status(500).json({ status: 'ERROR', message: error.message });
    }
});

// Создать папку
app.post('/api/files/folder', authMiddleware, (req, res) => {
    const folderName = req.body.folderName;

    if (!folderName) {
        res.status(400).json({ status: 'ERROR', message: 'Имя папки не указано' });
        return;
    }

    const folderPath = path.join(sharedDir, folderName);

    try {
        // Проверяем путь
        const normalizedPath = path.normalize(folderPath);
        const normalizedShared = path.normalize(sharedDir);

        if (!normalizedPath.startsWith(normalizedShared)) {
            res.status(403).json({ status: 'ERROR', message: 'Доступ запрещён' });
            return;
        }

        if (fs.existsSync(folderPath)) {
            res.status(409).json({ status: 'ERROR', message: 'Папка уже существует' });
            return;
        }

        fs.mkdirSync(folderPath);

        console.log(`[CREATE FOLDER] Создана папка: ${folderName}`);

        // Отправляем уведомление через WebSocket
        io.emit('file', {
            action: 'create_folder',
            folderName: folderName,
            status: 'SUCCESS',
            timestamp: new Date().toISOString()
        });

        res.json({ status: 'SUCCESS', message: 'Папка создана' });
    } catch (error) {
        console.error('[CREATE FOLDER ERROR]', error);
        res.status(500).json({ status: 'ERROR', message: error.message });
    }
});

// Запуск HTTP сервера
server.listen(port, () => {
    console.log(`[API] HTTP Server запущен на порту ${port}`);
    console.log(`[SOCKET] WebSocket Server готов к подключениям`);
});