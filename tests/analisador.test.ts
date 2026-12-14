// analisador.test.ts — âncoras do exemplo e do subconjunto de CSS/tokens.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  analisarArquivos,
  especificidade,
  extensaoSuportada,
  extrairCores,
} from "../src/analisador.ts";
import { FONTES_EXEMPLO } from "../src/exemplo.ts";

function css(conteudo: string, nome = "tecido.css") {
  return analisarArquivos([{ nome, conteudo }]);
}
function tipos(relatorio: ReturnType<typeof css>): string[] {
  return relatorio.achados.map((achado) => achado.tipo);
}

test("exemplo embutido é byte a byte igual aos arquivos de exemplo/", () => {
  for (const fonte of FONTES_EXEMPLO) {
    const emDisco = readFileSync(new URL(`../exemplo/${fonte.nome}`, import.meta.url), "utf-8");
    assert.equal(fonte.conteudo, emDisco, fonte.nome);
  }
});

test("demo determinística: números âncora do tecido de exemplo", () => {
  const relatorio = analisarArquivos(FONTES_EXEMPLO);
  assert.equal(relatorio.totais.arquivos, 3);
  assert.equal(relatorio.totais.regras, 12);
  assert.equal(relatorio.totais.seletores, 12);
  assert.equal(relatorio.totais.declaracoes, 41);
  assert.equal(relatorio.totais.tokensDefinidos, 10);
  assert.equal(relatorio.totais.tokensUsados, 9);
  assert.equal(relatorio.totais.tokensOrfaos, 1);
  assert.equal(relatorio.totais.tokensIndefinidos, 1);
  assert.equal(relatorio.totais.usosVar, 17);
  assert.equal(relatorio.totais.paleta, 7);
  assert.equal(relatorio.totais.coresLiterais, 5);
  assert.equal(relatorio.totais.coresForaPaleta, 2);
  assert.equal(relatorio.totais.coresSoltas, 3);
  assert.equal(relatorio.totais.duplicacoes, 5);
  assert.equal(relatorio.totais.importantes, 1);
  assert.equal(relatorio.totais.especificidadeAlta, 1);
  assert.equal(relatorio.totais.achados, 15);
  assert.equal(relatorio.participacaoTokenCor, 72.2);
  assert.equal(relatorio.saude, 58);
  assert.deepEqual(relatorio.especificidadeMaxima?.valor, [1, 2, 1]);
  assert.equal(relatorio.especificidadeMaxima?.seletor, "#topo .nav .item a");
});

test("demo: um achado de cada tipo plantado, nas linhas certas", () => {
  const relatorio = analisarArquivos(FONTES_EXEMPLO);
  const porTipo = new Map<string, number>();
  for (const achado of relatorio.achados) {
    porTipo.set(achado.tipo, (porTipo.get(achado.tipo) ?? 0) + 1);
  }
  assert.equal(porTipo.get("fora-da-paleta"), 2);
  assert.equal(porTipo.get("cor-solta"), 3);
  assert.equal(porTipo.get("token-orfao"), 1);
  assert.equal(porTipo.get("token-indefinido"), 1);
  assert.equal(porTipo.get("seletor-duplicado"), 1);
  assert.equal(porTipo.get("bloco-duplicado"), 1);
  assert.equal(porTipo.get("propriedade-duplicada"), 1);
  assert.equal(porTipo.get("valor-repetido"), 2);
  assert.equal(porTipo.get("especificidade-alta"), 1);
  assert.equal(porTipo.get("seletor-profundo"), 1);
  assert.equal(porTipo.get("importante"), 1);
  const orfao = relatorio.achados.find((a) => a.tipo === "token-orfao");
  assert.equal(orfao?.arquivo, "tokens.css");
  assert.equal(orfao?.linha, 9);
});

test("extensões suportadas: .css e .json", () => {
  assert.equal(extensaoSuportada("a.css"), true);
  assert.equal(extensaoSuportada("tokens.JSON"), true);
  assert.equal(extensaoSuportada("a.scss"), false);
  assert.equal(extensaoSuportada("a.ts"), false);
});

test("normalização de cores: hex curto, rgb, hsl e nomeada", () => {
  assert.deepEqual(extrairCores("color", "#B34"), ["#bb3344"]);
  assert.deepEqual(extrairCores("color", "rgb(179, 64, 42)"), ["#b3402a"]);
  assert.deepEqual(extrairCores("color", "hsl(0, 100%, 50%)"), ["#ff0000"]);
  assert.deepEqual(extrairCores("background", "tomato"), ["#ff6347"]);
  assert.deepEqual(extrairCores("font-family", "Georgia, serif"), []);
  assert.deepEqual(extrairCores("color", "var(--cor-linha)"), []);
  assert.deepEqual(extrairCores("color", "rgba(179, 64, 42, 0.5)"), [
    "rgba(179, 64, 42, 0.5)",
  ]);
});

test("cor fora da paleta e cor solta são distinguidas", () => {
  const relatorio = css(
    ":root{--cor-linha:#b3402a}.a{color:#b3402a}.b{color:#123456}.c{color:var(--cor-linha)}",
  );
  assert.equal(relatorio.totais.coresForaPaleta, 1);
  assert.equal(relatorio.totais.coresSoltas, 1);
  const solta = relatorio.achados.find((a) => a.tipo === "cor-solta");
  assert.match(solta?.mensagem ?? "", /var\(--cor-linha\)/);
});

test("sem paleta, cor literal não é julgada", () => {
  const relatorio = css(".a{color:#123456;background:#abcdef}");
  assert.equal(relatorio.totais.paleta, 0);
  assert.equal(relatorio.totais.coresLiterais, 2);
  assert.equal(relatorio.totais.coresForaPaleta, 0);
  assert.equal(relatorio.achados.length, 0);
});

