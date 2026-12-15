// PÁGINA: HISTÓRICO DE ATENDIMENTOS (técnico)
// Lista as demandas concluídas, com busca, filtro por mês de conclusão, paginação
// e exportação do resultado para um arquivo CSV.

import { exigirLogin } from '/services/sessao.js';
import { renderMenu } from '/components/menu.js';
import { mostrarCarregando, mostrarErro, mostrarVazio } from '/components/estados.js';
import { criarTabelaHistorico } from '/components/tabela-historico.js';
import { fatiar, criarPaginacao, totalDePaginas } from '/components/paginacao.js';
import { listarChamados } from '/services/chamados.service.js';
import { normalizar } from '/scripts/filtros.js';
import { formatarCodigo, formatarData, chaveMes, rotuloMesLongo } from '/scripts/formatacao.js';
import { gerarCsv, baixarArquivo } from '/scripts/csv.js';

const area = document.getElementById('area-estado');
const contagem = document.getElementById('contagem');
const aviso = document.getElementById('aviso-exportacao');
const botaoAtualizar = document.getElementById('botao-atualizar');
const form = document.getElementById('form-filtros');
const campoBusca = document.getElementById('busca');
const selectMes = document.getElementById('filtro-mes');
const botaoLimpar = document.getElementById('botao-limpar');
const botaoExportar = document.getElementById('botao-exportar');

let concluidos = []; // chamados concluídos, do mais recente para o mais antigo
let carregado = false;
let pagina = 1;

function plural(n, singular, pluralTexto) {
  return `${n} ${n === 1 ? singular : pluralTexto}`;
}

function filtrar() {
  const termo = normalizar(campoBusca.value.trim());
  const mes = selectMes.value;
  return concluidos.filter((c) => {
    if (mes && chaveMes(c.concluidoEm) !== mes) return false;
    if (!termo) return true;
    const texto = normalizar(`${formatarCodigo(c.id)} ${c.titulo} ${c.categoria} ${c.solucao} ${c.tecnico ? c.tecnico.nome : ''}`);
    return texto.includes(termo);
  });
}

// Monta as opções do select com os meses em que houve conclusões (mantém a escolha atual).
function preencherMeses() {
  const atual = selectMes.value;
  const meses = [...new Set(concluidos.map((c) => chaveMes(c.concluidoEm)))].sort().reverse();
  selectMes.innerHTML = '';
  const todos = document.createElement('option');
  todos.value = '';
  todos.textContent = 'Todos os meses';
  selectMes.appendChild(todos);
  meses.forEach((chave) => {
    const opcao = document.createElement('option');
    opcao.value = chave;
    opcao.textContent = rotuloMesLongo(chave);
    selectMes.appendChild(opcao);
  });
  selectMes.value = meses.includes(atual) ? atual : '';
}

function desenhar() {
  if (!carregado) return;
  const filtrando = campoBusca.value.trim() !== '' || selectMes.value !== '';
  botaoLimpar.disabled = !filtrando;

  if (concluidos.length === 0) {
    contagem.textContent = '0 demandas concluídas';
    botaoExportar.disabled = true;
    mostrarVazio(area, 'Nenhuma demanda concluída ainda', 'Quando um atendimento for concluído, a solução registrada aparecerá aqui.');
    return;
  }

  const resultado = filtrar();
  botaoExportar.disabled = resultado.length === 0;
  contagem.textContent = filtrando
    ? `${resultado.length} de ${plural(concluidos.length, 'demanda concluída', 'demandas concluídas')}`
    : plural(resultado.length, 'demanda concluída', 'demandas concluídas');

  if (resultado.length === 0) {
    mostrarVazio(area, 'Nenhum resultado encontrado', 'Tente outro termo ou outro mês, ou limpe os filtros.');
    return;
  }

  pagina = Math.min(pagina, totalDePaginas(resultado.length));
  area.innerHTML = '';
  area.appendChild(criarTabelaHistorico(fatiar(resultado, pagina)));
  const nav = criarPaginacao({
    total: resultado.length,
    pagina,
    substantivo: 'demandas concluídas',
    aoMudar: (nova) => { pagina = nova; desenhar(); },
  });
  if (nav) area.appendChild(nav);
}

function exportar() {
  const resultado = filtrar();
  if (resultado.length === 0) return;

  const linhas = [['Código', 'Título', 'Categoria', 'Laboratório', 'Computador', 'Solicitante', 'Responsável', 'Solução', 'Abertura', 'Conclusão']];
  resultado.forEach((c) => {
    linhas.push([
      formatarCodigo(c.id), c.titulo, c.categoria, c.laboratorio, c.computador,
      c.solicitante ? c.solicitante.nome : '', c.tecnico ? c.tecnico.nome : '',
      c.solucao, formatarData(c.criadoEm), formatarData(c.concluidoEm),
    ]);
  });

  const hoje = new Date();
  const data = `${chaveMes(hoje)}-${String(hoje.getDate()).padStart(2, '0')}`;
  baixarArquivo(`historico-atendimentos-${data}.csv`, gerarCsv(linhas));
  aviso.textContent = `Arquivo exportado com ${plural(resultado.length, 'demanda', 'demandas')}.`;
}

async function carregar() {
  botaoAtualizar.disabled = true;
  carregado = false;
  contagem.textContent = '';
  aviso.textContent = '';
  mostrarCarregando(area, 'Carregando histórico…');
  try {
    const todos = await listarChamados();
    concluidos = todos
      .filter((c) => c.status === 'Concluída' && c.concluidoEm)
      .sort((a, b) => new Date(b.concluidoEm) - new Date(a.concluidoEm));
    preencherMeses();
    carregado = true;
    desenhar();
  } catch (erro) {
    mostrarErro(area, 'Não foi possível carregar o histórico', erro.message, carregar);
  } finally {
    botaoAtualizar.disabled = false;
  }
}

function iniciar() {
  renderMenu('historico');
  const aoFiltrar = () => { pagina = 1; aviso.textContent = ''; desenhar(); };
  campoBusca.addEventListener('input', aoFiltrar);
  selectMes.addEventListener('change', aoFiltrar);
  form.addEventListener('submit', (e) => e.preventDefault());
  botaoLimpar.addEventListener('click', () => {
    campoBusca.value = '';
    selectMes.value = '';
    aoFiltrar();
    campoBusca.focus();
  });
  botaoExportar.addEventListener('click', exportar);
  botaoAtualizar.addEventListener('click', carregar);
  carregar();
}

const sessao = exigirLogin(['tecnico']);
if (sessao) iniciar();
