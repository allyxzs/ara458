// exemplo.ts — o tecido de demonstração, determinístico.
// Os três arquivos também vivem em exemplo/ com o mesmo conteúdo byte a
// byte (um teste confere): paleta com um token esquecido, botões metade
// no fio e metade soltos, cartões com bloco duplicado de propósito.

import type { ArquivoFonte } from "./analisador.ts";

export const FONTES_EXEMPLO: ArquivoFonte[] = [
  { nome: "tokens.css", conteudo: "/* Paleta e medidas da casa: a urdidura do tear. */\n:root {\n  --cor-tinta: #243447;\n  --cor-papel: #f6efe3;\n  --cor-linha: #b3402a;\n  --cor-erva: #4d7c5f;\n  --cor-ceu: #3e6d9c;\n  --cor-sol: #d9a441;\n  --cor-roxo-esquecido: #7a4d8f;\n  --espaco: 16px;\n  --raio: 10px;\n  --fonte: Georgia, \"Times New Roman\", serif;\n}\n" },
  { nome: "botoes.css", conteudo: "/* Botões: metade no fio, metade solta. */\n.botao {\n  background: var(--cor-linha);\n  color: var(--cor-papel);\n  padding: var(--espaco);\n  border-radius: var(--raio);\n}\n.botao:hover {\n  background: #93331f;\n}\n.botao-primario {\n  background: #b3402a;\n  color: #f6efe3;\n  padding: 16px;\n  border-radius: 10px;\n}\n#topo .nav .item a {\n  color: var(--cor-tinta) !important;\n}\n.botao {\n  letter-spacing: 0.02em;\n}\n" },
  { nome: "cartao.css", conteudo: "/* Cartões e avisos do tecido. */\n.cartao {\n  background: var(--cor-papel);\n  border: 1px solid var(--cor-erva);\n  padding: 16px;\n  border-radius: 10px;\n  color: var(--cor-tinta);\n  font-family: var(--fonte);\n}\n.cartao-titulo {\n  color: var(--cor-ceu);\n  margin: 0 0 16px;\n}\n.aviso {\n  background: #ffe9a8;\n  color: rgb(36, 52, 71);\n  border-color: var(--cor-alerta);\n}\n.painel {\n  background: var(--cor-papel);\n  border: 1px solid var(--cor-erva);\n  padding: 16px;\n  border-radius: 10px;\n  color: var(--cor-tinta);\n  font-family: var(--fonte);\n}\n.etiqueta {\n  color: var(--cor-sol);\n  color: var(--cor-linha);\n}\nbody main .lista .item .link span {\n  text-decoration: none;\n}\n" },
];
