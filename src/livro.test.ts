import assert from "node:assert/strict";
import { test } from "node:test";
import type { Epub } from "./epub.ts";
import { montarLivro, resolverCaminho } from "./livro.ts";

// Monta um EPUB pequeno na memória, sem precisar de um arquivo de verdade.
function epubDeTeste(extras: Record<string, string> = {}): Epub {
  const textos: Record<string, string> = {
    "OEBPS/content.opf": `<package><metadata>
      <dc:identifier>id-1</dc:identifier><dc:title>Helena &amp; Est&#225;cio</dc:title>
      <dc:creator>Machado de Assis</dc:creator><dc:language>pt-BR</dc:language></metadata>
      <manifest><item id="c10" href="Text/cap%2010.html"/><item id="c2" href="Text/cap2.html"/></manifest>
      <spine><itemref idref="c2"/><itemref idref="c10"/></spine></package>`,
    "OEBPS/Text/cap2.html": "<p>dois</p>",
    "OEBPS/Text/cap 10.html": "<p>dez</p>",
    "OEBPS/Images/capa.JPG": "abc",
    ...extras,
  };
  const arquivos: Record<string, Uint8Array> = {};
  for (const [nome, texto] of Object.entries(textos)) {
    arquivos[nome] = new TextEncoder().encode(texto);
  }
  return { caminhoOpf: "OEBPS/content.opf", arquivos };
}

test("os capítulos saem na ordem do spine, com o texto", () => {
  const livro = montarLivro(epubDeTeste());
  assert.deepEqual(livro.capitulos, [
    { caminho: "OEBPS/Text/cap2.html", html: "<p>dois</p>" },
    { caminho: "OEBPS/Text/cap 10.html", html: "<p>dez</p>" },
  ]);
});

test("o título troca &amp; e &#225; pelos caracteres certos", () => {
  assert.equal(montarLivro(epubDeTeste()).titulo, "Helena & Estácio");
});

test("as imagens viram texto", () => {
  assert.deepEqual(montarLivro(epubDeTeste()).imagens, {
    "OEBPS/Images/capa.JPG": "data:image/jpeg;base64,YWJj",
  });
});

test("resolve caminhos com ../ e com espaços", () => {
  assert.equal(resolverCaminho("a b/Text/1.html", "../Images/x.png"), "a b/Images/x.png");
  assert.equal(resolverCaminho("content.opf", "1.html#parte"), "1.html");
});

test("um livro com proteção contra cópia dá um erro claro", () => {
  const epub = epubDeTeste({
    "META-INF/encryption.xml": '<CipherReference URI="OEBPS/Text/cap2.html"/>',
  });
  assert.throws(() => montarLivro(epub), /DRM/);
});
