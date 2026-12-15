// VALIDAÇÃO DOS FORMULÁRIOS (no navegador)
// Cada função recebe o valor digitado e devolve uma mensagem de erro,
// ou "" quando o valor está correto. O servidor repete estas regras.

export const LIMITES = { titulo: 80, computador: 30, descricao: 500, nome: 60, texto: 1000 };

function obrigatorio(valor, mensagem) {
  return valor.trim() ? '' : mensagem;
}

function comLimite(valor, mensagemVazio, limite) {
  const v = valor.trim();
  if (!v) return mensagemVazio;
  if (v.length > limite) return `Use no máximo ${limite} caracteres.`;
  return '';
}

// Regras do formulário "Nova demanda"
export const regras = {
  titulo: (v) => comLimite(v, 'Informe o título da demanda.', LIMITES.titulo),
  categoria: (v) => obrigatorio(v, 'Selecione a categoria.'),
  descricao: (v) => comLimite(v, 'Descreva o problema.', LIMITES.descricao),
  laboratorio: (v) => obrigatorio(v, 'Selecione o laboratório.'),
  computador: (v) => comLimite(v, 'Informe a identificação do computador.', LIMITES.computador),
};

// Regras de login, perfil e senha
export const regrasConta = {
  email(v) {
    const e = v.trim();
    if (!e) return 'Informe o e-mail.';
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) ? '' : 'Informe um e-mail válido.';
  },
  senhaLogin: (v) => (v ? '' : 'Informe a senha.'),
  nome: (v) => comLimite(v, 'Informe seu nome.', LIMITES.nome),
  senhaAtual: (v) => (v ? '' : 'Informe a senha atual.'),
  novaSenha: (v) => (v.length >= 8 ? '' : 'Use pelo menos 8 caracteres.'),
};
