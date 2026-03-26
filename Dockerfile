FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm install --frozen-lockfile

COPY . .

RUN mkdir -p public

# Gerar o Prisma Client antes do build (necessário para tipos como Car, etc.)
RUN npx prisma generate

RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

COPY --from=builder /app/package*.json ./
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/node_modules ./node_modules

# Entrypoint instala deps e gera Prisma quando usar volume (ex.: docker compose up)
# Usamos "sh" para não depender do bit de execução (volume :/app sobrescreve o arquivo)
COPY docker-entrypoint.sh ./
ENTRYPOINT ["sh", "./docker-entrypoint.sh"]

EXPOSE 3000

CMD ["npm", "run", "start"]
