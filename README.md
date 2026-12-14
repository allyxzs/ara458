# ARA 458 · Trama

![Demonstração do ARA 458 Trama: tear de madeira com urdidura de fios verticais nas sete cores da paleta, tecido listrado já tramado, lançadeira atravessando de um lado ao outro, franja balançando, novelos no assoalho e ficha de papel marcando saúde 58,0/100](assets/demo.gif)

<p align="center">
  <img src="assets/logo.svg" alt="Logotipo do ARA 458: tear de madeira com fios verticais coloridos, tecido listrado, lançadeira e franja" width="140">
</p>

## Cada cor, no seu fio

<p align="center">
  <img alt="TypeScript no Node 22+" src="https://img.shields.io/badge/TypeScript-Node%2022%2B-3178c6">
  <img alt="Testes 30/30" src="https://img.shields.io/badge/testes-30%2F30-brightgreen">
  <img alt="Web em 127.0.0.1:4580" src="https://img.shields.io/badge/web-127.0.0.1%3A4580-b3402a">
  <img alt="Licença MIT" src="https://img.shields.io/badge/licen%C3%A7a-MIT-blue">
</p>

Análise de **CSS e design tokens** que roda **só na sua máquina**:
nenhum arquivo é enviado a serviço nenhum, não há rede, conta nem
telemetria. A paleta definida pelos seus tokens é a urdidura do tear —
os fios verticais; cada regra é uma passagem da lançadeira. Cor que
não está na paleta é fio de outra meada, token que ninguém usa ficou
na urdidura sem passar pela trama, e especificidade alta é nó
apertado demais. Em TypeScript no Node 22+, com **zero dependências**
e sem etapa de build (tipos erasáveis, *type stripping* nativo).

Faz parte da família **4xx**: ferramentas de desenvolvimento locais e
privadas, uma especialidade por número.

![Print do tear do exemplo: urdidura nas sete cores da paleta, tecido listrado, lançadeira no meio da passagem, ficha do tecido com saúde 58,0/100, 72,2% das cores via token e 15 achados](assets/print.png)

## O que ele examina

| Achado | O que procura |
|---|---|
| `fora-da-paleta` | Cor literal (`#93331f`, `rgb(...)`, `hsl(...)`, nomeada) que não existe em nenhum token de cor |
| `cor-solta` | Cor literal que **já existe** como token, escrita à mão em vez de `var(--cor-linha)` — a mensagem diz qual token usar |
| `token-orfao` | Custom property (ou token JSON) definida e nunca referenciada por `var()` nem por outro token |
| `token-indefinido` | `var(--cor-alerta)` sem definição em arquivo nenhum e sem reserva (`var(--x, #fff)` não conta) |
| `token-duplicado` | Mesmo token definido mais de uma vez; vale a última definição que o navegador ler |
| `seletor-duplicado` | Mesmo seletor abrindo bloco de novo em outro lugar |
| `propriedade-duplicada` | Mesma propriedade duas vezes no bloco; só a última vale |
| `bloco-duplicado` | Bloco de declarações idêntico ao de outro seletor (candidato a classe comum) |
| `valor-repetido` | Valor literal de medida (`padding: 16px`) repetido 3+ vezes: tamanho de token escrito à mão |
| `especificidade-alta` | Seletor com ID ou com 4+ classes/pseudo-classes empilhadas |
| `seletor-profundo` | Seletor atravessando 5+ compostos, amarrado à árvore do HTML |
| `importante` | `!important`, o nó apertado à força |
| `import-externo` | `@import` de endereço `http(s)://`: a folha depende da rede |
| `arquivo-invalido` | JSON de tokens ilegível (nenhum token lido dele) |

A **paleta** é o conjunto de cores que vivem dentro de tokens
(custom properties `--cor-*` ou qualquer token cujo valor contém cor,
e tokens JSON). Cores são normalizadas antes de comparar: `#B34`,
`rgb(187, 51, 68)` e `hsl(...)` viram o mesmo `#bb3344`. Sem nenhum
token de cor não há paleta — e cor literal não é julgada, porque não
há urdidura para comparar.

