// SERVIÇO DE CHAMADOS
// Funções que as páginas usam para falar com a API de chamados.

import { requisitar } from '/services/api.js';

const URL_API = '/api/chamados';

// GET /api/chamados
export function listarChamados() {
  return requisitar(URL_API);
}

// GET /api/chamados/:id
export function buscarChamado(id) {
  return requisitar(`${URL_API}/${encodeURIComponent(id)}`);
}

// POST /api/chamados
export function criarChamado(dados) {
  return requisitar(URL_API, { method: 'POST', body: JSON.stringify(dados) });
}

// PATCH /api/chamados/:id/atendimento (somente técnico)
export function atualizarAtendimento(id, dados) {
  return requisitar(`${URL_API}/${encodeURIComponent(id)}/atendimento`, {
    method: 'PATCH',
    body: JSON.stringify(dados),
  });
}
