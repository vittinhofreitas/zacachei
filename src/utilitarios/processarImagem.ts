/**
 * Utilitário didático para redimensionar fotos enviadas pelo celular ou computador
 * antes de salvá-las no localStorage.
 *
 * Por que fazemos isso?
 * Fotos tiradas pela câmera de um celular costumam ter entre 3 MB e 8 MB,
 * o que estouraria rapidamente o limite de armazenamento do localStorage (~5 MB).
 * Ao reduzir a imagem para até 640px e comprimir em JPEG, ela passa a ocupar
 * apenas ~40 KB a 90 KB mantendo ótima nitidez na tela.
 */
export function redimensionarImagemParaBase64(
  arquivoImagem: File,
  larguraMaxima = 640,
  qualidadeJpeg = 0.72
): Promise<string> {
  return new Promise((resolver, rejeitar) => {
    if (!arquivoImagem.type.startsWith('image/')) {
      rejeitar(new Error('Selecione um arquivo de imagem válido (JPG, PNG ou WebP).'));
      return;
    }

    const leitorDeArquivo = new FileReader();

    leitorDeArquivo.onerror = () => {
      rejeitar(new Error('Não foi possível ler a imagem selecionada.'));
    };

    leitorDeArquivo.onload = () => {
      const imagemOriginal = new Image();

      imagemOriginal.onerror = () => {
        rejeitar(new Error('Não foi possível carregar a pré-visualização da foto.'));
      };

      imagemOriginal.onload = () => {
        // Calcula novas dimensões preservando a proporção original da foto
        let larguraFinal = imagemOriginal.width;
        let alturaFinal = imagemOriginal.height;

        if (larguraFinal > larguraMaxima || alturaFinal > larguraMaxima) {
          if (larguraFinal >= alturaFinal) {
            alturaFinal = Math.round((alturaFinal * larguraMaxima) / larguraFinal);
            larguraFinal = larguraMaxima;
          } else {
            larguraFinal = Math.round((larguraFinal * larguraMaxima) / alturaFinal);
            alturaFinal = larguraMaxima;
          }
        }

        // Desenha a imagem reduzida em um elemento <canvas> invisível
        const telaDesenho = document.createElement('canvas');
        telaDesenho.width = larguraFinal;
        telaDesenho.height = alturaFinal;

        const contexto = telaDesenho.getContext('2d');
        if (!contexto) {
          rejeitar(new Error('Seu navegador não suportou o redimensionamento da foto.'));
          return;
        }

        // Preenche fundo branco para evitar transparência preta em PNGs convertidos para JPEG
        contexto.fillStyle = '#FFFFFF';
        contexto.fillRect(0, 0, larguraFinal, alturaFinal);
        contexto.drawImage(imagemOriginal, 0, 0, larguraFinal, alturaFinal);

        const base64Comprimido = telaDesenho.toDataURL('image/jpeg', qualidadeJpeg);
        resolver(base64Comprimido);
      };

      imagemOriginal.src = String(leitorDeArquivo.result);
    };

    leitorDeArquivo.readAsDataURL(arquivoImagem);
  });
}
