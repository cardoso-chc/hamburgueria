const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

const emailValido = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

function gerarToken(user) {
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

// POST /api/auth/register  (opcional no enunciado)
router.post('/register', async (req, res) => {
  try {
    const { nome, email, senha } = req.body;

    if (!nome || !email || !senha) {
      return res.status(400).json({ erro: 'Nome, e-mail e senha são obrigatórios.' });
    }
    if (!emailValido(email)) {
      return res.status(400).json({ erro: 'E-mail inválido.' });
    }
    if (String(senha).length < 6) {
      return res.status(400).json({ erro: 'A senha deve ter pelo menos 6 caracteres.' });
    }

    const existente = await User.findOne({ email: email.toLowerCase() });
    if (existente) {
      return res.status(409).json({ erro: 'Este e-mail já está cadastrado.' });
    }

    const hash = await bcrypt.hash(senha, 10);
    const user = await User.create({ nome, email, senha: hash });

    return res.status(201).json({
      token: gerarToken(user),
      usuario: { id: user._id, nome: user.nome, email: user.email },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao cadastrar usuário.' });
  }
});

// POST /api/auth/login  -> valida e-mail e senha no backend
router.post('/login', async (req, res) => {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({ erro: 'Informe e-mail e senha.' });
    }

    const user = await User.findOne({ email: String(email).toLowerCase() });
    // Mesma mensagem para e-mail inexistente ou senha errada (nao revela qual falhou).
    const ok = user && (await bcrypt.compare(senha, user.senha));
    if (!ok) {
      return res.status(401).json({ erro: 'E-mail ou senha incorretos.' });
    }

    return res.json({
      token: gerarToken(user),
      usuario: { id: user._id, nome: user.nome, email: user.email },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao fazer login.' });
  }
});

module.exports = router;
