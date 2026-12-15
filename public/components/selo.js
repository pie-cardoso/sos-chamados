// COMPONENTE: SELOS (etiquetas) DE STATUS E PRIORIDADE
// Sempre trazem o texto, não só a cor (acessível para quem não distingue cores).

const CLASSE_STATUS = {
  Pendente: 'selo--pendente',
  'Em andamento': 'selo--andamento',
  Concluída: 'selo--concluida',
};

function criarSelo(texto, classe) {
  const span = document.createElement('span');
  span.className = `selo ${classe}`;
  span.textContent = texto;
  return span;
}

export function criarSeloStatus(status) {
  return criarSelo(status, CLASSE_STATUS[status] || 'selo--neutro');
}

// Só a prioridade "Alta" ganha destaque; Média e Baixa ficam discretas.
export function criarSeloPrioridade(prioridade) {
  return criarSelo(prioridade, prioridade === 'Alta' ? 'selo--alta' : 'selo--neutro');
}
