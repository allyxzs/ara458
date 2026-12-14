// analisador.ts — o tear do ARA 458 Trama.
//
// Lê CSS e arquivos de design tokens em JSON, tudo localmente, e aponta:
//   * cores literais fora da paleta definida pelos tokens;
//   * cores da paleta escritas à mão em vez de var(--token) ("cor solta");
//   * tokens órfãos (definidos e nunca usados), indefinidos (var() sem
//     definição e sem reserva) e definidos mais de uma vez;
//   * duplicação: seletor repetido, propriedade repetida no bloco, bloco
//     inteiro idêntico a outro e valor literal repetido que pede token;
//   * especificidade alta, seletor profundo e !important.
//
// Subconjunto documentado (sem chute): regras de estilo, @media/@supports/
// @layer/@container/@scope aninhados, aninhamento moderno básico (& e
// seletor descendente dentro de regra), comentários /* */, custom
// properties e var() com reserva. @keyframes é ignorado (percentuais não
// são seletores); @font-face/@page entram como bloco de declarações.
// SCSS/LESS não são interpretados: variáveis $sass e mixins ficam de fora.
// Tokens JSON: objetos aninhados com folhas de texto/número, no formato
// { "$value": ... } (DTCG) ou { "value": ... } (Style Dictionary antigo);
// o caminho vira nome de token: cor.linha -> --cor-linha.

export interface ArquivoFonte {
  nome: string;
  conteudo: string;
}

export type TipoAchado =
  | "fora-da-paleta"
  | "cor-solta"
  | "token-orfao"
  | "token-indefinido"
  | "token-duplicado"
  | "seletor-duplicado"
  | "propriedade-duplicada"
  | "bloco-duplicado"
  | "valor-repetido"
  | "especificidade-alta"
  | "seletor-profundo"
  | "importante"
  | "import-externo"
  | "arquivo-invalido";

export interface Achado {
  tipo: TipoAchado;
  arquivo: string;
  linha: number;
  mensagem: string;
  trecho?: string;
}

export interface TokenInfo {
  nome: string;
  valor: string;
  arquivo: string;
  linha: number;
  usos: number;
  orfa: boolean;
  cor: string | null;
}

export interface CorPaleta {
  cor: string;
  tokens: string[];
}

export interface TecidoInfo {
  nome: string;
  regras: number;
  declaracoes: number;
  tokensDefinidos: number;
  usosVar: number;
  coresLiterais: number;
  coresForaPaleta: number;
  especificidadeMaxima: [number, number, number];
  achados: number;
}

export interface Relatorio {
  arquivos: string[];
  totais: {
    arquivos: number;
    regras: number;
    seletores: number;
    declaracoes: number;
    tokensDefinidos: number;
    tokensUsados: number;
    tokensOrfaos: number;
    tokensIndefinidos: number;
    usosVar: number;
    usosTokenCor: number;
    coresLiterais: number;
    coresForaPaleta: number;
    coresSoltas: number;
    paleta: number;
    duplicacoes: number;
    importantes: number;
    especificidadeAlta: number;
    achados: number;
  };
  paleta: CorPaleta[];
  tokens: TokenInfo[];
  tecidos: TecidoInfo[];
  especificidadeMaxima: {
    seletor: string;
    arquivo: string;
    linha: number;
    valor: [number, number, number];
  } | null;
  participacaoTokenCor: number;
  saude: number;
  veredito: string;
  achados: Achado[];
}

interface Declaracao {
  propriedade: string;
  valor: string;
  linha: number;
  importante: boolean;
  arquivo: string;
  ordemArquivo: number;
}

interface Regra {
  seletores: string[];
  declaracoes: Declaracao[];
  linha: number;
  arquivo: string;
  ordemArquivo: number;
}

const EXTENSOES = [".css", ".json"];

export function extensaoSuportada(nome: string): boolean {
  const minusculo = nome.toLowerCase();
  return EXTENSOES.some((ext) => minusculo.endsWith(ext));
}

export function formatarNumero(valor: number): string {
  return valor.toFixed(1).replace(".", ",");
}

function arredondar1(valor: number): number {
  return Math.round(valor * 10) / 10;
}

// ---------------------------------------------------------------- cores

