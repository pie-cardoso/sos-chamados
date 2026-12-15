// SESSÕES (em memória)
// Quando alguém faz login, criamos um "token" aleatório e lembramos de quem ele é.
// O navegador envia o token em cada requisição. Ao reiniciar o servidor, todos
// precisam entrar de novo.

const crypto = require('crypto');

const sessoes = new Map(); // token -> id do usuário

function criar(usuarioId) {
  const token = crypto.randomBytes(24).toString('hex');
  sessoes.set(token, usuarioId);
  return token;
}

function obter(token) {
  return sessoes.get(token);
}

function remover(token) {
  sessoes.delete(token);
}

module.exports = { criar, obter, remover };
