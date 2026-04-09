const service = require('../services/produtoService');

async function listar(req, res) {
  const start = Date.now();
  try {
    const { data, source } = await service.listarProdutos();
    res.json({
      time: Date.now() - start,
      source,
      data
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function buscarPorId(req, res) {
  const start = Date.now();
  try {
    const { data, source } = await service.buscarPorId(req.params.id);
    if (!data) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }
    res.json({
      time: Date.now() - start,
      source,
      data
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function criar(req, res) {
  const { nome, preco, categoria } = req.body;

  // Image is optional — use placeholder if not provided
  let imagemUrl = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format';
  if (req.file) {
    imagemUrl = `/uploads/${req.file.filename}`;
  }

  if (!nome || !preco) {
    return res.status(400).json({ error: 'Nome e preço são obrigatórios' });
  }

  try {
    await service.criarProduto({
      nome,
      preco: parseFloat(preco),
      categoria: categoria || 'Geral',
      imagem: imagemUrl
    });
    res.status(201).json({ message: 'Produto criado com sucesso e cache invalidado!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = { listar, buscarPorId, criar };
