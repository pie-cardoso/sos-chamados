// PÁGINA: TODAS AS DEMANDAS (técnico)
// Lista completa com busca e filtros por status, prioridade, categoria, local e período.
// Os filtros funcionam no navegador, sobre a lista já baixada.

import { exigirLogin } from '/services/sessao.js';
import { renderMenu } from '/components/menu.js';
import { mostrarCarregando, mostrarErro, mostrarVazio } from '/components/estados.js';
import { criarTabelaChamados } from '/components/tabela-chamados.js';
import { listarChamados } from '/services/chamados.service.js';
import { fatiar, criarPaginacao, totalDePaginas } from '/components/paginacao.js';
import { filtrarChamados } from '/scripts/filtros.js';
import { STATUS, PRIORIDADES, CATEGORIAS, LABORATORIOS, PERIODOS, preencherSelect } from '/scripts/constantes.js';

const area = document.getElementById('area-estado');
const contagem = document.getElementById('contagem');
const botaoAtualizar = document.getElementById('botao-atualizar');
const form = document.getElementById('form-filtros');
const campoBusca = document.getElementById('busca');
const botaoLimpar = document.getElementById('botao-limpar');
const selects = {
  status: document.getElementById('filtro-status'),
  prioridade: document.getElementById('filtro-prioridade'),
  categoria: document.getElementById('filtro-categoria'),
  laboratorio: document.getElementById('filtro-laboratorio'),
  periodo: document.getElementById('filtro-periodo'),
};

let todos = [];
let carregado = false;
let pagina = 1;

function plural(n, singular, pluralTexto) {
  return `${n} ${n === 1 ? singular : pluralTexto}`;
}

function criteriosAtuais() {
  return {
    busca: campoBusca.value,
    status: selects.status.value,
    prioridade: selects.prioridade.value,
    categoria: selects.categoria.value,
    laboratorio: selects.laboratorio.value,
    periodo: selects.periodo.value,
  };
}

function desenharLista() {
  if (!carregado) return;
  const c = criteriosAtuais();
  const filtrando = c.busca.trim() !== '' || c.status || c.prioridade || c.categoria || c.laboratorio || c.periodo !== 'todo';
  botaoLimpar.disabled = !filtrando;

  if (todos.length === 0) {
    contagem.textContent = '0 demandas encontradas';
    mostrarVazio(area, 'Nenhum chamado registrado ainda', 'Quando alguém registrar um problema, ele aparecerá aqui.');
    return;
  }

  const resultado = filtrarChamados(todos, c);
  contagem.textContent = filtrando
    ? `${resultado.length} de ${plural(todos.length, 'demanda', 'demandas')}`
    : plural(resultado.length, 'demanda encontrada', 'demandas encontradas');

  if (resultado.length === 0) {
    mostrarVazio(area, 'Nenhum chamado corresponde aos filtros', 'Tente outros termos ou limpe os filtros para ver todos os chamados.');
    return;
  }
  pagina = Math.min(pagina, totalDePaginas(resultado.length));
  area.innerHTML = '';
  area.appendChild(criarTabelaChamados(fatiar(resultado, pagina), { hrefBase: '/pages/atendimento.html', mostrarPrioridade: true }));
  const nav = criarPaginacao({ total: resultado.length, pagina, aoMudar: (nova) => { pagina = nova; desenharLista(); } });
  if (nav) area.appendChild(nav);
}

async function carregar() {
  botaoAtualizar.disabled = true;
  carregado = false;
  contagem.textContent = '';
  mostrarCarregando(area, 'Carregando chamados…');
  try {
    todos = await listarChamados();
    carregado = true;
    desenharLista();
  } catch (erro) {
    mostrarErro(area, 'Não foi possível carregar os chamados', erro.message, carregar);
  } finally {
    botaoAtualizar.disabled = false;
  }
}

function iniciar() {
  renderMenu('todas-demandas');
  preencherSelect(selects.status, STATUS, 'Todos os status');
  preencherSelect(selects.prioridade, PRIORIDADES, 'Todas as prioridades');
  preencherSelect(selects.categoria, CATEGORIAS, 'Todas as categorias');
  preencherSelect(selects.laboratorio, LABORATORIOS, 'Todos os locais');
  PERIODOS.forEach((p) => {
    const opcao = document.createElement('option');
    opcao.value = p.valor;
    opcao.textContent = p.texto;
    selects.periodo.appendChild(opcao);
  });

  const aoFiltrar = () => { pagina = 1; desenharLista(); };
  campoBusca.addEventListener('input', aoFiltrar);
  Object.values(selects).forEach((s) => s.addEventListener('change', aoFiltrar));
  form.addEventListener('submit', (e) => e.preventDefault());
  botaoLimpar.addEventListener('click', () => {
    campoBusca.value = '';
    Object.values(selects).forEach((s) => { s.selectedIndex = 0; });
    aoFiltrar();
    campoBusca.focus();
  });
  botaoAtualizar.addEventListener('click', carregar);
  carregar();
}

const sessao = exigirLogin(['tecnico']);
if (sessao) iniciar();
