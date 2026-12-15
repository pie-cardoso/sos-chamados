// COMPONENTE: ESTADOS DA TELA (carregando, erro, vazio)
// Cada função limpa a área indicada e desenha o estado correspondente.
// Usado por Início, Minhas demandas e Detalhes.

function criar(tag, classe, texto) {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

export function mostrarCarregando(area, texto = 'Carregando…') {
  area.innerHTML = '';
  const caixa = criar('div', 'estado');
  caixa.setAttribute('role', 'status');
  caixa.appendChild(criar('span', 'spinner'));
  caixa.appendChild(criar('p', null, texto));
  area.appendChild(caixa);
}

// aoTentarNovamente: função chamada ao clicar no botão "Tentar novamente".
export function mostrarErro(area, titulo, mensagem, aoTentarNovamente) {
  area.innerHTML = '';
  const caixa = criar('div', 'estado estado--erro');
  caixa.setAttribute('role', 'alert');
  caixa.appendChild(criar('p', 'estado__titulo', titulo));
  caixa.appendChild(criar('p', null, mensagem));
  if (aoTentarNovamente) {
    const botao = criar('button', 'botao botao--secundario', 'Tentar novamente');
    botao.type = 'button';
    botao.addEventListener('click', aoTentarNovamente);
    caixa.appendChild(botao);
  }
  area.appendChild(caixa);
}

// link (opcional): { texto, href } para uma ação de saída, como "Registrar o primeiro chamado".
export function mostrarVazio(area, titulo, texto, link) {
  area.innerHTML = '';
  const caixa = criar('div', 'estado');
  caixa.appendChild(criar('p', 'estado__titulo', titulo));
  caixa.appendChild(criar('p', null, texto));
  if (link) {
    const a = criar('a', 'botao botao--primario', link.texto);
    a.href = link.href;
    caixa.appendChild(a);
  }
  area.appendChild(caixa);
}
