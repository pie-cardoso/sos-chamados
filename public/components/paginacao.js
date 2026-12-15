// COMPONENTE: PAGINAÇÃO
// Divide listas grandes em páginas. Duas funções:
//   fatiar(lista, pagina, tamanho)  -> só os itens da página pedida
//   criarPaginacao({...})           -> a barra "Mostrando 1–10 de 25  [Anterior] 1 2 3 [Próxima]"
// A barra não aparece quando tudo cabe em uma página.

export const TAMANHO_PAGINA = 10;

export function totalDePaginas(total, tamanho = TAMANHO_PAGINA) {
  return Math.max(1, Math.ceil(total / tamanho));
}

export function fatiar(lista, pagina, tamanho = TAMANHO_PAGINA) {
  const inicio = (pagina - 1) * tamanho;
  return lista.slice(inicio, inicio + tamanho);
}

function botao(texto, { rotulo, desativado = false, atual = false, aoClicar } = {}) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'paginacao__botao';
  b.textContent = texto;
  if (rotulo) b.setAttribute('aria-label', rotulo);
  if (atual) b.setAttribute('aria-current', 'page');
  b.disabled = desativado;
  if (aoClicar) b.addEventListener('click', aoClicar);
  return b;
}

// Quais números mostrar: primeira, última, a atual e as vizinhas; o resto vira "…".
function numerosVisiveis(pagina, ultima) {
  const visiveis = new Set([1, ultima, pagina - 1, pagina, pagina + 1]);
  const ordenados = [...visiveis].filter((n) => n >= 1 && n <= ultima).sort((a, b) => a - b);
  const saida = [];
  ordenados.forEach((n, i) => {
    if (i > 0 && n - ordenados[i - 1] > 1) saida.push('…');
    saida.push(n);
  });
  return saida;
}

// aoMudar(novaPagina): a página redesenha a lista. Depois disso devolvemos o foco
// ao botão da página atual, para quem usa teclado não "perder o lugar".
export function criarPaginacao({ total, pagina, tamanho = TAMANHO_PAGINA, aoMudar, substantivo = 'demandas' }) {
  const ultima = totalDePaginas(total, tamanho);
  if (total <= tamanho) return null;

  const mudar = (nova) => {
    aoMudar(nova);
    const atual = document.querySelector('.paginacao [aria-current="page"]');
    if (atual) atual.focus();
  };

  const nav = document.createElement('nav');
  nav.className = 'paginacao';
  nav.setAttribute('aria-label', 'Paginação');

  const inicio = (pagina - 1) * tamanho + 1;
  const fim = Math.min(pagina * tamanho, total);
  const resumo = document.createElement('p');
  resumo.className = 'ajuda';
  resumo.textContent = `Mostrando ${inicio}–${fim} de ${total} ${substantivo}`;
  nav.appendChild(resumo);

  const controles = document.createElement('div');
  controles.className = 'paginacao__controles';
  controles.appendChild(botao('Anterior', { desativado: pagina === 1, aoClicar: () => mudar(pagina - 1) }));
  numerosVisiveis(pagina, ultima).forEach((n) => {
    if (n === '…') {
      const reticencias = document.createElement('span');
      reticencias.className = 'paginacao__reticencias';
      reticencias.textContent = '…';
      controles.appendChild(reticencias);
    } else {
      controles.appendChild(botao(String(n), { rotulo: `Página ${n}`, atual: n === pagina, aoClicar: () => mudar(n) }));
    }
  });
  controles.appendChild(botao('Próxima', { desativado: pagina === ultima, aoClicar: () => mudar(pagina + 1) }));
  nav.appendChild(controles);
  return nav;
}
