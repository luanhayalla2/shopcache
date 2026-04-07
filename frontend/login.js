async function login() {
  const res = await fetch('http://localhost:3000/login', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({
      user: document.getElementById('user').value,
      password: document.getElementById('pass').value
    })
  });

  if (!res.ok) {
    alert('Erro no login, verifique o usuário e a senha.');
    return;
  }

  const data = await res.json();
  localStorage.setItem('token', data.token);

  window.location = 'dashboard.html';
}
