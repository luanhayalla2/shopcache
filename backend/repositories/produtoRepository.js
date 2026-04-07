const db = require('../config/db');

async function getAll() {
  try {
    const [rows] = await db.query('SELECT * FROM produtos');
    return rows;
  } catch (err) {
    console.error('Database Repository Error (getAll):', err.message);
    // Fallback to mock data if DB is down
    return require('../seeds/mockProducts');
  }
}

async function create(produto) {
  const { nome, preco, categoria, imagem } = produto;
  await db.query(
    'INSERT INTO produtos (nome, preco, categoria, imagem) VALUES (?, ?, ?, ?)',
    [nome, preco, categoria, imagem]
  );
}

module.exports = { getAll, create };