### As contas

- **Cores via token** = usos de `var()` de token de cor ÷ (esses usos
  + cores literais). É o quanto do tecido saiu dos novelos certos.
- **Saúde da trama** (0–100) = 100 menos penalidades com teto por
  categoria: fora da paleta 4 (teto 24), cor solta 1 (8), token órfão
  3 (15), token indefinido 5 (15), duplicação 3 (18), especificidade
  alta 4 (16), seletor profundo 2 (8), `!important` 2 (10),
  `@import` externo e arquivo inválido 5 cada (10).
- **Especificidade** segue a conta clássica (IDs; classes, atributos
  e pseudo-classes; elementos e pseudo-elementos), com `:where()`
  valendo zero e `:is()`/`:not()`/`:has()` valendo o argumento mais
  específico.

## Valores reais da demonstração

O tecido embutido tem três arquivos (`exemplo/tokens.css`,
`exemplo/botoes.css` e `exemplo/cartao.css`), metade no fio e metade
solta de propósito. Rodando `bin/ara458 demo`:

- **12 regras, 12 seletores, 41 declarações**;
- **10 tokens definidos, 9 usados** — 1 órfão (`--cor-roxo-esquecido`,
  em `tokens.css:9`), 1 indefinido (`--cor-alerta`) e **17 usos de
  `var()`**;
- **paleta de 7 cores**; **5 cores literais**, sendo **2 fora da
  paleta** (`#93331f` e `#ffe9a8`) e **3 soltas** que já são token
  (`#b3402a`, `#f6efe3` e `rgb(36, 52, 71)`) — **72,2% das cores via
  token**;
- **5 duplicações** (seletor `.botao` repetido, bloco `.painel`
  idêntico ao `.cartao`, `color` repetido em `.etiqueta` e os valores
  `padding: 16px` / `border-radius: 10px` três vezes cada);
- especificidade máxima **(1, 2, 1)** em `#topo .nav .item a`, com
  1 `!important` e 1 seletor profundo de 6 compostos;
- **15 achados** no total e **saúde da trama de 58,0/100** — “O tecido
  segura, mas a meada pede organização.”

![Gráfico do tecido de exemplo: tear com urdidura nas cores da paleta, fios fora da paleta escapando pela lateral, lançadeira e ficha com saúde 58,0/100 e 72,2% das cores via token](assets/grafico.svg)

## Como usar

Requer Node 22.18 ou mais novo (type stripping nativo; no Node 24
funciona igual). Sem `npm install`: não há dependência nenhuma.

```sh
bin/ara458 demo                  # analisa o tecido de exemplo embutido
bin/ara458 demo --json           # o mesmo, em JSON
bin/ara458 scan meu-projeto/     # analisa os .css e JSON de tokens da pasta
bin/ara458 scan src/botoes.css   # ou um arquivo só
bin/ara458 scan meu-projeto/ --json
bin/ara458 serve                 # tear web em http://127.0.0.1:4580
bin/ara458 serve 4590            # outra porta, sempre em 127.0.0.1
bin/ara458 grafico               # imprime assets/grafico.svg (determinístico)
bin/ara458 help
```

No `scan` de pasta, entram os `.css` e os `.json` com cara de tokens
(nome contendo `token` ou `design`, como `design-tokens.json`) —
`package.json` e afins ficam de fora. Pastas `node_modules`, `.git`,
`dist`, `build`, `coverage`, `.next`, `vendor` e ocultas são
ignoradas, e arquivos acima de 2 MiB são pulados. Códigos de saída do
`scan`: **0** com saúde da trama de 70 ou mais, **1** abaixo de 70 (o
exemplo sai 1, com 58,0), **2** para uso incorreto ou pasta ilegível —
dá para usar em CI local ou hook de pré-commit.

Também há `make test`, `make demo`, `make grafico`, `make serve`,
`make assets` e `make check` (testes + gráfico byte a byte).

### Tokens em JSON

