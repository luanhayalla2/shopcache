const API = window.location.origin;

function switchTab(tab) {
  const loginForm = document.getElementById('form-login');
  const registerForm = document.getElementById('form-register');
  const tabLogin = document.getElementById('tab-login');
  const tabRegister = document.getElementById('tab-register');

  if (tab === 'login') {
    loginForm.style.display = 'block';
    registerForm.style.display = 'none';
    tabLogin.classList.add('active');
    tabRegister.classList.remove('active');
  } else {
    loginForm.style.display = 'none';
    registerForm.style.display = 'block';
    tabLogin.classList.remove('active');
    tabRegister.classList.add('active');
  }
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toasts');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `${type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️'} ${message}`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

async function login() {
  const btn = document.getElementById('btn-login');
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-pass').value;

  if (!email || !password) {
    showToast('Preencha todos os campos!', 'error');
    return;
  }

  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span> Entrando...';

  try {
    const res = await fetch(`${API}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    if (!res.ok) {
      const err = await res.json();
      showToast(err.message || 'Credenciais inválidas!', 'error');
      btn.disabled = false;
      btn.textContent = 'Entrar';
      return;
    }

    const data = await res.json();
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));

    showToast(`Bem-vindo, ${data.user.name}!`, 'success');
    setTimeout(() => {
      window.location.href = 'index.html';
    }, 800);
  } catch (err) {
    showToast('Erro de conexão com o servidor', 'error');
    btn.disabled = false;
    btn.textContent = 'Entrar';
  }
}

async function registrar() {
  const btn = document.getElementById('btn-register');
  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-pass').value;

  if (!name || !email || !password) {
    showToast('Preencha todos os campos!', 'error');
    return;
  }

  if (password.length < 6) {
    showToast('A senha deve ter pelo menos 6 caracteres', 'error');
    return;
  }

  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span> Criando...';

  try {
    const res = await fetch(`${API}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });

    const data = await res.json();

    if (!res.ok) {
      showToast(data.message || 'Erro ao criar conta', 'error');
      btn.disabled = false;
      btn.textContent = 'Criar Conta';
      return;
    }

    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));

    showToast('Conta criada com sucesso!', 'success');
    setTimeout(() => {
      window.location.href = 'index.html';
    }, 800);
  } catch (err) {
    showToast('Erro de conexão com o servidor', 'error');
    btn.disabled = false;
    btn.textContent = 'Criar Conta';
  }
}

// Allow Enter key to submit
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    const loginForm = document.getElementById('form-login');
    if (loginForm.style.display !== 'none') {
      login();
    } else {
      registrar();
    }
  }
});

// Auto-redirect if already logged in
if (localStorage.getItem('token')) {
  window.location.href = 'index.html';
}
