// CONTROLADOR DE AUTENTICAÇÃO: login e logout.

const usuarios = require('../store/usuarios.store');
const sessoes = require('../store/sessoes.store');
const { PERFIS } = require('../config/constantes');

// POST /api/auth/login   corpo: { email, senha, perfil }
function login(req, res) {
  const corpo = req.body && typeof req.body === 'object' ? req.body : {};
  const email = typeof corpo.email === 'string' ? corpo.email.trim() : '';
  const senha = typeof corpo.senha === 'string' ? corpo.senha : '';
  const perfil = corpo.perfil;

  const erros = {};
  if (!email) erros.email = 'Informe o e-mail.';
  if (!senha) erros.senha = 'Informe a senha.';
  if (!PERFIS[perfil]) erros.perfil = 'Escolha como deseja acessar.';
  if (Object.keys(erros).length > 0) {
    return res.status(400).json({ mensagem: 'Preencha os campos obrigatórios.', erros });
  }

  const usuario = usuarios.buscarPorEmail(email);
  // Mesma mensagem para "e-mail não existe" e "senha errada": não revela quais e-mails existem.
  if (!usuario || !usuarios.conferirSenha(senha, usuario.senhaHash)) {
    return res.status(401).json({ mensagem: 'E-mail ou senha incorretos.' });
  }
  if (usuario.perfil !== perfil) {
    return res.status(401).json({ mensagem: `Este usuário não tem acesso como ${PERFIS[perfil]}.` });
  }

  const token = sessoes.criar(usuario.id);
  res.status(200).json({ token, usuario: usuarios.publico(usuario) });
}

// POST /api/auth/logout
function logout(req, res) {
  sessoes.remover(req.token);
  res.status(204).end();
}

module.exports = { login, logout };