const CORES_NOMEADAS: Record<string, string> = {
  black: "#000000", silver: "#c0c0c0", gray: "#808080", grey: "#808080",
  white: "#ffffff", maroon: "#800000", red: "#ff0000", purple: "#800080",
  fuchsia: "#ff00ff", green: "#008000", lime: "#00ff00", olive: "#808000",
  yellow: "#ffff00", navy: "#000080", blue: "#0000ff", teal: "#008080",
  aqua: "#00ffff", orange: "#ffa500", pink: "#ffc0cb", brown: "#a52a2a",
  coral: "#ff7f50", crimson: "#dc143c", gold: "#ffd700", indigo: "#4b0082",
  ivory: "#fffff0", khaki: "#f0e68c", lavender: "#e6e6fa",
  magenta: "#ff00ff", beige: "#f5f5dc", salmon: "#fa8072",
  skyblue: "#87ceeb", slateblue: "#6a5acd", slategray: "#708090",
  slategrey: "#708090", steelblue: "#4682b4", tomato: "#ff6347",
  turquoise: "#40e0d0", violet: "#ee82ee", rebeccapurple: "#663399",
  darkblue: "#00008b", darkgray: "#a9a9a9", darkgrey: "#a9a9a9",
  darkgreen: "#006400", darkred: "#8b0000", lightblue: "#add8e6",
  lightgray: "#d3d3d3", lightgrey: "#d3d3d3", lightgreen: "#90ee90",
  hotpink: "#ff69b4", deeppink: "#ff1493", mediumblue: "#0000cd",
  royalblue: "#4169e1", seagreen: "#2e8b57", sienna: "#a0522d",
  tan: "#d2b48c", wheat: "#f5deb3", snow: "#fffafa", azure: "#f0ffff",
  mintcream: "#f5fffa", whitesmoke: "#f5f5f5", gainsboro: "#dcdcdc",
  dimgray: "#696969", dimgrey: "#696969", firebrick: "#b22222",
  forestgreen: "#228b22", goldenrod: "#daa520", orchid: "#da70d6",
  peru: "#cd853f", plum: "#dda0dd", chocolate: "#d2691e",
};

function hex2(n: number): string {
  return Math.max(0, Math.min(255, Math.round(n)))
    .toString(16)
    .padStart(2, "0");
}

function normalizarHex(bruto: string): string | null {
  const digitos = bruto.slice(1).toLowerCase();
  if (/^[0-9a-f]{3}$/.test(digitos)) {
    return "#" + [...digitos].map((d) => d + d).join("");
  }
  if (/^[0-9a-f]{4}$/.test(digitos)) {
    const [r, g, b, a] = [...digitos].map((d) => parseInt(d + d, 16));
    return a === 255 ? `#${hex2(r)}${hex2(g)}${hex2(b)}` : rgbaTexto(r, g, b, a / 255);
  }
  if (/^[0-9a-f]{6}$/.test(digitos)) return "#" + digitos;
  if (/^[0-9a-f]{8}$/.test(digitos)) {
    const r = parseInt(digitos.slice(0, 2), 16);
    const g = parseInt(digitos.slice(2, 4), 16);
    const b = parseInt(digitos.slice(4, 6), 16);
    const a = parseInt(digitos.slice(6, 8), 16);
    return a === 255 ? `#${hex2(r)}${hex2(g)}${hex2(b)}` : rgbaTexto(r, g, b, a / 255);
  }
  return null;
}

function rgbaTexto(r: number, g: number, b: number, a: number): string {
  if (a >= 1) return `#${hex2(r)}${hex2(g)}${hex2(b)}`;
  return `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${arredondar1(a * 100) / 100})`;
}

function hslParaRgb(h: number, s: number, l: number): [number, number, number] {
  const hue = ((h % 360) + 360) % 360 / 360;
  const sat = Math.max(0, Math.min(1, s));
  const luz = Math.max(0, Math.min(1, l));
  if (sat === 0) {
    const v = luz * 255;
    return [v, v, v];
  }
  const q = luz < 0.5 ? luz * (1 + sat) : luz + sat - luz * sat;
  const p = 2 * luz - q;
  const canal = (t: number): number => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  return [canal(hue + 1 / 3) * 255, canal(hue) * 255, canal(hue - 1 / 3) * 255];
}

const PROPRIEDADE_DE_COR =
  /color|background|border|outline|shadow|fill|stroke|decoration|caret|accent/;

/** Extrai cores literais de um valor, já normalizadas (#rrggbb ou rgba). */
export function extrairCores(propriedade: string, valor: string): string[] {
  const cores: string[] = [];
  // Sem o miolo de var(--nome): o nome do token não é cor literal. A
  // reserva depois da vírgula continua valendo como literal.
  const semNomesVar = valor.replace(/var\(\s*--[a-zA-Z0-9-_]+/g, "var(");
  for (const achado of semNomesVar.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) {
    const normalizada = normalizarHex(achado[0]);
    if (normalizada) cores.push(normalizada);
  }
  for (const achado of semNomesVar.matchAll(
    /\brgba?\(\s*([\d.]+%?)[\s,]+([\d.]+%?)[\s,]+([\d.]+%?)(?:\s*[,/]\s*([\d.]+%?))?\s*\)/g,
  )) {
    const canal = (texto: string): number =>
      texto.endsWith("%") ? (parseFloat(texto) / 100) * 255 : parseFloat(texto);
    const alfa = achado[4] === undefined
      ? 1
      : achado[4].endsWith("%")
        ? parseFloat(achado[4]) / 100
        : parseFloat(achado[4]);
    cores.push(rgbaTexto(canal(achado[1]), canal(achado[2]), canal(achado[3]), alfa));
  }
  for (const achado of semNomesVar.matchAll(
    /\bhsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%(?:\s*[,/]\s*([\d.]+%?))?\s*\)/g,
  )) {
    const [r, g, b] = hslParaRgb(
      parseFloat(achado[1]),
      parseFloat(achado[2]) / 100,
      parseFloat(achado[3]) / 100,
    );
    const alfa = achado[4] === undefined
      ? 1
      : achado[4].endsWith("%")
        ? parseFloat(achado[4]) / 100
        : parseFloat(achado[4]);
    cores.push(rgbaTexto(r, g, b, alfa));
  }
  if (PROPRIEDADE_DE_COR.test(propriedade)) {
    for (const palavra of semNomesVar.toLowerCase().matchAll(/[a-z]+/g)) {
      const nomeada = CORES_NOMEADAS[palavra[0]];
      if (nomeada) cores.push(nomeada);
    }
  }
  return cores;
}

