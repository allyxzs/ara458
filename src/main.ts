// main.ts — CLI do ARA 458 Trama.
//
//   bin/ara458 demo             analisa o tecido de exemplo embutido
//   bin/ara458 scan <pasta>     analisa os .css/.json de tokens da pasta
//   bin/ara458 serve [porta]    tear web em 127.0.0.1:4580
//   bin/ara458 grafico          imprime o SVG determinístico
//   bin/ara458 help             esta ajuda
//
// Tudo local: nenhum arquivo sai da máquina.

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import {
  analisarArquivos,
  extensaoSuportada,
  formatarNumero,
} from "./analisador.ts";
import type { ArquivoFonte, Relatorio } from "./analisador.ts";
import { FONTES_EXEMPLO } from "./exemplo.ts";
import { gerarGrafico } from "./grafico.ts";
import { servir, PORTA_PADRAO } from "./servidor.ts";

export const VERSAO = "1.0.0";
const PASTAS_IGNORADAS = new Set([
  "node_modules",
  ".git",
  "dist",
  "build",
  "coverage",
  ".next",
  "vendor",
]);
const LIMITE_ARQUIVO = 2 * 1024 * 1024;

const AJUDA = `ARA 458 · Trama ${VERSAO}
Cada cor, no seu fio.

Análise local de CSS e design tokens (TypeScript no Node 22+, zero
dependências): cores fora da paleta, cor solta que já é token, tokens
órfãos/indefinidos/duplicados, duplicação de seletor, bloco,
propriedade e valor, especificidade alta, seletor profundo e
!important. Nada é enviado a serviço nenhum.

Uso:
  bin/ara458 demo              analisa o tecido de exemplo embutido
  bin/ara458 demo --json       o mesmo, em JSON
  bin/ara458 scan <pasta>      analisa os .css e .json (tokens) da
                               pasta (recursivo; aceita um arquivo)
  bin/ara458 scan <pasta> --json
                               o mesmo, em JSON
  bin/ara458 serve [porta]     tear web em http://127.0.0.1:${PORTA_PADRAO}
  bin/ara458 grafico           imprime assets/grafico.svg (determinístico)
  bin/ara458 help              esta ajuda
  bin/ara458 --version         versão

Códigos de saída do scan: 0 com saúde da trama de 70 ou mais,
1 abaixo de 70, 2 uso incorreto ou pasta ilegível.
`;

export function coletarFontes(caminho: string): ArquivoFonte[] {
  const raiz = resolve(caminho);
  const fontes: ArquivoFonte[] = [];
  const info = statSync(raiz);
  if (info.isFile()) {
    if (!extensaoSuportada(raiz)) {
      throw new Error(`extensão não suportada: ${caminho} (use .css ou .json)`);
    }
    fontes.push({
      nome: caminho.split("/").pop() ?? caminho,
      conteudo: readFileSync(raiz, "utf-8"),
    });
    return fontes;
  }
  function varrer(dir: string): void {
    const entradas = readdirSync(dir, { withFileTypes: true }).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
    for (const entrada of entradas) {
      const filho = join(dir, entrada.name);
      if (entrada.isDirectory()) {
        if (!PASTAS_IGNORADAS.has(entrada.name) && !entrada.name.startsWith(".")) {
          varrer(filho);
        }
      } else if (entrada.isFile() && extensaoSuportada(entrada.name)) {
        // JSON qualquer não é token: no scan de pasta entram .css e os
        // .json com cara de tokens (nome contendo "token" ou "design").
        const nomeMinusculo = entrada.name.toLowerCase();
        const ehJsonDeTokens =
          nomeMinusculo.endsWith(".css") ||
          nomeMinusculo.includes("token") ||
          nomeMinusculo.includes("design");
        if (ehJsonDeTokens && statSync(filho).size <= LIMITE_ARQUIVO) {
          fontes.push({
            nome: relative(raiz, filho).split("\\").join("/"),
            conteudo: readFileSync(filho, "utf-8"),
          });
        }
      }
    }
  }
  varrer(raiz);
  return fontes;
}

