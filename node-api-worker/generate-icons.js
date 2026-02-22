// Генерация иконок для PWA
// Запустите: node generate-icons.js

const fs = require('fs');
const path = require('path');

// Создаём SVG иконку
function createSVG(size) {
  return `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style="stop-color:#0d6efd;stop-opacity:1" />
        <stop offset="100%" style="stop-color:#0a58ca;stop-opacity:1" />
      </linearGradient>
    </defs>
    <rect width="${size}" height="${size}" fill="url(#grad)" rx="${size * 0.15}"/>
    <g transform="translate(${size * 0.25}, ${size * 0.25})">
      <!-- Monitor icon -->
      <rect x="${size * 0.05}" y="${size * 0.05}" width="${size * 0.4}" height="${size * 0.3}" rx="${size * 0.02}" fill="white" stroke="#0d6efd" stroke-width="${size * 0.015}"/>
      <rect x="${size * 0.18}" y="${size * 0.37}" width="${size * 0.14}" height="${size * 0.05}" rx="${size * 0.01}" fill="#0d6efd"/>
      <rect x="${size * 0.12}" y="${size * 0.42}" width="${size * 0.26}" height="${size * 0.02}" rx="${size * 0.005}" fill="#0d6efd"/>

      <!-- Phone icon -->
      <rect x="${size * 0.48}" y="${size * 0.05}" width="${size * 0.2}" height="${size * 0.4}" rx="${size * 0.02}" fill="white" stroke="#0d6efd" stroke-width="${size * 0.015}"/>
      <circle cx="${size * 0.58}" cy="${size * 0.41}" r="${size * 0.015}" fill="#0d6efd"/>

      <!-- Connection line -->
      <path d="M ${size * 0.25} ${size * 0.2} L ${size * 0.48} ${size * 0.2}" stroke="#28a745" stroke-width="${size * 0.015}" stroke-linecap="round" stroke-dasharray="${size * 0.02}"/>
      <circle cx="${size * 0.25}" cy="${size * 0.2}" r="${size * 0.02}" fill="#28a745"/>
      <circle cx="${size * 0.48}" cy="${size * 0.2}" r="${size * 0.02}" fill="#28a745"/>
    </g>
  </svg>`;
}

// Создаём favicon.ico (простая версия)
function createFavicon() {
  return `<svg width="32" height="32" xmlns="http://www.w3.org/2000/svg">
    <rect width="32" height="32" fill="#0d6efd" rx="4"/>
    <g transform="translate(4, 4)">
      <rect x="2" y="2" width="10" height="8" rx="1" fill="white"/>
      <rect x="14" y="2" width="6" height="10" rx="1" fill="white"/>
    </g>
  </svg>`;
}

// Сохраняем файлы
const sizes = [192, 512];

console.log('Генерация иконок для PWA...');

sizes.forEach(size => {
  const svg = createSVG(size);
  const filename = `icon-${size}.svg`;
  fs.writeFileSync(filename, svg);
  console.log(`✅ Создан ${filename}`);
});

// Favicon
const favicon = createFavicon();
fs.writeFileSync('favicon.svg', favicon);
console.log('✅ Создан favicon.svg');

console.log('\n📝 Инструкция:');
console.log('1. Откройте icon-192.svg и icon-512.svg в браузере');
console.log('2. Сохраните их как PNG (Ctrl+S → PNG)');
console.log('3. Переименуйте в icon-192.png и icon-512.png');
console.log('4. Сохраните favicon.svg как favicon.ico');
console.log('5. Поместите файлы в папку node-api-worker/');
console.log('\nИли используйте онлайн-конвертер: https://cloudconvert.com/svg-to-png');