// ------------------------------------------------------- especificidade

function dividirTopo(texto: string, separador: string): string[] {
  const partes: string[] = [];
  let profundidade = 0;
  let aspas = "";
  let atual = "";
  for (const caractere of texto) {
    if (aspas) {
      atual += caractere;
      if (caractere === aspas) aspas = "";
      continue;
    }
    if (caractere === '"' || caractere === "'") aspas = caractere;
    else if (caractere === "(" || caractere === "[") profundidade++;
    else if (caractere === ")" || caractere === "]") profundidade--;
    if (caractere === separador && profundidade === 0) {
      partes.push(atual);
      atual = "";
    } else {
      atual += caractere;
    }
  }
  partes.push(atual);
  return partes;
}

function removerFuncao(texto: string, nome: string): { resto: string; argumentos: string[] } {
  const argumentos: string[] = [];
  let resto = "";
  let i = 0;
  const alvo = `:${nome}(`;
  while (i < texto.length) {
    if (texto.startsWith(alvo, i)) {
      let profundidade = 0;
      let j = i + alvo.length - 1;
      const inicio = j + 1;
      for (; j < texto.length; j++) {
        if (texto[j] === "(") profundidade++;
        else if (texto[j] === ")") {
          profundidade--;
          if (profundidade === 0) break;
        }
      }
      argumentos.push(texto.slice(inicio, j));
      resto += " ";
      i = j + 1;
    } else {
      resto += texto[i];
      i++;
    }
  }
  return { resto, argumentos };
}

const PSEUDO_ELEMENTOS_LEGADO = new Set(["before", "after", "first-line", "first-letter"]);

/**
 * Especificidade (a, b, c) de um seletor: IDs; classes, atributos e
 * pseudo-classes; elementos e pseudo-elementos. :where() vale zero;
 * :is()/:not()/:has()/:matches() valem o argumento mais específico.
 * O argumento "of S" de :nth-child() não é somado (limitação documentada).
 */
export function especificidade(seletorBruto: string): [number, number, number] {
  let seletor = seletorBruto.replace(/"[^"]*"|'[^']*'/g, '""');
  seletor = removerFuncao(seletor, "where").resto;
  let a = 0;
  let b = 0;
  let c = 0;
  for (const nome of ["is", "not", "has", "matches"]) {
    const { resto, argumentos } = removerFuncao(seletor, nome);
    seletor = resto;
    for (const argumento of argumentos) {
      let melhor: [number, number, number] = [0, 0, 0];
      for (const parte of dividirTopo(argumento, ",")) {
        const atual = especificidade(parte);
        if (
          atual[0] > melhor[0] ||
          (atual[0] === melhor[0] && atual[1] > melhor[1]) ||
          (atual[0] === melhor[0] && atual[1] === melhor[1] && atual[2] > melhor[2])
        ) {
          melhor = atual;
        }
      }
      a += melhor[0];
      b += melhor[1];
      c += melhor[2];
    }
  }
  // Pseudo-classes funcionais restantes (:nth-child(2n), :lang(pt)...)
  seletor = seletor.replace(/:([a-zA-Z-]+)\([^)]*\)/g, (_todo, nome: string) => {
    if (PSEUDO_ELEMENTOS_LEGADO.has(nome.toLowerCase())) c++;
    else b++;
    return " ";
  });
  a += (seletor.match(/#[a-zA-Z0-9-_]+/g) ?? []).length;
  b += (seletor.match(/\.[a-zA-Z0-9-_]+/g) ?? []).length;
  b += (seletor.match(/\[[^\]]*\]/g) ?? []).length;
  c += (seletor.match(/::[a-zA-Z-]+/g) ?? []).length;
  const semPseudoElemento = seletor.replace(/::[a-zA-Z-]+/g, " ");
  for (const achado of semPseudoElemento.matchAll(/:([a-zA-Z-]+)/g)) {
    if (PSEUDO_ELEMENTOS_LEGADO.has(achado[1].toLowerCase())) c++;
    else b++;
  }
  const semTudo = semPseudoElemento
    .replace(/#[a-zA-Z0-9-_]+/g, " ")
    .replace(/\.[a-zA-Z0-9-_]+/g, " ")
    .replace(/\[[^\]]*\]/g, " ")
    .replace(/:[a-zA-Z-]+/g, " ");
  for (const composto of semTudo.split(/[\s>+~]+/)) {
    if (/^[a-zA-Z][a-zA-Z0-9-]*$/.test(composto)) c++;
  }
  return [a, b, c];
}

export function compararEspecificidade(
  x: [number, number, number],
  y: [number, number, number],
): number {
  return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
}

