// MIDDLEWARES DE AUTENTICAÇÃO
// Um middleware é uma função que roda ANTES do controlador.
//   exigirLogin   -> só deixa passar quem enviou um token válido
//   exigirPerfil  -> só deixa passar um perfil específico (ex.: 'tecnico')

const sessoes = require('../store/sessoes.store');
const usuarios = require('../store/usuarios.store');

function exigirLogin(req, res, next) {
  const [tipo, token] = (req.headers.authorization || '').split(' ');
  const usuarioId = tipo === 'Bearer' && token ? sessoes.obter(token) : undefined;
  const usuario = usuarioId ? usuarios.buscarPorId(usuarioId) : undefined;

  if (!usuario) {
    return res.status(401).json({ mensagem: 'Faça login para continuar.' });
  }
  req.usuario = usuario;
  req.token = token;
  next();
}

function exigirPerfil(perfil) {
  return (req, res, next) => {
    if (req.usuario.perfil !== perfil) {
      return res.status(403).json({ mensagem: 'Você não tem permissão para esta ação.' });
    }
    next();
  };
}

module.exports = { exigirLogin, exigirPerfil };
