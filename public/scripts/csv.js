// EXPORTAÇÃO PARA CSV
// Gera um arquivo que abre direto no Excel em português:
//   - separador ";" (o Excel brasileiro usa ponto e vírgula)
//   - BOM no início, para os acentos aparecerem certo
//   - campos com aspas, ";" ou quebra de linha ficam entre aspas
//   - texto que começa com = + - @ ganha um apóstrofo na frente, para o Excel
//     não executar como fórmula (proteção contra "injeção de fórmula")

const SEPARADOR = ';';

function escapar(valor) {
  let texto = valor === null || valor === undefined ? '' : String(valor);
  if (/^[=+\-@\t\r]/.test(texto)) texto = `'${texto}`;
  if (/[";\r\n]/.test(texto)) texto = `"${texto.replace(/"/g, '""')}"`;
  return texto;
}

// linhas: lista de listas, ex.: [['Código', 'Título'], ['SOS-0001', 'Projetor']]
export function gerarCsv(linhas) {
  return '\uFEFF' + linhas.map((linha) => linha.map(escapar).join(SEPARADOR)).join('\r\n') + '\r\n';
}

// Faz o navegador baixar o arquivo (sem precisar do servidor).
export function baixarArquivo(nomeDoArquivo, conteudo) {
  const blob = new Blob([conteudo], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = nomeDoArquivo;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
