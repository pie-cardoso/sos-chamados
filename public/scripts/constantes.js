// LISTAS FIXAS DO SISTEMA (usadas em formulários e filtros)
// Se mudar algo aqui, mude também em server/config/constantes.js
// (o servidor valida contra a lista dele).

// Altere para os laboratórios reais da sua instituição.
export const LABORATORIOS = ['Laboratório 1', 'Laboratório 2', 'Laboratório 3', 'Laboratório 4'];

export const CATEGORIAS = ['Audiovisual', 'Climatização', 'Informática', 'Elétrica', 'Hidráulica'];
export const STATUS = ['Pendente', 'Em andamento', 'Concluída'];
export const PRIORIDADES = ['Baixa', 'Média', 'Alta'];

export const PERIODOS = [
  { valor: 'todo', texto: 'Todo o período' },
  { valor: 'hoje', texto: 'Hoje' },
  { valor: '7', texto: 'Últimos 7 dias' },
  { valor: '30', texto: 'Últimos 30 dias' },
];

// Preenche um <select> com opções (texto = valor). "textoVazio" cria a 1ª opção sem valor.
export function preencherSelect(select, valores, textoVazio) {
  if (textoVazio !== undefined) {
    const vazia = document.createElement('option');
    vazia.value = '';
    vazia.textContent = textoVazio;
    select.appendChild(vazia);
  }
  valores.forEach((valor) => {
    const opcao = document.createElement('option');
    opcao.value = valor;
    opcao.textContent = valor;
    select.appendChild(opcao);
  });
}
