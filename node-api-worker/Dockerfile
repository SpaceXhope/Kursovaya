FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm install --production

COPY worker.js index.html manifest.json sw.js ./
COPY icon-192.png icon-512.png favicon.svg ./

EXPOSE 3000

CMD ["node", "worker.js"]
