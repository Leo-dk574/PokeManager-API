# Stage 1: Dependências
FROM node:20-alpine AS deps
WORKDIR /app

# Instala OpenSSL exigido pelo Prisma no Alpine
RUN apk add --no-cache openssl

COPY package*.json ./
COPY prisma ./prisma/
RUN npm ci

# Stage 2: Builder (Geração do Prisma Client, compilação TS e Swagger)
FROM node:20-alpine AS builder
WORKDIR /app

RUN apk add --no-cache openssl

COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN npx prisma generate
RUN npm run build
RUN npm run swagger

# Stage 3: Runner (Imagem final enxuta para produção)
FROM node:20-alpine AS runner
WORKDIR /app

RUN apk add --no-cache openssl

ENV NODE_ENV=production

# Copia apenas o necessário para rodar em produção
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/swagger-output.json ./swagger-output.json

EXPOSE 3333

# Sincroniza o schema no banco e inicia a aplicação compilada
CMD ["sh", "-c", "npx prisma db push && npm start"]