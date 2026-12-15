// SERVIÇO DE AUTENTICAÇÃO: entrar e sair.

import { requisitar } from '/services/api.js';
import { salvarSessao, limparSessao } from '/services/sessao.js';

// Faz login e guarda a sessão. Devolve os dados do usuário.
export async function entrar({ email, senha, perfil }) {
  const resposta = await requisitar(
    '/api/auth/login',
    { method: 'POST', body: JSON.stringify({ email, senha, perfil }) },
    { autenticado: false }
  );
  salvarSessao(resposta.token, resposta.usuario);
  return resposta.usuario;
}

// Encerra a sessão no servidor e no navegador, e volta para o login.
export async function sair() {
  try {
    await requisitar('/api/auth/logout', { method: 'POST' });
  } catch (e) {
    // mesmo se o servidor não responder, a pessoa sai deste navegador
  }
  limparSessao();
  window.location.replace('/pages/login.html');
}