export function formatarRelatorio(relatorio: Relatorio, titulo: string): string {
  const t = relatorio.totais;
  const linhas: string[] = [];
  linhas.push(titulo);
  linhas.push("=".repeat(titulo.length));
  linhas.push(`Arquivos: ${t.arquivos} (${relatorio.arquivos.join(", ")})`);
  linhas.push(
    `Regras: ${t.regras} · seletores: ${t.seletores} · declarações: ${t.declaracoes}`,
  );
  linhas.push(
    `Tokens: ${t.tokensDefinidos} definidos, ${t.tokensUsados} usados, ` +
      `${t.tokensOrfaos} órfãos, ${t.tokensIndefinidos} indefinidos · ` +
      `${t.usosVar} usos de var()`,
  );
  linhas.push(
    `Paleta: ${t.paleta} cores · cores literais: ${t.coresLiterais} ` +
      `(${t.coresForaPaleta} fora da paleta, ${t.coresSoltas} soltas que já são token) · ` +
      `${formatarNumero(relatorio.participacaoTokenCor)}% das cores via token`,
  );
  linhas.push(
    `Duplicações: ${t.duplicacoes} · !important: ${t.importantes} · ` +
      `especificidade alta: ${t.especificidadeAlta}` +
      (relatorio.especificidadeMaxima
        ? ` · máxima (${relatorio.especificidadeMaxima.valor.join(", ")}) em ` +
          `${relatorio.especificidadeMaxima.seletor} ` +
          `(${relatorio.especificidadeMaxima.arquivo}:${relatorio.especificidadeMaxima.linha})`
        : ""),
  );
  linhas.push(`Saúde da trama: ${formatarNumero(relatorio.saude)}/100 — ${relatorio.veredito}`);
  linhas.push("");
  linhas.push("Paleta (novelos):");
  if (relatorio.paleta.length === 0) {
    linhas.push("  (nenhum token de cor: sem paleta, cor literal não é julgada)");
  }
  for (const item of relatorio.paleta) {
    linhas.push(`  ${item.cor}  ${item.tokens.join(", ")}`);
  }
  linhas.push("");
  linhas.push("Por tecido:");
  for (const tecido of relatorio.tecidos) {
    linhas.push(
      `  ${tecido.nome}: ${tecido.regras} regras, ${tecido.declaracoes} declarações, ` +
        `${tecido.tokensDefinidos} tokens, ${tecido.coresLiterais} cores literais ` +
        `(${tecido.coresForaPaleta} fora), especificidade máx. ` +
        `(${tecido.especificidadeMaxima.join(", ")}), ${tecido.achados} achados`,
    );
  }
  linhas.push("");
  if (relatorio.achados.length === 0) {
    linhas.push("Achados: nenhum. Tecido firme, cada cor no seu fio.");
  } else {
    linhas.push(`Achados (${relatorio.achados.length}):`);
    for (const achado of relatorio.achados) {
      linhas.push(
        `  [${achado.tipo}] ${achado.arquivo}:${achado.linha} — ${achado.mensagem}`,
      );
      if (achado.trecho) linhas.push(`      ${achado.trecho}`);
    }
  }
  return linhas.join("\n") + "\n";
}

export function executar(argv: string[]): number {
  const [comando, ...resto] = argv;
  const querJson = resto.includes("--json");
  const posicionais = resto.filter((arg) => arg !== "--json");

  switch (comando) {
    case undefined:
    case "help":
    case "--help":
    case "-h":
      process.stdout.write(AJUDA);
      return 0;
    case "--version":
    case "-v":
    case "version":
      process.stdout.write(`ara458-trama ${VERSAO}\n`);
      return 0;
    case "demo": {
      if (posicionais.length > 0) {
        process.stderr.write("uso: bin/ara458 demo [--json]\n");
        return 2;
      }
      const relatorio = analisarArquivos(FONTES_EXEMPLO);
      process.stdout.write(
        querJson
          ? JSON.stringify(relatorio, null, 2) + "\n"
          : formatarRelatorio(relatorio, "ARA 458 · Trama — tecido de exemplo"),
      );
      return 0;
    }
    case "scan": {
      if (posicionais.length !== 1) {
        process.stderr.write("uso: bin/ara458 scan <pasta|arquivo> [--json]\n");
        return 2;
      }
      let fontes: ArquivoFonte[];
      try {
        fontes = coletarFontes(posicionais[0]);
      } catch (erro) {
        process.stderr.write(
          `não consegui ler ${posicionais[0]}: ${(erro as Error).message}\n`,
        );
        return 2;
      }
      if (fontes.length === 0) {
        process.stderr.write(
          `nenhum .css ou JSON de tokens encontrado em ${posicionais[0]}\n`,
        );
        return 2;
      }
      const relatorio = analisarArquivos(fontes);
      process.stdout.write(
        querJson
          ? JSON.stringify(relatorio, null, 2) + "\n"
          : formatarRelatorio(relatorio, `ARA 458 · Trama — ${posicionais[0]}`),
      );
      return relatorio.saude >= 70 ? 0 : 1;
    }
    case "serve": {
      if (posicionais.length > 1) {
        process.stderr.write("uso: bin/ara458 serve [porta]\n");
        return 2;
      }
      const porta =
        posicionais.length === 1 ? Number(posicionais[0]) : PORTA_PADRAO;
      if (!Number.isInteger(porta) || porta < 0 || porta > 65535) {
        process.stderr.write(`porta inválida: ${posicionais[0]}\n`);
        return 2;
      }
      servir(porta);
      return 0;
    }
    case "grafico": {
      if (posicionais.length > 0) {
        process.stderr.write("uso: bin/ara458 grafico\n");
        return 2;
      }
      process.stdout.write(gerarGrafico());
      return 0;
    }
    default:
      process.stderr.write(`comando desconhecido: ${comando}\n\n${AJUDA}`);
      return 2;
  }
}

const executadoDireto =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
if (executadoDireto) {
  process.exitCode = executar(process.argv.slice(2));
}
