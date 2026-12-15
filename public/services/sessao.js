// SESSÃO NO NAVEGADOR
// Guarda quem está logado (token + dados do usuário) no localStorage,
// para continuar logado ao navegar entre páginas ou recarregar.
// Também decide para onde cada perfil vai e protege as páginas.

const CHAVE = 'sos-chamados-sessao';

export function lerSessao() {
  try {
    const sessao = JSON.parse(localStorage.getItem(CHAVE));
    return sessao && sessao.token && sessao.usuario ? sessao : null;
  } catch (e) {
    return null;
  }
}

export function salvarSessao(token, usuario) {
  localStorage.setItem(CHAVE, JSON.stringify({ token, usuario }));
}

// Atualiza só os dados do usuário (ex.: depois de mudar o nome no perfil).
export function atualizarUsuarioNaSessao(usuario) {
  const sessao = lerSessao();
  if (sessao) salvarSessao(sessao.token, usuario);
}

export function limparSessao() {
  try {
    localStorage.removeItem(CHAVE);
  } catch (e) {
    // sem localStorage: nada a limpar
  }
}

// Primeira página de cada perfil.
export function paginaInicial(perfil) {
  return perfil === 'tecnico' ? '/pages/painel.html' : '/pages/inicio.html';
}

// Chamada no começo de cada página protegida.
//   perfisPermitidos: ex. ['funcionario']. Se omitido, qualquer perfil logado entra.
// Devolve a sessão, ou null (e já redireciona) se a pessoa não pode ver a página.
export function exigirLogin(perfisPermitidos) {
  const sessao = lerSessao();
  if (!sessao) {
    window.location.replace('/pages/login.html');
    return null;
  }
  if (perfisPermitidos && !perfisPermitidos.includes(sessao.usuario.perfil)) {
    window.location.replace(paginaInicial(sessao.usuario.perfil));
    return null;
  }
  return sessao;
}
