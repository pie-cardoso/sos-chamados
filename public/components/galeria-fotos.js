// COMPONENTE: GALERIA DE FOTOS
// Mostra miniaturas. Ao clicar (ou Enter) a foto abre ampliada em um <dialog>,
// que já fecha com Esc e prende o foco enquanto está aberto.

function criar(tag, classe, texto) {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

// fotos: [{ nome, dados }]
export function criarGaleria(fotos) {
  const galeria = criar('div', 'galeria');

  const dialogo = criar('dialog', 'galeria__dialogo');
  dialogo.setAttribute('aria-label', 'Foto ampliada');
  const ampliada = criar('img', 'galeria__ampliada');
  const fechar = criar('button', 'botao botao--secundario', 'Fechar');
  fechar.type = 'button';
  fechar.addEventListener('click', () => dialogo.close());
  dialogo.appendChild(ampliada);
  dialogo.appendChild(fechar);
  // Clicar fora da imagem também fecha.
  dialogo.addEventListener('click', (e) => { if (e.target === dialogo) dialogo.close(); });
  galeria.appendChild(dialogo);

  fotos.forEach((foto, i) => {
    const descricao = `Foto ${i + 1} de ${fotos.length}: ${foto.nome}`;
    const botao = criar('button', 'galeria__miniatura');
    botao.type = 'button';
    botao.setAttribute('aria-label', `Ampliar ${descricao}`);
    const imagem = criar('img');
    imagem.src = foto.dados;
    imagem.alt = descricao;
    botao.appendChild(imagem);
    botao.addEventListener('click', () => {
      ampliada.src = foto.dados;
      ampliada.alt = descricao;
      dialogo.showModal();
    });
    galeria.appendChild(botao);
  });
  return galeria;
}
