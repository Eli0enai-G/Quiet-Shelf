// Um ".d.ts" lembra um ".h" do C++: só declara o que existe, sem criar nada.
// O valor de verdade está em gerado/livro.js, criado por src/prepararLivro.ts.

interface Capitulo {
  caminho: string;
  html: string;
}

interface Livro {
  chave: string;
  titulo: string;
  autor: string;
  idioma: string;
  capitulos: Capitulo[];
  imagens: Record<string, string>;
}

declare const livro: Livro;
