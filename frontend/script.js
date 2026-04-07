async function carregar() {
  const res = await fetch('http://localhost:3000/produtos');
  const data = await res.json();

  document.getElementById('info').innerText =
    `Fonte: ${data.source} | Tempo: ${data.time} ms`;

  const div = document.getElementById('produtos');
  div.innerHTML = '';

  data.data.forEach(p => {
    // Ensure image loads whether it's an external URL or uploaded
    const imgSrc = p.imagem.startsWith('http') ? p.imagem : `http://localhost:3000${p.imagem}`;
    // Encode the product for the onclick handler
    const pstr = encodeURIComponent(JSON.stringify(p));

    div.innerHTML += `
      <div class="card">
        <img src="${imgSrc}" width="100%">
        <h3>${p.nome}</h3>
        <p>R$ ${p.preco}</p>
        <button onclick='adicionar("${pstr}")'>
          Comprar
        </button>
      </div>
    `;
  });
}

function cadastrar() {
  const fileInput = document.getElementById('img');
  if(!fileInput.files[0]) {
    alert('Selecione uma imagem!');
    return;
  }

  const formData = new FormData();
  formData.append('nome', document.getElementById('nome').value);
  formData.append('preco', document.getElementById('preco').value);
  formData.append('categoria', 'Geral'); // Default
  formData.append('imagem', fileInput.files[0]);

  const token = localStorage.getItem('token');
  
  if(!token) {
    alert('Você precisa estar logado para cadastrar!');
    window.location = 'login.html';
    return;
  }

  fetch('http://localhost:3000/produtos', {
    method: 'POST',
    headers: {
      'Authorization': \`Bearer \${token}\`
    },
    body: formData
  })
  .then(res => {
    if(res.ok) {
      alert('Produto cadastrado com sucesso!');
      carregar();
    } else {
      alert('Falha ao cadastrar. O token pode estar inválido.');
    }
  })
  .catch(err => alert('Erro: ' + err));
}
