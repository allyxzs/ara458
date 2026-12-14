// pagina.ts — o tear do ARA 458 Trama, em HTML/CSS/JS inline.
// Sem CDN, sem fonte externa, sem imagem externa: a urdidura é feita de
// fios verticais nas cores da paleta analisada, a lançadeira atravessa
// ao analisar, e a ficha de papel ao lado traz as contas. Tudo local.

export const PAGINA = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 458 · Trama — cada cor, no seu fio</title>
<style>
  * { box-sizing: border-box; }
  body {
    margin: 0; color: #3d2c1c;
    font-family: Georgia, "Times New Roman", serif;
    background:
      repeating-linear-gradient(90deg, rgba(120,90,50,.07) 0 2px, transparent 2px 68px),
      linear-gradient(180deg, #f2e8d5, #e9dcbf 70%, #dfcda6);
    min-height: 100vh;
  }
  header { max-width: 1180px; margin: 0 auto; padding: 26px 20px 4px; }
  h1 { margin: 0; font-size: 34px; letter-spacing: .5px; }
  h1 .numero { color: #b3402a; }
  .slogan { margin: 4px 0 0; font-style: italic; color: #6d5638; font-size: 17px; }
  .local { margin: 6px 0 0; font-size: 13.5px; color: #6d5638; }
  main {
    max-width: 1180px; margin: 0 auto; padding: 16px 20px 34px;
    display: grid; grid-template-columns: minmax(420px, 1.25fr) minmax(320px, 1fr);
    gap: 26px; align-items: start;
  }
  @media (max-width: 900px) { main { grid-template-columns: 1fr; } }

  /* ---------- o tear ---------- */
  .tear { position: relative; padding: 0 6px 46px; }
  .viga {
    height: 26px; border-radius: 5px; position: relative; z-index: 3;
    background:
      repeating-linear-gradient(93deg, rgba(60,38,16,.22) 0 2px, transparent 2px 46px),
      linear-gradient(180deg, #96683a, #7a5230 55%, #64401f);
    box-shadow: 0 3px 6px rgba(61,44,28,.35), inset 0 1px 0 rgba(255,230,190,.45);
  }
  .viga::after {
    content: ""; position: absolute; inset: 9px 14px auto; height: 2px;
    background: rgba(60,38,16,.35); border-radius: 2px;
  }
  .montantes { position: relative; }
  .montante {
    position: absolute; top: -4px; bottom: -4px; width: 24px; z-index: 3;
    background:
      repeating-linear-gradient(4deg, rgba(60,38,16,.2) 0 2px, transparent 2px 38px),
      linear-gradient(90deg, #8a5f36, #a06c3c 45%, #6f4a26);
    border-radius: 4px; box-shadow: 2px 0 5px rgba(61,44,28,.3);
  }
  .montante.esq { left: 0; } .montante.dir { right: 0; }
  .cavilha {
    position: absolute; width: 11px; height: 11px; border-radius: 50%; z-index: 4;
    background: radial-gradient(circle at 35% 32%, #c99a63, #5d3d20 75%);
    box-shadow: inset 0 -1px 2px rgba(0,0,0,.5);
  }
  .quadro {
    position: relative; margin: 0 24px; height: 430px; overflow: hidden;
    background: linear-gradient(180deg, #f7efdb, #efe2c6);
    box-shadow: inset 0 0 34px rgba(120,90,50,.28);
  }
  .urdidura {
    position: absolute; inset: 0 16px; display: flex;
    justify-content: space-between; z-index: 1;
  }
  .fio {
    width: 5px; height: 100%; border-radius: 3px;
    box-shadow: 1px 0 1px rgba(61,44,28,.35), inset -1px 0 1px rgba(0,0,0,.22);
  }
  .fio.solto { transform: rotate(7deg); transform-origin: top center; opacity: .92; }
  .pente {
    position: absolute; left: 8px; right: 8px; top: 34px; height: 44px; z-index: 2;
    border-top: 7px solid #8a5f36; border-bottom: 7px solid #8a5f36;
    background: repeating-linear-gradient(90deg, rgba(122,82,48,.75) 0 2px, transparent 2px 13px);
    opacity: .8;
  }
  .liso {
    position: absolute; left: 10px; right: 10px; top: 148px; height: 10px; z-index: 2;
    background: linear-gradient(180deg, #a06c3c, #7a5230); border-radius: 4px;
    box-shadow: 0 2px 4px rgba(61,44,28,.3);
  }
  .liso::after {
    content: ""; position: absolute; left: 6px; right: 6px; top: 10px; height: 26px;
    background: repeating-linear-gradient(90deg, rgba(90,64,36,.65) 0 2px, transparent 2px 15px);
  }
  .tecido {
    position: absolute; left: 12px; right: 12px; bottom: 0; height: 168px; z-index: 2;
    background:
      repeating-linear-gradient(90deg, rgba(255,255,255,.13) 0 5px, rgba(0,0,0,.08) 5px 10px),
      repeating-linear-gradient(0deg,
        #b3402a 0 22px, #f6efe3 22px 34px, #4d7c5f 34px 56px,
        #d9a441 56px 68px, #3e6d9c 68px 90px, #f6efe3 90px 102px,
        #b3402a 102px 124px, #243447 124px 136px, #b3402a 136px 168px);
    box-shadow: 0 -3px 7px rgba(61,44,28,.28);
  }
  .tecido::before {
    content: ""; position: absolute; left: 0; right: 0; top: -3px; height: 5px;
    background: repeating-linear-gradient(90deg, #f6efe3 0 7px, transparent 7px 13px);
    opacity: .85;
  }
  .lancadeira {
    position: absolute; top: 206px; left: 26px; width: 208px; height: 34px; z-index: 5;
    transition: left 1.15s cubic-bezier(.45,.05,.35,1), transform 1.15s ease;
    filter: drop-shadow(0 4px 4px rgba(61,44,28,.4));
  }
  .lancadeira .corpo {
    position: absolute; inset: 0;
    background: linear-gradient(180deg, #8a5f36, #5d3d20 70%);
    clip-path: polygon(0 50%, 14% 8%, 86% 8%, 100% 50%, 86% 92%, 14% 92%);
  }
  .lancadeira .cavidade {
    position: absolute; left: 17%; right: 17%; top: 24%; height: 52%;
    background: #33200e; border-radius: 999px;
  }
  .lancadeira .bobina {
    position: absolute; left: 23%; right: 23%; top: 34%; height: 32%;
    border-radius: 999px;
    background: repeating-linear-gradient(90deg, #b3402a 0 4px, #93331f 4px 8px);
  }
  .lancadeira.passando { left: calc(100% - 234px); transform: rotate(-2deg); }
  .franja {
    margin: 0 40px; height: 40px; display: flex; justify-content: space-between;
  }
  .franja span { width: 4px; height: 38px; border-radius: 2px; opacity: .9; }
  .pedais { display: flex; gap: 14px; justify-content: center; margin-top: 2px; }
  .pedal {
    width: 118px; height: 13px; border-radius: 4px; transform: rotate(-3deg);
    background: linear-gradient(180deg, #96683a, #64401f);
    box-shadow: 0 3px 5px rgba(61,44,28,.35);
  }
  .pedal + .pedal { transform: rotate(2deg) translateY(4px); }
  .legenda-tear { text-align: center; color: #6d5638; font-style: italic; margin: 12px 0 0; font-size: 14px; }

  /* ---------- ficha e controles ---------- */
  .ficha {
    background:
      repeating-linear-gradient(0deg, transparent 0 27px, rgba(160,120,70,.16) 27px 28px),
      #fbf6ea;
    border: 1px solid #c9b48c; border-radius: 6px; padding: 20px 22px 16px;
    box-shadow: 0 5px 14px rgba(61,44,28,.22); transform: rotate(.4deg);
    position: relative;
  }
  .ficha::before {
    content: ""; position: absolute; top: 9px; left: 50%; width: 14px; height: 14px;
    margin-left: -7px; border-radius: 50%;
    background: radial-gradient(circle at 35% 30%, #e0705a, #93331f 75%);
    box-shadow: 0 2px 3px rgba(61,44,28,.45);
  }
  .ficha h2 {
    margin: 12px 0 4px; text-align: center; font-size: 16px;
    letter-spacing: 3px; text-transform: uppercase;
  }
  .saude { text-align: center; margin: 6px 0 2px; }
  .saude strong { font-size: 40px; color: #b3402a; }
  .veredito { text-align: center; font-style: italic; color: #6d5638; margin: 0 0 12px; }
  table.contas { width: 100%; border-collapse: collapse; font-size: 15px; }
  table.contas td { padding: 4.5px 2px; border-bottom: 1px dotted #c9b48c; }
  table.contas td:last-child { text-align: right; font-weight: bold; color: #243447; }
  .novelos { display: flex; flex-wrap: wrap; gap: 12px; margin: 16px 0 4px; }
  .novelo { text-align: center; width: 64px; }
  .novelo .bola {
    width: 44px; height: 44px; margin: 0 auto; border-radius: 50%;
    box-shadow: inset -6px -8px 10px rgba(0,0,0,.28), 0 3px 5px rgba(61,44,28,.3);
  }
  .novelo small { display: block; margin-top: 4px; font-size: 10.5px; color: #6d5638; word-break: break-all; }
  .novelo.orfa .bola { outline: 2px dashed #93331f; outline-offset: 3px; }

  .bancada {
    margin-top: 24px; background: #fbf6ea; border: 1px solid #c9b48c;
    border-radius: 6px; padding: 18px 20px; box-shadow: 0 4px 10px rgba(61,44,28,.18);
  }
  .bancada h2 { margin: 0 0 6px; font-size: 19px; }
  .bancada p { margin: 0 0 12px; color: #6d5638; font-size: 14px; }
  label { display: block; font-size: 13.5px; margin: 10px 0 4px; color: #5d4a30; }
  input[type="text"], textarea {
    width: 100%; padding: 9px 11px; border: 1px solid #b39b6d; border-radius: 4px;
    background: #fffdf6; color: #3d2c1c; font-family: "Courier New", monospace; font-size: 13.5px;
  }
  textarea { min-height: 150px; resize: vertical; }
  .botoes { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 14px; }
  button {
    font-family: Georgia, serif; font-size: 15px; cursor: pointer;
    padding: 10px 18px; border-radius: 999px; border: 2px solid #7a5230;
    background: linear-gradient(180deg, #96683a, #7a5230); color: #fbf6ea;
    box-shadow: 0 3px 6px rgba(61,44,28,.35);
  }
  button.secundario { background: #fbf6ea; color: #7a5230; }
  button:hover { filter: brightness(1.07); }
  button:focus-visible, input:focus-visible, textarea:focus-visible {
    outline: 3px solid #3e6d9c; outline-offset: 2px;
  }
  #estado { min-height: 20px; font-style: italic; color: #6d5638; margin-top: 10px; }

  .nos { margin-top: 24px; }
  .nos h2 { font-size: 20px; margin: 0 0 10px; }
  .no {
    background: #fbf6ea; border: 1px solid #d8c49c; border-left: 6px solid #b3402a;
    border-radius: 4px; padding: 10px 14px; margin-bottom: 9px;
    box-shadow: 0 2px 5px rgba(61,44,28,.14);
  }
  .no .tipo {
    display: inline-block; font-size: 11.5px; letter-spacing: 1px;
    text-transform: uppercase; background: #243447; color: #f6efe3;
    padding: 2px 8px; border-radius: 999px; margin-right: 8px;
  }
  .no .onde { font-family: "Courier New", monospace; font-size: 13px; color: #6d5638; }
  .no p { margin: 6px 0 0; font-size: 14.5px; }
  .no code {
    display: block; margin-top: 6px; font-size: 12.5px; color: #5d4a30;
    background: #f3ead6; padding: 5px 8px; border-radius: 3px; overflow-x: auto;
    white-space: nowrap;
  }
  footer { max-width: 1180px; margin: 0 auto; padding: 0 20px 30px; color: #6d5638; font-size: 13.5px; }
</style>
</head>
<body>
<header>
  <h1><span class="numero">ARA 458</span> · Trama</h1>
  <p class="slogan">Cada cor, no seu fio.</p>
  <p class="local">Análise local de CSS e design tokens: paleta, duplicação, tokens órfãos e especificidade. Nada sai desta máquina — o tear roda em 127.0.0.1.</p>
</header>
<main>
  <section aria-label="Tear">
    <div class="tear">
      <div class="viga"></div>
      <div class="montantes">
        <div class="montante esq"></div>
        <div class="montante dir"></div>
        <span class="cavilha" style="left:7px; top:6px"></span>
        <span class="cavilha" style="right:7px; top:6px"></span>
        <span class="cavilha" style="left:7px; bottom:6px"></span>
        <span class="cavilha" style="right:7px; bottom:6px"></span>
        <div class="quadro">
          <div class="urdidura" id="urdidura" aria-hidden="true"></div>
          <div class="pente" aria-hidden="true"></div>
          <div class="liso" aria-hidden="true"></div>
          <div class="tecido" aria-hidden="true"></div>
          <div class="lancadeira" id="lancadeira" aria-hidden="true">
            <div class="corpo"></div><div class="cavidade"></div><div class="bobina"></div>
          </div>
        </div>
      </div>
      <div class="viga"></div>
      <div class="franja" id="franja" aria-hidden="true"></div>
      <div class="pedais" aria-hidden="true"><div class="pedal"></div><div class="pedal"></div></div>
      <p class="legenda-tear" id="legenda">urdidura nas cores da paleta; fio torto é cor fora dela</p>
    </div>
    <section class="nos" aria-label="Achados">
      <h2>Nós e fios soltos</h2>
      <div id="achados"></div>
    </section>
  </section>
  <section aria-label="Ficha e bancada">
    <div class="ficha">
      <h2>Ficha do tecido</h2>
      <p class="saude"><strong id="saude">—</strong> /100</p>
      <p class="veredito" id="veredito">passando a lançadeira…</p>
      <table class="contas"><tbody id="contas"></tbody></table>
      <div class="novelos" id="novelos" aria-label="Novelos da paleta"></div>
    </div>
    <div class="bancada">
      <h2>Bancada</h2>
      <p>Cole um CSS (ou um JSON de tokens) e passe a lançadeira. O texto vai só até o servidor local e não é gravado em disco.</p>
      <label for="nome">Nome do arquivo</label>
      <input type="text" id="nome" value="tecido.css">
      <label for="conteudo">Conteúdo</label>
      <textarea id="conteudo" spellcheck="false">:root { --cor-linha: #b3402a; --cor-papel: #f6efe3; }
.botao { background: var(--cor-linha); color: #f6efe3; }
.aviso { background: #ffe9a8; }</textarea>
      <div class="botoes">
        <button id="analisar" type="button">Passar a lançadeira</button>
        <button id="demo" type="button" class="secundario">Ver o tecido de exemplo</button>
      </div>
      <p id="estado" aria-live="polite"></p>
    </div>
  </section>
</main>
<footer>ARA 458 Trama · família 4xx de ferramentas de dev locais e privadas · TypeScript no Node 22+, zero dependências.</footer>
<script>
"use strict";
function escapar(texto) {
  return String(texto).replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function numero(valor) { return Number(valor).toFixed(1).replace(".", ","); }
function passarLancadeira() {
  var lancadeira = document.getElementById("lancadeira");
  lancadeira.classList.remove("passando");
  void lancadeira.offsetWidth;
  lancadeira.classList.add("passando");
  setTimeout(function () { lancadeira.classList.remove("passando"); }, 1500);
}
function desenhar(relatorio) {
  var t = relatorio.totais;
  document.getElementById("saude").textContent = numero(relatorio.saude);
  document.getElementById("veredito").textContent = relatorio.veredito;
  var maxima = relatorio.especificidadeMaxima
    ? "(" + relatorio.especificidadeMaxima.valor.join(", ") + ") " + relatorio.especificidadeMaxima.seletor
    : "—";
  var linhas = [
    ["arquivos / regras / declarações", t.arquivos + " / " + t.regras + " / " + t.declaracoes],
    ["tokens definidos (usados)", t.tokensDefinidos + " (" + t.tokensUsados + ")"],
    ["paleta dos tokens", t.paleta + " cores"],
    ["cores via token", numero(relatorio.participacaoTokenCor) + "%"],
    ["cores literais", String(t.coresLiterais)],
    ["fora da paleta", String(t.coresForaPaleta)],
    ["cor solta (já é token)", String(t.coresSoltas)],
    ["token órfão / indefinido", t.tokensOrfaos + " / " + t.tokensIndefinidos],
    ["duplicações", String(t.duplicacoes)],
    ["!important", String(t.importantes)],
    ["especificidade máxima", maxima],
    ["achados", String(t.achados)]
  ];
  document.getElementById("contas").innerHTML = linhas.map(function (linha) {
    return "<tr><td>" + escapar(linha[0]) + "</td><td>" + escapar(linha[1]) + "</td></tr>";
  }).join("");
  var orfaos = {};
  relatorio.tokens.forEach(function (token) { if (token.orfa) orfaos[token.nome] = true; });
  document.getElementById("novelos").innerHTML = relatorio.paleta.map(function (item) {
    var nome = item.tokens[0] || item.cor;
    var classe = orfaos[nome] ? "novelo orfa" : "novelo";
    var titulo = item.tokens.join(", ") + " " + item.cor + (orfaos[nome] ? " (órfão)" : "");
    return '<div class="' + classe + '" title="' + escapar(titulo) + '">' +
      '<div class="bola" style="background:repeating-linear-gradient(48deg,' +
      item.cor + " 0 5px, rgba(0,0,0,.16) 5px 7px," + item.cor + ' 7px 12px)"></div>' +
      "<small>" + escapar(nome.replace("--cor-", "")) + "</small></div>";
  }).join("");
  var cores = relatorio.paleta.map(function (item) { return item.cor; });
  if (cores.length === 0) cores = ["#b8a888"];
  var fios = "";
  for (var i = 0; i < 34; i++) {
    fios += '<span class="fio" style="background:' + cores[i % cores.length] + '"></span>';
  }
  relatorio.achados.forEach(function (achado) {
    if (achado.tipo !== "fora-da-paleta") return;
    var cor = (achado.mensagem.match(/#[0-9a-f]{6}/) || ["#93331f"])[0];
    fios += '<span class="fio solto" style="background:' + cor + '"></span>';
  });
  document.getElementById("urdidura").innerHTML = fios;
  var franja = "";
  for (var j = 0; j < 34; j++) {
    franja += '<span style="background:' + cores[j % cores.length] + '"></span>';
  }
  document.getElementById("franja").innerHTML = franja;
  document.getElementById("legenda").textContent =
    "urdidura com " + t.paleta + " cores da paleta" +
    (t.coresForaPaleta > 0 ? "; " + t.coresForaPaleta + " fio(s) torto(s) fora dela" : "; nenhum fio fora dela");
  var caixa = document.getElementById("achados");
  if (relatorio.achados.length === 0) {
    caixa.innerHTML = '<div class="no"><p>Nenhum nó: tecido firme, cada cor no seu fio.</p></div>';
  } else {
    caixa.innerHTML = relatorio.achados.map(function (achado) {
      return '<article class="no"><span class="tipo">' + escapar(achado.tipo) + "</span>" +
        '<span class="onde">' + escapar(achado.arquivo) + ":" + achado.linha + "</span>" +
        "<p>" + escapar(achado.mensagem) + "</p>" +
        (achado.trecho ? "<code>" + escapar(achado.trecho) + "</code>" : "") +
        "</article>";
    }).join("");
  }
}
function estado(texto) { document.getElementById("estado").textContent = texto; }
function carregarDemo() {
  passarLancadeira();
  fetch("/api/demo").then(function (resposta) { return resposta.json(); })
    .then(function (relatorio) { desenhar(relatorio); estado("Tecido de exemplo no tear."); })
    .catch(function () { estado("Não consegui falar com o servidor local."); });
}
document.getElementById("demo").addEventListener("click", carregarDemo);
document.getElementById("analisar").addEventListener("click", function () {
  var nome = document.getElementById("nome").value.trim() || "tecido.css";
  var conteudo = document.getElementById("conteudo").value;
  passarLancadeira();
  fetch("/api/scan", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ arquivos: [{ nome: nome, conteudo: conteudo }] })
  }).then(function (resposta) {
    return resposta.json().then(function (dados) {
      if (!resposta.ok) throw new Error(dados.erro || "pedido inválido");
      return dados;
    });
  }).then(function (relatorio) {
    desenhar(relatorio);
    estado("Passagem feita em " + nome + ": " + relatorio.totais.achados + " achado(s).");
  }).catch(function (erro) { estado("A lançadeira travou: " + erro.message); });
});
carregarDemo();
</script>
</body>
</html>
`;
