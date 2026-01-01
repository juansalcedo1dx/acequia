FROM node:20-alpine

WORKDIR /app

# 1) Dependencias
COPY package.json package-lock.json* ./
RUN npm install || npm install --legacy-peer-deps

# 2) Prisma schema + generate (CRÍTICO)
COPY prisma ./prisma
RUN npx prisma generate

# 3) Código de la app
COPY src ./src
COPY public ./public

EXPOSE 5000

# 4) Arranque
CMD ["npm", "start"]
