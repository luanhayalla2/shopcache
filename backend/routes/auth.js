const express = require('express');
const jwt = require('jsonwebtoken');
const router = express.Router();
require('dotenv').config();

const SECRET = process.env.JWT_SECRET || 'segredo123';

// In-memory user store for demo
const users = [
  { email: 'admin@email.com', password: '123456', name: 'Administrador', role: 'admin' }
];

router.post('/login', (req, res) => {
  const { user, password, email } = req.body;
  // Support both 'user' and 'email' field names
  const loginEmail = email || user;

  const found = users.find(u => u.email === loginEmail && u.password === password);

  if (found) {
    const token = jwt.sign({ user: found.email, role: found.role }, SECRET, { expiresIn: '2h' });
    return res.json({
      token,
      user: { name: found.name, role: found.role, email: found.email }
    });
  }

  res.status(401).json({ message: 'Usuário ou senha inválidos' });
});

router.post('/register', (req, res) => {
  const { email, password, name } = req.body;

  if (!email || !password || !name) {
    return res.status(400).json({ message: 'Email, senha e nome são obrigatórios.' });
  }

  const exists = users.find(u => u.email === email);
  if (exists) {
    return res.status(409).json({ message: 'Este email já está cadastrado.' });
  }

  const newUser = { email, password, name, role: 'user' };
  users.push(newUser);

  const token = jwt.sign({ user: newUser.email, role: newUser.role }, SECRET, { expiresIn: '2h' });
  res.status(201).json({
    token,
    user: { name: newUser.name, role: newUser.role, email: newUser.email }
  });
});

module.exports = router;
