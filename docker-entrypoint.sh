#!/bin/sh
set -e

cd /app

# Instala dependências se node_modules estiver vazio (ex.: primeiro up com volume :/app)
if [ ! -d node_modules ] || [ -z "$(ls -A node_modules 2>/dev/null)" ]; then
  echo "Instalando dependências..."
  npm install
fi

# Gera o Prisma Client (necessário para o build e para a API)
echo "Gerando Prisma Client..."
npx prisma generate

exec "$@"