test("token órfão, indefinido com e sem reserva, duplicado", () => {
  const relatorio = css(
    ":root{--usado:1px;--orfao:2px;--usado:3px}" +
      ".a{margin:var(--usado);padding:var(--sumiu);gap:var(--talvez, 4px)}",
  );
  assert.ok(tipos(relatorio).includes("token-orfao"));
  assert.ok(tipos(relatorio).includes("token-duplicado"));
  const indefinidos = relatorio.achados.filter((a) => a.tipo === "token-indefinido");
  assert.equal(indefinidos.length, 1);
  assert.match(indefinidos[0].mensagem, /--sumiu/);
});

test("uso de token dentro de outro token conta como uso", () => {
  const relatorio = css(":root{--base:#111111;--apelido:var(--base)}.a{color:var(--apelido)}");
  assert.equal(relatorio.totais.tokensOrfaos, 0);
});

test("tokens JSON (DTCG) viram paleta e nome --caminho", () => {
  const relatorio = analisarArquivos([
    {
      nome: "tokens.json",
      conteudo: JSON.stringify({
        cor: { linha: { $value: "#b3402a", $type: "color" }, papel: { $value: "#f6efe3" } },
        espaco: { base: { $value: "16px" } },
      }),
    },
    { nome: "a.css", conteudo: ".a{background:var(--cor-linha);color:var(--cor-papel);border-color:#b3402a;padding:var(--espaco-base)}" },
  ]);
  assert.equal(relatorio.totais.tokensDefinidos, 3);
  assert.equal(relatorio.totais.paleta, 2);
  assert.equal(relatorio.totais.coresSoltas, 1);
  assert.equal(relatorio.totais.tokensOrfaos, 0);
});

test("JSON de tokens inválido vira achado, não exceção", () => {
  const relatorio = analisarArquivos([{ nome: "tokens.json", conteudo: "{quebrado" }]);
  assert.deepEqual(tipos(relatorio), ["arquivo-invalido"]);
});

test("duplicação: seletor, propriedade, bloco e valor repetido", () => {
  const relatorio = css(
    ".a{color:red;color:blue;padding:8px}" +
      ".a{margin:0}" +
      ".b{padding:8px;gap:2px}" +
      ".c{gap:2px;padding:8px}" +
      ".d{padding:8px}",
  );
  // .a repetido; color repetido; bloco .b=.c; padding:8px 4 vezes.
  assert.equal(relatorio.totais.duplicacoes, 4);
  assert.ok(tipos(relatorio).includes("seletor-duplicado"));
  assert.ok(tipos(relatorio).includes("propriedade-duplicada"));
  assert.ok(tipos(relatorio).includes("bloco-duplicado"));
  assert.ok(tipos(relatorio).includes("valor-repetido"));
});

test("especificidade: id, classe, elemento, :where e :is", () => {
  assert.deepEqual(especificidade("#topo .nav a"), [1, 1, 1]);
  assert.deepEqual(especificidade(".a.b:hover"), [0, 3, 0]);
  assert.deepEqual(especificidade("ul li::before"), [0, 0, 3]);
  assert.deepEqual(especificidade(":where(#x .y) span"), [0, 0, 1]);
  assert.deepEqual(especificidade(":is(#x, .y) span"), [1, 0, 1]);
  assert.deepEqual(especificidade("[type='text'].campo"), [0, 2, 0]);
  assert.deepEqual(especificidade("*"), [0, 0, 0]);
});

test("especificidade alta por ID e por pilha de classes; profundo à parte", () => {
  const relatorio = css("#x{color:red}.a.b.c.d{color:blue}body main section article p span{margin:0}");
  assert.equal(relatorio.totais.especificidadeAlta, 2);
  assert.equal(relatorio.achados.filter((a) => a.tipo === "seletor-profundo").length, 1);
});

test("@media e aninhamento moderno entram na análise", () => {
  const relatorio = css(
    ":root{--cor-linha:#b3402a}" +
      "@media (min-width: 600px){.a{color:#00ff00}}" +
      ".cartao{color:var(--cor-linha);&:hover{color:#0000ff}.titulo{margin:0}}",
  );
  assert.equal(relatorio.totais.coresForaPaleta, 2);
  const seletores = relatorio.tecidos[0].regras;
  assert.equal(seletores, 5);
});

test("@keyframes não vira seletor e @import externo é apontado", () => {
  const relatorio = css(
    '@import url("https://exemplo.invalid/fonte.css");' +
      "@keyframes girar{from{transform:rotate(0)}to{transform:rotate(1turn)}}" +
      ".a{animation:girar 1s}",
  );
  assert.deepEqual(tipos(relatorio), ["import-externo"]);
  assert.equal(relatorio.totais.regras, 1);
});

test("comentários não contam como código", () => {
  const relatorio = css("/* .fantasma{color:#123456} */\n.a{margin:0 /* padding:9px */}");
  assert.equal(relatorio.totais.regras, 1);
  assert.equal(relatorio.totais.coresLiterais, 0);
  assert.equal(relatorio.saude, 100);
});

test("tecido limpo tem saúde 100 e nenhum achado", () => {
  const relatorio = css(
    ":root{--cor-linha:#b3402a;--espaco:16px}.a{color:var(--cor-linha);padding:var(--espaco)}",
  );
  assert.equal(relatorio.saude, 100);
  assert.equal(relatorio.achados.length, 0);
  assert.equal(relatorio.participacaoTokenCor, 100);
});
