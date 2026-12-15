// BASE DA COMUNICAÇÃO COM O SERVIDOR
// Todas as chamadas fetch() do sistema passam por aqui. Esta função:
//   - envia o token de login no cabeçalho Authorization
//   - converte falhas em um ErroDeApi com mensagem clara
//   - se o servidor disser "não autenticado" (401), leva a pessoa de volta ao login
// O endereço é relativo ("/api/..."), então funciona por localhost ou pelo IP do servidor.

import { lerSessao, limparSessao } from '/services/sessao.js';

export class ErroDeApi extends Error {
  constructor(mensagem, { semConexao = false, erros = {}, status = 0 } = {}) {
    super(mensagem);
    this.semConexao = semConexao; // true quando o servidor não respondeu
    this.erros = erros; // erros por campo enviados pelo servidor (400)
    this.status = status; // código HTTP (404 = não encontrado, por exemplo)
  }
}

export async function requisitar(url, opcoes = {}, { autenticado = true } = {}) {
  const cabecalhos = { Accept: 'application/json', ...(opcoes.headers || {}) };
  if (opcoes.body) cabecalhos['Content-Type'] = 'application/json';
  if (autenticado) {
    const sessao = lerSessao();
    if (sessao) cabecalhos.Authorization = `Bearer ${sessao.token}`;
  }

  let resposta;
  try {
    resposta = await fetch(url, { ...opcoes, headers: cabecalhos });
  } catch (e) {
    throw new ErroDeApi('Não foi possível conectar ao servidor. Verifique se ele está ligado e se você está na mesma rede.', {
      semConexao: true,
    });
  }

  if (resposta.status === 401 && autenticado) {
    limparSessao();
    window.location.replace('/pages/login.html?sessao=expirada');
    throw new ErroDeApi('Sua sessão expirou. Entre novamente.', { status: 401 });
  }
  if (resposta.status === 204) return null;

  let corpo = null;
  try {
    corpo = await resposta.json();
  } catch (e) {
    // resposta sem JSON válido: tratado abaixo
  }

  if (!resposta.ok) {
    throw new ErroDeApi((corpo && corpo.mensagem) || 'O servidor não conseguiu concluir a operação.', {
      erros: (corpo && corpo.erros) || {},
      status: resposta.status,
    });
  }
  if (corpo === null) {
    throw new ErroDeApi('O servidor enviou uma resposta inesperada.', { status: resposta.status });
  }
  return corpo;
}
