// COMPONENTE: TABELA DO HISTÓRICO DE ATENDIMENTOS
// Mostra chamados concluídos: solicitação, responsável, solução registrada e data de conclusão.

import { formatarData, formatarCodigo } from '/scripts/formatacao.js';

function criar(tag, classe, texto) {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

export function criarTabelaHistorico(chamados) {
  const tabela = criar('table', 'tabela');
  tabela.appendChild(criar('caption', 'so-leitor', 'Demandas concluídas'));

  const cabecalho = tabela.createTHead().insertRow();
  ['Solicitação', 'Responsável', 'Solução registrada', 'Conclusão'].forEach((titulo) => {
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
    link.href = `/pages/atendimento.html?id=${encodeURIComponent(c.id)}`;
    link.appendChild(criar('span', 'so-leitor', ` (${codigo})`));
    titulo.appendChild(link);
    celulaSolicitacao.appendChild(titulo);
    celulaSolicitacao.appendChild(criar('span', 'tabela__codigo', `${codigo} · ${c.categoria}`));

    const celulaResponsavel = linha.insertCell();
    celulaResponsavel.dataset.rotulo = 'Responsável';
    celulaResponsavel.textContent = c.tecnico ? c.tecnico.nome : 'Não atribuído';

    const celulaSolucao = linha.insertCell();
    celulaSolucao.dataset.rotulo = 'Solução';
    celulaSolucao.appendChild(criar('span', 'tabela__solucao', c.solucao));

    const celulaData = linha.insertCell();
    celulaData.dataset.rotulo = 'Conclusão';
    celulaData.textContent = formatarData(c.concluidoEm);
  });

  const envoltorio = criar('div', 'tabela-envoltorio');
  envoltorio.appendChild(tabela);
  return envoltorio;
}
