const API = window.location.origin;
let requestTimes = [];
let requestLabels = [];
let meuGrafico = null;
let searchHistory = [];

// ═══════════ INIT ═══════════
document.addEventListener('DOMContentLoaded', () => {
  checkAuth();
  loadStats();
});

function checkAuth() {
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const navUser = document.getElementById('nav-user');
  if (user) {
    navUser.textContent = `👤 ${user.name} (Sair)`;
  } else {
    navUser.textContent = '🔑 Login';
    navUser.href = 'login.html';
  }
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = 'login.html';
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toasts');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  toast.innerHTML = `${icons[type] || 'ℹ️'} ${message}`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

// ═══════════ LOAD STATS ═══════════
async function loadStats() {
  try {
    const res = await fetch(`${API}/produtos`);
    const data = await res.json();
    document.getElementById('stat-products').textContent = data.data.length;
  } catch (err) {
    document.getElementById('stat-products').textContent = '?';
  }
}

// ═══════════ CACHE PERFORMANCE TEST ═══════════
async function testarCache() {
  try {
    const res = await fetch(`${API}/produtos`);
    const data = await res.json();

    requestTimes.push(data.time);
    const isHit = data.source.includes('HIT');
    requestLabels.push(`#${requestTimes.length} ${isHit ? '⚡' : '🐢'}`);

    // Update stats
    document.getElementById('stat-requests').textContent = requestTimes.length;
    const avg = Math.round(requestTimes.reduce((a, b) => a + b, 0) / requestTimes.length);
    document.getElementById('stat-avg').textContent = avg;

    // Show result
    const resultDiv = document.getElementById('cache-test-result');
    resultDiv.innerHTML = `
      <div class="cache-result ${isHit ? 'hit' : 'miss'}">
        <strong>${data.source}</strong> — Tempo: ${data.time}ms — ${data.data.length} produtos
      </div>
    `;

    desenharGrafico();
  } catch (err) {
    showToast('Erro ao testar cache: ' + err.message, 'error');
  }
}

function desenharGrafico() {
  const ctx = document.getElementById('grafico');

  if (meuGrafico) meuGrafico.destroy();

  meuGrafico = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: requestLabels,
      datasets: [{
        label: 'Tempo de Resposta (ms)',
        data: requestTimes,
        backgroundColor: requestTimes.map((t, i) => 
          requestLabels[i].includes('⚡') 
            ? 'rgba(6, 214, 160, 0.6)' 
            : 'rgba(255, 209, 102, 0.6)'
        ),
        borderColor: requestTimes.map((t, i) => 
          requestLabels[i].includes('⚡') 
            ? 'rgba(6, 214, 160, 1)' 
            : 'rgba(255, 209, 102, 1)'
        ),
        borderWidth: 2,
        borderRadius: 6,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          ticks: { color: '#8888aa' },
          grid: { color: 'rgba(255,255,255,0.05)' }
        },
        x: {
          ticks: { color: '#8888aa' },
          grid: { display: false }
        }
      },
      plugins: {
        legend: { labels: { color: '#f0f0ff' } }
      }
    }
  });
}

// ═══════════ CADASTRAR PRODUTO ═══════════
async function cadastrarProduto() {
  const btn = document.getElementById('btn-cadastrar');
  const nome = document.getElementById('prod-nome').value.trim();
  const preco = document.getElementById('prod-preco').value;
  const categoria = document.getElementById('prod-categoria').value;
  const fileInput = document.getElementById('prod-img');

  if (!nome || !preco) {
    showToast('Nome e preço são obrigatórios!', 'error');
    return;
  }

  const token = localStorage.getItem('token');
  if (!token) {
    showToast('Você precisa estar logado!', 'error');
    setTimeout(() => { window.location.href = 'login.html'; }, 1000);
    return;
  }

  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span> Cadastrando...';

  const formData = new FormData();
  formData.append('nome', nome);
  formData.append('preco', preco);
  formData.append('categoria', categoria);
  if (fileInput.files[0]) {
    formData.append('imagem', fileInput.files[0]);
  }

  try {
    const res = await fetch(`${API}/produtos`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      body: formData
    });

    if (res.ok) {
      showToast('Produto cadastrado com sucesso! Cache invalidado.', 'success');
      // Clear form
      document.getElementById('prod-nome').value = '';
      document.getElementById('prod-preco').value = '';
      document.getElementById('prod-img').value = '';
      document.getElementById('file-label').textContent = '📷 Clique ou arraste uma imagem';
      document.getElementById('file-label').classList.remove('has-file');
      loadStats();
    } else {
      const err = await res.json();
      showToast(err.message || err.error || 'Erro ao cadastrar', 'error');
    }
  } catch (err) {
    showToast('Erro de conexão: ' + err.message, 'error');
  }

  btn.disabled = false;
  btn.innerHTML = '✅ Cadastrar Produto';
}

function updateFileLabel(input) {
  const label = document.getElementById('file-label');
  if (input.files[0]) {
    label.textContent = `📷 ${input.files[0].name}`;
    label.classList.add('has-file');
  } else {
    label.textContent = '📷 Clique ou arraste uma imagem';
    label.classList.remove('has-file');
  }
}

// ═══════════ BUSCAR POR ID ═══════════
async function buscarPorId() {
  const id = document.getElementById('search-id').value;
  if (!id) {
    showToast('Digite o ID do produto!', 'error');
    return;
  }

  try {
    const res = await fetch(`${API}/produtos/${id}`);
    const data = await res.json();

    if (!res.ok) {
      document.getElementById('search-result').innerHTML = `
        <div class="cache-result miss">
          ❌ Produto #${id} não encontrado
        </div>
      `;
      return;
    }

    const isHit = data.source.includes('HIT');
    const p = data.data;
    const imgSrc = p.imagem && p.imagem.startsWith('http') ? p.imagem : `${API}${p.imagem}`;

    // Add to search history
    searchHistory.unshift({
      id,
      source: data.source,
      time: data.time,
      nome: p.nome,
      isHit
    });

    document.getElementById('search-result').innerHTML = `
      <div class="cache-result ${isHit ? 'hit' : 'miss'}">
        <div style="display: flex; align-items: center; gap: 16px;">
          <img src="${imgSrc}" alt="${p.nome}" style="width:60px; height:60px; border-radius:10px; object-fit:cover;"
               onerror="this.src='https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100&auto=format'">
          <div>
            <strong>${p.nome}</strong><br>
            <span>${data.source}</span> — <strong>${data.time}ms</strong><br>
            <span>R$ ${Number(p.preco).toLocaleString('pt-BR', {minimumFractionDigits: 2})}</span> · ${p.categoria || 'Geral'}
          </div>
        </div>
      </div>
    `;

    renderSearchHistory();
  } catch (err) {
    showToast('Erro: ' + err.message, 'error');
  }
}

function renderSearchHistory() {
  const div = document.getElementById('search-history');
  if (!searchHistory.length) return;

  div.innerHTML = `
    <p style="font-size: 0.8rem; font-weight: 600; color: var(--text-secondary); margin-bottom: 8px;">Histórico de buscas:</p>
    ${searchHistory.slice(0, 10).map(h => `
      <span class="badge ${h.isHit ? 'badge-hit' : 'badge-miss'}" style="margin: 3px;">
        ID#${h.id}: ${h.isHit ? 'HIT ⚡' : 'MISS 🐢'} ${h.time}ms
      </span>
    `).join('')}
  `;
}

// Enter key for search
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && document.activeElement.id === 'search-id') {
    buscarPorId();
  }
});
