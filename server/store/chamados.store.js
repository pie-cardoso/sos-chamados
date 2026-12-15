// ARMAZENAMENTO EM MEMÓRIA
// Os chamados ficam numa lista (array) dentro do processo do Node.
// Quando o servidor é desligado, a lista é perdida (isso é esperado nesta versão).
// Guardamos só os IDs de quem abriu e do técnico; os nomes são buscados na hora de responder.

const usuarios = require('./usuarios.store');

const chamados = [];
let proximoId = 1;

function agora() {
  return new Date().toISOString();
}

function adicionar({ titulo, categoria, laboratorio, computador, descricao, fotos = [], solicitanteId }) {
  const solicitante = usuarios.buscarPorId(solicitanteId);
  const chamado = {
    id: proximoId++,
    titulo,
    categoria,
    laboratorio,
    computador,
    descricao,
    fotos, // lista de { nome, dados } (dados = imagem em texto base64)
    criadoEm: agora(),
    solicitanteId,
    status: 'Pendente',
    prioridade: 'Média',
    tecnicoId: null,
    observacoes: '',
    solucao: '',
    concluidoEm: null,
    historico: [{ em: agora(), texto: 'Solicitação registrada', autor: solicitante.nome }],
  };
  chamados.push(chamado);
  return chamado;
}

// Devolve uma cópia da lista, do chamado mais recente para o mais antigo.
function listar() {
  return [...chamados].reverse();
}

function buscarPorId(id) {
  return chamados.find((c) => c.id === id);
}

// Aplica as mudanças do técnico e registra na linha do tempo o que mudou de fato.
// "mudancas" pode ter: status, prioridade, tecnicoId, observacoes, solucao.
function atualizarAtendimento(id, mudancas, autor) {
  const chamado = buscarPorId(id);
  if (!chamado) return undefined;

  const momento = agora();
  const registrar = (texto) => chamado.historico.push({ em: momento, texto, autor: autor.nome });

  if (mudancas.status !== undefined && mudancas.status !== chamado.status) {
    chamado.status = mudancas.status;
    chamado.concluidoEm = mudancas.status === 'Concluída' ? momento : null;
    registrar(`Status alterado para ${mudancas.status}`);
  }

  if (mudancas.prioridade !== undefined && mudancas.prioridade !== chamado.prioridade) {
    chamado.prioridade = mudancas.prioridade;
    registrar(`Prioridade alterada para ${mudancas.prioridade}`);
  }

  if (mudancas.tecnicoId !== undefined && mudancas.tecnicoId !== chamado.tecnicoId) {
    chamado.tecnicoId = mudancas.tecnicoId;
    const tecnico = mudancas.tecnicoId ? usuarios.buscarPorId(mudancas.tecnicoId) : null;
    registrar(tecnico ? `Responsável atribuído: ${tecnico.nome}` : 'Responsável removido');
  }

  if (mudancas.observacoes !== undefined) chamado.observacoes = mudancas.observacoes;
  if (mudancas.solucao !== undefined) chamado.solucao = mudancas.solucao;

  return chamado;
}

module.exports = { adicionar, listar, buscarPorId, atualizarAtendimento };
