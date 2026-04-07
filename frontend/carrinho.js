let carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];

function adicionar(produtoSTR) {
  // Parsing handling inside onclick
  const produto = JSON.parse(decodeURIComponent(produtoSTR));
  carrinho.push(produto);
  localStorage.setItem('carrinho', JSON.stringify(carrinho));
  alert('Adicionado ao carrinho');
}

function verCarrinho() {
  console.log(carrinho);
}
