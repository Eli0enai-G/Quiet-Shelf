// Tela de leitura: mostra um capítulo por vez e lembra onde você parou.

// O "marcador de página". Em C++ seria uma struct com três campos.
// Guardamos o parágrafo, e não pixels, porque os pixels mudam com o tamanho da janela.
interface Marcador {
  capituloId: string;
  paragrafo: number; // índice do parágrafo no alto da tela
  fracao: number; // quanto dele já passou: 0 = começo, 0.5 = metade
}

// Cada livro precisará de uma chave própria quando houver mais de um.
const CHAVE = "quiet-shelf:marcador:livro-exemplo";

// Procura um elemento do HTML e erro se ele não existir.
function pegar<T extends HTMLElement>(id: string, tipo: new () => T): T {
  const elemento = document.getElementById(id);
  if (!(elemento instanceof tipo)) {
    throw new Error(`Elemento "${id}" não encontrado no HTML.`);
  }
  return elemento;
}

const cabecalho = document.querySelector("header")!;
const lista = pegar("lista-capitulos", HTMLSelectElement);
const titulo = pegar("titulo-capitulo", HTMLHeadingElement);
const texto = pegar("texto-capitulo", HTMLElement);
const botaoAnterior = pegar("anterior", HTMLButtonElement);
const botaoProximo = pegar("proximo", HTMLButtonElement);
const aviso = pegar("aviso", HTMLParagraphElement);

let indiceAtual = 0;

//guarda e recupera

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

// Linha logo abaixo do cabeçalho fixo: é ali que o texto visível começa.
function linhaDeLeitura(): number {
  return cabecalho.getBoundingClientRect().height;
}

function marcadorAtual(): Marcador {
  const marcador: Marcador = {
    capituloId: capitulosExemplo[indiceAtual].id,
    paragrafo: 0,
    fracao: 0,
  };
  // No topo da página, o título ainda está visível: conta como começo do capítulo.
  const linha = linhaDeLeitura();
  for (let i = 0; i < texto.children.length; i++) {
    const caixa = texto.children[i].getBoundingClientRect();
    if (caixa.top > linha) {
      break; // este parágrafo ainda não chegou ao alto da tela
    }
    marcador.paragrafo = i;
    marcador.fracao = Math.min((linha - caixa.top) / caixa.height, 1);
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

function mostrarCapitulo(indice: number): void {
  indiceAtual = indice;
  const capitulo = capitulosExemplo[indice];

  titulo.textContent = capitulo.titulo;
  texto.replaceChildren(
    ...capitulo.paragrafos.map((conteudo) => {
      const p = document.createElement("p");
      p.textContent = conteudo;
      return p;
    }),
  );

  lista.value = String(indice);
  botaoAnterior.disabled = indice === 0;
  botaoProximo.disabled = indice === capitulosExemplo.length - 1;
}

function trocarCapitulo(indice: number): void {
  mostrarCapitulo(indice);
  window.scrollTo(0, 0);
  guardarMarcador(marcadorAtual());
}

// ---------- Início ----------

capitulosExemplo.forEach((capitulo, indice) => {
  lista.add(new Option(capitulo.titulo, String(indice)));
});

// Quem cuida da posição somos nós, não o navegador.
history.scrollRestoration = "manual";

const salvo = lerMarcador();
const indiceSalvo = capitulosExemplo.findIndex((c) => c.id === salvo?.capituloId);
if (salvo !== undefined && indiceSalvo !== -1) {
  mostrarCapitulo(indiceSalvo);
  irPara(salvo);
} else {
  mostrarCapitulo(0);
}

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
