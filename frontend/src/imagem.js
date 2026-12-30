// Reduz a imagem a 256 px no navegador, para ocupar pouco na base de dados
export async function reduzirImagem(ficheiro) {
  const bitmap = await createImageBitmap(ficheiro).catch(() => {
    throw new Error('Não foi possível ler a imagem.');
  });
  const escala = Math.min(1, 256 / Math.max(bitmap.width, bitmap.height));
  const tela = document.createElement('canvas');
  tela.width = Math.max(1, Math.round(bitmap.width * escala));
  tela.height = Math.max(1, Math.round(bitmap.height * escala));
  tela.getContext('2d').drawImage(bitmap, 0, 0, tela.width, tela.height);
  return tela.toDataURL('image/png');
}
