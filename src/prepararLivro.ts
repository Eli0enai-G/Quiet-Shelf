// Lê um .epub e grava web/gerado/livro.js, o arquivo que a tela de leitura abre.
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { abrirEpub } from "./epub.ts";
import { montarLivro } from "./livro.ts";

const caminho = process.argv[2];
if (caminho === undefined) {
  console.error('Uso: npm run ler -- "caminho/do/livro.epub"');
  process.exit(1);
}

try {
  const livro = montarLivro(abrirEpub(caminho));
  const pasta = new URL("../web/gerado/", import.meta.url);
  mkdirSync(pasta, { recursive: true });
  writeFileSync(new URL("livro.js", pasta), `const livro = ${JSON.stringify(livro)};\n`);

  console.log(`"${livro.titulo}" está pronto, com ${livro.capitulos.length} capítulos.`);
  console.log(`Abra no navegador: ${fileURLToPath(new URL("../web/index.html", import.meta.url))}`);
} catch (erro) {
  console.error(`Não consegui preparar "${caminho}":`, erro instanceof Error ? erro.message : erro);
  process.exit(1);
}
