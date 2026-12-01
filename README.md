# Hamburgueria — Projeto Full Stack Assistido por IA

## Grupo e tema

- **Tema:** cardápio de hamburgueria (login, cadastro de produtos e listagem)
- **Integrantes:** _preencha com os nomes do grupo_
- **Links:** repositório: _GitHub_ · aplicação: _URL da Vercel_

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

> **Substitua pelos prompts que o grupo realmente usou.** Os abaixo são modelos para você adaptar ao que de fato fez.

1. **Estrutura da API:** "Crie um backend Express com Mongoose, rotas de login com JWT e bcrypt, e uma rota protegida de produtos. Use `process.env.PORT` e CORS para um domínio específico."
   _Ajuda:_ gerou a estrutura inicial; o grupo revisou o fluxo de autenticação e entendeu por que a mensagem de erro do login é a mesma para e-mail ou senha incorretos.
2. **Erro de CORS em produção:** "Meu frontend na Vercel recebe erro de CORS ao chamar a API na Railway. Como resolver?"
   _Ajuda:_ explicou que a origem precisa estar permitida no Express; foi criada a variável `FRONTEND_URL`.
3. **404 ao recarregar página:** "Ao atualizar `/produtos` na Vercel dá 404. Como corrigir?"
   _Ajuda:_ indicou o `vercel.json` com rewrite para `index.html`, já que o React Router roda no navegador.
