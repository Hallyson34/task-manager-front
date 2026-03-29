# 🚀 Task Manager — Next.js + TypeScript

Aplicação **Task Manager**, um gerenciador de tarefas desenvolvido com **Next.js**, **TypeScript**, **Material UI** e **Notistack**.  
Totalmente containerizada com **Docker** para ambiente de desenvolvimento e produção.

---

## 🧩 Tecnologias Utilizadas

- ⚛️ [Next.js 14+](https://nextjs.org/)
- 💅 [Material UI (MUI)](https://mui.com/)
- 🍪 [js-cookie](https://github.com/js-cookie/js-cookie)
- 🔔 [notistack](https://iamhosseindhv.com/notistack)
- 🐳 [Docker](https://www.docker.com/)
- 🧠 [TypeScript](https://www.typescriptlang.org/)

---

## ⚙️ Pré-requisitos

- Node.js 18+
- NPM ou Yarn
- Docker e Docker Compose instalados

---

## 🧑‍💻 Rodando Localmente (sem Docker)

### 1️⃣ Clonar o repositório

```bash
git clone https://github.com/Hallyson34/task-manager-front.git
cd task-manager-front
```

### 2️⃣ Instalar dependências

```bash
npm install
```

### 3️⃣ Criar o arquivo de variáveis de ambiente `.env.local`

```bash
NEXT_PUBLIC_API_URL=http://localhost:3001
```

> Essa URL deve apontar para sua API NestJS local.

### 4️⃣ Rodar o projeto

```bash
npm run dev
```

Acesse: 👉 [http://localhost:3000](http://localhost:3000)

---

## 🐳 Rodando com Docker (Ambiente de Desenvolvimento)

Esse modo usa **hot reload** e sincroniza o código local com o container.

### 1️⃣ Subir o container

```bash
docker compose up --build
```

### 2️⃣ Acessar no navegador

👉 [http://localhost:3000](http://localhost:3000)

### 3️⃣ Parar os containers

```bash
docker compose down
```

---

## 🔐 Primeiro acesso — Criar usuário admin

**Não existe usuário ou senha padrão.** O primeiro admin é criado pelo script.

### 1️⃣ Configurar o `.env`

Garanta que estão definidos: `DATABASE_URL`, `DIRECT_URL`, `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

### 2️⃣ Rodar o script

```bash
npx tsx scripts/create-admin.ts
```

Se não tiver o `tsx`: `npm install -D tsx` e rode de novo.

### 3️⃣ Informar os dados quando solicitado

- **Email** — ex.: `admin@seudominio.com`
- **Senha** — mínimo 6 caracteres
- **Nome completo**

### 4️⃣ Confirmar o email no Supabase (se exigido)

No **Supabase Dashboard**: **Authentication** → **Users** → confirme o usuário manualmente.

Depois use esse **email** e **senha** para acessar o painel admin (ex.: `/admin/login`).

---

## Importação Shopcar (admin)

A tela **`/admin/script`** e as rotas **`/api/admin/shopcar-vehicles`** e **`/api/admin/shopcar-image`** existem no código, mas **não devem ficar acessíveis em produção** para uso rotineiro.

| Ambiente | Comportamento |
| -------- | ------------- |
| **Desenvolvimento** (`npm run dev`, `NODE_ENV !== "production"`) | Import no browser **habilitado**: item “Import Shopcar” no menu admin e rotas respondem normalmente (usuário admin). |
| **Produção** (`next build` / deploy) | Import no browser **desabilitado**: a rota `/admin/script` retorna **404**, as APIs admin de Shopcar retornam **404**, e o item some do menu lateral. |
| **Produção local ou emergência** (`next start` com build de produção) | Para **reabrir** a importação no browser, defina no `.env` ou `.env.local`: `NEXT_PUBLIC_ENABLE_SHOPCAR_IMPORT=true` e faça um novo build se necessário. |

**Alternativa sem UI:** importação pelo terminal com dados em `sema-veiculos-shopcar/`:

```bash
npx tsx scripts/add-all-cars.ts
```

(veja comentários no topo do script para pré-requisitos e opções `--dry-run` / `--limit`.)

A flag está implementada em `lib/admin/shopcar-import-flags.ts` (`shopcarImportAllowed()`).

---

## 🚀 Rodando com Docker (Produção)

Essa versão cria um build otimizado do Next.js e roda o app em modo `production`.

### 1️⃣ Criar imagem de produção

```bash
docker build -t task-manager-prod .
```

### 2️⃣ Rodar o container de produção

```bash
docker run -d -p 3000:3000 task-manager-prod
```

### 3️⃣ Acessar a aplicação

👉 [http://localhost:3000](http://localhost:3000)

## 🌍 Configurando variáveis de ambiente

O projeto lê as variáveis no arquivo .env.local com o seguinte conteúdo:

```bash
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### 🧱 Para Docker (produção):

Você pode passar as variáveis no arquivo .env.production:

```bash
NEXT_PUBLIC_API_URL=https://urlproducao.com
```

---

## 🧹 Comandos úteis do Docker

| Ação                         | Comando                       |
| ---------------------------- | ----------------------------- |
| Subir containers             | `docker compose up --build`   |
| Parar containers             | `docker compose down`         |
| Listar containers            | `docker ps`                   |
| Entrar no container          | `docker exec -it next_app sh` |
| Remover tudo (limpeza total) | `docker system prune -af`     |

## 👨‍💻 Autor

**Hallyson Nobres**  
💼 Desenvolvedor Full-Stack  
📧 [hallysonnobres@gmail.com](mailto:hallysonnobres@gmail.com)  
🌐 [LinkedIn](https://www.linkedin.com/in/hallyson-nobres)

