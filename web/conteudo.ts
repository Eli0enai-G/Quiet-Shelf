// Transforma o HTML de um capítulo do EPUB em elementos seguros para a nossa tela.
// Só passa o que está nestas listas. Scripts, estilos e links do livro ficam de fora.

const BLOCOS = ["p", "h1", "h2", "h3", "h4", "h5", "h6", "ul", "ol", "dl", "blockquote", "pre", "table", "hr"];
const DENTRO_DE_BLOCOS = [
  "em", "strong", "i", "b", "u", "s", "small", "sup", "sub", "br", "code", "cite", "q",
  "li", "dt", "dd", "caption", "thead", "tbody", "tfoot", "tr", "td", "th",
];
const IGNORADOS = ["script", "style", "head", "title", "template", "iframe", "object", "audio", "video"];

const SEM_FECHAMENTO = ["br", "hr", "img", "meta", "link", "input", "col", "wbr"];

function lerHtml(html: string): Element {
  const leitor = new DOMParser();
  // EPUBs usam XHTML, que é rigoroso. Se houver erro de escrita, tentamos o HTML comum, que perdoa.
  let pagina = leitor.parseFromString(html, "application/xhtml+xml");
  if (pagina.querySelector("parsererror") !== null) {
    // O HTML comum não entende <title/>: acharia que a tag ficou aberta e engoliria o capítulo.
    const comFechamento = html.replace(/<([\w:]+)([^<>]*)\/>/g, (tag, nome: string, atributos: string) =>
      SEM_FECHAMENTO.includes(nome.toLowerCase()) ? tag : `<${nome}${atributos}></${nome}>`,
    );
    pagina = leitor.parseFromString(comFechamento, "text/html");
  }
  return pagina.querySelector("body") ?? pagina.documentElement;
}

function acharTitulo(corpo: Element): string | undefined {
  const titulo = corpo.querySelector("h1, h2, h3")?.textContent?.replace(/\s+/g, " ").trim();
  return titulo || undefined;
}

// Devolve uma lista plana de blocos. O marcador conta esses blocos para saber onde você parou.
function montarBlocos(corpo: Element, caminho: string): HTMLElement[] {
  const blocos: HTMLElement[] = [];
  let solto: HTMLElement | undefined; // junta texto que está fora de qualquer parágrafo

  function visitar(no: Node): void {
    for (const filho of no.childNodes) {
      const nome = filho instanceof Element ? filho.localName : "";
      if (filho instanceof Element && BLOCOS.includes(nome)) {
        solto = undefined;
        blocos.push(copiar(filho, caminho) as HTMLElement);
      } else if (filho instanceof Element && filho.querySelector(BLOCOS.join(",")) !== null) {
        solto = undefined;
        visitar(filho); // uma "caixa", como <div> ou <section>: interessa o que está dentro
      } else {
        const copia = copiar(filho, caminho);
        if (copia !== undefined && (solto !== undefined || temConteudo(copia))) {
          if (solto === undefined) {
            solto = document.createElement("p");
            blocos.push(solto);
          }
          solto.append(copia);
        }
        if (["div", "section", "figure", "figcaption"].includes(nome)) {
          solto = undefined; // cada caixa termina o próprio parágrafo
        }
      }
    }
  }

  visitar(corpo);
  return blocos;
}

function temConteudo(no: Node): boolean {
  const imagem = no instanceof HTMLImageElement;
  const comImagem = (no instanceof Element || no instanceof DocumentFragment) && no.querySelector("img") !== null;
  return imagem || comImagem || (no.textContent ?? "").trim() !== "";
}

// Copia um pedaço do livro, recriando só as tags permitidas e sem os atributos delas.
function copiar(no: Node, caminho: string): Node | undefined {
  if (no.nodeType === Node.TEXT_NODE || no.nodeType === Node.CDATA_SECTION_NODE) {
    return document.createTextNode(no.textContent ?? "");
  }
  if (!(no instanceof Element) || IGNORADOS.includes(no.localName)) {
    return undefined;
  }
  // As capas costumam usar <image> dentro de um desenho SVG, em vez de <img>.
  if (no.localName === "img" || no.localName === "image") {
    return copiarImagem(no, caminho);
  }
  const permitida = BLOCOS.includes(no.localName) || DENTRO_DE_BLOCOS.includes(no.localName);
  // Tag desconhecida: aproveitamos o conteúdo e deixamos a tag de fora.
  const copia = permitida ? document.createElement(no.localName) : document.createDocumentFragment();
  for (const filho of no.childNodes) {
    const copiaDoFilho = copiar(filho, caminho);
    if (copiaDoFilho !== undefined) {
      copia.append(copiaDoFilho);
    }
  }
  return copia;
}

function copiarImagem(original: Element, caminho: string): HTMLImageElement | undefined {
  const endereco =
    original.getAttribute("src") ??
    original.getAttribute("href") ??
    original.getAttributeNS("http://www.w3.org/1999/xlink", "href");
  const dados = endereco === null ? undefined : livro.imagens[resolver(caminho, endereco)];
  if (dados === undefined) {
    return undefined;
  }
  const imagem = document.createElement("img");
  imagem.src = dados;
  imagem.alt = original.getAttribute("alt") ?? "";
  return imagem;
}

// O mesmo cálculo de resolverCaminho, em src/livro.ts, agora a partir do capítulo.
function resolver(caminho: string, endereco: string): string {
  try {
    const base = caminho.split("/").map(encodeURIComponent).join("/");
    return decodeURIComponent(new URL(endereco, `http://epub/${base}`).pathname.slice(1));
  } catch {
    return ""; // endereço mal escrito: a imagem fica de fora
  }
}
