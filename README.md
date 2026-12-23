# BF&CO. Class — protótipo HTML interativo

Apresentação comercial e demonstração navegável do **BF&CO. Class** (gestão de redes municipais de ensino) e da **BF&CO. Academy** (formação complementar online). Protótipo estático, em português do Brasil, com dados fictícios. Não é sistema de produção: sem backend, login, banco, API, envio de mensagens, pagamento ou certificado real.

## Como abrir

1. Dê **duplo clique em `index.html`**. Abre direto pelo protocolo `file://`, sem servidor, sem instalação e sem internet.
2. Navegadores testados: Chrome e Edge atuais. Firefox também abre pelo `file://` (as fontes ficam em subpasta de `index.html`, o que o Firefox permite).

Tudo o que a página precisa está no repositório: fontes (`assets/fonts`), ícones (Material Symbols, também em `assets/fonts`) e marca (`assets/brand`). Nada é baixado da rede.

## Estado atual

| Etapa | Conteúdo | Situação |
|---|---|---|
| E0 | Fundação visual: tokens, classes da fundação, fontes locais, marca, `escape.js`, `dom.js`, `conferir.sh`, vitrine em `index.html` | feita |
| E1 | Dados em memória (tabelas normalizadas, seed determinístico), estado, roteador por hash, faixa de demonstração, escolha de perfil, Reiniciar, páginas provisórias | feita |
| E2 | Shells (sidebar com três estados e alfinete, topbar, shell mobile, mockup de aparelho, sub-shell da Academy) e componentes base (janela, modal, toast, popover, pilha de camadas, tabela, filtros, estado vazio, abas, segmentado, calendário, gráficos SVG) | feita |
| E3–E6 | Perfis curriculares: Professor, Gestão escolar, Secretaria, Família e Estudante | feitas |
| E7 | BF&CO. Academy: início, catálogo por linha, curso, aula com menu de módulos, Minha formação, certificados e modelo ilustrativo; acompanhamento da Família | feita |
| E8 | Apresentação em 13 passos (prévias montadas com as telas reais, teclado, tela cheia, "Ver na demonstração" e "Voltar à apresentação") e white label (Rede Municipal Exemplo, fictícia: só nome, símbolo e tokens de marca) | feita |
| E9–E10 | Telas restantes e revisão | pendentes |

`index.html` abre em `#/apresentacao/1`: a apresentação em 13 passos (setas ou PageUp/PageDown trocam de passo, Home/End vão às pontas, F alterna a tela cheia). Cada passo de perfil mostra uma prévia da tela real e o botão **Ver na demonstração**; na demonstração, **Voltar à apresentação** retorna ao mesmo passo. **Explorar a plataforma** (`#/demo`) leva aos cinco perfis; a faixa no topo troca perfil, persona e marca e reinicia a demonstração. Toda rota do inventário (PLANO §3) já existe: as telas ainda não implementadas mostram "Em construção nesta etapa" com um resumo dos dados que vão usar. A Academy abre pelo atalho em Estudante › Mais (`#/academy`) e, para a Família, em Mais › Academy (`#/familia/academy`, só acompanhamento do estudante selecionado).

Modo de desenvolvimento: abra `index.html?dev=1` e vá a `#/_vitrine` para ver a **verificação do dataset** (somas do contexto, integridade referencial, separação Academy × currículo, determinismo) e a vitrine da fundação. No console: `BFCO.db.verificar()`, `BFCO.db.select('atividades', { turma_id: 'hz-5a' })`, `BFCO.q.totaisRede()`, `BFCO.db.reset()`.

## Estrutura

```text
index.html                 entrada única
assets/fonts/              woff2 + licenças (ORIGEM.md diz de onde veio cada arquivo)
assets/brand/              arquivos oficiais da marca (não editar) + símbolo genérico da rede fictícia do white label
css/fonts.css              @font-face locais com fallback de sistema
css/design-system.css      :root com todos os tokens + classes da fundação (único lugar com literal de cor)
css/marca-rede.css         white label: só os tokens de marca da Rede Municipal Exemplo (contrastes medidos no cabeçalho)
css/shell.css              casca: faixa de demonstração, sidebar, topbar, shell mobile, mockup de aparelho, apresentação
css/telas.css              layout por tela (comuns e vitrine; perfis a partir da E3)
js/core/ns.js              window.BFCO (namespace; scripts clássicos, sem ES modules)
js/core/escape.js          escapeHtml, safeHref
js/core/dom.js             h(), html`` com escape automático, limpar(), focoSeguro()
js/ui/                     componentes (janela, modal, toast, popover, tabela, filtros, calendário, gráficos…)
js/shell/                  nav (mapa de menus e marca em uso), faixa de demonstração, sino, desktop, mobile, aparelho, layout
js/apresentacao/           passos.js (conteúdo dos 13 passos) e apresentacao.js (casca, teclado, tela cheia, prévias)
ferramentas/conferir.sh    greps de conformidade
documentacao/              contexto do produto, design system, plano de execução, modelo de dados
```

O plano completo, com a estrutura final de pastas e as etapas, está em `documentacao/PLANO.md`. As regras que não podem ser quebradas estão em `CLAUDE.md`.

## Conferência

```bash
bash ferramentas/conferir.sh
```

Falha se houver literal de cor, raio ou sombra fora de `css/design-system.css`, `innerHTML` fora de `js/core/dom.js`, URL externa, `type="module"` ou `fetch(`.

Roteiro manual de cada etapa (PLANO §6): abrir por `file://`; DevTools → Network → Offline → recarregar (fontes e ícones continuam); Tab por todos os controles (foco visível); ativar "reduzir movimento" no sistema; larguras 1440, 1280, 1024, 430, 390 e 360 px sem rolagem horizontal. Sidebar: começa em trilho, abre ao passar o mouse ou ao focar por teclado, recolhe com Esc e ao navegar; o alfinete fixa (única preferência salva no navegador). Família e Estudante: mockup de celular no desktop, alternância Celular / Web; abaixo de 600px a tela mobile ocupa a janela.

## Licenças das fontes

Tinos e IBM Plex: SIL Open Font License 1.1. Material Symbols Outlined: Apache 2.0. Textos em `assets/fonts/`.
