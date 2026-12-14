# Changelog

## 1.0.0 — 2026-12-14

- Primeira versão do ARA 458 Trama: análise local de CSS e design
  tokens em TypeScript (Node 22+, zero dependências).
- Cores fora da paleta e cor solta que já é token (com normalização
  de hex, rgb, hsl e cores nomeadas), tokens órfãos, indefinidos e
  duplicados (custom properties e JSON DTCG/Style Dictionary),
  duplicação de seletor, propriedade, bloco e valor, especificidade
  alta, seletor profundo, `!important` e `@import` externo, com
  saúde da trama e percentual de cores via token.
- CLI `bin/ara458` com `demo`, `scan`, `serve`, `grafico` e `help`;
  tear web em `http://127.0.0.1:4580` (urdidura nas cores da paleta,
  lançadeira, ficha de papel) com API JSON (`/api/saude`,
  `/api/demo`, `/api/scan`) e erros 400/404/405.
- Exemplo determinístico em `exemplo/` (tokens.css, botoes.css,
  cartao.css): 12 regras, 10 tokens com 1 órfão, paleta de 7 cores,
  72,2% das cores via token, saúde 58,0 e 15 achados.
