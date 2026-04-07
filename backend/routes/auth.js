const express = require('express');
const jwt = require('jsonwebtoken');
const router = express.Router();
require('dotenv').config();

const SECRET = process.env.JWT_SECRET || 'segredo123';

router.post('/login', (req, res) => {
  const { user, password } = req.body;

  // Login simples para demonstração
  if (user === 'admin' && password === '123') {
    const token = jwt.sign({ user }, SECRET, { expiresIn: '2h' });
    return res.json({ 
      token,
      user: { name: 'Administrador', role: 'admin' }
    });
  }

  res.status(401).json({ message: 'Usuário ou senha inválidos' });
});

module.exports = router;
