// servidor.test.ts — API local: 200, 400, 404 e 405, só em 127.0.0.1.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { criarServidor } from "../src/servidor.ts";

let servidor: Server;
let base = "";

before(async () => {
  servidor = criarServidor();
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  const endereco = servidor.address();
  assert.ok(endereco && typeof endereco === "object");
  base = `http://127.0.0.1:${endereco.port}`;
});

after(async () => {
  await new Promise<void>((resolve) => servidor.close(() => resolve()));
});

test("GET / entrega o tear sem CDN", async () => {
  const resposta = await fetch(base + "/");
  assert.equal(resposta.status, 200);
  const pagina = await resposta.text();
  assert.match(pagina, /ARA 458/);
  assert.match(pagina, /lancadeira/);
  assert.doesNotMatch(pagina, /https?:\/\/(?!127\.0\.0\.1)/);
});

test("GET /api/saude e /api/demo respondem 200 em JSON", async () => {
  const saude = await fetch(base + "/api/saude");
  assert.equal(saude.status, 200);
  const dadosSaude = await saude.json();
  assert.equal(dadosSaude.ok, true);
  assert.equal(dadosSaude.servico, "ara458-trama");

  const demo = await fetch(base + "/api/demo");
  assert.equal(demo.status, 200);
  const relatorio = await demo.json();
  assert.equal(relatorio.totais.achados, 15);
  assert.equal(relatorio.saude, 58);
});

test("POST /api/scan analisa o CSS colado", async () => {
  const resposta = await fetch(base + "/api/scan", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      arquivos: [
        {
          nome: "tecido.css",
          conteudo: ":root{--cor-linha:#b3402a}.a{color:#123456}",
        },
      ],
    }),
  });
  assert.equal(resposta.status, 200);
  const relatorio = await resposta.json();
  assert.equal(relatorio.totais.coresForaPaleta, 1);
});

test("POST /api/scan inválido responde 400 em JSON", async () => {
  const casos = [
    "isto não é json",
    JSON.stringify({}),
    JSON.stringify({ arquivos: [] }),
    JSON.stringify({ arquivos: [{ nome: "a.scss", conteudo: ".a{}" }] }),
    JSON.stringify({ arquivos: [{ nome: "a.css" }] }),
    JSON.stringify({ arquivos: [{ conteudo: ".a{}" }] }),
  ];
  for (const corpo of casos) {
    const resposta = await fetch(base + "/api/scan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: corpo,
    });
    assert.equal(resposta.status, 400, corpo);
    const dados = await resposta.json();
    assert.ok(typeof dados.erro === "string" && dados.erro.length > 0);
  }
});

test("rota desconhecida é 404 e método errado é 405 com Allow", async () => {
  const naoExiste = await fetch(base + "/api/tear");
  assert.equal(naoExiste.status, 404);
  assert.ok((await naoExiste.json()).erro);

  const metodoErrado = await fetch(base + "/api/demo", { method: "POST" });
  assert.equal(metodoErrado.status, 405);
  assert.equal(metodoErrado.headers.get("allow"), "GET");

  const scanGet = await fetch(base + "/api/scan");
  assert.equal(scanGet.status, 405);
  assert.equal(scanGet.headers.get("allow"), "POST");

  const paginaPost = await fetch(base + "/", { method: "POST" });
  assert.equal(paginaPost.status, 405);
});
