import type { ManifestItem } from "./ordem.ts";

// Lê todos os <item> do <manifest>: a lista de arquivos do livro, sem ordem garantida.
export function lerManifest(opf: string): ManifestItem[] {
  const manifest: ManifestItem[] = [];
  for (const tag of lerTags(lerBloco(opf, "manifest"), "item")) {
    const id = lerAtributo(tag, "id");
    const href = lerAtributo(tag, "href");
    if (id === undefined || href === undefined) {
      console.warn(`Aviso: item do manifest sem id ou href: ${tag}`);
    } else {
      manifest.push({ id, href });
    }
  }
  return manifest;
}

// Lê todos os <itemref> do <spine>: os ids dos capítulos, na ordem de leitura.
export function lerSpine(opf: string): string[] {
  const spine: string[] = [];
  for (const tag of lerTags(lerBloco(opf, "spine"), "itemref")) {
    const idref = lerAtributo(tag, "idref");
    if (idref === undefined) {
      console.warn(`Aviso: itemref do spine sem idref: ${tag}`);
    } else {
      spine.push(idref);
    }
  }
  return spine;
}

// Devolve o que está entre <nome ...> e </nome>. "(?:\w+:)?" aceita prefixo, como <opf:manifest>.
function lerBloco(opf: string, nome: string): string {
  const semComentarios = opf.replace(/<!--[\s\S]*?-->/g, "");
  const achado = semComentarios.match(
    new RegExp(`<(?:\\w+:)?${nome}(?:\\s[^>]*)?>([\\s\\S]*?)</(?:\\w+:)?${nome}\\s*>`),
  );
  if (achado?.[1] === undefined) {
    throw new Error(`O OPF não tem <${nome}>.`);
  }
  return achado[1];
}

// Devolve cada <nome ...> do bloco. O "\s" depois do nome impede que "item" pegue "itemref".
function lerTags(bloco: string, nome: string): string[] {
  return bloco.match(new RegExp(`<(?:\\w+:)?${nome}\\s[^>]*>`, "g")) ?? [];
}

// O "\1" exige que as aspas do fim sejam iguais às do começo.
function lerAtributo(tag: string, nome: string): string | undefined {
  const achado = tag.match(new RegExp(`\\s${nome}\\s*=\\s*(["'])(.*?)\\1`));
  return achado?.[2];
}
