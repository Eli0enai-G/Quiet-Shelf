// EXEMPLO: estes capítulos foram inventados para testar a tela.
// Quando a leitura do EPUB existir, ela deve entregar uma lista neste mesmo formato,
// já na ordem do spine (o que ordenarCapitulos, em src/ordem.ts, calcula).
interface Capitulo {
  id: string;
  titulo: string;
  paragrafos: string[];
}

const capitulosExemplo: Capitulo[] = [
  {
    id: "exemplo-1",
    titulo: "1. A estante",
    paragrafos: [
      "A estante ficava no fim do corredor, onde a casa fazia menos barulho. Ninguém lembrava quem a tinha colocado ali, mas todos sabiam que não se devia mudá-la de lugar.",
      "Clara a descobriu numa tarde de chuva. Procurava um guarda-chuva e encontrou sete prateleiras de madeira escura, com livros de lombadas gastas e nenhum título à vista.",
      "Puxou o primeiro volume que a mão alcançou. Era leve demais para o tamanho, como se as páginas tivessem deixado parte do peso em outro lugar.",
      "Na primeira folha havia uma dedicatória sem nome: para quem chegar até aqui sem pressa. Clara olhou o relógio, depois a janela, e decidiu que a chuva era uma boa desculpa.",
      "Sentou-se no chão, com as costas na parede. O corredor tinha o cheiro das coisas guardadas, que não é ruim nem bom, apenas antigo.",
      "Leu dez páginas antes de perceber que já não escutava a chuva. Leu mais dez antes de perceber que ela havia parado.",
      "Quando a chamaram para o jantar, procurou alguma coisa para marcar a página. Não encontrou fita, papel nem barbante.",
      "Dobrar a ponta da folha lhe pareceu uma falta de educação. Então repetiu o número da página em voz baixa, três vezes, e fechou o livro.",
      "Durante o jantar falaram do telhado, do preço do café e de um primo que vinha no domingo. A cada assunto, o número ficava um pouco mais longe.",
      "Na hora da sobremesa, já não sabia se era quarenta e sete ou setenta e quatro. Foi assim que Clara aprendeu que a memória é um péssimo marcador de página.",
    ],
  },
  {
    id: "exemplo-2",
    titulo: "2. O marcador",
    paragrafos: [
      "No dia seguinte, Clara levou uma fita azul. Tinha pertencido a uma caixa de bombons e ainda guardava a forma do laço.",
      "Levou quase uma hora para reencontrar o ponto da história. Leu trechos que já conhecia, pulou outros que não conhecia e voltou por ter pulado demais.",
      "Quando achou a frase certa, reconheceu-a como se reconhece um rosto na estação. Colocou a fita ali mesmo, antes de continuar.",
      "Pensou que uma fita diz a página, mas não diz a linha. Para isso seria preciso um segundo sinal, mais fino, que apontasse o parágrafo.",
      "Cortou então um pedaço estreito de cartolina e fez nele uma pequena seta. A fita cuidava da página, a seta cuidava do parágrafo.",
      "O avô, que passava pelo corredor, parou para examinar a invenção. Perguntou por que ela não anotava apenas a distância até o alto da folha, em centímetros.",
      "Clara pensou um pouco. Se o livro fosse impresso de novo, com letras maiores, os centímetros apontariam para outra frase. O parágrafo continuaria sendo o mesmo.",
      "O avô sorriu com um lado só da boca, que era seu modo de dar nota máxima. Depois perguntou onde ela guardaria o marcador quando saísse.",
      "Dentro do livro, respondeu ela. Se eu levar comigo, posso perder. Se ficar aqui, estará aqui quando eu voltar.",
      "Naquela noite, dormiu sem repetir número nenhum. O livro lembrava por ela.",
    ],
  },
  {
    id: "exemplo-3",
    titulo: "3. A volta",
    paragrafos: [
      "Passou-se um inverno inteiro antes que Clara voltasse à casa do corredor. Tinha crescido dois dedos e trocado de escola.",
      "A estante continuava no mesmo lugar. Alguém havia tirado o pó das prateleiras de baixo e desistido das de cima.",
      "O livro estava onde ela o deixara. A fita azul tinha desbotado na ponta que ficava para fora, e só nela.",
      "Abriu com cuidado. A seta de cartolina apontava para um parágrafo no meio da folha, com a paciência das coisas que não sabem que o tempo passou.",
      "Leu a frase indicada e, de uma vez, voltou tudo: a chuva, o cheiro do corredor, a voz do avô perguntando pelos centímetros.",
      "Pensou que um marcador não guarda apenas um lugar no papel. Guarda também o direito de ir embora sem se preocupar.",
      "Continuou a história de onde havia parado, sem reler nada. Do lado de fora, as árvores começavam a ter folhas.",
      "Faltavam poucas páginas. Leu mais devagar, como quem atravessa os últimos metros de uma praia antes de ir para casa.",
      "No fim, tirou a fita e a seta e as guardou no bolso. Depois olhou para a estante, cheia de lombadas sem título.",
      "Escolheu outro volume, abriu na primeira página e pôs a fita azul ali, no começo.",
    ],
  },
];