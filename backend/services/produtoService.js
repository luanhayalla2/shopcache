const repo = require('../repositories/produtoRepository');
const cache = require('./cacheService');

async function listarProdutos() {
  const CACHE_KEY = 'produtos_all';
  
  // 1. Tenta buscar no cache
  const cachedData = await cache.get(CACHE_KEY);
  if (cachedData) {
    return { data: cachedData, source: 'Redis Cache ⚡' };
  }

  // 2. Busca no repo (banco ou mock)
  const produtos = await repo.getAll();

  // 3. Salva no cache
  await cache.set(CACHE_KEY, produtos, 60);

  return { data: produtos, source: 'MySQL Database 🐢' };
}

async function criarProduto(produto) {
  // 1. Salva no banco via repo
  await repo.create(produto);

  // 2. Invalida o cache global
  await cache.del('produtos_all');
}

module.exports = { listarProdutos, criarProduto };
