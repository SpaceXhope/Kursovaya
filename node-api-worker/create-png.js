// Создание простых PNG иконок для PWA
// Минимальная реализация без внешних зависимостей

const fs = require('fs');
const path = require('path');

// Создаём простой PNG файл с синим фоном
function createSimplePNG(size, filename) {
    // PNG заголовок
    const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

    // Создаём изображение 24x24 пикселя (упрощённое)
    // Для реального использования нужен canvas или sharp
    // Это placeholder - создадим пустой PNG

    const data = Buffer.alloc(size * size * 4); // RGBA
    for (let i = 0; i < data.length; i += 4) {
        data[i] = 13;     // R (синий)
        data[i + 1] = 110; // G
        data[i + 2] = 253; // B
        data[i + 3] = 255; // A
    }

    // Для простоты создам SVG который будет работать как PNG
    const svg = `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
        <rect width="${size}" height="${size}" fill="#0d6efd" rx="${size * 0.15}"/>
        <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="white" font-size="${size * 0.3}" font-family="Arial">RC</text>
    </svg>`;

    fs.writeFileSync(filename.replace('.png', '.svg'), svg);
    console.log(`✅ Создан ${filename.replace('.png', '.svg')} (используйте онлайн-конвертер для PNG)`);
}

console.log('🎨 Создание PNG иконок...\n');
console.log('⚠️  Для создания PNG файлов без внешних зависимостей требуется canvas или sharp');
console.log('⚠️  Созданы SVG файлы. Используйте онлайн-конвертер для PNG:');
console.log('   https://cloudconvert.com/svg-to-png\n');

createSimplePNG(192, 'icon-192.png');
createSimplePNG(512, 'icon-512.png');

console.log('\n📝 После конвертации:');
console.log('   1. Сохраните icon-192.png и icon-512.png в папку node-api-worker/');
console.log('   2. Перезапустите контейнер: docker compose restart');
