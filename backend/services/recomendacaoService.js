/**
 * Sistema de Recomendação "IA" (Simulado)
 * Atribui scores aos produtos baseados no histórico de categorias acessadas.
 */

function recomendar(produtos, historicoCategorias = []) {
  if (!historicoCategorias.length) {
    // Se não há histórico, retorna os produtos embaralhados (descobrir novos)
    return [...produtos].sort(() => Math.random() - 0.5);
  }

  return [...produtos].sort((a, b) => {
    const scoreA = historicoCategorias.includes(a.categoria) ? 10 : 0;
    const scoreB = historicoCategorias.includes(b.categoria) ? 10 : 0;
    
    // Prioriza os que combinam com o histórico, depois por preço ou aleatório
    if (scoreB !== scoreA) {
      return scoreB - scoreA;
    }
    return b.preco - a.preco;
  });
}

module.exports = { recomendar };
