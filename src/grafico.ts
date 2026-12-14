// grafico.ts — SVG determinístico do tecido de exemplo (820x460).
// Mesma entrada, mesmos bytes: o CI regenera e compara com o arquivo.

import { analisarArquivos, formatarNumero } from "./analisador.ts";
import { FONTES_EXEMPLO } from "./exemplo.ts";

function escapar(texto: string): string {
  return texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function gerarGrafico(): string {
  const relatorio = analisarArquivos(FONTES_EXEMPLO);
  const t = relatorio.totais;
  const partes: string[] = [];
  partes.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="820" height="460" viewBox="0 0 820 460" role="img" aria-label="Tear do exemplo: paleta de ${t.paleta} cores, saúde da trama ${formatarNumero(relatorio.saude)} de 100, ${t.achados} achados">`,
  );
  partes.push(`<rect width="820" height="460" fill="#efe6d4"/>`);
  // Parede com tábuas verticais discretas.
  for (let x = 68; x < 820; x += 68) {
    partes.push(`<line x1="${x}" y1="0" x2="${x}" y2="460" stroke="#e3d5ba" stroke-width="2"/>`);
  }
  partes.push(
    `<text x="36" y="44" font-family="Georgia, serif" font-size="27" font-weight="bold" fill="#3d2c1c">ARA 458 · Trama</text>`,
  );
  partes.push(
    `<text x="36" y="68" font-family="Georgia, serif" font-size="15" font-style="italic" fill="#6d5638">Cada cor, no seu fio — o tecido de exemplo</text>`,
  );
  partes.push(
    `<text x="784" y="44" text-anchor="end" font-family="Georgia, serif" font-size="21" font-weight="bold" fill="#b3402a">saúde ${formatarNumero(relatorio.saude)}/100</text>`,
  );
  partes.push(
    `<text x="784" y="68" text-anchor="end" font-family="Georgia, serif" font-size="14" fill="#6d5638">${formatarNumero(relatorio.participacaoTokenCor)}% das cores via token</text>`,
  );

  // Moldura do tear.
  const x0 = 56;
  const x1 = 470;
  const y0 = 92;
  const y1 = 392;
  partes.push(`<rect x="${x0 - 16}" y="${y0 - 14}" width="${x1 - x0 + 32}" height="20" rx="4" fill="#7a5230"/>`);
  partes.push(`<rect x="${x0 - 16}" y="${y1}" width="${x1 - x0 + 32}" height="20" rx="4" fill="#7a5230"/>`);
  partes.push(`<rect x="${x0 - 16}" y="${y0 - 14}" width="18" height="${y1 - y0 + 34}" rx="4" fill="#8a5f36"/>`);
  partes.push(`<rect x="${x1 - 2}" y="${y0 - 14}" width="18" height="${y1 - y0 + 34}" rx="4" fill="#8a5f36"/>`);
  for (const x of [x0 - 7, x1 + 7]) {
    for (const y of [y0 - 4, y1 + 10]) {
      partes.push(`<circle cx="${x}" cy="${y}" r="4" fill="#4c3520"/>`);
    }
  }
  // Veios da madeira.
  for (let i = 0; i < 5; i++) {
    const y = y0 - 10 + i * 4;
    partes.push(`<path d="M ${x0 - 10} ${y} q 110 ${i % 2 ? 3 : -3} 220 0 t 200 0" fill="none" stroke="#68431f" stroke-width="1.4" opacity="0.55"/>`);
  }

  // Urdidura: fios verticais nas cores da paleta, repetidos.
  const cores = relatorio.paleta.map((item) => item.cor);
  const fios = 34;
  for (let i = 0; i < fios; i++) {
    const x = x0 + 14 + (i * (x1 - x0 - 28)) / (fios - 1);
    const cor = cores[i % cores.length];
    partes.push(`<line x1="${x.toFixed(1)}" y1="${y0 + 8}" x2="${x.toFixed(1)}" y2="${y1 - 4}" stroke="${cor}" stroke-width="4"/>`);
  }
  // Trama tecida na metade de baixo: faixas horizontais alternadas.
  const faixas = ["#b3402a", "#f6efe3", "#4d7c5f", "#d9a441", "#3e6d9c", "#f6efe3", "#b3402a"];
  faixas.forEach((cor, indice) => {
    const y = 262 + indice * 18;
    partes.push(`<rect x="${x0 + 8}" y="${y}" width="${x1 - x0 - 16}" height="17" fill="${cor}" opacity="0.88"/>`);
    for (let i = 0; i < fios; i += 2) {
      const x = x0 + 14 + (i * (x1 - x0 - 28)) / (fios - 1);
      partes.push(`<rect x="${(x - 2).toFixed(1)}" y="${y}" width="4" height="17" fill="${cores[i % cores.length]}" opacity="0.75"/>`);
    }
  });
  // Fios fora da paleta escapando pela lateral.
  partes.push(`<path d="M ${x1 - 30} 150 q 44 10 52 44" fill="none" stroke="#93331f" stroke-width="4" stroke-linecap="round"/>`);
  partes.push(`<path d="M ${x1 - 52} 196 q 40 16 40 48" fill="none" stroke="#e8c85a" stroke-width="4" stroke-linecap="round"/>`);
  // Lançadeira atravessando a urdidura.
  partes.push(
    `<g transform="translate(150 214) rotate(-4)">` +
      `<path d="M0 12 Q60 -8 150 4 Q196 10 226 12 Q196 16 150 24 Q60 36 0 12Z" fill="#5d3d20"/>` +
      `<rect x="52" y="6" width="118" height="13" rx="6" fill="#3d2812"/>` +
      `<rect x="62" y="8" width="98" height="9" rx="4" fill="#b3402a"/>` +
      `</g>`,
  );
  // Franja embaixo do tecido.
  for (let i = 0; i < fios; i++) {
    const x = x0 + 14 + (i * (x1 - x0 - 28)) / (fios - 1);
    partes.push(`<line x1="${x.toFixed(1)}" y1="${y1 + 20}" x2="${(x + (i % 3) - 1).toFixed(1)}" y2="${y1 + 42}" stroke="${cores[i % cores.length]}" stroke-width="3"/>`);
  }

  // Etiqueta de papel com as contas, presa à direita.
  const ex = 516;
  partes.push(`<g transform="rotate(1.2 650 240)">`);
  partes.push(`<rect x="${ex}" y="92" width="268" height="318" rx="6" fill="#fbf6ea" stroke="#c9b48c" stroke-width="2"/>`);
  partes.push(`<circle cx="${ex + 134}" cy="108" r="7" fill="#b3402a"/>`);
  partes.push(`<circle cx="${ex + 134}" cy="108" r="3" fill="#7e2b1a"/>`);
  partes.push(`<text x="${ex + 134}" y="140" text-anchor="middle" font-family="Georgia, serif" font-size="16" font-weight="bold" letter-spacing="2" fill="#3d2c1c">FICHA DO TECIDO</text>`);
  partes.push(`<line x1="${ex + 18}" y1="152" x2="${ex + 250}" y2="152" stroke="#c9b48c" stroke-width="1.5"/>`);
  const linhas: [string, string][] = [
    ["arquivos / regras", `${t.arquivos} / ${t.regras}`],
    ["tokens definidos", `${t.tokensDefinidos} (${t.tokensUsados} usados)`],
    ["paleta", `${t.paleta} cores`],
    ["cores literais", `${t.coresLiterais}`],
    ["fora da paleta", `${t.coresForaPaleta}`],
    ["cor solta (já é token)", `${t.coresSoltas}`],
    ["token órfão / indefinido", `${t.tokensOrfaos} / ${t.tokensIndefinidos}`],
    ["duplicações", `${t.duplicacoes}`],
    ["especificidade máx.", relatorio.especificidadeMaxima ? `(${relatorio.especificidadeMaxima.valor.join(", ")})` : "—"],
    ["achados", `${t.achados}`],
  ];
  linhas.forEach(([rotulo, valor], indice) => {
    const y = 178 + indice * 23;
    partes.push(`<line x1="${ex + 16}" y1="${y + 6}" x2="${ex + 252}" y2="${y + 6}" stroke="#e7dbc2" stroke-width="1"/>`);
    partes.push(`<text x="${ex + 20}" y="${y}" font-family="Georgia, serif" font-size="14" fill="#5d4a30">${escapar(rotulo)}</text>`);
    partes.push(`<text x="${ex + 248}" y="${y}" text-anchor="end" font-family="Georgia, serif" font-size="15" font-weight="bold" fill="#243447">${escapar(valor)}</text>`);
  });
  partes.push(`</g>`);
  partes.push(`</svg>`);
  return partes.join("\n") + "\n";
}
