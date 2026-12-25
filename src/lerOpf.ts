import { readFileSync } from "node:fs";

const caminho = "livros/Copia -Helena - Machado de Assis/OEBPS/content.opf";
const texto = readFileSync(caminho, "utf-8");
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