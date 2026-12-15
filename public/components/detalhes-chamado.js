// COMPONENTE: PARTES DA TELA DE DETALHES
// Usado pelo funcionário (detalhe-demanda) e pelo técnico (atendimento):
//   - cartão com as informações do chamado
//   - cartão com a linha do tempo de atualizações

import { formatarData, formatarDataCompleta, formatarCodigo } from '/scripts/formatacao.js';
import { criarGaleria } from '/components/galeria-fotos.js';

function criar(tag, classe, texto) {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

// "valor" pode ser texto ou um elemento já montado (ex.: a galeria de fotos).
function adicionarItem(lista, rotulo, valor, larguraTotal = false) {
  const grupo = criar('div', larguraTotal ? 'detalhes__item detalhes__item--total' : 'detalhes__item');
  grupo.appendChild(criar('dt', null, rotulo));
  const dd = criar('dd');
  if (typeof valor === 'string') dd.textContent = valor;
  else dd.appendChild(valor);
  grupo.appendChild(dd);
  lista.appendChild(grupo);
}

// Atualiza o título da página, o subtítulo e o <title> da aba.
export function preencherCabecalho(chamado) {
  const codigo = formatarCodigo(chamado.id);
  document.getElementById('titulo').textContent = chamado.titulo;
  document.getElementById('subtitulo').textContent = `${codigo} · Aberta em ${formatarDataCompleta(chamado.criadoEm)}`;
  document.title = `${codigo} — SOS Chamados`;
}

export function criarCartaoInformacoes(chamado) {
  const cartao = criar('section', 'cartao');
  cartao.setAttribute('aria-labelledby', 'titulo-info');
  const h2 = criar('h2', null, 'Informações da demanda');
  h2.id = 'titulo-info';
  cartao.appendChild(h2);

  const lista = criar('dl', 'detalhes');
  adicionarItem(lista, 'Descrição do problema', chamado.descricao, true);
  adicionarItem(lista, 'Categoria', chamado.categoria);
  adicionarItem(lista, 'Laboratório', chamado.laboratorio);
  adicionarItem(lista, 'Identificação do computador', chamado.computador);
  const solicitante = chamado.solicitante ? `${chamado.solicitante.nome} · ${chamado.solicitante.setor}` : 'Não informado';
  adicionarItem(lista, 'Solicitante', solicitante);
  const fotos = chamado.fotos || [];
  adicionarItem(lista, 'Anexos', fotos.length > 0 ? criarGaleria(fotos) : 'Nenhum anexo enviado', true);
  cartao.appendChild(lista);
  return cartao;
}

// historico: lista de { em, texto, autor }. O mais recente aparece primeiro.
export function criarCartaoLinhaDoTempo(historico, titulo = 'Linha do tempo') {
  const cartao = criar('section', 'cartao');
  cartao.setAttribute('aria-labelledby', 'titulo-tempo');
  const h2 = criar('h2', null, titulo);
  h2.id = 'titulo-tempo';
  cartao.appendChild(h2);

  const lista = criar('ol', 'linha-tempo');
  [...historico].reverse().forEach((evento) => {
    const item = criar('li', 'linha-tempo__item');
    item.appendChild(criar('p', 'linha-tempo__titulo', evento.texto));
    item.appendChild(criar('p', 'linha-tempo__meta', `${evento.autor} · ${formatarData(evento.em)}`));
    lista.appendChild(item);
  });
  cartao.appendChild(lista);
  return cartao;
}
