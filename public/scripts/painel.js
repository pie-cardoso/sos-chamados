// PÁGINA: PAINEL (técnico)
// Resume os chamados: indicadores, urgências, gráfico por status e demandas recentes.
// Todos os números são calculados no navegador a partir da lista recebida do servidor.

import { exigirLogin } from '/services/sessao.js';
import { renderMenu } from '/components/menu.js';
import { mostrarCarregando, mostrarErro, mostrarVazio } from '/components/estados.js';
import { criarTabelaChamados } from '/components/tabela-chamados.js';
import { criarRosca } from '/components/grafico-rosca.js';
import { listarChamados } from '/services/chamados.service.js';
import { formatarCodigo, primeiroNome } from '/scripts/formatacao.js';

const QUANTIDADE_RECENTES = 5;
const QUANTIDADE_URGENCIAS = 5;
const ATENDIMENTO = '/pages/atendimento.html';

const area = document.getElementById('area-estado');
const painel = document.getElementById('painel');
const botaoAtualizar = document.getElementById('botao-atualizar');

function criar(tag, classe, texto) {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

function desenharUrgencias(chamados) {
  const alvo = document.getElementById('area-urgencias');
  alvo.innerHTML = '';
  // A lista vem do mais novo para o mais antigo; invertemos para mostrar quem espera há mais tempo.
  const urgentes = chamados.filter((c) => c.prioridade === 'Alta' && c.status !== 'Concluída').reverse().slice(0, QUANTIDADE_URGENCIAS);

  if (urgentes.length === 0) {
    alvo.appendChild(criar('p', 'vazio-simples', 'Nenhuma urgência no momento.'));
    return;
  }
  const lista = criar('ul', 'lista-urgencias');
  urgentes.forEach((c) => {
    const item = criar('li', 'lista-urgencias__item');
    const texto = criar('div');
    texto.appendChild(criar('p', 'lista-urgencias__titulo', c.titulo));
    texto.appendChild(criar('p', 'ajuda', `${formatarCodigo(c.id)} · ${c.laboratorio} · ${c.categoria}`));
    const link = criar('a', null, 'Atender');
    link.href = `${ATENDIMENTO}?id=${encodeURIComponent(c.id)}`;
    link.appendChild(criar('span', 'so-leitor', ` ${c.titulo}`));
    item.appendChild(texto);
    item.appendChild(link);
    lista.appendChild(item);
  });
  alvo.appendChild(lista);
}

function desenharRosca(chamados) {
  const alvo = document.getElementById('area-rosca');
  alvo.innerHTML = '';
  const itens = [
    { rotulo: 'Concluídas', status: 'Concluída', classe: 'seg-concluida' },
    { rotulo: 'Pendentes', status: 'Pendente', classe: 'seg-pendente' },
    { rotulo: 'Em andamento', status: 'Em andamento', classe: 'seg-andamento' },
  ].map((i) => ({ ...i, valor: chamados.filter((c) => c.status === i.status).length }));

  alvo.appendChild(criarRosca(itens, chamados.length));

  const legenda = criar('ul', 'legenda');
  itens.forEach((i) => {
    const li = criar('li', 'legenda__item');
    const cor = criar('span', `legenda__cor ${i.classe}`);
    cor.setAttribute('aria-hidden', 'true');
    li.appendChild(cor);
    li.appendChild(criar('span', 'legenda__rotulo', i.rotulo));
    li.appendChild(criar('strong', null, String(i.valor)));
    legenda.appendChild(li);
  });
  alvo.appendChild(legenda);
}

function desenharRecentes(chamados) {
  const alvo = document.getElementById('area-recentes');
  alvo.innerHTML = '';
  if (chamados.length === 0) {
    mostrarVazio(alvo, 'Nenhum chamado registrado ainda', 'Quando alguém registrar um problema, ele aparecerá aqui.');
    return;
  }
  alvo.appendChild(criarTabelaChamados(chamados.slice(0, QUANTIDADE_RECENTES), { hrefBase: ATENDIMENTO, mostrarPrioridade: true }));
}

function desenhar(chamados) {
  const total = chamados.length;
  const concluidas = chamados.filter((c) => c.status === 'Concluída').length;
  document.getElementById('total').textContent = String(total);
  document.getElementById('alta').textContent = String(chamados.filter((c) => c.prioridade === 'Alta' && c.status !== 'Concluída').length);
  document.getElementById('pendentes').textContent = String(chamados.filter((c) => c.status === 'Pendente').length);
  document.getElementById('concluidas').textContent = String(concluidas);
  document.getElementById('pct-concluidas').textContent = total > 0 ? `${Math.round((concluidas / total) * 100)}% do total` : '';

  desenharUrgencias(chamados);
  desenharRosca(chamados);
  desenharRecentes(chamados);
}

async function carregar() {
  botaoAtualizar.disabled = true;
  painel.hidden = true;
  mostrarCarregando(area, 'Carregando painel…');
  try {
    const chamados = await listarChamados();
    area.innerHTML = '';
    desenhar(chamados);
    painel.hidden = false;
  } catch (erro) {
    mostrarErro(area, 'Não foi possível carregar o painel', erro.message, carregar);
  } finally {
    botaoAtualizar.disabled = false;
  }
}

function iniciar(sessao) {
  renderMenu('painel');
  document.getElementById('saudacao').textContent = `Painel de demandas — ${primeiroNome(sessao.usuario.nome)}`;
  botaoAtualizar.addEventListener('click', carregar);
  carregar();
}

const sessao = exigirLogin(['tecnico']);
if (sessao) iniciar(sessao);
