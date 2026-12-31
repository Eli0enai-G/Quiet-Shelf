import type { Epub } from "./epub.ts";
import { lerOpf, lerTexto } from "./epub.ts";
import { lerManifest, lerSpine } from "./estrutura.ts";
import { decodificar, lerTag } from "./metadados.ts";
import { ordenarCapitulos } from "./ordem.ts";

// O que a tela de leitura recebe. O mesmo formato está descrito em web/livro.d.ts.
export interface Livro {
  chave: string; // identifica o livro, para cada um ter o próprio marcador
  titulo: string;
  autor: string;
  idioma: string;
  capitulos: { caminho: string; html: string }[];
  imagens: Record<string, string>; // caminho dentro do EPUB -> imagem escrita como texto
}

const TIPOS_DE_IMAGEM: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  gif: "image/gif",
  webp: "image/webp",
  svg: "image/svg+xml",
};

export function montarLivro(epub: Epub): Livro {
  const opf = lerOpf(epub);
  const titulo = lerTag(opf, "dc:title") || "Livro sem título";

  const protegidos = lerTexto(epub.arquivos, "META-INF/encryption.xml") ?? "";
  const capitulos: Livro["capitulos"] = [];
  for (const href of ordenarCapitulos(lerManifest(opf), lerSpine(opf))) {
    const caminho = resolverCaminho(epub.caminhoOpf, decodificar(href));
    const html = lerTexto(epub.arquivos, caminho);
    if (html === undefined) {
      console.warn(`Aviso: o capítulo "${caminho}" não existe dentro do EPUB.`);
      continue;
    }
    if (protegidos.includes(`"${caminho}"`)) {
      throw new Error("este livro tem proteção contra cópia (DRM), e o Quiet Shelf não consegue lê-lo.");
    }
    capitulos.push({ caminho, html });
  }
  if (capitulos.length === 0) {
    throw new Error("nenhum capítulo foi encontrado neste livro.");
  }

  return {
    chave: `${lerTag(opf, "dc:identifier") ?? ""}|${titulo}`,
    titulo,
    autor: lerTag(opf, "dc:creator") ?? "",
    idioma: lerTag(opf, "dc:language") ?? "",
    capitulos,
    imagens: lerImagens(epub.arquivos),
  };
}

// Os endereços do OPF partem da pasta dele: em "OEBPS/content.opf",
// "Text/helena-1.html" quer dizer "OEBPS/Text/helena-1.html".
export function resolverCaminho(arquivoBase: string, href: string): string {
  const base = arquivoBase.split("/").map(encodeURIComponent).join("/");
  // A classe URL já sabe resolver "../" e "%20". O "http://epub/" é só um endereço de mentira.
  return decodeURIComponent(new URL(href, `http://epub/${base}`).pathname.slice(1));
}

// Escreve cada imagem como texto (base64), para caber no mesmo arquivo que os capítulos.
function lerImagens(arquivos: Record<string, Uint8Array>): Record<string, string> {
  const imagens: Record<string, string> = {};
  for (const [caminho, bytes] of Object.entries(arquivos)) {
    const extensao = caminho.split(".").pop()!.toLowerCase();
    const tipo = TIPOS_DE_IMAGEM[extensao];
    if (tipo !== undefined) {
      imagens[caminho] = `data:${tipo};base64,${Buffer.from(bytes).toString("base64")}`;
    }
  }
  return imagens;
}
