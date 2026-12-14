// cli.test.ts — comandos, códigos de saída e gráfico determinístico.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = fileURLToPath(new URL("..", import.meta.url));
const BIN = join(RAIZ, "bin", "ara458");

function rodar(args: string[], cwd = RAIZ) {
  return spawnSync(BIN, args, { cwd, encoding: "utf-8" });
}

test("help e --version saem 0", () => {
  const ajuda = rodar(["help"]);
  assert.equal(ajuda.status, 0);
  assert.match(ajuda.stdout, /ARA 458 · Trama/);
  assert.match(ajuda.stdout, /scan/);
  const versao = rodar(["--version"]);
  assert.equal(versao.status, 0);
  assert.match(versao.stdout, /ara458-trama 1\.0\.0/);
});

test("demo mostra as âncoras do exemplo", () => {
  const demo = rodar(["demo"]);
  assert.equal(demo.status, 0);
  assert.match(demo.stdout, /Saúde da trama: 58,0\/100/);
  assert.match(demo.stdout, /Achados \(15\)/);
  assert.match(demo.stdout, /72,2% das cores via token/);
});

test("demo --json é JSON com os totais", () => {
  const demo = rodar(["demo", "--json"]);
  assert.equal(demo.status, 0);
  const relatorio = JSON.parse(demo.stdout);
  assert.equal(relatorio.totais.achados, 15);
  assert.equal(relatorio.saude, 58);
  assert.equal(relatorio.paleta.length, 7);
});

test("scan do exemplo sai 1 (saúde abaixo de 70)", () => {
  const scan = rodar(["scan", "exemplo"]);
  assert.equal(scan.status, 1);
  assert.match(scan.stdout, /tokens\.css/);
});

test("scan de tecido limpo sai 0; pasta vazia e comando errado saem 2", () => {
  const pasta = mkdtempSync(join(tmpdir(), "ara458-"));
  writeFileSync(
    join(pasta, "limpo.css"),
    ":root{--cor-linha:#b3402a}.a{color:var(--cor-linha)}\n",
  );
  assert.equal(rodar(["scan", pasta]).status, 0);
  const vazia = mkdtempSync(join(tmpdir(), "ara458-vazia-"));
  assert.equal(rodar(["scan", vazia]).status, 2);
  assert.equal(rodar(["scan"]).status, 2);
  assert.equal(rodar(["voar"]).status, 2);
  assert.equal(rodar(["scan", join(pasta, "nao-existe")]).status, 2);
});

test("scan aceita arquivo único e JSON de tokens na pasta", () => {
  const pasta = mkdtempSync(join(tmpdir(), "ara458-tokens-"));
  writeFileSync(
    join(pasta, "design-tokens.json"),
    JSON.stringify({ cor: { linha: { $value: "#b3402a" } } }),
  );
  writeFileSync(join(pasta, "a.css"), ".a{color:var(--cor-linha)}\n");
  writeFileSync(join(pasta, "package.json"), JSON.stringify({ name: "x" }));
  const scan = rodar(["scan", pasta, "--json"]);
  assert.equal(scan.status, 0);
  const relatorio = JSON.parse(scan.stdout);
  assert.deepEqual(relatorio.arquivos.sort(), ["a.css", "design-tokens.json"]);
});

test("grafico regenerado é byte a byte igual ao assets/grafico.svg", () => {
  const gerado = execFileSync(BIN, ["grafico"], { cwd: RAIZ });
  const emDisco = readFileSync(join(RAIZ, "assets", "grafico.svg"));
  assert.ok(gerado.equals(emDisco));
  assert.match(gerado.toString("utf-8"), /saúde 58,0\/100/);
});
