// PÁGINA: RELATÓRIOS (técnico)
// Gráficos de demandas por mês, categoria e local, e tempo médio de atendimento.
// Tudo é calculado no navegador a partir da lista de chamados do servidor.

import { exigirLogin } from '/services/sessao.js';
import { renderMenu } from '/components/menu.js';
import { mostrarCarregando, mostrarErro } from '/components/estados.js';
import { criarGraficoBarras } from '/components/grafico-barras.js';
import { listarChamados } from '/services/chamados.service.js';
import { CATEGORIAS, LABORATORIOS } from '/scripts/constantes.js';
import { chaveMes, rotuloMesCurto, formatarDuracao } from '/scripts/formatacao.js';

const MESES_EXIBIDOS = 6;
const area = document.getElementById('area-estado');
const relatorios = document.getElementById('relatorios');
const botaoAtualizar = document.getElementById('botao-atualizar');

// Conta quantos itens existem em cada grupo. "grupos" define a ordem inicial (grupos sem itens ficam com 0).
function contarPor(lista, grupos, obterGrupo) {
  const contagem = new Map(grupos.map((g) => [g, 0]));
  lista.forEach((item) => {
    const grupo = obterGrupo(item);
    contagem.set(grupo, (contagem.get(grupo) || 0) + 1);
  });
  return [...contagem.entries()].map(([rotulo, valor]) => ({ rotulo, valor }));
}

// Do maior para o menor (empates mantêm a ordem original).
function ordenarDesc(itens) {
  return [...itens].sort((a, b) => b.valor - a.valor);
}

// Chaves "AAAA-MM" dos últimos n meses, do mais antigo ao mês atual.
function ultimosMeses(n) {
  const chaves = [];
  const hoje = new Date();
  for (let i = n - 1; i >= 0; i--) {
    chaves.push(chaveMes(new Date(hoje.getFullYear(), hoje.getMonth() - i, 1)));
  }
  return chaves;
}

function trocar(id, elemento) {
  const alvo = document.getElementById(id);
  alvo.innerHTML = '';
  alvo.appendChild(elemento);
}

function desenharTempoMedio(chamados) {
  const concluidos = chamados.filter((c) => c.status === 'Concluída' && c.concluidoEm);
  const duracao = (c) => new Date(c.concluidoEm) - new Date(c.criadoEm);
  const medio = document.getElementById('tempo-medio');
  const nota = document.getElementById('tempo-nota');

  if (concluidos.length === 0) {
    medio.textContent = '—';
    nota.textContent = 'Ainda não há demandas concluídas.';
    trocar('grafico-tempo', criarGraficoBarras([], { textoSemDados: 'Sem demandas concluídas.' }));
    return;
  }

  const media = concluidos.reduce((soma, c) => soma + duracao(c), 0) / concluidos.length;
  medio.textContent = formatarDuracao(media);
  nota.textContent = `Média de ${concluidos.length} ${concluidos.length === 1 ? 'demanda concluída' : 'demandas concluídas'}.`;

  const porCategoria = CATEGORIAS.map((categoria) => {
    const daCategoria = concluidos.filter((c) => c.categoria === categoria);
    if (daCategoria.length === 0) return null;
    const mediaDaCategoria = daCategoria.reduce((soma, c) => soma + duracao(c), 0) / daCategoria.length;
    return { rotulo: categoria, valor: mediaDaCategoria, texto: formatarDuracao(mediaDaCategoria) };
  }).filter(Boolean);
  // Se todas as médias forem 0 ms o gráfico fica vazio; o valor em texto continua no cartão.
  trocar('grafico-tempo', criarGraficoBarras(ordenarDesc(porCategoria), { textoSemDados: 'Médias muito curtas para exibir no gráfico.' }));
}

function desenhar(chamados) {
  const meses = ultimosMeses(MESES_EXIBIDOS);
  const porMes = contarPor(chamados, meses, (c) => chaveMes(c.criadoEm))
    .filter((item) => meses.includes(item.rotulo))
    .map((item) => ({ ...item, rotulo: rotuloMesCurto(item.rotulo) }));
  trocar('grafico-mes', criarGraficoBarras(porMes, { textoSemDados: 'Nenhuma demanda nos últimos meses.' }));

  trocar('grafico-categoria', criarGraficoBarras(ordenarDesc(contarPor(chamados, CATEGORIAS, (c) => c.categoria))));
  trocar('grafico-local', criarGraficoBarras(ordenarDesc(contarPor(chamados, LABORATORIOS, (c) => c.laboratorio))));
  desenharTempoMedio(chamados);
}

async function carregar() {
  botaoAtualizar.disabled = true;
  relatorios.hidden = true;
  mostrarCarregando(area, 'Carregando relatórios…');
  try {
    const chamados = await listarChamados();
    area.innerHTML = '';
    desenhar(chamados);
    relatorios.hidden = false;
  } catch (erro) {
    mostrarErro(area, 'Não foi possível carregar os relatórios', erro.message, carregar);
  } finally {
    botaoAtualizar.disabled = false;
  }
}

function iniciar() {
  renderMenu('relatorios');
  botaoAtualizar.addEventListener('click', carregar);
  carregar();
}

const sessao = exigirLogin(['tecnico']);
if (sessao) iniciar();
