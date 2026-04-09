let carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];

function adicionar(produtoSTR) {
  const produto = JSON.parse(decodeURIComponent(produtoSTR));
  carrinho.push(produto);
  localStorage.setItem('carrinho', JSON.stringify(carrinho));
}

function verCarrinho() {
  return carrinho;
}

function limparCarrinho() {
  carrinho = [];
  localStorage.setItem('carrinho', JSON.stringify(carrinho));
}

function totalCarrinho() {
  return carrinho.reduce((sum, item) => sum + Number(item.preco), 0);
}
