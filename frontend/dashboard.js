let dados = [];
let meuGrafico = null;

async function carregarDash() {
  const res = await fetch('http://localhost:3000/produtos');
  const data = await res.json();

  dados.push(data.time);

  document.getElementById('info').innerText =
    `Fonte: ${data.source} | Tempo: ${data.time} ms`;

  desenharGrafico();
}

function desenharGrafico() {
  const ctx = document.getElementById('grafico');

  if (meuGrafico) meuGrafico.destroy();

  meuGrafico = new Chart(ctx, {
    type: 'line',
    data: {
      labels: dados.map((_, i) => `Req ${i+1}`),
      datasets: [{
        label: 'Tempo (ms)',
        data: dados,
        borderColor: '#fff',
        backgroundColor: 'rgba(255,255,255,0.2)'
      }]
    },
    options: {
      scales: { y: { beginAtZero: true, ticks: { color: '#fff' } }, x: { ticks: { color: '#fff' } } },
      plugins: { legend: { labels: { color: '#fff' } } }
    }
  });
}
