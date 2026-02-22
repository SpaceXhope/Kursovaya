// Создание минимальных PNG файлов
const fs = require('fs');
const path = require('path');

// PNG сигнатура
const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

// Функция для создания PNG чанка
function createChunk(type, data) {
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length, 0);

    const typeBuffer = Buffer.from(type, 'ascii');
    const crc = calculateCRC(Buffer.concat([typeBuffer, data]));

    return Buffer.concat([length, typeBuffer, data, crc]);
}

// Рассчитать CRC
function calculateCRC(data) {
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < data.length; i++) {
        crc ^= data[i];
        for (let j = 0; j < 8; j++) {
            if (crc & 1) {
                crc = (crc >>> 1) ^ 0xEDB88320;
            } else {
                crc >>>= 1;
            }
        }
    }
    const crcBuffer = Buffer.alloc(4);
    crcBuffer.writeUInt32BE((crc ^ 0xFFFFFFFF) >>> 0, 0);
    return crcBuffer;
}

// Создать PNG с синим фоном
function createSimplePNG(size, filename) {
    const width = size;
    const height = size;
    const bytesPerPixel = 3; // RGB
    const rowBytes = width * bytesPerPixel;

    // Создаём данные изображения (синий фон)
    const imageData = Buffer.alloc(width * height * bytesPerPixel);
    for (let i = 0; i < imageData.length; i += 3) {
        imageData[i] = 13;      // R
        imageData[i + 1] = 110;  // G
        imageData[i + 2] = 253;  // B
    }

    // Добавляем фильтр (0 = None) перед каждой строкой
    const scanlines = [];
    for (let y = 0; y < height; y++) {
        const rowStart = y * rowBytes;
        const rowEnd = rowStart + rowBytes;
        const rowData = imageData.slice(rowStart, rowEnd);
        const filterType = Buffer.from([0]); // None
        scanlines.push(Buffer.concat([filterType, rowData]));
    }

    // Сжимаем данные (просто копируем для простоты - это создаст неоптимизированный PNG)
    const idatData = Buffer.concat(scanlines);

    // Создаём чанки
    const ihdrData = Buffer.alloc(13);
    ihdrData.writeUInt32BE(width, 0);
    ihdrData.writeUInt32BE(height, 4);
    ihdrData.writeUInt8(8, 8);   // bit depth
    ihdrData.writeUInt8(2, 9);   // color type (RGB)
    ihdrData.writeUInt8(0, 10);  // compression
    ihdrData.writeUInt8(0, 11);  // filter
    ihdrData.writeUInt8(0, 12);  // interlace

    const chunks = [
        createChunk('IHDR', ihdrData),
        createChunk('IDAT', idatData),
        createChunk('IEND', Buffer.alloc(0))
    ];

    // Собираем PNG
    const png = Buffer.concat([PNG_SIGNATURE, ...chunks]);

    fs.writeFileSync(filename, png);
    console.log(`✅ Создан ${filename}`);
}

console.log('🎨 Создание PNG иконок...\n');

try {
    createSimplePNG(192, 'icon-192.png');
    createSimplePNG(512, 'icon-512.png');
    console.log('\n✨ Иконки созданы успешно!');
} catch (error) {
    console.error('❌ Ошибка:', error.message);
    console.log('\n💡 Используйте convert-icons.html для создания иконок через браузер');
}
