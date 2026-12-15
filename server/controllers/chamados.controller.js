// CONTROLADOR DE CHAMADOS
// Recebe a requisição, valida os dados, usa o store e devolve a resposta em JSON.

const store = require('../store/chamados.store');
const usuarios = require('../store/usuarios.store');
const { STATUS, PRIORIDADES, CATEGORIAS, FOTOS } = require('../config/constantes');

// Aceita só imagens JPG/PNG em base64 (ex.: "data:image/jpeg;base64,/9j/4AAQ...").
const REGEX_IMAGEM = /^data:image\/(jpeg|png);base64,[A-Za-z0-9+/]+={0,2}$/;

const LIMITES = { titulo: 80, computador: 30, descricao: 500, laboratorio: 60, texto: 1000 };

function texto(valor) {
  return typeof valor === 'string' ? valor.trim() : '';
}

// Monta o chamado como o navegador vai receber: com nomes (e não só IDs) e
// respeitando o perfil de quem pediu.
// As fotos são pesadas: só vão na resposta de UM chamado (incluirFotos = true). Nas listas vai só a quantidade.
function serializar(c, usuario, incluirFotos = false) {
  const solicitante = usuarios.buscarPorId(c.solicitanteId);
  const tecnico = c.tecnicoId ? usuarios.buscarPorId(c.tecnicoId) : null;
  const ehTecnico = usuario.perfil === 'tecnico';

  const saida = {
    id: c.id,
    titulo: c.titulo,
    categoria: c.categoria,
    laboratorio: c.laboratorio,
    computador: c.computador,
    descricao: c.descricao,
    criadoEm: c.criadoEm,
    status: c.status,
    prioridade: c.prioridade,
    concluidoEm: c.concluidoEm,
    historico: c.historico,
    totalFotos: c.fotos.length,
    solicitante: solicitante ? { id: solicitante.id, nome: solicitante.nome, setor: solicitante.setor } : null,
    tecnico: tecnico ? { id: tecnico.id, nome: tecnico.nome } : null,
    // A solução só é mostrada ao funcionário quando o chamado já foi concluído.
    solucao: ehTecnico || c.status === 'Concluída' ? c.solucao : '',
  };
  if (incluirFotos) saida.fotos = c.fotos;
  // Observações técnicas são internas: só o técnico recebe.
  if (ehTecnico) saida.observacoes = c.observacoes;
  return saida;
}

function validarNovo(corpo) {
  const dados = corpo && typeof corpo === 'object' ? corpo : {};
  const titulo = texto(dados.titulo);
  const categoria = texto(dados.categoria);
  const laboratorio = texto(dados.laboratorio);
  const computador = texto(dados.computador);
  const descricao = texto(dados.descricao);
  const erros = {};

  if (!titulo) erros.titulo = 'Informe o título da demanda.';
  else if (titulo.length > LIMITES.titulo) erros.titulo = `Use no máximo ${LIMITES.titulo} caracteres.`;

  if (!categoria) erros.categoria = 'Selecione a categoria.';
  else if (!CATEGORIAS.includes(categoria)) erros.categoria = 'Categoria inválida.';

  if (!laboratorio) erros.laboratorio = 'Selecione o laboratório.';
  else if (laboratorio.length > LIMITES.laboratorio) erros.laboratorio = 'Laboratório inválido.';

  if (!computador) erros.computador = 'Informe a identificação do computador.';
  else if (computador.length > LIMITES.computador) erros.computador = `Use no máximo ${LIMITES.computador} caracteres.`;

  if (!descricao) erros.descricao = 'Descreva o problema.';
  else if (descricao.length > LIMITES.descricao) erros.descricao = `Use no máximo ${LIMITES.descricao} caracteres.`;

  // Fotos (opcional)
  const fotos = [];
  if (dados.fotos !== undefined) {
    if (!Array.isArray(dados.fotos)) {
      erros.fotos = 'Formato de fotografias inválido.';
    } else if (dados.fotos.length > FOTOS.MAXIMO) {
      erros.fotos = `Anexe no máximo ${FOTOS.MAXIMO} fotografias.`;
    } else {
      for (const foto of dados.fotos) {
        const valida =
          foto && typeof foto.dados === 'string' && foto.dados.length <= FOTOS.TAMANHO_MAXIMO_TEXTO && REGEX_IMAGEM.test(foto.dados);
        if (!valida) {
          erros.fotos = 'Uma das fotografias é inválida ou grande demais.';
          break;
        }
        const nome = texto(foto.nome).slice(0, FOTOS.MAXIMO_NOME) || 'foto';
        fotos.push({ nome, dados: foto.dados });
      }
    }
  }

  return { erros, dados: { titulo, categoria, laboratorio, computador, descricao, fotos } };
}

