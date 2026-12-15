// CONTROLADOR DE USUÁRIOS: meu perfil, troca de senha e lista de técnicos.

const usuarios = require('../store/usuarios.store');

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// GET /api/me
function eu(req, res) {
  res.status(200).json(usuarios.publico(req.usuario));
}

// PATCH /api/me   corpo: { nome, email }
function atualizarEu(req, res) {
  const corpo = req.body && typeof req.body === 'object' ? req.body : {};
  const nome = typeof corpo.nome === 'string' ? corpo.nome.trim() : '';
  const email = typeof corpo.email === 'string' ? corpo.email.trim() : '';

  const erros = {};
  if (!nome) erros.nome = 'Informe seu nome.';
  else if (nome.length > 60) erros.nome = 'Use no máximo 60 caracteres.';

  if (!email) erros.email = 'Informe o e-mail.';
  else if (!REGEX_EMAIL.test(email)) erros.email = 'Informe um e-mail válido.';
  else {
    const dono = usuarios.buscarPorEmail(email);
    if (dono && dono.id !== req.usuario.id) erros.email = 'Este e-mail já está em uso.';
  }

  if (Object.keys(erros).length > 0) {
    return res.status(400).json({ mensagem: 'Há campos com problema.', erros });
  }
  res.status(200).json(usuarios.publico(usuarios.atualizarDados(req.usuario.id, { nome, email })));
}

// PUT /api/me/senha   corpo: { senhaAtual, novaSenha }
function trocarSenha(req, res) {
  const corpo = req.body && typeof req.body === 'object' ? req.body : {};
  const senhaAtual = typeof corpo.senhaAtual === 'string' ? corpo.senhaAtual : '';
  const novaSenha = typeof corpo.novaSenha === 'string' ? corpo.novaSenha : '';

  const erros = {};
  if (!senhaAtual) erros.senhaAtual = 'Informe a senha atual.';
  else if (!usuarios.conferirSenha(senhaAtual, req.usuario.senhaHash)) erros.senhaAtual = 'Senha atual incorreta.';

  if (novaSenha.length < 8) erros.novaSenha = 'Use pelo menos 8 caracteres.';
  else if (novaSenha === senhaAtual) erros.novaSenha = 'A nova senha deve ser diferente da atual.';

  if (Object.keys(erros).length > 0) {
    return res.status(400).json({ mensagem: 'Não foi possível alterar a senha.', erros });
  }
  usuarios.trocarSenha(req.usuario.id, novaSenha);
  res.status(200).json({ mensagem: 'Senha atualizada.' });
}

// GET /api/tecnicos
function tecnicos(req, res) {
  res.status(200).json(usuarios.listarTecnicos());
}

module.exports = { eu, atualizarEu, trocarSenha, tecnicos };
