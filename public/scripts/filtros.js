// BUSCA E FILTROS DA LISTA DE CHAMADOS
// Funções puras (não mexem na tela): recebem a lista e os critérios e devolvem a lista filtrada.
// Usadas por "Minhas demandas" e "Todas as demandas".

import { formatarCodigo } from '/scripts/formatacao.js';

// "Câmera" -> "camera": ignora maiúsculas e acentos na busca.
export function normalizar(texto) {
  return String(texto).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

// periodo: 'todo', 'hoje', '7' ou '30' (dias)
export function dentroDoPeriodo(iso, periodo) {
  if (!periodo || periodo === 'todo') return true;
  const data = new Date(iso);
  const agora = new Date();
  if (periodo === 'hoje') return data.toDateString() === agora.toDateString();
  const dias = Number(periodo);
  return agora - data <= dias * 24 * 60 * 60 * 1000;
}

// Todos os critérios são opcionais; texto vazio significa "não filtrar".
export function filtrarChamados(lista, criterios = {}) {
  const { busca = '', status = '', prioridade = '', categoria = '', laboratorio = '', periodo = 'todo', solicitanteId = null } = criterios;
  const termo = normalizar(busca.trim());

  return lista.filter((c) => {
    if (status && c.status !== status) return false;
    if (prioridade && c.prioridade !== prioridade) return false;
    if (categoria && c.categoria !== categoria) return false;
    if (laboratorio && c.laboratorio !== laboratorio) return false;
    if (solicitanteId !== null && (!c.solicitante || c.solicitante.id !== solicitanteId)) return false;
    if (!dentroDoPeriodo(c.criadoEm, periodo)) return false;
    if (termo) {
      const texto = normalizar(
        `${formatarCodigo(c.id)} ${c.titulo} ${c.computador} ${c.descricao} ${c.laboratorio} ${c.categoria} ${c.solicitante ? c.solicitante.nome : ''}`
      );
      if (!texto.includes(termo)) return false;
    }
    return true;
  });
}
