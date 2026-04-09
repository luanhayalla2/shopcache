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

async function getById(id) {
  try {
    const [rows] = await db.query('SELECT * FROM produtos WHERE id = ?', [id]);
    if (rows.length > 0) return rows[0];
  } catch (err) {
    console.error('Database Repository Error (getById):', err.message);
  }
  // Fallback to mock data
  const mockProducts = require('../seeds/mockProducts');
  return mockProducts.find(p => p.id === parseInt(id)) || null;
}

async function create(produto) {
  const { nome, preco, categoria, imagem } = produto;
  try {
    await db.query(
      'INSERT INTO produtos (nome, preco, categoria, imagem) VALUES (?, ?, ?, ?)',
      [nome, preco, categoria, imagem]
    );
  } catch (err) {
    console.error('Database Repository Error (create):', err.message);
    // Fallback: add to mock data in memory
    const mockProducts = require('../seeds/mockProducts');
    const newId = mockProducts.length > 0 ? Math.max(...mockProducts.map(p => p.id)) + 1 : 1;
    mockProducts.push({ id: newId, nome, preco, categoria, imagem });
  }
}

module.exports = { getAll, getById, create };
