import { abrirEpub, lerOpf } from "./epub.ts";
import { lerManifest, lerSpine } from "./estrutura.ts";
import { lerTag } from "./metadados.ts";
import { ordenarCapitulos } from "./ordem.ts";

const caminho = process.argv[2];
if (caminho === undefined) {
  console.error("Uso: node src/lerOpf.ts caminho/do/livro.epub");
  process.exit(1);
}

let texto: string;
try {
  texto = lerOpf(abrirEpub(caminho));
} catch (erro) {
  console.error(`Não consegui abrir "${caminho}":`, erro instanceof Error ? erro.message : erro);
  process.exit(1);
}

console.log(lerTag(texto, "dc:title"));
console.log(lerTag(texto, "dc:creator"));
console.log(lerTag(texto, "dc:language"));
console.log(lerTag(texto, "dc:publisher"));

try {
  const capitulos = ordenarCapitulos(lerManifest(texto), lerSpine(texto));
  console.log("Capítulos na ordem de leitura:");
  for (const [indice, href] of capitulos.entries()) {
    console.log(`${indice + 1}. ${href}`);
  }
} catch (erro) {
  console.error("Não consegui ler os capítulos:", erro instanceof Error ? erro.message : erro);
  process.exit(1);
}
