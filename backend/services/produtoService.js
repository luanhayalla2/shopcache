const repo = require('../repositories/produtoRepository');
const cache = require('./cacheService');

async function listarProdutos() {
  const CACHE_KEY = 'produtos_all';
  
  // 1. Tenta buscar no cache
  const cachedData = await cache.get(CACHE_KEY);
  if (cachedData) {
    return { data: cachedData, source: 'CACHE HIT ⚡ (Redis)' };
  }

  // 2. Busca no repo (banco ou mock)
  const produtos = await repo.getAll();

  // 3. Salva no cache
  await cache.set(CACHE_KEY, produtos, 60);

  return { data: produtos, source: 'CACHE MISS 🐢 (Database)' };
}

async function buscarPorId(id) {
  const CACHE_KEY = `produto_${id}`;

  // 1. Tenta buscar no cache
  const cachedData = await cache.get(CACHE_KEY);
  if (cachedData) {
    return { data: cachedData, source: 'CACHE HIT ⚡ (Redis)' };
  }

  // 2. Busca no repo
  const produto = await repo.getById(id);
  if (!produto) {
    return { data: null, source: 'NOT FOUND' };
  }

  // 3. Salva no cache (TTL 120s para produto individual)
  await cache.set(CACHE_KEY, produto, 120);

  return { data: produto, source: 'CACHE MISS 🐢 (Database)' };
}

async function criarProduto(produto) {
  // 1. Salva no banco via repo
  await repo.create(produto);

  // 2. Invalida o cache global
  await cache.del('produtos_all');
}

module.exports = { listarProdutos, buscarPorId, criarProduto };
