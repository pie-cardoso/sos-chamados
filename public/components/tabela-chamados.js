// COMPONENTE: TABELA DE CHAMADOS
// Recebe uma lista de chamados e devolve a tabela pronta (elemento do DOM).
// O título de cada linha é um link para a página de detalhes.
// Usamos textContent (e não innerHTML) para que textos digitados pelos usuários
// nunca sejam interpretados como HTML.
//
// Opções:
//   hrefBase           página aberta ao clicar (detalhes do funcionário ou atendimento do técnico)
//   mostrarPrioridade  inclui a coluna de prioridade (usada pelo técnico)

import { formatarData, formatarCodigo } from '/scripts/formatacao.js';
import { criarSeloStatus, criarSeloPrioridade } from '/components/selo.js';

function criar(tag, classe, texto) {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

export function criarTabelaChamados(chamados, { hrefBase = '/pages/detalhe-demanda.html', mostrarPrioridade = false } = {}) {
  const tabela = criar('table', 'tabela');
  tabela.appendChild(criar('caption', 'so-leitor', 'Lista de chamados registrados'));

  const colunas = ['Solicitação', 'Laboratório'];
  if (mostrarPrioridade) colunas.push('Prioridade');
  colunas.push('Status', 'Abertura');

  const cabecalho = tabela.createTHead().insertRow();
  colunas.forEach((titulo) => {
    const th = criar('th', null, titulo);
    th.scope = 'col';
    cabecalho.appendChild(th);
  });

  const corpo = tabela.createTBody();
  chamados.forEach((c) => {
    const linha = corpo.insertRow();
    const codigo = formatarCodigo(c.id);

    const celulaSolicitacao = linha.insertCell();
    celulaSolicitacao.dataset.rotulo = 'Solicitação';
    const titulo = criar('span', 'tabela__titulo');
    const link = criar('a', 'tabela__link', c.titulo);
    link.href = `${hrefBase}?id=${encodeURIComponent(c.id)}`;
    // Texto extra só para leitores de tela: diferencia chamados com o mesmo título.
    link.appendChild(criar('span', 'so-leitor', ` (${codigo})`));
    titulo.appendChild(link);
    celulaSolicitacao.appendChild(titulo);
    celulaSolicitacao.appendChild(criar('span', 'tabela__codigo', `${codigo} · ${c.categoria} · Computador ${c.computador}`));

    const celulaLab = linha.insertCell();
    celulaLab.dataset.rotulo = 'Laboratório';
    celulaLab.textContent = c.laboratorio;

    if (mostrarPrioridade) {
      const celulaPrioridade = linha.insertCell();
      celulaPrioridade.dataset.rotulo = 'Prioridade';
      celulaPrioridade.appendChild(criarSeloPrioridade(c.prioridade));
    }

    const celulaStatus = linha.insertCell();
    celulaStatus.dataset.rotulo = 'Status';
    celulaStatus.appendChild(criarSeloStatus(c.status));

    const celulaData = linha.insertCell();
    celulaData.dataset.rotulo = 'Abertura';
    celulaData.textContent = formatarData(c.criadoEm);
  });

  const envoltorio = criar('div', 'tabela-envoltorio');
  envoltorio.appendChild(tabela);
  return envoltorio;
}