Objetos aninhados com folhas de texto/número, no formato DTCG
(`{ "$value": "#b3402a", "$type": "color" }`) ou Style Dictionary
antigo (`{ "value": ... }`). O caminho vira nome de token:
`cor.linha` → `--cor-linha`, e referências `{cor.linha}` dentro de
outros tokens contam como uso.

## Interface e API local

`bin/ara458 serve` sobe o tear em `http://127.0.0.1:4580`:
urdidura de fios verticais nas cores da paleta analisada (fio torto
na lateral é cor fora da paleta), pente, liço, tecido listrado já
tramado, **lançadeira que atravessa** a cada análise, franja, pedais,
novelos da paleta (tracejado = token órfão), ficha de papel com as
contas e a lista de nós e fios soltos. Dá para colar um CSS ou JSON
de tokens na bancada e passar a lançadeira nele; o texto vai só até o
servidor local e não é gravado em disco. Sem CDN, sem fonte externa,
sem imagem externa.

| Rota | Método | Resposta |
|---|---|---|
| `/` | GET | a página do tear (HTML) |
| `/api/saude` | GET | `{"ok": true, "servico": "ara458-trama", …}` |
| `/api/demo` | GET | relatório JSON do exemplo |
| `/api/scan` | POST | relatório JSON de `{"arquivos": [{"nome": "a.css", "conteudo": "…"}]}` |

Erros sempre em JSON (`{"erro": "…"}`): **400** para pedido inválido
(JSON quebrado, lista vazia, extensão não suportada, corpo acima de
1 MiB ou mais de 200 arquivos), **404** para rota desconhecida e
**405** para método errado em rota conhecida (com cabeçalho `Allow`).

## Privacidade

- Tudo roda na sua máquina: CLI lê os arquivos do disco, o servidor
  escuta **só em 127.0.0.1** e nada é gravado, enviado ou registrado.
- Zero dependências, zero rede: nem a página nem a análise buscam
  fonte, script ou imagem fora daqui. Um `@import` externo no seu CSS
  é justamente um dos achados.
- O relatório cita trechos das suas declarações — trate a saída como
  código seu, porque é.

## Limitações

- Subconjunto de CSS documentado, sem chute: regras de estilo,
  `@media`/`@supports`/`@layer`/`@container`/`@scope`, aninhamento
  moderno básico (`&` e descendente dentro de regra), comentários e
  `var()` com reserva. `@keyframes` é ignorado (percentuais não são
  seletores); `@font-face`/`@page` entram como bloco de declarações.
- SCSS/LESS não são interpretados: variáveis `$sass`, mixins e
  `@extend` ficam de fora — analise o CSS compilado ou os tokens.
- A paleta vem só dos tokens encontrados nos arquivos analisados:
  cor definida em outro repositório ou tema não escaneado conta como
  fora da paleta. Inclua o arquivo de tokens no scan.
- Especificidade do argumento `of S` de `:nth-child()` não é somada;
  cores em `color-mix()`, `oklch()` e afins ainda não são
  normalizadas (não entram como literal nem como paleta).
- Token usado só via JavaScript (`getComputedStyle`, tema em runtime)
  parece órfão aqui: o tear só enxerga CSS e JSON.

## Estrutura

```
bin/ara458            lançador (Node 22+, sem build)
src/analisador.ts     parser de CSS/tokens e todas as contas
src/exemplo.ts        tecido de demonstração (byte a byte com exemplo/)
src/grafico.ts        SVG determinístico do exemplo
src/pagina.ts         o tear web (HTML/CSS/JS inline, sem CDN)
src/servidor.ts       HTTP só em 127.0.0.1, API JSON 200/400/404/405
src/main.ts           CLI demo/scan/serve/grafico/help
exemplo/              tokens.css, botoes.css, cartao.css
tests/                analisador, CLI e servidor (node --test)
tools/gerar_assets.py print.png e demo.gif em PIL (820x460)
assets/               logo.svg, demo.gif, print.png, grafico.svg
```

## Licença

MIT — veja [LICENSE](LICENSE).
