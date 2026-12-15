// SERVIÇO DE USUÁRIOS: perfil, senha e lista de técnicos.

import { requisitar } from '/services/api.js';
import { atualizarUsuarioNaSessao } from '/services/sessao.js';

// PATCH /api/me
export async function atualizarPerfil({ nome, email }) {
  const usuario = await requisitar('/api/me', { method: 'PATCH', body: JSON.stringify({ nome, email }) });
  atualizarUsuarioNaSessao(usuario);
  return usuario;
}

// PUT /api/me/senha
export function trocarSenha({ senhaAtual, novaSenha }) {
  return requisitar('/api/me/senha', { method: 'PUT', body: JSON.stringify({ senhaAtual, novaSenha }) });
}

// GET /api/tecnicos (somente técnicos podem pedir)
export function listarTecnicos() {
  return requisitar('/api/tecnicos');
}
