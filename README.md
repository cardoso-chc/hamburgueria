# Hamburgueria — Projeto Full Stack Assistido por IA

## Grupo e tema

- **Tema:** cardápio de hamburgueria (login, cadastro de produtos e listagem)
- **Integrantes:** Cauã Henrique Cardoso
- **Links:** https://github.com/cardoso-chc/hamburgueria · https://hamburgueria-nu-one.vercel.app

## Stack

| Camada | Tecnologia |
| --- | --- |
| Frontend | React (Vite) + React Router — hospedado na **Vercel** |
| Backend | Node.js + Express — hospedado na **Railway** |
| Banco | MongoDB Atlas (Mongoose) |
| Autenticação | JWT + senha com hash (bcrypt) |

## Como o frontend se comunica com a API e o banco

1. Na tela de login, o React faz `POST /api/auth/login` (em `src/api.js`, via `fetch`) com e-mail e senha.
2. O backend busca o usuário no MongoDB, compara a senha com `bcrypt.compare` e, se for válida, devolve um **token JWT**.
3. O frontend guarda o token no `localStorage` e o envia em todas as requisições no header `Authorization: Bearer <token>`.
4. O middleware `auth.js` valida o token antes de liberar as rotas `/api/products`. Sem token válido, responde `401`.
5. `POST /api/products` grava o produto no MongoDB e devolve o documento criado; o React o insere na lista (sem recarregar a página).
6. `GET /api/products` lê os produtos do MongoDB e o React os exibe em cards.

## Estrutura

```
hamburgueria/
├── backend/
│   └── src/
│       ├── server.js            # Express, CORS, PORT dinâmica, conexão com o Mongo
│       ├── middleware/auth.js   # valida o JWT
│       ├── models/              # User e Product (Mongoose)
│       └── routes/              # auth.js e products.js
└── frontend/
    ├── vercel.json              # evita 404 ao recarregar rotas do React Router
    └── src/
        ├── api.js, AuthContext.jsx, App.jsx
        └── pages/               # Login, Register, Produtos
```

## Rodando localmente

### Backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

### Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

## Deploy

### 1. MongoDB Atlas
1. Crie um cluster gratuito (M0).
2. Em **Database Access**, crie um usuário e senha.
3. Em **Network Access**, adicione `0.0.0.0/0` (necessário para a Railway conectar).
4. Em **Connect → Drivers**, copie a connection string e troque `<password>` pela senha. Inclua o nome do banco (`/hamburgueria`) antes do `?`.

### 2. Backend na Railway
1. Suba o projeto no GitHub (veja abaixo).
2. Na Railway: **New Project → Deploy from GitHub repo** e escolha o repositório.
3. Em **Settings → Root Directory**, informe `backend` (se usar um repo único).
4. Em **Variables**, adicione:
   - `MONGODB_URI` = sua connection string
   - `JWT_SECRET` = um texto longo e aleatório
   - `FRONTEND_URL` = URL da Vercel (preencha depois do passo 3, sem barra no final)
5. Em **Settings → Networking → Generate Domain** para gerar a URL pública.
6. Teste abrindo a URL no navegador: deve aparecer `{"status":"ok", ...}`.

A Railway define `PORT` sozinha; o servidor já usa `process.env.PORT`.

### 3. Frontend na Vercel
1. **Add New → Project**, importe o repositório e defina **Root Directory** = `frontend` (Framework: Vite).
2. Em **Environment Variables**, adicione `VITE_API_URL` = URL gerada pela Railway (com `https://`, sem barra no final).
3. Faça o deploy. Depois, volte na Railway e coloque a URL da Vercel em `FRONTEND_URL` (isso libera o CORS).

> Variáveis `VITE_*` são embutidas no build. Se mudar `VITE_API_URL`, faça um novo deploy.

### Subindo para o GitHub
```bash
cd hamburgueria
git init
git add .
git commit -m "Projeto hamburgueria full stack"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/hamburgueria.git
git push -u origin main
```
Os `.gitignore` já impedem o envio de `.env` e `node_modules`.

## Uso de IA — exemplos de prompts

Ferramenta usada: Claude (Anthropic), como copiloto para gerar a estrutura inicial, depurar erros e orientar o deploy. O código foi revisado e o sistema testado em produção.

1. **Erro ao criar o usuário do banco no MongoDB Atlas:** informei que o Atlas mostrava a mensagem "You must choose at least one role or privilege." e enviei um print da tela de usuários.
   _Como a IA ajudou:_ explicou que faltava escolher a permissão do usuário e indicou o caminho para fazer isso. Ao analisar o print, percebeu que o usuário estava com a permissão `readAnyDatabase`, que só permite leitura, e orientou a trocar para `readWriteAnyDatabase`, necessária para gravar usuários e produtos.

2. **Erro "Failed to fetch" no cadastro em produção:** informei que, no site da Vercel, a tela de cadastro mostrava "Failed to fetch".
   _Como a IA ajudou:_ explicou que era um bloqueio de CORS: o backend na Railway só aceita requisições do domínio configurado. Foi resolvido criando a variável `FRONTEND_URL` na Railway com o endereço do site na Vercel.

3. **Deploy sem poder instalar nada:** no computador da escola o comando `npm` não era reconhecido e não dava para instalar o Node.js.
   _Como a IA ajudou:_ sugeriu pular o teste local e fazer o deploy só pelo navegador: código no GitHub, backend na Railway (Root Directory `backend` e variáveis de ambiente) e frontend na Vercel (`VITE_API_URL` apontando para a Railway). Também alertou para não enviar o `.env` com a senha do banco para o GitHub.
