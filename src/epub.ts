import { readFileSync } from "node:fs";
import { unzipSync } from "fflate";

const CAMINHO_CONTAINER = "META-INF/container.xml";
// todo epub tem esse caminho que diz onde está o opf

// O livro descompactado na memória. "arquivos" funciona como um std::map<caminho, bytes>.
export interface Epub {
  caminhoOpf: string;
  arquivos: Record<string, Uint8Array>;
}

export function abrirEpub(caminhoEpub: string): Epub {
  const arquivos = unzipSync(readFileSync(caminhoEpub));

  const container = lerTexto(arquivos, CAMINHO_CONTAINER);
  if (container === undefined) {
    throw new Error(`"${CAMINHO_CONTAINER}" não existe: o arquivo não parece ser um EPUB.`);
  }
  const caminhoOpf = acharCaminhoOpf(container);
  if (caminhoOpf === undefined) {
    throw new Error(`"${CAMINHO_CONTAINER}" não diz onde está o OPF.`);
  }
  return { caminhoOpf, arquivos };
}

export function lerOpf(epub: Epub): string {
  const opf = lerTexto(epub.arquivos, epub.caminhoOpf);
  if (opf === undefined) {
    throw new Error(`O OPF "${epub.caminhoOpf}" não existe dentro do EPUB.`);
  }
  return opf;
}

// Transforma os bytes de um arquivo do livro em texto.
export function lerTexto(arquivos: Record<string, Uint8Array>, nome: string): string | undefined {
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
