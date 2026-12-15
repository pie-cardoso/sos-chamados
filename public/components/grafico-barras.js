// COMPONENTE: GRÁFICO DE BARRAS HORIZONTAIS
// Cada linha tem o rótulo, a barra e o valor em TEXTO, então o gráfico é
// totalmente legível por leitores de tela (a barra em si é só decoração).
//
// itens: [{ rotulo, valor, texto? }]   texto = como mostrar o valor (padrão: o próprio número)

function criar(tag, classe, texto) {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

export function criarGraficoBarras(itens, { textoSemDados = 'Sem dados para exibir.' } = {}) {
  const maximo = Math.max(0, ...itens.map((i) => i.valor));
  if (itens.length === 0 || maximo === 0) {
    return criar('p', 'vazio-simples', textoSemDados);
  }

  const lista = criar('ul', 'barras');
  itens.forEach((item) => {
    const linha = criar('li', 'barras__linha');
    linha.appendChild(criar('span', 'barras__rotulo', item.rotulo));

    const trilho = criar('span', 'barras__trilho');
    trilho.setAttribute('aria-hidden', 'true');
    const preenchimento = criar('span', 'barras__preenchimento');
    preenchimento.style.width = `${(item.valor / maximo) * 100}%`;
    trilho.appendChild(preenchimento);
    linha.appendChild(trilho);

    linha.appendChild(criar('strong', 'barras__valor', item.texto !== undefined ? item.texto : String(item.valor)));
    lista.appendChild(linha);
  });
  return lista;
}
