// Leitura de tags simples do OPF, como <dc:title>Helena</dc:title>.

function textoEntre(texto: string, inicio: string, fim: string): string | undefined {
  const posicaoInicio = texto.indexOf(inicio);
  if (posicaoInicio === -1) {
    return undefined;
  }
  const posicaoConteudo = posicaoInicio + inicio.length;

  const posicaoFim = texto.indexOf(fim, posicaoConteudo);
  if (posicaoFim === -1) {
    return undefined;
  }
  return texto.slice(posicaoConteudo, posicaoFim);
}

export function lerTag(texto: string, tag: string): string | undefined {
  const pedaco = textoEntre(texto, `<${tag}`, `/${tag}>`);
  if (pedaco === undefined) {
    return undefined;
  }
  const conteudo = textoEntre(pedaco, ">", "<");
  return conteudo === undefined ? undefined : decodificar(conteudo).trim();
}

const ENTIDADES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

// O XML escreve "&" como "&amp;" e pode escrever "á" como "&#225;". Aqui desfazemos isso.
export function decodificar(texto: string): string {
  return texto.replace(/&(?:#(\d+)|#x([0-9a-f]+)|(\w+));/gi, (original, decimal, hexa, nome) => {
    if (nome !== undefined) {
      return ENTIDADES[nome] ?? original;
    }
    const codigo = decimal !== undefined ? parseInt(decimal, 10) : parseInt(hexa, 16);
    return codigo <= 0x10ffff ? String.fromCodePoint(codigo) : original;
  });
}
