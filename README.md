# BF&CO. Class — protótipo HTML interativo

Apresentação comercial e demonstração navegável do **BF&CO. Class** (gestão de redes municipais de ensino) e da **BF&CO. Academy** (formação complementar online, em cursos livres). Protótipo estático, em português do Brasil, com dados fictícios. Não é sistema de produção: sem backend, login, banco, API, envio de mensagens, pagamento ou certificado real.

## Como abrir

1. Dê **duplo clique em `index.html`**. Abre direto pelo protocolo `file://`, sem servidor, sem instalação e sem internet.
2. Use Chrome ou Edge atuais (testados). O Firefox também abre pelo `file://`.
3. Para apresentar, tecle **F** (ou F11) para tela cheia. A apresentação cabe em 1280×720 sem rolar.

Tudo o que a página precisa está no repositório: fontes e ícones em `assets/fonts`, marca em `assets/brand`. Nada é baixado da rede.

## O que tem dentro

- **Apresentação em 13 passos** (`#/apresentacao/1`, a tela inicial). Setas ou PageUp/PageDown trocam de passo; Home e End vão às pontas. Os passos de perfil mostram a tela real em miniatura e o botão **Ver na demonstração**.
- **Demonstração dos cinco perfis** (`#/demo`): Secretaria, Gestão escolar, Professor, Família e Estudante, mais a BF&CO. Academy em área separada. São 71 telas: as 70 do inventário (`documentacao/PLANO.md` §3) e a Supervisão de conversas da coordenação.
- **Faixa de demonstração** no topo: troca de perfil, de persona do Estudante (Estudante 01, 5º ano; Estudante EM 01, 2ª série do ensino médio), de unidade na Gestão e de marca (BF&CO. Class ou a rede fictícia do white label), **Voltar à apresentação** e **Reiniciar demonstração**.
- **Dados fictícios em memória**: uma rede com 8 escolas e 3.420 estudantes. A E. M. Horizonte tem lista nominal completa (428 estudantes); a E. M. Mirante tem uma amostra nominal (1 das 28 turmas, com 31 estudantes); as outras seis têm só indicadores agregados. Recarregar a página ou usar Reiniciar volta tudo ao estado inicial.

A data da demonstração é fixa: segunda-feira, 14 de setembro de 2026, 3º bimestre.

## Roteiro de 10 minutos para a reunião

Abra `index.html` em tela cheia antes de começar. O que cada ação grava vale só até o próximo Reiniciar.

| Tempo | Onde | O que mostrar e dizer |
|---|---|---|
| 0:00 – 1:00 | Passos 1 a 3 | A proposta: uma escola conectada, uma rede integrada, com cinco perfis sobre um núcleo único de informação. Avise já: tudo o que aparece é dado fictício. |
| 1:00 – 2:30 | Passo 4 → **Ver na demonstração** (Secretaria) | Visão geral da rede: 8 escolas, 3.420 estudantes, frequência de 94,1%. Clique em uma escola para abrir o detalhe. Mostre o sino: o plano de ação em atenção abre direto em Planos de ação. **Voltar à apresentação**. |
| 2:30 – 4:00 | Passo 5 → Gestão escolar (E. M. Horizonte) | Dashboard do dia: 2 diários pendentes, 6 documentos e 3 justificativas a analisar. Abra Documentos e mude a situação de uma solicitação: a família é avisada. Em Comunicação, mostre a Supervisão de conversas (a escola acompanha as conversas entre estudantes e professores). |
| 4:00 – 6:00 | Passo 6 → Professor | **O fluxo principal.** Diário do 5º ano A: marque uma ausência e **Salvar diário**. Depois Atividades → **Nova atividade** de uma disciplina existente → publicar. |
| 6:00 – 7:30 | Passos 7 e 8 → Família e Estudante | Na Família (celular), a atividade publicada está na Agenda e no sino. Troque para o Estudante EM 01 no topo: muda a escola, o boletim e a merenda, sem misturar nada. No Estudante, a mesma atividade aparece em Atividades. |
| 7:30 – 9:00 | Passo 9 → Academy (persona Estudante EM 01) | Área separada, com selo de formação complementar. Abra "Princípios de tecnologia" (89%), conclua a última etapa (100%) e abra o **modelo ilustrativo de certificado**, marcado como sem validade. Diga com clareza: a Academy não mexe em nota, frequência nem grade. |
| 9:00 – 10:00 | Passos 10 a 13 | Indicadores com contexto, white label (troque a marca na faixa para mostrar a rede fictícia), governança e implantação por fases. Feche com os próximos passos e use **Reiniciar demonstração** para deixar tudo pronto para a próxima reunião. |

Se sobrar tempo, vale mostrar: Gestão com a unidade E. M. Mirante (faixa › Perfil › Unidade), para ver uma escola de ensino médio; e Família › Mais › Documentos, enviando uma justificativa que aparece na hora na Gestão.

