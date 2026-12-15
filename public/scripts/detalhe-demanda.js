// PÁGINA: DETALHES DA DEMANDA (funcionário)
// Lê o número do chamado na URL (?id=3), busca no servidor e mostra as informações,
// o status atual, o técnico responsável e a linha do tempo.
// Estados: carregando, não encontrado, erro de conexão e detalhes.

import { exigirLogin } from '/services/sessao.js';
import { renderMenu } from '/components/menu.js';
import { mostrarCarregando, mostrarErro, mostrarVazio } from '/components/estados.js';
import { criarSeloStatus } from '/components/selo.js';
import { preencherCabecalho, criarCartaoInformacoes, criarCartaoLinhaDoTempo } from '/components/detalhes-chamado.js';
import { buscarChamado } from '/services/chamados.service.js';

const area = document.getElementById('area-estado');
const id = new URLSearchParams(window.location.search).get('id');
const VOLTAR = { texto: 'Ver todas as demandas', href: '/pages/minhas-demandas.html' };

function criar(tag, classe, texto) {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

// Cartão lateral: status, responsável e (quando concluído) a solução.
function criarCartaoSituacao(chamado) {
  const cartao = criar('section', 'cartao');
  cartao.setAttribute('aria-labelledby', 'titulo-situacao');
  const h2 = criar('h2', null, 'Situação');
  h2.id = 'titulo-situacao';
  cartao.appendChild(h2);

  const lista = criar('dl', 'detalhes detalhes--coluna');
  const adicionar = (rotulo, conteudo) => {
    const grupo = criar('div', 'detalhes__item');
    grupo.appendChild(criar('dt', null, rotulo));
    const dd = criar('dd');
    if (typeof conteudo === 'string') dd.textContent = conteudo;
    else dd.appendChild(conteudo);
    grupo.appendChild(dd);
    lista.appendChild(grupo);
  };

  adicionar('Status atual', criarSeloStatus(chamado.status));
  adicionar('Técnico responsável', chamado.tecnico ? chamado.tecnico.nome : 'Ainda não atribuído');
  if (chamado.status === 'Concluída' && chamado.solucao) adicionar('Solução aplicada', chamado.solucao);
  cartao.appendChild(lista);
  return cartao;
}

function mostrarDetalhes(chamado) {
  preencherCabecalho(chamado);

  const esquerda = criar('div', 'pilha');
  esquerda.appendChild(criarCartaoInformacoes(chamado));
  esquerda.appendChild(criarCartaoLinhaDoTempo(chamado.historico, 'Linha do tempo'));

  const grade = criar('div', 'grade-detalhes');
  grade.appendChild(esquerda);
  grade.appendChild(criarCartaoSituacao(chamado));

  area.innerHTML = '';
  area.appendChild(grade);
}

async function carregar() {
  if (!id) {
    mostrarVazio(area, 'Chamado não encontrado', 'O endereço não indica qual chamado abrir.', VOLTAR);
    return;
  }
  mostrarCarregando(area, 'Carregando chamado…');
  try {
    mostrarDetalhes(await buscarChamado(id));
  } catch (erro) {
    if (erro.status === 404 || erro.status === 400) {
      mostrarVazio(area, 'Chamado não encontrado', 'Ele pode não existir ou o servidor pode ter sido reiniciado (os chamados ficam em memória).', VOLTAR);
    } else {
      mostrarErro(area, 'Não foi possível carregar o chamado', erro.message, carregar);
    }
  }
}

function iniciar() {
  renderMenu('minhas-demandas');
  carregar();
}

const sessao = exigirLogin(['funcionario']);
if (sessao) iniciar();
