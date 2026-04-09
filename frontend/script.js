const API = window.location.origin;
let allProducts = [];
let currentCategory = 'Todos';

// ═══════════ INIT ═══════════
document.addEventListener('DOMContentLoaded', () => {
  checkAuth();
  carregar();
});

function checkAuth() {
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const navUser = document.getElementById('nav-user');
  if (user) {
    navUser.textContent = `👤 ${user.name} (Sair)`;
  } else {
    navUser.textContent = '🔑 Login';
    navUser.onclick = () => { window.location.href = 'login.html'; };
  }
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = 'login.html';
}

// ═══════════ LOAD PRODUCTS ═══════════
async function carregar() {
  try {
    const res = await fetch(`${API}/produtos`);
    const data = await res.json();

    allProducts = data.data;

    // Show cache info
    const infoBar = document.getElementById('cache-info');
    const isHit = data.source.includes('HIT');
    infoBar.innerHTML = `
      <span class="badge ${isHit ? 'badge-hit' : 'badge-miss'}">
        ${isHit ? '⚡' : '🐢'} ${data.source}
      </span>
      <span>Tempo de resposta: <strong>${data.time}ms</strong></span>
      <span>${allProducts.length} produtos carregados</span>
    `;
    infoBar.style.display = 'flex';

    filtrarProdutos();
  } catch (err) {
    const grid = document.getElementById('product-grid');
    grid.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">❌</div>
        <h3>Erro ao carregar produtos</h3>
        <p>${err.message}</p>
        <button class="btn btn-primary" onclick="carregar()" style="margin-top:16px">Tentar novamente</button>
      </div>
    `;
  }
}

// ═══════════ FILTER & SEARCH ═══════════
function setCategory(category, chipEl) {
  currentCategory = category;
  
  // Update chip active state
  document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
  chipEl.classList.add('active');
  
  filtrarProdutos();
}

function filtrarProdutos() {
  const searchTerm = document.getElementById('search-input').value.toLowerCase().trim();
  
  let filtered = allProducts;

  // Filter by category
  if (currentCategory !== 'Todos') {
    filtered = filtered.filter(p => p.categoria === currentCategory);
  }

  // Filter by search
  if (searchTerm) {
    filtered = filtered.filter(p => p.nome.toLowerCase().includes(searchTerm));
  }

  renderProducts(filtered);
}

// ═══════════ RENDER PRODUCTS ═══════════
function renderProducts(products) {
  const grid = document.getElementById('product-grid');

  if (!products.length) {
    grid.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🔍</div>
        <h3>Nenhum produto encontrado</h3>
        <p>Tente alterar os filtros ou a busca</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = products.map((p, i) => {
    const imgSrc = p.imagem && p.imagem.startsWith('http') ? p.imagem : `${API}${p.imagem}`;
    const priceStr = Number(p.preco).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    const encodedProduct = encodeURIComponent(JSON.stringify(p));

    return `
      <div class="product-card" style="animation-delay: ${i * 0.06}s" onclick="openModal(${i})">
        <div class="card-image">
          <img src="${imgSrc}" alt="${p.nome}" loading="lazy"
               onerror="this.src='https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format'">
          <span class="category-tag">${p.categoria || 'Geral'}</span>
        </div>
        <div class="card-body">
          <h3>${p.nome}</h3>
          <div class="price">${priceStr}</div>
          <div class="card-actions" onclick="event.stopPropagation()">
            <button class="btn btn-primary btn-sm" onclick="addToCart('${encodedProduct}')">
              🛒 Comprar
            </button>
            <button class="btn btn-secondary btn-sm" onclick="openModal(${i})">
              👁 Detalhes
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// ═══════════ MODAL ═══════════
function openModal(index) {
  // Use the currently filtered list context but map to allProducts
  const searchTerm = document.getElementById('search-input').value.toLowerCase().trim();
  let filtered = allProducts;
  if (currentCategory !== 'Todos') {
    filtered = filtered.filter(p => p.categoria === currentCategory);
  }
  if (searchTerm) {
    filtered = filtered.filter(p => p.nome.toLowerCase().includes(searchTerm));
  }

  const product = filtered[index];
  if (!product) return;

  const imgSrc = product.imagem && product.imagem.startsWith('http') ? product.imagem : `${API}${product.imagem}`;
  const priceStr = Number(product.preco).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  document.getElementById('modal-img').src = imgSrc;
  document.getElementById('modal-title').textContent = product.nome;
  document.getElementById('modal-category').textContent = `📂 ${product.categoria || 'Geral'}`;
  document.getElementById('modal-price').textContent = priceStr;

  const encodedProduct = encodeURIComponent(JSON.stringify(product));
  document.getElementById('modal-buy-btn').onclick = () => {
    addToCart(encodedProduct);
    closeModal();
  };

  document.getElementById('modal-overlay').classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeModal(event) {
  if (event && event.target !== event.currentTarget) return;
  document.getElementById('modal-overlay').classList.remove('active');
  document.body.style.overflow = '';
}

// Close modal on Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});

// ═══════════ CART ═══════════
function addToCart(encodedProduct) {
  const product = JSON.parse(decodeURIComponent(encodedProduct));
  adicionar(encodeURIComponent(JSON.stringify(product)));
  showToast(`${product.nome} adicionado ao carrinho!`, 'success');
}

// ═══════════ TOASTS ═══════════
function showToast(message, type = 'info') {
  const container = document.getElementById('toasts');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  toast.innerHTML = `${icons[type] || 'ℹ️'} ${message}`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}