### O que dizer quando perguntarem

- "Isso já funciona de verdade?" É um protótipo navegável. As ações são simuladas e confirmam com honestidade ("Atividade publicada na demonstração", "Nada foi enviado").
- "Os números são reais?" Não. Rede, escolas, pessoas e indicadores são fictícios. Nenhum resultado é apresentado como comprovado.
- "A Academy substitui alguma disciplina?" Não. São cursos livres online, complementares, em área separada. O catálogo é ilustrativo.
- "O certificado vale?" O da demonstração é um modelo ilustrativo, sem validade e sem QR. A política de certificação está a validar.

## A validar

Pontos que o protótipo mostra de forma ilustrativa e que dependem de decisão antes de virar proposta ou produto:

- **Frequência por escola**: a tela Visão geral (3º bimestre) e a tela Indicadores (ano letivo) mostram o mesmo número por escola. Falta definir a regra de cálculo de cada recorte.
- **Limites de alerta de frequência**: os valores de 92%, 93% e 88% usados nos indicadores, e o mínimo de 75% citado nos dashboards.
- **BF&CO. Academy**: catálogo de cursos, faixas etárias de cada linha (Kids, Junior, Future) e política de certificação.
- **Preferências** da rede, da escola e da família (telas de Configurações): quais existem e quem pode mudar cada uma.
- **Serviços de apoio**: merenda, transporte, manutenção, patrimônio, biblioteca e reserva de espaços aparecem como módulos ilustrativos ou planejados.
- **Roadmap e modelo comercial**: fases de implantação, prazos e forma de contratação.
- **Cor do texto de apoio**: o token `--txt-3` ficou em `#5F6F86` em vez do `#64748B` do Design System, porque o valor original media 4,40:1 sobre o fundo da página (mínimo: 4,5:1). Confirmar no Design System.

## Para quem vai mexer no código

Modo de desenvolvimento: abra `index.html?dev=1` e vá a `#/_vitrine` para ver a verificação do dataset (78 conferências: somas da rede, integridade referencial, separação Academy × currículo, amostra da Mirante, determinismo) e a vitrine de componentes. No console: `BFCO.db.verificar()`, `BFCO.q.totaisRede()`, `BFCO.db.reset()`.

```text
index.html                 entrada única; lista os scripts na ordem de carregamento
assets/fonts/              woff2 + licenças
assets/brand/              arquivos oficiais da marca (não editar) + símbolo genérico do white label
css/design-system.css      tokens e classes da fundação (único lugar com literal de cor, raio ou sombra)
css/marca-rede.css         white label: só os tokens de marca da rede fictícia
css/shell.css              faixa de demonstração, sidebar, topbar, shell mobile, mockup, apresentação
css/telas.css              layout por tela, só com var(--…)
js/core/                   namespace BFCO, escape, dom, datas, textos, estado, roteador por hash
js/db/                     esquema, seeds (seed-mirante.js por último), consultas (BFCO.q) e verificação
js/ui/                     componentes (janela, modal, toast, popover, tabela, filtros, gráficos…)
js/shell/                  menus por perfil, faixa de demonstração, sino, desktop, mobile, aparelho
js/views/<perfil>/         uma view por tela
js/apresentacao/           os 13 passos
ferramentas/conferir.sh    greps de conformidade
documentacao/              contexto do produto, design system, plano de execução, modelo de dados
```

As regras que não podem ser quebradas estão em `CLAUDE.md`; o plano completo, em `documentacao/PLANO.md`.

### Conferência

```bash
bash ferramentas/conferir.sh
```

Falha se houver literal de cor, raio ou sombra fora de `css/design-system.css` e `css/marca-rede.css`, `innerHTML` fora de `js/core/dom.js`, URL externa, `type="module"` ou `fetch(`.

Roteiro manual: abrir por `file://`; DevTools → Network → Offline → recarregar (fontes e ícones continuam); Tab por todos os controles (foco visível); ativar "reduzir movimento" no sistema; larguras 1440, 1280, 1024, 430, 390 e 360 px e zoom de 200% sem rolagem horizontal; rodar o fluxo do roteiro acima três vezes, com Reiniciar entre elas.

Revisão final (E10), em Chrome: todas as telas nas seis larguras e com zoom de 200%, sem estouro; contraste medido em cada texto visível (mínimo de 4,5:1); foco visível por teclado; alvos de toque de 44px no celular e na faixa de demonstração até 800px. Fica para conferência manual: Firefox, tela cheia (F11) e leitor de tela.

## Licenças das fontes

Tinos e IBM Plex: SIL Open Font License 1.1. Material Symbols Outlined: Apache 2.0. Textos em `assets/fonts/`.