// Lê o :id da URL. Devolve o número, ou envia o erro e devolve null.
function lerId(req, res) {
  if (!/^\d+$/.test(req.params.id)) {
    res.status(400).json({ mensagem: 'Identificador de chamado inválido.' });
    return null;
  }
  return Number(req.params.id);
}

// GET /api/chamados
function listar(req, res) {
  res.status(200).json(store.listar().map((c) => serializar(c, req.usuario)));
}

// GET /api/chamados/:id
function buscar(req, res) {
  const id = lerId(req, res);
  if (id === null) return;
  const chamado = store.buscarPorId(id);
  if (!chamado) return res.status(404).json({ mensagem: 'Chamado não encontrado.' });
  res.status(200).json(serializar(chamado, req.usuario, true));
}

// POST /api/chamados
function criar(req, res) {
  const { erros, dados } = validarNovo(req.body);
  if (Object.keys(erros).length > 0) {
    return res.status(400).json({ mensagem: 'Há campos com problema.', erros });
  }
  const chamado = store.adicionar({ ...dados, solicitanteId: req.usuario.id });
  res.status(201).json(serializar(chamado, req.usuario));
}

// PATCH /api/chamados/:id/atendimento   (somente técnico)
// Corpo (todos opcionais): { status, prioridade, tecnicoId, observacoes, solucao }
function atualizarAtendimento(req, res) {
  const id = lerId(req, res);
  if (id === null) return;
  const chamado = store.buscarPorId(id);
  if (!chamado) return res.status(404).json({ mensagem: 'Chamado não encontrado.' });

  const corpo = req.body && typeof req.body === 'object' ? req.body : {};
  const erros = {};
  const mudancas = {};

  if ('status' in corpo) {
    if (!STATUS.includes(corpo.status)) erros.status = 'Status inválido.';
    else mudancas.status = corpo.status;
  }
  if ('prioridade' in corpo) {
    if (!PRIORIDADES.includes(corpo.prioridade)) erros.prioridade = 'Prioridade inválida.';
    else mudancas.prioridade = corpo.prioridade;
  }
  if ('tecnicoId' in corpo) {
    if (corpo.tecnicoId === '' || corpo.tecnicoId === null) {
      mudancas.tecnicoId = null; // sem responsável
    } else {
      const tecnico = usuarios.buscarPorId(Number(corpo.tecnicoId));
      if (!tecnico || tecnico.perfil !== 'tecnico') erros.tecnicoId = 'Técnico inválido.';
      else mudancas.tecnicoId = tecnico.id;
    }
  }
  ['observacoes', 'solucao'].forEach((campo) => {
    if (campo in corpo) {
      if (typeof corpo[campo] !== 'string' || corpo[campo].length > LIMITES.texto) {
        erros[campo] = `Use no máximo ${LIMITES.texto} caracteres.`;
      } else {
        mudancas[campo] = corpo[campo].trim();
      }
    }
  });

  // Regra do protótipo: para concluir é obrigatório registrar a solução.
  const statusFinal = mudancas.status !== undefined ? mudancas.status : chamado.status;
  const solucaoFinal = mudancas.solucao !== undefined ? mudancas.solucao : chamado.solucao;
  if (statusFinal === 'Concluída' && !solucaoFinal && !erros.solucao) {
    erros.solucao = 'Descreva a solução aplicada para concluir o chamado.';
  }

  if (Object.keys(erros).length > 0) {
    return res.status(400).json({ mensagem: 'Há campos com problema.', erros });
  }
  store.atualizarAtendimento(id, mudancas, req.usuario);
  res.status(200).json(serializar(chamado, req.usuario, true));
}

module.exports = { listar, buscar, criar, atualizarAtendimento };