function compostos(seletor: string): number {
  return seletor
    .replace(/\([^)]*\)/g, " ")
    .split(/\s*[>+~]\s*|\s+/)
    .filter((parte) => parte.trim() !== "").length;
}

// ------------------------------------------------------------ parser CSS

function apagarComentarios(conteudo: string): string {
  return conteudo.replace(/\/\*[\s\S]*?\*\//g, (comentario) =>
    comentario.replace(/[^\n]/g, " "),
  );
}

class LeitorCss {
  private texto: string;
  private arquivo: string;
  private ordemArquivo: number;
  regras: Regra[] = [];
  importsExternos: { linha: number; trecho: string }[] = [];

  constructor(arquivo: string, conteudo: string, ordemArquivo: number) {
    this.arquivo = arquivo;
    this.ordemArquivo = ordemArquivo;
    this.texto = apagarComentarios(conteudo);
  }

  private linhaEm(posicao: number): number {
    let linha = 1;
    for (let i = 0; i < posicao && i < this.texto.length; i++) {
      if (this.texto[i] === "\n") linha++;
    }
    return linha;
  }

  /** Lê até { ; ou } no nível de cima; devolve o trecho e o terminador. */
  private lerTrecho(inicio: number, fim: number): { trecho: string; pos: number; fim: string } {
    let profundidade = 0;
    let aspas = "";
    for (let i = inicio; i < fim; i++) {
      const caractere = this.texto[i];
      if (aspas) {
        if (caractere === aspas) aspas = "";
        continue;
      }
      if (caractere === '"' || caractere === "'") aspas = caractere;
      else if (caractere === "(" || caractere === "[") profundidade++;
      else if (caractere === ")" || caractere === "]") profundidade--;
      else if (profundidade === 0 && (caractere === "{" || caractere === ";" || caractere === "}")) {
        return { trecho: this.texto.slice(inicio, i), pos: i, fim: caractere };
      }
    }
    return { trecho: this.texto.slice(inicio, fim), pos: fim, fim: "" };
  }

  private fecharChave(abertura: number, fim: number): number {
    let profundidade = 0;
    let aspas = "";
    for (let i = abertura; i < fim; i++) {
      const caractere = this.texto[i];
      if (aspas) {
        if (caractere === aspas) aspas = "";
        continue;
      }
      if (caractere === '"' || caractere === "'") aspas = caractere;
      else if (caractere === "{") profundidade++;
      else if (caractere === "}") {
        profundidade--;
        if (profundidade === 0) return i;
      }
    }
    return fim;
  }

  private declaracao(trecho: string, posicao: number): Declaracao | null {
    const doisPontos = trecho.indexOf(":");
    if (doisPontos < 0) return null;
    const propriedade = trecho.slice(0, doisPontos).trim().toLowerCase();
    if (!/^(--)?[a-z-][a-z0-9-]*$/.test(propriedade)) return null;
    let valor = trecho.slice(doisPontos + 1).trim();
    const importante = /!important\s*$/i.test(valor);
    if (importante) valor = valor.replace(/!important\s*$/i, "").trim();
    const deslocamento = trecho.length - trecho.trimStart().length;
    return {
      propriedade,
      valor,
      linha: this.linhaEm(posicao + deslocamento),
      importante,
      arquivo: this.arquivo,
      ordemArquivo: this.ordemArquivo,
    };
  }

  /** Bloco de uma regra: declarações e regras aninhadas. */
  private lerBloco(
    seletoresPai: string[],
    inicio: number,
    fim: number,
    linhaRegra: number,
  ): void {
    const declaracoes: Declaracao[] = [];
    let pos = inicio;
    while (pos < fim) {
      const { trecho, pos: terminador, fim: tipo } = this.lerTrecho(pos, fim);
      if (tipo === "{") {
        const fecho = this.fecharChave(terminador, fim);
        const preludio = trecho.trim();
        if (/^@(media|supports|layer|container|scope)\b/i.test(preludio)) {
          this.lerBloco(seletoresPai, terminador + 1, fecho, linhaRegra);
        } else if (preludio.startsWith("@")) {
          // @keyframes e afins dentro de regra: fora do subconjunto.
        } else if (preludio !== "") {
          const filhos = dividirTopo(preludio, ",").map((s) => s.trim()).filter(Boolean);
          const combinados: string[] = [];
          for (const pai of seletoresPai) {
            for (const filho of filhos) {
              combinados.push(
                filho.includes("&") ? filho.replace(/&/g, pai) : `${pai} ${filho}`,
              );
            }
          }
          this.lerBloco(combinados, terminador + 1, fecho, this.linhaEm(pos));
        }
        pos = fecho + 1;
      } else {
        const declaracao = this.declaracao(trecho, pos);
        if (declaracao) declaracoes.push(declaracao);
        pos = terminador + 1;
        if (tipo === "" || tipo === "}") break;
      }
    }
    if (declaracoes.length > 0) {
      this.regras.push({
        seletores: seletoresPai,
        declaracoes,
        linha: linhaRegra,
        arquivo: this.arquivo,
        ordemArquivo: this.ordemArquivo,
      });
    }
  }

  ler(): void {
    this.lerFolha(0, this.texto.length);
  }

