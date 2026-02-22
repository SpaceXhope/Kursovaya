FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm install --production

COPY worker.js index.html ./

EXPOSE 3000

CMD ["node", "worker.js"]
