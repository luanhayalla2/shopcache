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

async function criar(req, res) {
  const { nome, preco, categoria } = req.body;
  
  // Imagem vem do Multer (req.file)
  if (!req.file) {
    return res.status(400).send('Imagem é obrigatória');
  }

  const imagemUrl = `/uploads/${req.file.filename}`;

  try {
    await service.criarProduto({ 
      nome, 
      preco: parseFloat(preco), 
      categoria, 
      imagem: imagemUrl 
    });
    res.status(201).send('Produto criado com sucesso e cache invalidado!');
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = { listar, criar };
