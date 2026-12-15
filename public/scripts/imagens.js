// REDUÇÃO DE IMAGENS ANTES DO ENVIO
// Uma foto de celular pode ter vários MB. Para não pesar na rede nem na memória
// do servidor, desenhamos a imagem em um <canvas> menor e a convertemos em JPEG.

export const MAX_FOTOS = 5;
export const MAX_BYTES = 10 * 1024 * 1024; // 10 MB por arquivo (limite do protótipo)
const MAIOR_LADO = 1280; // pixels
const QUALIDADE = 0.8;

// Devolve { nome, dados } onde "dados" é a imagem em texto (data URL).
export async function reduzirImagem(arquivo) {
  const imagem = await createImageBitmap(arquivo);
  const escala = Math.min(1, MAIOR_LADO / Math.max(imagem.width, imagem.height));

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(imagem.width * escala));
  canvas.height = Math.max(1, Math.round(imagem.height * escala));

  const contexto = canvas.getContext('2d');
  contexto.fillStyle = '#ffffff'; // PNG transparente fica com fundo branco no JPEG
  contexto.fillRect(0, 0, canvas.width, canvas.height);
  contexto.drawImage(imagem, 0, 0, canvas.width, canvas.height);
  if (imagem.close) imagem.close();

  return { nome: arquivo.name.slice(0, 100), dados: canvas.toDataURL('image/jpeg', QUALIDADE) };
}
