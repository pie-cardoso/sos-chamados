// VALORES FIXOS DO SISTEMA
// Listas usadas pela validação do servidor.
// (Se mudar algo aqui, mude também em public/scripts/constantes.js.)

module.exports = {
  STATUS: ['Pendente', 'Em andamento', 'Concluída'],
  PRIORIDADES: ['Baixa', 'Média', 'Alta'],
  CATEGORIAS: ['Audiovisual', 'Climatização', 'Informática', 'Elétrica', 'Hidráulica'],
  // Fotos: o navegador reduz as imagens antes de enviar; o servidor só confere os limites.
  FOTOS: { MAXIMO: 5, TAMANHO_MAXIMO_TEXTO: 1500000, MAXIMO_NOME: 100 },
  PERFIS: { funcionario: 'Funcionário', tecnico: 'Técnico' },
};
