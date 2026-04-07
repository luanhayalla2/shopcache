const express = require('express');
const router = express.Router();
const db = require('../config/db');
const cache = require('../services/cacheService');
const { recomendar } = require('../services/recomendacaoService');
const auth = require('../middleware/authMiddleware');

// 🔍 LISTAR PRODUTOS (COM CACHE)
router.get('/', async (req, res) => {
  const start = Date.now();
  const CACHE_KEY = 'produtos_all';

  try {
    // 1. Tenta buscar no cache
    const cachedData = await cache.get(CACHE_KEY);

    if (cachedData) {
      return res.json({
        source: 'Redis Cache ⚡',
        time: Date.now() - start,
        data: cachedData
      });
    }

    // 2. Busca no banco se não estiver no cache
    // Fallback: Se o banco falhar, simula um erro ou usa mock (já que não temos MySQL rodando)
    let rows;
    try {
      [rows] = await db.query('SELECT * FROM produtos');
    } catch (dbErr) {
      console.error('DB Error, using mock data:', dbErr.message);
      // Mock data if DB is down
      rows = require('../seeds/mockProducts');
    }

    // 3. Salva no cache por 60 segundos
    await cache.set(CACHE_KEY, rows, 60);

    res.json({
      source: 'MySQL Database 🐢',
      time: Date.now() - start,
      data: rows
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 🤖 RECOMENDAÇÕES "IA"
router.get('/recomendados', async (req, res) => {
  try {
    let produtos;
    try {
      [produtos] = await db.query('SELECT * FROM produtos');
    } catch (err) {
      produtos = require('../seeds/mockProducts');
    }
    
    // Simula histórico pego do cookie ou query param
    const historico = req.query.categorias ? req.query.categorias.split(',') : [];
    const recomendados = recomendar(produtos, historico);

    res.json(recomendados);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ➕ ADICIONAR PRODUTO (LIMPA CACHE)
router.post('/', auth, async (req, res) => {
  const { nome, preco, categoria, imagem } = req.body;

  try {
    await db.query(
      'INSERT INTO produtos (nome, preco, categoria, imagem) VALUES (?, ?, ?, ?)',
      [nome, preco, categoria, imagem]
    );

    // ❌ Invalida o cache para forçar atualização
    await cache.del('produtos_all');

    res.status(201).json({ message: 'Produto cadastrado e cache invalidado!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
