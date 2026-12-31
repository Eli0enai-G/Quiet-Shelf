import { lerOpfDoEpub } from "./epub.ts";

const caminho = process.argv[2];
if (caminho === undefined) {
  console.error("Uso: node src/lerOpf.ts caminho/do/livro.epub");
  process.exit(1);
}

let texto: string;
try {
  texto = lerOpfDoEpub(caminho);
} catch (erro) {
  console.error(`Não consegui abrir "${caminho}":`, erro instanceof Error ? erro.message : erro);
  process.exit(1);
}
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
function lerTag(texto: string, tag: string): string | undefined {
  const pedaco = textoEntre(texto, `<${tag}`, `/${tag}>`);
    if (pedaco === undefined) {
        return undefined;
    }
    else {
      return(textoEntre(pedaco, ">", "<"));
    }
}
console.log(lerTag(texto, "dc:title"));
console.log(lerTag(texto, "dc:creator"));
console.log(lerTag(texto, "dc:language"));
console.log(lerTag(texto, "dc:publisher"));