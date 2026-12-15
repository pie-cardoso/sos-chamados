// PÁGINA: MINHAS DEMANDAS (funcionário)
// Busca os chamados no servidor e mostra UM destes estados:
// carregando, erro, lista vazia, "nada encontrado nos filtros" ou tabela.
// Busca, filtro de status e "só os meus" acontecem no navegador, sobre a lista já baixada.

import { exigirLogin } from '/services/sessao.js';
import { renderMenu } from '/components/menu.js';
import { mostrarCarregando, mostrarErro, mostrarVazio } from '/components/estados.js';
import { criarTabelaChamados } from '/components/tabela-chamados.js';
import { listarChamados } from '/services/chamados.service.js';
import { fatiar, criarPaginacao, totalDePaginas } from '/components/paginacao.js';
import { filtrarChamados } from '/scripts/filtros.js';
import { STATUS, preencherSelect } from '/scripts/constantes.js';

const area = document.getElementById('area-estado');
const contagem = document.getElementById('contagem');
const botaoAtualizar = document.getElementById('botao-atualizar');
const formFiltros = document.getElementById('form-filtros');
const campoBusca = document.getElementById('busca');
const selectStatus = document.getElementById('filtro-status');
const soMeus = document.getElementById('so-meus');
const botaoLimpar = document.getElementById('botao-limpar');

let usuarioId = null;
let todos = []; // todos os chamados recebidos do servidor
let carregado = false; // só desenhamos a lista depois da primeira resposta
let pagina = 1;

function plural(n, singular, pluralTexto) {
  return `${n} ${n === 1 ? singular : pluralTexto}`;
}

function desenharLista() {
  if (!carregado) return;
  const filtrando = campoBusca.value.trim() !== '' || selectStatus.value !== '' || soMeus.checked;
  botaoLimpar.disabled = !filtrando;

  if (todos.length === 0) {
    contagem.textContent = '0 demandas encontradas';
    mostrarVazio(area, 'Nenhum chamado registrado ainda', 'Quando alguém registrar um problema, ele aparecerá aqui.', {
      texto: 'Registrar o primeiro chamado',
      href: '/pages/nova-demanda.html',
    });
    return;
  }

  const resultado = filtrarChamados(todos, {
    busca: campoBusca.value,
    status: selectStatus.value,
    solicitanteId: soMeus.checked ? usuarioId : null,
  });

  contagem.textContent = filtrando
    ? `${resultado.length} de ${plural(todos.length, 'demanda', 'demandas')}`
    : plural(resultado.length, 'demanda encontrada', 'demandas encontradas');

  if (resultado.length === 0) {
    mostrarVazio(area, 'Nenhum chamado corresponde aos filtros', 'Tente outros termos ou limpe os filtros para ver todos os chamados.');
    return;
  }
  pagina = Math.min(pagina, totalDePaginas(resultado.length));
  area.innerHTML = '';
  area.appendChild(criarTabelaChamados(fatiar(resultado, pagina)));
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

function iniciar(sessao) {
  usuarioId = sessao.usuario.id;
  renderMenu('minhas-demandas');
  preencherSelect(selectStatus, STATUS, 'Todos os status');

  const aoFiltrar = () => { pagina = 1; desenharLista(); };
  campoBusca.addEventListener('input', aoFiltrar);
  selectStatus.addEventListener('change', aoFiltrar);
  soMeus.addEventListener('change', aoFiltrar);
  formFiltros.addEventListener('submit', (e) => e.preventDefault()); // Enter não recarrega a página
  botaoLimpar.addEventListener('click', () => {
    campoBusca.value = '';
    selectStatus.value = '';
    soMeus.checked = false;
    aoFiltrar();
    campoBusca.focus();
  });
  botaoAtualizar.addEventListener('click', carregar);
  carregar();
}

const sessao = exigirLogin(['funcionario']);
if (sessao) iniciar(sessao);
