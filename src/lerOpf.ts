import { readFileSync } from "node:fs";

const caminho = "livros/Copia -Helena - Machado de Assis/OEBPS/content.opf";
const conteudo = readFileSync(caminho, "utf-8");
console.log(conteudo);
// 1. leia o arquivo e guarde o texto em uma const
// 2. mostre o texto no terminal