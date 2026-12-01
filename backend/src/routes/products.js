const express = require('express');
const Product = require('../models/Product');
const auth = require('../middleware/auth');

const router = express.Router();

// Todas as rotas de produtos exigem login.
router.use(auth);

// GET /api/products -> lista (mais recentes primeiro)
router.get('/', async (req, res) => {
  try {
    const produtos = await Product.find().sort({ createdAt: -1 });
    return res.json(produtos);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao listar produtos.' });
  }
});

// POST /api/products -> cadastra e devolve o produto criado
router.post('/', async (req, res) => {
  try {
    const { nome, descricao, preco, categoria, imagem } = req.body;

    if (!nome || !descricao || preco === undefined || preco === '' || !categoria) {
      return res
        .status(400)
        .json({ erro: 'Nome, descrição, preço e categoria são obrigatórios.' });
    }

    const precoNumero = Number(preco);
    if (Number.isNaN(precoNumero) || precoNumero < 0) {
      return res.status(400).json({ erro: 'Preço inválido.' });
    }

    const produto = await Product.create({
      nome,
      descricao,
      preco: precoNumero,
      categoria,
      imagem,
      criadoPor: req.userId,
    });

    return res.status(201).json(produto);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ erro: err.message });
    }
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao cadastrar produto.' });
  }
});

// DELETE /api/products/:id -> extra: remover produto
router.delete('/:id', async (req, res) => {
  try {
    const removido = await Product.findByIdAndDelete(req.params.id);
    if (!removido) {
      return res.status(404).json({ erro: 'Produto não encontrado.' });
    }
    return res.json({ ok: true });
  } catch (err) {
    return res.status(400).json({ erro: 'ID inválido.' });
  }
});

module.exports = router;
