FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm install || npm install --legacy-peer-deps

COPY src ./src
COPY public ./public

EXPOSE 5000

CMD ["npm", "start"]
