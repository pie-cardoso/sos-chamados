// CONFIGURAÇÃO DO EXPRESS
// Monta a aplicação: JSON, arquivos do front-end, rotas da API e tratamento de erros.

const path = require('path');
const express = require('express');
const authRoutes = require('./routes/auth.routes');
const usuariosRoutes = require('./routes/usuarios.routes');
const chamadosRoutes = require('./routes/chamados.routes');

const app = express();

// Lê o corpo das requisições que chegam em JSON.
// O limite maior existe por causa das fotos (até 5 imagens já reduzidas pelo navegador).
app.use(express.json({ limit: '10mb' }));

// Entrega o front-end (pasta public) para o navegador.
app.use(express.static(path.join(__dirname, '..', 'public')));

// A página inicial leva para o login (quem já entrou é encaminhado pelo próprio login).
app.get('/', (req, res) => res.redirect('/pages/login.html'));

// API
app.use('/api/auth', authRoutes);
app.use('/api/chamados', chamadosRoutes);
app.use('/api', usuariosRoutes);

// Qualquer outro caminho dentro de /api não existe.
app.use('/api', (req, res) => {
  res.status(404).json({ mensagem: 'Rota não encontrada.' });
});

// JSON malformado ou outro erro inesperado.
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ mensagem: 'O corpo da requisição não é um JSON válido.' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ mensagem: 'Os dados enviados são grandes demais. Tente com menos ou menores fotografias.' });
  }
  console.error(err);
  res.status(500).json({ mensagem: 'Erro interno do servidor.' });
});

module.exports = app;
