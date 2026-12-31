import { readFileSync } from "node:fs";
import { unzipSync } from "fflate";

const CAMINHO_CONTAINER = "META-INF/container.xml"
// todo epub tem esse caminho que diz onde está o opf

export function lerOpfDoEpub(caminhoEpub: string): string {
    const zip = readFileSync(caminhoEpub);
     const container = lerArquivoDoZip(zip, CAMINHO_CONTAINER);
  if (container === undefined) {
    throw new Error(`"${CAMINHO_CONTAINER}" não existe: o arquivo não parece ser um EPUB.`);
  }
    const caminhoOpf = acharCaminhoOpf(container);
    if (caminhoOpf === undefined) {
    throw new Error(`"${CAMINHO_CONTAINER}" não diz onde está o OPF.`);
    }
    const opf = lerArquivoDoZip(zip, caminhoOpf);
    if (opf === undefined) {
    throw new Error(`O OPF "${caminhoOpf}" não existe dentro do EPUB.`);
    }
    return opf;
}

//Descompacta so o arquivo pedido, na memoria, sem gravar nada no disco.
function lerArquivoDoZip(zip: Uint8Array, nome: string): string | undefined {
  const arquivos = unzipSync(zip, { filter: (arquivo) => arquivo.name === nome });
  const bytes = arquivos[nome];
  if (bytes === undefined) {
    return undefined;
  }
  return new TextDecoder("utf-8").decode(bytes);
}
function acharCaminhoOpf(container: string): string | undefined {
  const achado = container.match(/<rootfile\s[^>]*?full-path\s*=\s*["']([^"']+)["']/);
  return achado?.[1];
}