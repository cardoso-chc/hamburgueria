require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');

const app = express();

// CORS: libera apenas o(s) dominio(s) do frontend definidos em FRONTEND_URL.
const origensPermitidas = (process.env.FRONTEND_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Sem "origin" (ex.: curl, health check) ou origem permitida.
      if (!origin || origensPermitidas.includes(origin)) return callback(null, true);
      return callback(new Error('Origem não permitida pelo CORS.'));
    },
  })
);

app.use(express.json({ limit: '2mb' }));

app.get('/', (req, res) => res.json({ status: 'ok', servico: 'API Hamburgueria' }));

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);

app.use((req, res) => res.status(404).json({ erro: 'Rota não encontrada.' }));

// Railway define a porta em process.env.PORT.
const PORT = process.env.PORT || 3000;

if (!process.env.MONGODB_URI || !process.env.JWT_SECRET) {
  console.error('Defina MONGODB_URI e JWT_SECRET nas variáveis de ambiente.');
  process.exit(1);
}

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('MongoDB conectado.');
    app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));
  })
  .catch((err) => {
    console.error('Falha ao conectar no MongoDB:', err.message);
    process.exit(1);
  });
