import { readFileSync } from "node:fs";

const caminho = "livros/Copia -Helena - Machado de Assis/OEBPS/content.opf";
const texto = readFileSync(caminho, "utf-8");
console.log(textoEntre(texto, "<dc:title>", "</dc:title>"));
const pedaco = textoEntre(texto, "<dc:creator", "/dc:creator>");
    if (pedaco !== undefined) {
    console.log(textoEntre(pedaco, ">", "<"));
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