# Estágio 1: Instalação de todas as dependências
FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
COPY prisma ./prisma/
RUN npm ci

# Estágio 2: Build (Prisma Client + Swagger + Compilação TS)
FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npx prisma generate
RUN npm run swagger
RUN npm run build

# Estágio 3: Imagem final de Produção (Leve e segura)
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

COPY package*.json ./
COPY prisma ./prisma/
RUN npm ci --omit=dev && npx prisma generate

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/src/main/config ./src/main/config

USER node
EXPOSE 3333
CMD ["sh", "-c", "npx prisma migrate deploy && npm start"]