  private lerFolha(inicio: number, fim: number): void {
    let pos = inicio;
    while (pos < fim) {
      const { trecho, pos: terminador, fim: tipo } = this.lerTrecho(pos, fim);
      const preludio = trecho.trim();
      if (tipo === "{") {
        const fecho = this.fecharChave(terminador, fim);
        if (/^@(media|supports|layer|container|scope)\b/i.test(preludio)) {
          this.lerFolha(terminador + 1, fecho);
        } else if (/^@(-[a-z]+-)?keyframes\b/i.test(preludio)) {
          // Percentuais de animação não são seletores: ignorado.
        } else if (preludio.startsWith("@")) {
          this.lerBloco([preludio.split(/\s+/)[0]], terminador + 1, fecho, this.linhaEm(pos));
        } else if (preludio !== "") {
          const seletores = dividirTopo(preludio, ",")
            .map((s) => s.replace(/\s+/g, " ").trim())
            .filter(Boolean);
          const deslocamento = trecho.length - trecho.trimStart().length;
          this.lerBloco(seletores, terminador + 1, fecho, this.linhaEm(pos + deslocamento));
        }
        pos = fecho + 1;
      } else {
        if (/^@import\b/i.test(preludio) && /https?:\/\//i.test(preludio)) {
          this.importsExternos.push({
            linha: this.linhaEm(pos),
            trecho: preludio.replace(/\s+/g, " ").slice(0, 90),
          });
        }
        pos = terminador + 1;
        if (tipo === "" || tipo === "}") break;
      }
    }
  }
}

// ---------------------------------------------------------- tokens JSON

interface TokenBruto {
  nome: string;
  valor: string;
  arquivo: string;
  linha: number;
  ordemArquivo: number;
}

function kebab(parte: string): string {
  return parte
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/[\s_]+/g, "-")
    .toLowerCase();
}

function achatarTokensJson(
  dados: unknown,
  caminho: string[],
  arquivo: string,
  conteudo: string,
  ordemArquivo: number,
  saida: TokenBruto[],
): void {
  if (typeof dados === "string" || typeof dados === "number") {
    if (caminho.length === 0) return;
    const chave = caminho[caminho.length - 1];
    const indice = conteudo.indexOf(`"${chave}"`);
    const linha = indice < 0 ? 1 : conteudo.slice(0, indice).split("\n").length;
    saida.push({
      nome: "--" + caminho.map(kebab).join("-"),
      valor: String(dados),
      arquivo,
      linha,
      ordemArquivo,
    });
    return;
  }
  if (typeof dados !== "object" || dados === null || Array.isArray(dados)) return;
  const objeto = dados as Record<string, unknown>;
  const folha = objeto["$value"] ?? objeto["value"];
  if (typeof folha === "string" || typeof folha === "number") {
    achatarTokensJson(folha, caminho, arquivo, conteudo, ordemArquivo, saida);
    return;
  }
  for (const [chave, valor] of Object.entries(objeto)) {
    if (chave.startsWith("$")) continue;
    achatarTokensJson(valor, [...caminho, chave], arquivo, conteudo, ordemArquivo, saida);
  }
}

// ------------------------------------------------------------- análise

const PROPRIEDADES_VALOR_REPETIDO = new Set([
  "padding", "margin", "border-radius", "font-size", "gap", "width",
  "height", "box-shadow", "letter-spacing", "line-height",
]);

