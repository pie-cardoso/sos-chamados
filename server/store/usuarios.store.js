// USUÁRIOS (em memória)
// Lista fixa criada quando o servidor inicia. As senhas NUNCA ficam em texto puro:
// guardamos um "hash" (embaralhamento sem volta) feito com o módulo crypto do Node.
// Alterações de nome, e-mail e senha valem só até o servidor reiniciar.

const crypto = require('crypto');

const SENHA_INICIAL = 'sos12345'; // senha de todos os usuários de demonstração

function gerarHash(senha) {
  const sal = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(senha, sal, 64).toString('hex');
  return `${sal}:${hash}`;
}

function conferirSenha(senha, armazenado) {
  const [sal, hash] = armazenado.split(':');
  const calculado = crypto.scryptSync(senha, sal, 64);
  return crypto.timingSafeEqual(calculado, Buffer.from(hash, 'hex'));
}

const dadosIniciais = [
  { nome: 'Mariana Costa', email: 'mariana.costa@sos.local', perfil: 'funcionario', setor: 'Administrativo' },
  { nome: 'João Pereira', email: 'joao.pereira@sos.local', perfil: 'funcionario', setor: 'Laboratório 1' },
  { nome: 'Rafael Almeida', email: 'rafael.almeida@sos.local', perfil: 'tecnico', setor: 'Suporte técnico' },
  { nome: 'Beatriz Santos', email: 'beatriz.santos@sos.local', perfil: 'tecnico', setor: 'Suporte técnico' },
  { nome: 'Carlos Oliveira', email: 'carlos.oliveira@sos.local', perfil: 'tecnico', setor: 'Suporte técnico' },
];

const usuarios = dadosIniciais.map((u, i) => ({ id: i + 1, ...u, senhaHash: gerarHash(SENHA_INICIAL) }));

// Versão segura para enviar ao navegador (sem o hash da senha).
function publico(u) {
  return { id: u.id, nome: u.nome, email: u.email, perfil: u.perfil, setor: u.setor };
}

function buscarPorId(id) {
  return usuarios.find((u) => u.id === id);
}

function buscarPorEmail(email) {
  const alvo = String(email).trim().toLowerCase();
  return usuarios.find((u) => u.email.toLowerCase() === alvo);
}

function listarTecnicos() {
  return usuarios.filter((u) => u.perfil === 'tecnico').map(publico);
}

function atualizarDados(id, { nome, email }) {
  const usuario = buscarPorId(id);
  usuario.nome = nome;
  usuario.email = email;
  return usuario;
}

function trocarSenha(id, novaSenha) {
  buscarPorId(id).senhaHash = gerarHash(novaSenha);
}

module.exports = { publico, buscarPorId, buscarPorEmail, listarTecnicos, conferirSenha, atualizarDados, trocarSenha };
