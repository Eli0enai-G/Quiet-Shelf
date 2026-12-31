// Tela de leitura: mostra um capítulo por vez e lembra onde você parou.

// O "marcador de página". Em C++ seria uma struct com três campos.
// Guardamos o parágrafo, e não pixels, porque os pixels mudam com o tamanho da janela.
interface Marcador {
  capituloId: string;
  paragrafo: number; // índice do parágrafo no alto da tela
  fracao: number; // quanto dele já passou: 0 = começo, 0.5 = metade
}

// Se livro.js ainda não foi gerado, a variável "livro" nem existe.
const temLivro = typeof livro !== "undefined";

// Cada livro tem a própria chave, então trocar de livro não apaga o marcador do outro.
const CHAVE = `quiet-shelf:marcador:${temLivro ? livro.chave : ""}`;

// Procura um elemento do HTML e para com um erro claro se ele não existir.
function pegar<T extends HTMLElement>(id: string, tipo: new () => T): T {
  const elemento = document.getElementById(id);
  if (!(elemento instanceof tipo)) {
    throw new Error(`Elemento "${id}" não encontrado no HTML.`);
  }
  return elemento;
}

const cabecalho = document.querySelector("header")!;
const lista = pegar("lista-capitulos", HTMLSelectElement);
const nomeLivro = pegar("nome-livro", HTMLParagraphElement);
const texto = pegar("texto-capitulo", HTMLElement);
const botaoAnterior = pegar("anterior", HTMLButtonElement);
const botaoProximo = pegar("proximo", HTMLButtonElement);
const aviso = pegar("aviso", HTMLParagraphElement);

let indiceAtual = 0;
let corpos: Element[] = []; // o conteúdo de cada capítulo, já interpretado

// ---------- Guardar e recuperar ----------

function guardarMarcador(marcador: Marcador): void {
  try {
    // localStorage só guarda texto, então a struct vira texto (JSON) antes.
    localStorage.setItem(CHAVE, JSON.stringify(marcador));
    aviso.hidden = true;
  } catch {
    aviso.textContent = "Este navegador não permitiu guardar sua posição de leitura.";
    aviso.hidden = false;
  }
}

function lerMarcador(): Marcador | undefined {
  try {
    const guardado = localStorage.getItem(CHAVE);
    if (guardado === null) {
      return undefined; // primeira visita
    }
    // O texto pode estar estragado ou ser de uma versão antiga: conferimos cada campo.
    const dados = JSON.parse(guardado);
    if (
      typeof dados?.capituloId === "string" &&
      Number.isInteger(dados.paragrafo) &&
      Number.isFinite(dados.fracao)
    ) {
      return dados;
    }
  } catch {
    // Sem acesso ao armazenamento, ou texto que não é JSON: começa do início.
  }
  return undefined;
}

// ---------- Converter entre rolagem e marcador ----------

// Linha logo abaixo do cabeçalho fixo: é ali que o texto visível começa.
function linhaDeLeitura(): number {
  return cabecalho.getBoundingClientRect().height;
}

function marcadorAtual(): Marcador {
  const marcador: Marcador = {
    capituloId: livro.capitulos[indiceAtual].caminho,
    paragrafo: 0,
    fracao: 0,
  };
  const linha = linhaDeLeitura();
  for (let i = 0; i < texto.children.length; i++) {
    const caixa = texto.children[i].getBoundingClientRect();
    if (caixa.top > linha) {
      break; // este parágrafo ainda não chegou ao alto da tela
    }
    marcador.paragrafo = i;
    marcador.fracao = caixa.height === 0 ? 0 : Math.min((linha - caixa.top) / caixa.height, 1);
  }
  return marcador;
}

function irPara(marcador: Marcador): void {
  const paragrafo = texto.children[marcador.paragrafo];
  const noComeco = marcador.paragrafo === 0 && marcador.fracao === 0;
  if (paragrafo === undefined || noComeco) {
    window.scrollTo(0, 0);
    return;
  }
  const caixa = paragrafo.getBoundingClientRect();
  const destino = window.scrollY + caixa.top + caixa.height * marcador.fracao - linhaDeLeitura();
  window.scrollTo(0, destino);
}

// ---------- Mostrar capítulos ----------

async function mostrarCapitulo(indice: number): Promise<void> {
  indiceAtual = indice;
  texto.replaceChildren(...montarBlocos(corpos[indice], livro.capitulos[indice].caminho));

  lista.value = String(indice);
  botaoAnterior.disabled = indice === 0;
  botaoProximo.disabled = indice === corpos.length - 1;

  // Uma imagem só ocupa espaço depois de carregada. Sem esperar, a posição sairia errada.
  const imagens = [...texto.querySelectorAll("img")];
  await Promise.all(imagens.map((imagem) => imagem.decode().catch(() => undefined)));
}

function trocarCapitulo(indice: number): void {
  void mostrarCapitulo(indice);
  window.scrollTo(0, 0);
  guardarMarcador(marcadorAtual());
}

// ---------- Início ----------

async function iniciar(): Promise<void> {
  document.title = `${livro.titulo} · Quiet Shelf`;
  nomeLivro.textContent = [livro.titulo, livro.autor].filter((parte) => parte !== "").join(" · ");
  texto.lang = livro.idioma;

  corpos = livro.capitulos.map((capitulo) => lerHtml(capitulo.html));
  corpos.forEach((corpo, indice) => {
    lista.add(new Option(acharTitulo(corpo) ?? `Parte ${indice + 1}`, String(indice)));
  });

  // Quem cuida da posição somos nós, não o navegador.
  history.scrollRestoration = "manual";

  const salvo = lerMarcador();
  const indiceSalvo = livro.capitulos.findIndex((c) => c.caminho === salvo?.capituloId);
  if (salvo !== undefined && indiceSalvo !== -1) {
    await mostrarCapitulo(indiceSalvo);
    irPara(salvo);
  } else {
    await mostrarCapitulo(0);
  }

  // Só começamos a guardar depois de voltar ao ponto certo, para não apagar o marcador.
  lista.addEventListener("change", () => trocarCapitulo(Number(lista.value)));
  botaoAnterior.addEventListener("click", () => trocarCapitulo(indiceAtual - 1));
  botaoProximo.addEventListener("click", () => trocarCapitulo(indiceAtual + 1));

  // Guarda quando a rolagem fica parada por um instante, e também ao sair da página.
  let espera: number | undefined;
  window.addEventListener("scroll", () => {
    clearTimeout(espera);
    espera = setTimeout(() => guardarMarcador(marcadorAtual()), 150);
  });
  window.addEventListener("pagehide", () => guardarMarcador(marcadorAtual()));
}

if (temLivro) {
  void iniciar();
} else {
  aviso.textContent = 'Nenhum livro aberto. No terminal, rode: npm run ler -- "caminho/do/livro.epub"';
  aviso.hidden = false;
  cabecalho.hidden = true;
  document.querySelector("nav")!.hidden = true;
}