export function analisarArquivos(fontes: ArquivoFonte[]): Relatorio {
  const achados: Achado[] = [];
  const regras: Regra[] = [];
  const tokensBrutos: TokenBruto[] = [];

  fontes.forEach((fonte, ordemArquivo) => {
    if (fonte.nome.toLowerCase().endsWith(".json")) {
      let dados: unknown;
      try {
        dados = JSON.parse(fonte.conteudo);
      } catch {
        achados.push({
          tipo: "arquivo-invalido",
          arquivo: fonte.nome,
          linha: 1,
          mensagem: "JSON de tokens ilegível: nenhum token foi lido deste arquivo.",
        });
        return;
      }
      achatarTokensJson(dados, [], fonte.nome, fonte.conteudo, ordemArquivo, tokensBrutos);
      return;
    }
    const leitor = new LeitorCss(fonte.nome, fonte.conteudo, ordemArquivo);
    leitor.ler();
    regras.push(...leitor.regras);
    for (const importacao of leitor.importsExternos) {
      achados.push({
        tipo: "import-externo",
        arquivo: fonte.nome,
        linha: importacao.linha,
        mensagem: "@import de endereço externo: a folha depende da rede para vestir a página.",
        trecho: importacao.trecho,
      });
    }
  });

  // Tokens definidos em CSS (custom properties em qualquer regra).
  for (const regra of regras) {
    for (const declaracao of regra.declaracoes) {
      if (declaracao.propriedade.startsWith("--")) {
        tokensBrutos.push({
          nome: declaracao.propriedade,
          valor: declaracao.valor,
          arquivo: declaracao.arquivo,
          linha: declaracao.linha,
          ordemArquivo: declaracao.ordemArquivo,
        });
      }
    }
  }
  tokensBrutos.sort(
    (x, y) => x.ordemArquivo - y.ordemArquivo || x.linha - y.linha,
  );

  // Usos de var(--nome[, reserva]).
  interface UsoVar {
    nome: string;
    temReserva: boolean;
    arquivo: string;
    linha: number;
    ordemArquivo: number;
  }
  const usos: UsoVar[] = [];
  for (const regra of regras) {
    for (const declaracao of regra.declaracoes) {
      for (const achado of declaracao.valor.matchAll(
        /var\(\s*(--[a-zA-Z0-9-_]+)\s*(,)?/g,
      )) {
        usos.push({
          nome: achado[1],
          temReserva: achado[2] === ",",
          arquivo: declaracao.arquivo,
          linha: declaracao.linha,
          ordemArquivo: declaracao.ordemArquivo,
        });
      }
    }
  }
  // Referências {cor.linha} dentro de tokens JSON contam como uso.
  for (const token of tokensBrutos) {
    for (const achado of token.valor.matchAll(/\{([a-zA-Z0-9_.-]+)\}/g)) {
      usos.push({
        nome: "--" + achado[1].split(".").map(kebab).join("-"),
        temReserva: false,
        arquivo: token.arquivo,
        linha: token.linha,
        ordemArquivo: token.ordemArquivo,
      });
    }
  }

  const definidos = new Map<string, TokenBruto[]>();
  for (const token of tokensBrutos) {
    const lista = definidos.get(token.nome) ?? [];
    lista.push(token);
    definidos.set(token.nome, lista);
  }
  const usosPorNome = new Map<string, number>();
  for (const uso of usos) usosPorNome.set(uso.nome, (usosPorNome.get(uso.nome) ?? 0) + 1);

  // Paleta: cores que vivem dentro de tokens.
  const paletaMapa = new Map<string, string[]>();
  const corDoToken = new Map<string, string>();
  for (const token of tokensBrutos) {
    for (const cor of extrairCores("color", token.valor)) {
      const nomes = paletaMapa.get(cor) ?? [];
      if (!nomes.includes(token.nome)) nomes.push(token.nome);
      paletaMapa.set(cor, nomes);
      if (!corDoToken.has(token.nome)) corDoToken.set(token.nome, cor);
    }
  }
  const paleta: CorPaleta[] = [...paletaMapa.entries()]
    .map(([cor, tokens]) => ({ cor, tokens: [...tokens].sort() }))
    .sort((x, y) => x.cor.localeCompare(y.cor));

  const tokens: TokenInfo[] = tokensBrutos.map((token) => ({
    nome: token.nome,
    valor: token.valor,
    arquivo: token.arquivo,
    linha: token.linha,
    usos: usosPorNome.get(token.nome) ?? 0,
    orfa: (usosPorNome.get(token.nome) ?? 0) === 0,
    cor: corDoToken.get(token.nome) ?? null,
  }));

  // Tokens órfãos, duplicados e indefinidos.
  for (const token of tokens) {
    if (token.orfa) {
      achados.push({
        tipo: "token-orfao",
        arquivo: token.arquivo,
        linha: token.linha,
        mensagem: `Token ${token.nome} definido e nunca usado: fio na urdidura sem passar pela trama.`,
        trecho: `${token.nome}: ${token.valor}`,
      });
    }
  }
  for (const [nome, lista] of definidos) {
    for (const extra of lista.slice(1)) {
      achados.push({
        tipo: "token-duplicado",
        arquivo: extra.arquivo,
        linha: extra.linha,
        mensagem: `Token ${nome} definido de novo (a primeira definição está em ${lista[0].arquivo}:${lista[0].linha}); vale a última que o navegador ler.`,
        trecho: `${nome}: ${extra.valor}`,
      });
    }
  }
  const indefinidos = new Map<string, UsoVar>();
  for (const uso of usos) {
    if (!definidos.has(uso.nome) && !uso.temReserva && !indefinidos.has(uso.nome)) {
      indefinidos.set(uso.nome, uso);
    }
  }
  for (const uso of indefinidos.values()) {
    achados.push({
      tipo: "token-indefinido",
      arquivo: uso.arquivo,
      linha: uso.linha,
      mensagem: `var(${uso.nome}) sem definição e sem reserva: a declaração cai no vazio.`,
    });
  }

  // Cores literais fora dos tokens.
  let coresLiterais = 0;
  let coresForaPaleta = 0;
  let coresSoltas = 0;
  let importantes = 0;
  const literaisPorArquivo = new Map<string, { total: number; fora: number }>();
  for (const regra of regras) {
    for (const declaracao of regra.declaracoes) {
      if (declaracao.importante) {
        importantes++;
        achados.push({
          tipo: "importante",
          arquivo: declaracao.arquivo,
          linha: declaracao.linha,
          mensagem: `!important em ${declaracao.propriedade}: nó apertado à força, difícil de desatar depois.`,
          trecho: `${declaracao.propriedade}: ${declaracao.valor} !important`,
        });
      }
      if (declaracao.propriedade.startsWith("--")) continue;
      for (const cor of extrairCores(declaracao.propriedade, declaracao.valor)) {
        coresLiterais++;
        const registro = literaisPorArquivo.get(declaracao.arquivo) ?? { total: 0, fora: 0 };
        registro.total++;
        const donos = paletaMapa.get(cor);
        if (donos) {
          coresSoltas++;
          achados.push({
            tipo: "cor-solta",
            arquivo: declaracao.arquivo,
            linha: declaracao.linha,
            mensagem: `Cor ${cor} escrita à mão, mas já existe como token: use var(${donos[0]}).`,
            trecho: `${declaracao.propriedade}: ${declaracao.valor}`,
          });
        } else if (paletaMapa.size > 0) {
          coresForaPaleta++;
          registro.fora++;
          achados.push({
            tipo: "fora-da-paleta",
            arquivo: declaracao.arquivo,
            linha: declaracao.linha,
            mensagem: `Cor ${cor} fora da paleta dos tokens: fio de outra meada no meio do tecido.`,
            trecho: `${declaracao.propriedade}: ${declaracao.valor}`,
          });
        }
        literaisPorArquivo.set(declaracao.arquivo, registro);
      }
    }
  }

  // Duplicação e especificidade.
  let duplicacoes = 0;
  const seletoresVistos = new Map<string, { arquivo: string; linha: number }>();
  const blocosVistos = new Map<string, { arquivo: string; linha: number; seletor: string }>();
  const valoresVistos = new Map<
    string,
    { vezes: number; arquivo: string; linha: number; ordemArquivo: number }
  >();
  let especificidadeAlta = 0;
  let maxima: Relatorio["especificidadeMaxima"] = null;
  const maximaPorArquivo = new Map<string, [number, number, number]>();

  for (const regra of regras) {
    const ehAtRegra = regra.seletores.every((s) => s.startsWith("@"));
    for (const seletor of regra.seletores) {
      if (seletor.startsWith("@")) continue;
      const normalizado = seletor.replace(/\s+/g, " ").trim();
      const anterior = seletoresVistos.get(normalizado);
      if (anterior) {
        duplicacoes++;
        achados.push({
          tipo: "seletor-duplicado",
          arquivo: regra.arquivo,
          linha: regra.linha,
          mensagem: `Seletor ${normalizado} repetido (já apareceu em ${anterior.arquivo}:${anterior.linha}): junte os blocos ou diferencie o fio.`,
          trecho: normalizado,
        });
      } else {
        seletoresVistos.set(normalizado, { arquivo: regra.arquivo, linha: regra.linha });
      }
      const espec = especificidade(seletor);
      const atualArquivo = maximaPorArquivo.get(regra.arquivo) ?? [0, 0, 0];
      if (compararEspecificidade(espec, atualArquivo) > 0) {
        maximaPorArquivo.set(regra.arquivo, espec);
      }
      if (!maxima || compararEspecificidade(espec, maxima.valor) > 0) {
        maxima = { seletor, arquivo: regra.arquivo, linha: regra.linha, valor: espec };
      }
      if (espec[0] >= 1 || espec[1] >= 4) {
        especificidadeAlta++;
        achados.push({
          tipo: "especificidade-alta",
          arquivo: regra.arquivo,
          linha: regra.linha,
          mensagem: `Especificidade (${espec.join(", ")}) de ${normalizado}: ${espec[0] >= 1 ? "ID no seletor" : "classes demais empilhadas"} — sobrescrever isso pede força bruta.`,
          trecho: normalizado,
        });
      }
      if (compostos(seletor) >= 5) {
        achados.push({
          tipo: "seletor-profundo",
          arquivo: regra.arquivo,
          linha: regra.linha,
          mensagem: `Seletor ${normalizado} atravessa ${compostos(seletor)} compostos: amarra o estilo à árvore inteira do HTML.`,
          trecho: normalizado,
        });
      }
    }

    const propriedadesVistas = new Map<string, number>();
    for (const declaracao of regra.declaracoes) {
      const anterior = propriedadesVistas.get(declaracao.propriedade);
      if (anterior !== undefined) {
        duplicacoes++;
        achados.push({
          tipo: "propriedade-duplicada",
          arquivo: declaracao.arquivo,
          linha: declaracao.linha,
          mensagem: `Propriedade ${declaracao.propriedade} repetida no mesmo bloco (primeira na linha ${anterior}); só a última vale.`,
          trecho: `${declaracao.propriedade}: ${declaracao.valor}`,
        });
      } else {
        propriedadesVistas.set(declaracao.propriedade, declaracao.linha);
      }
      if (
        PROPRIEDADES_VALOR_REPETIDO.has(declaracao.propriedade) &&
        !declaracao.valor.includes("var(")
      ) {
        const chave = `${declaracao.propriedade}: ${declaracao.valor.replace(/\s+/g, " ").toLowerCase()}`;
        const registro = valoresVistos.get(chave) ?? {
          vezes: 0,
          arquivo: declaracao.arquivo,
          linha: declaracao.linha,
          ordemArquivo: declaracao.ordemArquivo,
        };
        registro.vezes++;
        registro.arquivo = declaracao.arquivo;
        registro.linha = declaracao.linha;
        registro.ordemArquivo = declaracao.ordemArquivo;
        valoresVistos.set(chave, registro);
      }
    }

    if (!ehAtRegra && regra.declaracoes.length >= 2) {
      const assinatura = regra.declaracoes
        .map((d) => `${d.propriedade}:${d.valor.replace(/\s+/g, " ").toLowerCase()}${d.importante ? "!" : ""}`)
        .sort()
        .join(";");
      const anterior = blocosVistos.get(assinatura);
      if (anterior) {
        duplicacoes++;
        achados.push({
          tipo: "bloco-duplicado",
          arquivo: regra.arquivo,
          linha: regra.linha,
          mensagem: `Bloco de ${regra.seletores.join(", ")} idêntico ao de ${anterior.seletor} (${anterior.arquivo}:${anterior.linha}): um fio só, dois nomes — considere uma classe comum.`,
          trecho: regra.seletores.join(", "),
        });
      } else {
        blocosVistos.set(assinatura, {
          arquivo: regra.arquivo,
          linha: regra.linha,
          seletor: regra.seletores.join(", "),
        });
      }
    }
  }
  for (const [chave, registro] of valoresVistos) {
    if (registro.vezes >= 3) {
      duplicacoes++;
      achados.push({
        tipo: "valor-repetido",
        arquivo: registro.arquivo,
        linha: registro.linha,
        mensagem: `Valor literal "${chave}" repetido ${registro.vezes} vezes: tamanho de token, escrito à mão em cada passagem.`,
        trecho: chave,
      });
    }
  }

  const ordemPorNome = new Map(fontes.map((fonte, indice) => [fonte.nome, indice]));
  achados.sort(
    (x, y) =>
      (ordemPorNome.get(x.arquivo) ?? 0) - (ordemPorNome.get(y.arquivo) ?? 0) ||
      x.linha - y.linha ||
      x.tipo.localeCompare(y.tipo),
  );

  const usosTokenCor = usos.filter(
    (uso) => corDoToken.has(uso.nome) || uso.nome.startsWith("--cor"),
  ).length;
  const participacaoTokenCor =
    usosTokenCor + coresLiterais === 0
      ? 100
      : arredondar1((usosTokenCor / (usosTokenCor + coresLiterais)) * 100);

  const contar = (tipo: TipoAchado): number =>
    achados.filter((achado) => achado.tipo === tipo).length;
  const penalidade =
    Math.min(24, contar("fora-da-paleta") * 4) +
    Math.min(8, contar("cor-solta") * 1) +
    Math.min(15, contar("token-orfao") * 3) +
    Math.min(15, contar("token-indefinido") * 5) +
    Math.min(18, duplicacoes * 3) +
    Math.min(16, contar("especificidade-alta") * 4) +
    Math.min(8, contar("seletor-profundo") * 2) +
    Math.min(10, contar("importante") * 2) +
    Math.min(10, contar("import-externo") * 5) +
    Math.min(10, contar("arquivo-invalido") * 5);
  const saude = arredondar1(Math.max(0, 100 - penalidade));
  const veredito =
    saude >= 90
      ? "Tecido firme: cada fio na paleta e nenhum nó à vista."
      : saude >= 70
        ? "Trama boa, com alguns fios soltos para arrematar."
        : saude >= 50
          ? "O tecido segura, mas a meada pede organização."
          : "Urdidura embaraçada: vale parar o tear e refazer a paleta.";

  const tecidos: TecidoInfo[] = fontes.map((fonte) => {
    const regrasArquivo = regras.filter((regra) => regra.arquivo === fonte.nome);
    const literais = literaisPorArquivo.get(fonte.nome) ?? { total: 0, fora: 0 };
    return {
      nome: fonte.nome,
      regras: regrasArquivo.length,
      declaracoes: regrasArquivo.reduce((soma, regra) => soma + regra.declaracoes.length, 0),
      tokensDefinidos: tokensBrutos.filter((token) => token.arquivo === fonte.nome).length,
      usosVar: usos.filter((uso) => uso.arquivo === fonte.nome).length,
      coresLiterais: literais.total,
      coresForaPaleta: literais.fora,
      especificidadeMaxima: maximaPorArquivo.get(fonte.nome) ?? [0, 0, 0],
      achados: achados.filter((achado) => achado.arquivo === fonte.nome).length,
    };
  });

  return {
    arquivos: fontes.map((fonte) => fonte.nome),
    totais: {
      arquivos: fontes.length,
      regras: regras.length,
      seletores: regras.reduce(
        (soma, regra) => soma + regra.seletores.filter((s) => !s.startsWith("@")).length,
        0,
      ),
      declaracoes: regras.reduce((soma, regra) => soma + regra.declaracoes.length, 0),
      tokensDefinidos: tokensBrutos.length,
      tokensUsados: [...definidos.keys()].filter((nome) => (usosPorNome.get(nome) ?? 0) > 0)
        .length,
      tokensOrfaos: contar("token-orfao"),
      tokensIndefinidos: indefinidos.size,
      usosVar: usos.length,
      usosTokenCor,
      coresLiterais,
      coresForaPaleta,
      coresSoltas,
      paleta: paleta.length,
      duplicacoes,
      importantes,
      especificidadeAlta,
      achados: achados.length,
    },
    paleta,
    tokens,
    tecidos,
    especificidadeMaxima: maxima,
    participacaoTokenCor,
    saude,
    veredito,
    achados,
  };
}
