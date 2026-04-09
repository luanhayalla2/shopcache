const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const produtoController = require('./controllers/produtoController');
const upload = require('./middlewares/upload');
const auth = require('./middlewares/auth');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

app.use(cors());
app.use(express.json());

// Servir arquivos estáticos (imagens de upload)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Servir frontend estático
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// Routes
app.use('/', authRoutes);

// Rotas de Produtos (Enterprise Pattern)
app.get('/produtos', produtoController.listar);
app.get('/produtos/:id', produtoController.buscarPorId);
app.post('/produtos', auth, upload.single('imagem'), produtoController.criar);

// WebSocket logic
wss.on('connection', (ws) => {
  ws.on('message', (message) => {
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message.toString());
      }
    });
  });
  ws.send(JSON.stringify({ type: 'welcome', text: 'ShopCache Enterprise Support Active' }));
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🚀 ShopCache ENTERPRISE running on http://localhost:${PORT}`);
  console.log(`📦 Frontend: http://localhost:${PORT}/login.html`);
});
