# Design System — BF&CO.

**Versão 2.1 — 2026-12-19 · v3 consolidada para uso em outros produtos.** Esta versão não muda a identidade: alinha o documento ao que o código faz hoje. (1) §10.2 passa a trazer os valores reais de sombra e os tokens que faltavam (`--acc-light`, `--navy-2`, bordas de situação, `--space-*`, `--radius-full`). (2) §10.4 corrige as linhas de drawer e notificações: nada abre pela direita; formulário e detalhe abrem em janela centralizada (§5.24) e as notificações são a lista sob o sino. (3) Nova §10.10 **Ícones**: carregamento do Material Symbols, classes `.mat`/`.matf`, escala por contexto e o vocabulário de ícones do sistema. (4) Nova §11 **Guia de adoção em outro produto**: arquivos, fontes, esqueleto de página e checklist. (5) Índice, §8 e §10.9 atualizados com as §5.22 a §5.24. **Versão 2.0 — 2026-12-14 · Linguagem visual v3.** O BF&CO. Source passa a usar a linguagem visual do protótipo do BF&CO. Campaign: cantos arredondados, cor com significado (família e situação) e ícones. A marca não muda (navy, azul, Tinos, IBM Plex). **A §10 é a regra vigente e vence as seções 1 a 9 onde houver conflito**; as seções alteradas trazem um aviso no topo (§1.3, §1.4, §2.3, §2.6, §4.1, §5, §5.9, §5.11, §5.19). A §7.5 e os inventários de valores das seções antigas não foram reescritos: para valor de token, a fonte é o `:root` de `css/design-system.css`. **Versão 1.8.2 — 2026-11-07 · Renomeado para a marca: o documento passa a se chamar "Design System — BF&CO.", sem "Source".** O sistema vale para qualquer sistema ou site da BF&CO.; o BF&CO. Source foi o primeiro produto a aplicá-lo, e por isso as telas, os arquivos e as classes dele seguem no documento como referência real. Só o título e o parágrafo de abertura mudaram — nenhuma regra, token, valor ou seção técnica foi alterada. **Versão 1.8.1 (2026-11-07):** as pendências da §5.6.1 (m) corrigidas no código, e a §5.6.1 atualizada com o que mudou. Em resumo: o painel deixou de declarar `aria-modal` e passou a marcar o `.main` como `inert` (diálogo não modal com o trilho operável, §5.6.1 f/g); fechar o painel fecha a camada interna junto; o Esc entra no popup de setup; as Configurações ganharam esqueleto de carregamento; `:focus-visible` para `.nav-item`, `.sb-pin` e `.lp-close`; o foco volta a quem abriu em painel, popup e modais; `body.style.overflow` devolve o valor anterior; e a caption de grupo subiu de 2.78:1 para 4.95:1 sobre o navy (§2.7 e §5.6.1 g). Correções de documentação: a §5.6 passa a trazer o `.nav-item` do código e o documento ganhou índice. **Versão 1.8 (2026-11-07):** módulo "Sidebar e painéis laterais (v3)" na §5.6.1, escrito a partir do código. Substitui a §5.6.1 anterior e reúne num lugar só: os três estados da sidebar (trilho · aberta por cima · fixada) com diagrama de cada um, a anatomia com tokens e valores, os estados do item (inclusive bloqueado por setup e "painel aberto"), o comportamento de mouse, teclado, toque, navegação e alfinete, os painéis de Configurações e Notificações, a tabela de `z-index` com a regra do `closeTopLayer()`, acessibilidade, movimento, estado salvo, responsivo, faça/não faça, referência técnica e 11 pendências conhecidas. A §5.20 passa a ser a referência de CSS do contêiner e aponta para o módulo; a §5.17 deixa de listar "Drawer lateral" como a definir. Versão 1.7 (2026-10-28): frase-resumo e faixa de indicadores compartilhadas pela Visão Geral e pela Auditoria (§5.19.3a), com três tipos de gráfico interno: sparkline, mini colunas e barra de proporção. Versão 1.6 (2026-10-28): Auditoria redesenhada (§5.21): card de KPI com variante de atenção, régua de família no registro, barras empilhadas na escala de navy e selo numérico âmbar. Versão 1.5 (2026-10-27): sidebar em trilho de 80px com ícone + nome, alfinete no cabeçalho do menu aberto (§5.6.1, §5.11, §6.4) e painel lateral esquerdo para Configurações e Notificações (§5.20). Versão 1.4 (2026-10-24): decisões da Onda C como especificação (§2.3, §5.19), implementadas no produto em 24/10/2026 (C-a a C-d), exceto o agrupamento "Outros" dos gráficos (§5.19.4).

> **Especificação da identidade visual da BF&CO.** Vale para **qualquer sistema ou
> site da empresa** — não é o design system de um produto só. Quem for construir
> uma tela nova, um produto novo ou um site da BF&CO. parte daqui.
>
> O **BF&CO. Source** foi o primeiro produto a aplicá-la por inteiro. É por isso
> que telas, arquivos e classes do Source aparecem ao longo do documento: são a
> **referência real e verificável** de cada regra — o lugar onde dá para conferir
> o valor que está escrito aqui —, não um limite de escopo. Onde o texto fala de
> tela, arquivo ou mockup do Source, está falando do produto; onde fala de token,
> componente ou regra, vale para a BF&CO. inteira.
>
> A identidade é única e fixa: não há personalização de marca por cliente nem por
> produto. Os tokens das §2–§4 foram extraídos literalmente de
> `mockups/bfco-source-lote-mockup.html` (mockup aprovado da tela "Geração em
> Lote"). Nenhum valor foi estimado.
>
> **Aplicada ao Source nas Ondas 1 e 2 (set/2026) e na linguagem visual v3 (dez/2026).**
> O bloco `:root` de `css/design-system.css` carrega a identidade (navy `#0A1D4D`,
> primária `#0A43D6`, escala `--acc*`, IBM Plex Sans/Mono + Tinos, **cantos
> arredondados `--r-*`**, cor de família e de situação, ícones Material Symbols), e as telas
> do app, as pré-auth e os componentes consomem esses tokens. **A exceção
> integral é a documentação de uso (`pages/documentacao.html`)**, que não usa
> nenhum `var(--…)` e segue na paleta anterior. Onde as §1 a 9 falarem em raio 0,
> régua de 2px ou cor só em três papéis, vale a **§10**. Para levar a identidade a
> outro produto, comece pela **§11**.

**Fonte primária dos tokens:** `mockups/bfco-source-lote-mockup.html` → bloco `:root` e classes CSS.
**Fonte da identidade institucional:** https://bfecompany.com + briefing do cliente (ver §1.2 sobre proveniência).
**Onde os tokens vivem no código:** `css/design-system.css` → bloco `:root`. É a **fonte única** dos valores; nada os sobrescreve em runtime.

---

## Índice

| § | Seção | O que tem dentro |
|---|-------|------------------|
| **1** | [Introdução e princípios de marca](#1-introdução-e-princípios-de-marca) | 1.1 o que é · 1.2 tom · 1.3 princípios · 1.4 a régua de 2px |
| **2** | [Cores](#2-cores) | 2.1 marca · 2.2 escala da ação · 2.3 nível de acesso · 2.4 neutros · 2.5 feedback · 2.6 seleção · 2.7 literais fora do `:root` |
| **3** | [Tipografia](#3-tipografia) | 3.1 famílias · 3.2 proibições · 3.3 tamanhos em uso · 3.4 escala nomeada · 3.5 ícones |
| **4** | [Forma — raio e sombra](#4-forma--raio-e-sombra) | 4.1 raio zero · 4.2 sombra |
| **5** | [Componentes](#5-componentes) | 5.1–5.15 componentes de tela · **5.6.1 sidebar e painéis laterais (v3)** · 5.16 removidos · 5.17 ainda não definidos · 5.18 documentação de uso · 5.19 decisões da Onda C · 5.20 painel lateral `.lp` · 5.21 Auditoria · **5.22 painel de contexto `.ctx-*` · 5.23 templates por agência · 5.24 janela centralizada e lista sob o sino** |
| **6** | [Logo e símbolo](#6-logo-e-símbolo) | 6.1 especificação · 6.2 racional · 6.3 tagline · 6.4 monograma do trilho |
| **7** | [Relação com `css/design-system.css`](#7-relação-com-os-tokens-existentes-em-cssdesign-systemcss) | 7.1 correspondência 1:1 · 7.2 tokens novos · 7.3 divergências deliberadas · 7.4 o que falta · 7.5 divergências do `:root` |
| **8** | [Escopo e status](#8-escopo-e-status) | o que está aplicado e o que não está |
| **9** | [Decisões deliberadamente em aberto](#9-decisões-deliberadamente-em-aberto) | o que não foi decidido e por quê |
| **10** | [**Linguagem visual v3**](#10-linguagem-visual-v3-14122026) | **regra vigente desde 14/12/2026**: tokens de raio, sombra, situação e família · os três códigos visuais · o que muda em cada componente · onde está aplicada · **10.10 ícones** |
| **11** | [**Guia de adoção em outro produto**](#11-guia-de-adoção-em-outro-produto-19122026) | arquivos a copiar · fontes e ícones · esqueleto de página · checklist de conformidade |

Atalhos para o que mais se consulta: **§11** (começar um produto novo) · **§10.10** (ícones) · **§10** (linguagem visual v3, a regra vigente) ·
**§10.3** (família, situação e andamento) · **§10.4** (o que muda em cada componente) ·
**§5.6.1** (sidebar e painéis: comportamento, teclado e foco) · **§5.19.3a** com a **§10.5**
(frase-resumo e faixa de indicadores). As §1.4 (régua de 2px), §2.6 (seleção por contorno)
e §4.1 (raio zero) foram substituídas pela §10.

---

## 1. Introdução e princípios de marca

### 1.1 O que é a BF&CO. Source

BF&CO. Source é a evolução direta da plataforma herdada (Struct V02), sob a marca BF&CO. Não é um produto novo, nem um fork: é a mesma plataforma de governança de dados de mídia (geração determinística de URLs parametrizadas, taxonomia, rastreamento GA4/Matomo/Adobe), com a camada visual substituída.

**A identidade é única e fixa.** Não há personalização de marca por cliente: todos os tenants veem exatamente a mesma aparência. O White Label (logo, cores e nome configuráveis por tenant) foi **removido do produto em ago/2026** por decisão de produto — não existe tabela de marca, nem aba de personalização, nem injeção de tema em runtime.

A consequência arquitetural é a regra central deste documento:

> **Aplicar esta identidade é trocar o VALOR dos tokens existentes, nunca escrever CSS novo fora do sistema.**
> Toda cor de marca aqui documentada corresponde a uma custom property que já existe no
> bloco `:root` de `css/design-system.css`. Mudar o `:root` tem de bastar — se uma tela
> precisar de literal hex fora do token, o token é que está faltando.

As exceções a essa regra (tokens que ainda não existem no sistema) estão isoladas e listadas na §7.2.

### 1.2 Tom da marca

Verificado no site institucional (https://bfecompany.com):

- A BF&CO. se posiciona como **"brandtech"** — *"uma empresa que une construção de marca e tecnologia sob o mesmo teto"*, operando em três frentes complementares: **branding, growth e tecnologia**.
- Vocabulário de identidade recorrente: **clareza, consistência, direção, robustez, segurança, profundidade**; marca/marketing/tecnologia tratados *"como ativos do negócio"*.
- Tom de voz: direto e pragmático, explicitamente anti-jargão — *"Análises práticas escritas para donos e diretores, não para quem coleciona jargão."*
- Wordmark institucional: **BF&CO.** — sempre com o `&` e com o ponto final.

> **Proveniência.** Os descritores "clássica, precisa, atemporal" e "sólida, inteligente, com visão de
> longo prazo" vieram do **briefing do projeto**, não foram localizados no texto público do site na
> consulta feita. São coerentes com o vocabulário verificado acima e foram adotados como direção de
> design, mas estão registrados aqui como input de briefing — não como citação do site. Da mesma
> forma, a cor institucional `#0A1D4D` é usada no produto por definição do briefing; a declaração
> `theme-color` do site não é verificável por extração de texto.

### 1.3 Princípios de aplicação

> **Substituído pela linguagem visual v3 (v2.0, 14/12/2026).** Saem "forma reta" e "sem cores de acento múltiplas": a v3 usa cantos arredondados e cor de família e de situação. Seguem valendo a hierarquia por tipografia, o conteúdo neutro e a proibição de gradiente decorativo e ilustração. Vale a §10. O texto abaixo fica como registro do sistema anterior e ainda descreve o que não foi migrado (§10.9).

Regras que decorrem do tom acima e que governam as decisões das §2–§6:

| Princípio | Implicação prática no produto |
|-----------|------------------------------|
| Hierarquia por tipografia, não por cor | Títulos usam serifada e peso; a cor de ação **não** é usada para criar hierarquia de leitura |
| Cor de ação pontual | `--brand-primary` aparece só em ação primária, estado ativo e acento estrutural — nunca espalhada por superfícies |
| Forma reta | `border-radius: 0` em todo componente de UI (§4.1) — a ausência de arredondamento é decisão de marca, não estilo de componente |
| Conteúdo neutro | Fundo de conteúdo permanece branco/neutro. A marca vive na sidebar, nos acentos e na tipografia |
| Sem estética "SaaS lúdica" | Sem gradientes decorativos, sem cores de acento múltiplas, sem ilustração |

### 1.4 A régua de 2px como signo de sistema

> **Substituído pela linguagem visual v3 (v2.0, 14/12/2026).** A régua de 2px deixa de ser o signo de "ativo": item de menu ativo é azul cheio, nível de acesso é selo ou avatar, e o azul da marca não fica mais restrito a três papéis (também é foco, link e selo de informação). Vale a §10.3 e §10.4. O texto abaixo fica como registro do sistema anterior e ainda descreve o que não foi migrado (§10.9).

**Este é o núcleo conceitual da rodada 3, e a regra mais estruturante deste documento depois da §1.3.**

Antes da rodada 3, o formulário tinha quatro famílias de cor competindo entre si — azul de ação, grafite de "variável", laranja de "obrigatório", verde de progresso — e a identidade do usuário assinada duas vezes (sidebar e topbar). Cada estado novo pedia uma cor nova, e a cor de ação foi perdendo a exclusividade que a §1.3 exige dela.

A resolução é um signo único, repetido em três escalas:

> **Uma régua de 2px navy é o signo de "ativo / em foco" do sistema.**
> Tudo que antes se resolvia por preenchimento colorido passa a se resolver por régua, tipografia ou contorno.

| Escala | Onde | Régua |
|--------|------|-------|
| Navegação | Item de menu ativo (`.nav-item.active::before`) | 2px vertical à esquerda, `--brand-primary` sobre o navy da sidebar |
| Identidade | Nível de acesso no bloco de sessão (`.sb-session-rule`) | 2px vertical, cor da escala `--role-*` (§2.3) |
| Formulário | Campo em modo variável (`.fg.is-var`) | 2px vertical à esquerda, `--navy` |

E a gramática completa de estado que decorre dela:

| Sinal | Significa | Exemplo |
|-------|-----------|---------|
| **Régua de 2px** | Ativo / em foco | menu ativo, campo variável, nível de acesso |
| **Contorno** (borda 1px, fundo translúcido ou nenhum) | Selecionável / selecionado | `.opt-btn`, `.opt-btn.selected`, `.tb-mono` |
| **Filete de 2px sob o texto** | Opção ativa dentro de um par | `.mode-seg button.on` |
| **Preenchimento sólido** | **Reservado à ação primária** | `.btn-primary`, `.btn-generate.ready`, `.add-var-btn`, `.card-step`, símbolo do logo |

O teste de conformidade de qualquer tela nova é direto: **`#0A43D6` deve sobrar em exatamente três papéis visuais** — símbolo do logo, item de menu ativo e botão de ação primária. Se aparecer num quarto lugar, é porque um estado foi resolvido por cor onde deveria ter sido resolvido por régua, contorno ou tipografia.

*(O quarto papel possível é `--role-dev` na régua de nível — §2.3 —, que não está exercitado no mockup.)*

---

## 2. Cores

Todos os valores abaixo saem do bloco `:root` do mockup, sem exceção.

### 2.1 Cores de marca (`--brand-*`)

São as que correspondem 1:1 aos tokens `--brand-*` que já existem em `css/design-system.css` (§7.1).

| Token | Valor | Uso semântico |
|-------|-------|---------------|
| `--brand-sidebar-bg` | `#0A1D4D` | Fundo da sidebar (`.sidebar`). Cor institucional BF&CO. |
| `--brand-sidebar-font` | `#FFFFFF` | Texto principal da sidebar (wordmark, nome do usuário, `.nav-item:hover`) |
| `--brand-sidebar-muted` | `rgba(255,255,255,.72)` | Texto secundário da sidebar (itens de menu em repouso, ícone de logout) |
| `--brand-primary` | `#0A43D6` | **Três papéis apenas** (§1.4): símbolo do logo, item de menu ativo, ação primária (`.btn-primary`, `.btn-generate.ready`, `.add-var-btn`, `.card-step`). Mais borda de foco de input e acento do `thead`. **Não** é usado em avatar, badge de role nem estado de seleção — a rodada 3 removeu esses três usos |
| `--brand-primary-text` | `#FFFFFF` | Texto/ícone sobre fundo `--brand-primary` |
| `--brand-table-hdr` | `#0A1D4D` | Fundo do cabeçalho de tabela (`.preview-table th`) |
| `--brand-table-hdr-text` | `#FFFFFF` | Texto do cabeçalho de tabela |
| `--brand-chart-color` | `#0A1D4D` | Cor base de gráficos. **Declarado, ainda não exercitado** — a tela "Geração em Lote" não tem gráfico |

Os valores de `--brand-sidebar-font`, `--brand-primary-text` e `--brand-table-hdr-text` são `#FFFFFF` porque os três fundos correspondentes têm luminância ≤ 0.5 (ITU-R BT.601). Com identidade fixa, esse contraste é resolvido **em tempo de design** e escrito direto no `:root` — não há mais cálculo em runtime. Ver §7.1.

### 2.2 Escala derivada da ação primária (`--acc*`)

Substitui a família `teal` do Struct genérico.

| Token | Valor | Uso semântico |
|-------|-------|---------------|
| `--acc` | `#0A43D6` | Alias da primária. Declarado para paridade com a escala; o produto referencia `--brand-primary` |
| `--acc-dark` | `#0833A8` | Hover de botão sólido; texto sobre tint azul; valores mono (URL, `.mo-url-val`) |
| `--acc-light` | `#E8EEFD` | Fundo de contador (`.url-counter.ok`) e de ícone de dimensão (`.var-dim-icon`) |
| `--acc-bg` | `#F5F8FE` | Hover de linha de tabela, hover de chip não-selecionado, hover de linha de URL |
| `--acc-active` | `rgba(10,67,214,.14)` | Anel de foco de input (`box-shadow: 0 0 0 3px`) |

> **Removido na rodada 3: `--acc-08`** (`rgba(10,67,214,.08)`). Era o tint do estado "selecionado".
> Com a §2.6 reescrita, seleção passou a usar `--navy-05` — e `--acc-08` ficou sem nenhum consumidor.

### 2.3 Escala de nível de acesso (`--role-*`)

> **Substituído pela linguagem visual v3 (v2.0, 14/12/2026).** Os tokens `--role-*` continuam, mas a régua saiu: na sidebar o bloco de sessão mostra um avatar redondo com as iniciais e o nível escrito; sobre fundo claro o nível é um selo em pílula com um ponto na cor do nível (`.role-badge`). Vale a §10.4. O texto abaixo fica como registro do sistema anterior e ainda descreve o que não foi migrado (§10.9).

Codifica o nível de acesso do usuário na régua do bloco de sessão da sidebar (§5.11). **A codificação é por luminosidade, não por matiz** — os três primeiros valores são o mesmo branco em opacidades crescentes sobre o navy da sidebar.

| Token | Valor | Nível | Label de UI |
|-------|-------|-------|-------------|
| `--role-worker` | `rgba(255,255,255,.24)` | `worker` | Usuário |
| `--role-manager` | `rgba(255,255,255,.55)` | `manager` | Gestor |
| `--role-admin` | `rgba(255,255,255,.88)` | `admin` | Admin |
| `--role-dev` | `#0A43D6` | `dev` | Dev |

**Por que luminosidade e não matiz.** Nível de acesso é uma hierarquia ordenada — worker < manager < admin. Codificá-la por matiz (azul, verde, laranja, roxo) transforma uma ordem em quatro categorias sem relação entre si: o olho lê "tipos diferentes", não "graus de permissão". Com luminosidade, mais claro = mais permissão, e a hierarquia lê como hierarquia sem precisar de legenda. Como bônus, quatro matizes distintos violariam a §1.3 ("sem cores de acento múltiplas") diretamente.

`--role-dev` é a exceção deliberada: é o nível **interno** da equipe do produto, não um degrau da escala do cliente. Sai da escala de propósito, na cor de marca, para ser reconhecível de imediato por quem precisa reconhecê-lo.

**Substitui a paleta herdada** do Struct — `#1E3A5F` (worker) / `#007A6E` (manager) / `#C55A11` (admin) / `#7C3AED` (dev), hoje aplicada como fundo sólido de avatar e badge de role. Ver §7.3 (divergências deliberadas) e §7.4.

> **Onde a cor de nível se justifica.** Só onde vários usuários aparecem lado a lado e precisam ser
> distinguidos entre si — **Equipe** (`configuracoes.html`) e **Auditoria**. Na sidebar há um único
> usuário: ali a régua serve de assinatura do próprio contexto, não de comparação. Em nenhum caso a
> cor deve ser o **único** portador da informação — o nível está sempre escrito por extenso ao lado.

#### Escala sobre fundo claro (decisão C1 — 24/10/2026)

Para Equipe, Auditoria, Perfil e qualquer lista de usuários sobre `--surface`/`--bg`. Mesma lógica da
escala da sidebar — **luminosidade, não matiz** —, agora com navy sobre claro em vez de branco sobre navy.

| Token | Valor | Nível | Label |
|---|---|---|---|
| `--role-worker-light` | `rgba(10,29,77,.30)` | `worker` | Usuário |
| `--role-manager-light` | `rgba(10,29,77,.60)` | `manager` | Gestor |
| `--role-admin-light` | `rgba(10,29,77,.90)` | `admin` | Admin |
| `--role-dev-light` | `#0A43D6` | `dev` | Dev |

Regras:

- **Signo:** régua vertical de 2px (§1.4) à esquerda do nome do nível, que é sempre escrito ao lado
  (caption tracked 9px, `--txt-2`). Sem pílula preenchida, sem fundo colorido, sem cor no avatar (§5.19.1).
- **Mapa único:** um só mapa `role → { label, cor clara, cor escura }` para o produto inteiro, consumido
  por sidebar, Equipe, Auditoria e Perfil. Fim das paletas divergentes (hoje há pelo menos três, com
  valores diferentes para o mesmo nível).
- `--role-dev-light` repete a primária pelo mesmo motivo de `--role-dev` (§2.3): nível interno, fora da
  escala do cliente.

### 2.4 Neutros e superfícies

| Token | Valor | Uso semântico |
|-------|-------|---------------|
| `--navy` | `#0A1D4D` | Fundo do toast; texto de builder code (`.cell-builder`); **régua de "ativo/em foco" e filetes estruturais** (§1.4) — borda do header de coluna, borda do resumo, `.fg.is-var`, `.mode-seg button.on`, borda do chip selecionado, `.tb-mono:hover` |
| `--navy-2` | `#16306B` | **Declarado e não utilizado** no mockup |
| `--navy-05` | `rgba(10,29,77,.05)` | **Tint do estado "selecionado"** (`.opt-btn.selected`) — ver regra §2.6 |
| `--bg` | `#F6F8FB` | Fundo da aplicação; fundo de `.mo-stat`; hover de `.mo-close` |
| `--surface` | `#FFFFFF` | Fundo de card, modal, input, chip, topbar, painel de preview |
| `--surface-2` | `#FAFBFD` | Fundo de cabeçalho (card, coluna, dimensão) e de rodapé de modal |
| `--border` | `#E3E7EE` | Borda de input, chip e badge; fundo do botão desabilitado; ícone de estado vazio |
| `--border-2` | `#EFF2F6` | Divisores internos: borda de card, linha de tabela, separador de modal |
| `--txt-1` | `#0B1220` | Texto primário: títulos, nomes, valores de destaque |
| `--txt-2` | `#374151` | Texto de corpo: células de tabela, labels, valor de input |
| `--txt-3` | `#6B7280` | Texto terciário: subtítulos de modal, label de barra de filtro, ícone do sino |
| `--txt-4` | `#9AA2AE` | Texto de apoio: hints, contadores, placeholders, metadados |

### 2.5 Semânticas de feedback

Semântica universal — verde é sucesso, vermelho é erro, âmbar é atenção. Não são cores de marca e não acompanham a identidade: permanecem estáveis mesmo que a paleta institucional mude.

| Token | Valor | Uso semântico |
|-------|-------|---------------|
| `--green` | `#1B7A4E` | Sucesso: ícone do modal de sucesso, hint "tudo pronto" |
| `--green-bg` | `#E4F2EA` | Fundo do ícone de sucesso |
| `--green-border` | `#C3E3D2` | **Declarado e não utilizado** no mockup |
| `--red` | `#C0392B` | Erro/limite excedido: contador em excesso, ponto do sino, total do resumo acima do limite, remover tag (hover), item "Sair" do menu de conta |
| `--red-bg` | `#FBECEA` | Fundo do aviso de limite e do contador em excesso |
| `--red-border` | `#F2CFCA` | Borda do aviso de limite |
| `--orange` | `#9A5B12` | Aviso: hint de campos faltantes (`.hint-warn`) |
| `--amber` | `#A16207` | Atenção: ícone do modal de aprovação; texto, borda e botão da faixa "Visualizando" do dev cross-tenant |
| `--amber-bg` | `#FEF9C3` | Fundo do ícone do modal de aprovação; fundo da faixa "Visualizando" do dev cross-tenant |

> **Rodada 3.** O verde deixou de sinalizar progresso de coluna (o dot foi removido — §5.14) e o
> laranja deixou de preencher o badge "Obrigatório" (§5.10). As duas cores voltaram a significar
> exclusivamente feedback semântico: verde é sucesso consumado, laranja é aviso acionável. Progresso
> e obrigatoriedade **não são feedback** — são estado e atributo, e passaram a tipografia (§1.4).
> Com isso `--orange-bg` ficou sem consumidor e foi removido do `:root`.

### 2.6 Regra de sistema — tratamento ÚNICO para estados de seleção

> **Substituído pela linguagem visual v3 (v2.0, 14/12/2026).** Seleção passa a ser preenchida: chip de filtro e opção de formulário selecionados ficam em navy cheio com texto branco; item selecionado de lista lateral leva borda azul, fundo `--acc-bg` e anel. Segue valendo a ideia de um tratamento único por tipo de controle. Vale a §10.4. O texto abaixo fica como registro do sistema anterior e ainda descreve o que não foi migrado (§10.9).

**Esta é uma regra de sistema, não um detalhe de componente.** Vale para qualquer estado de seleção em qualquer tela futura.

Um item selecionável em estado ativo recebe sempre a mesma estrutura visual: **contorno navy + tint translúcido navy + `font-weight: 600`**, com o texto no preto de corpo. **Nunca preenchimento sólido com texto branco. E nunca um segundo tratamento para um segundo modo.**

| Propriedade | Valor |
|-------------|-------|
| Borda | `--navy` `#0A1D4D` |
| Fundo | `--navy-05` `rgba(10,29,77,.05)` |
| Texto | `--txt-1` `#0B1220` · peso `600` |
| Abreviação mono | `--navy` (sobe de `--txt-4` quando selecionado) |

```css
.opt-btn{padding:6px 11px;border:1px solid var(--border);background:none;color:var(--txt-2);font-size:12px;font-weight:400;display:inline-flex;align-items:center;gap:7px;transition:border-color .12s,color .12s,background .12s;}
.opt-btn:hover{border-color:var(--txt-4);color:var(--txt-1);}
.opt-btn.selected{border-color:var(--navy);background:var(--navy-05);color:var(--txt-1);font-weight:600;}
```

**Por que navy e não a primária.** Selecionar um valor é **registrar estado**, não **disparar ação**. Pintar a seleção com `--brand-primary` faz um formulário com dez chips marcados parecer uma tela com dez botões de ação — e dilui exatamente o que a §1.3 protege. Esta é a decisão que devolve `#0A43D6` aos três papéis da §1.4.

**Por que um único tratamento para fixo e variável.** Antes da rodada 3 havia dois: azul para valor fixo e cinza-grafite para valor variável. Era redundante — o modo do campo já está dito duas vezes ao redor dos chips, pelo par `Fixo / Variável` com filete sob o ativo (§5.2) e pela régua de 2px na margem do campo inteiro (§5.10). Um terceiro sinal, cobrando um matiz próprio, só acrescentava cor. **O chip diz "este valor está escolhido"; o campo diz em que modo.** Separação limpa de responsabilidades.

> **Consequência para quem implementa:** deixa de existir uma classe `.var-selected`. Nos dois modos a
> classe é `.selected`, e o modo vive em estado JS (`state.fieldMode[fieldId]`), nunca lido de volta
> de uma classe no DOM.

Por que tint e não sólido: preenchimento sólido cria um bloco de cor que compete com a ação primária e puxa o olho para o estado do formulário em vez do conteúdo. O tint preserva a leitura do rótulo.

### 2.7 Valores literais fora do `:root`

Cores presentes no mockup que **não** estão tokenizadas. Registradas para que a migração não as trate como esquecimento:

| Valor | Onde | Observação |
|-------|------|-----------|
| `rgba(10,67,214,.22)` | `.nav-item.active` (fundo) | Derivado de `--brand-primary`. Substituiu `color-mix()` por compatibilidade — ver §7.3 |
| `rgba(255,255,255,.50)` | `.sb-section-label` | Cor própria fixa, deliberadamente independente de `--brand-sidebar-muted`. **Corrigido em 07/11/2026:** o código aplicava `--brand-sidebar-muted` com `opacity: .44`, ou seja `.72 × .44 ≈ .317` — 2.78:1 sobre o navy, abaixo do mínimo AA. Agora é literal, `opacity: 1`, e dá **4.95:1** (§5.6.1 g) |
| `rgba(255,255,255,.58)` | `.sb-tagline` | Idem |
| `rgba(255,255,255,.62)` | `.preview-table th.th-out` | Coluna de output no thead |
| `rgba(255,255,255,.05 / .06 / .07 / .08 / .12)` | Superfícies e divisores internos da sidebar | Sempre branco sobre o fundo da sidebar |
| `rgba(10,29,77,.58)` | `.mo` (backdrop do modal) | Navy institucional translúcido |
| `#CBD2DC` | `::-webkit-scrollbar-thumb` | Cromo do navegador |
| `#fff` | Texto sobre fundos sólidos de marca | Equivalente literal de `--brand-primary-text` |

---

## 3. Tipografia

### 3.1 Famílias e domínio de uso

Duas famílias de texto, com fronteira rígida entre institucional e funcional.

| Token | Família | Domínio |
|-------|---------|---------|
| `--font-serif` | `'Tinos', Georgia, 'Times New Roman', serif` | **Institucional/identidade** |
| `--font` | `'IBM Plex Sans', sans-serif` | **Operacional/UI funcional** |
| `--mono` | `'IBM Plex Mono', 'Courier New', monospace` | **Valores técnicos** |

Carregamento (Google Fonts, uma requisição):

```html
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&family=IBM+Plex+Mono:wght@400;500&family=Tinos:ital,wght@0,400;0,700;1,400&display=swap" rel="stylesheet"/>
```

**Tinos (serifada) — onde se aplica, exaustivamente:**

| Elemento | Classe | Tamanho / peso |
|----------|--------|----------------|
| Wordmark da sidebar | `.sb-logo-name` | 17px / 700 |
| Itens do menu lateral | `.nav-item` | 14px / 400 (700 quando `.active`) |
| Título da tela na topbar | `.topbar-title` | 18px / 700 |
| Título de card de etapa | `.card-title` | 14.5px / 700 |
| Título de modal | `.mo-title` | 17.5px / 700 |
| Título do painel de preview | `.preview-title` | 14.5px / 700 |
| **Nome do tenant na topbar** | `.tb-ctx` | 13px / 400 |
| **Monograma do usuário** | `.tb-mono` | 13px / 400 |
| **Nome no menu de conta** | `.acct-name` | 15px / 400 |
| **Nome de coluna da estrutura** | `.col-section-name` | 14px / 700 |
| **Nome de dimensão variável** | `.var-dim-name` | 13px / 700 |
| **Título do resumo de combinações** | `.sum-t` | 14px / 700 |

As seis últimas entraram na rodada 3. A expansão é deliberada e segue o teste da §3.2 ("isto é identidade ou é operação?"): nome de tenant, nome de usuário e monograma são **identidade**; nome de coluna, de dimensão e do resumo são **títulos de bloco**, mesma classe de `.card-title`, que já era serifada.

> **Carve-out registrado — `.tb-mono` é um `<button>` em Tinos.** A §3.2 proíbe serifada em elemento
> funcional, e botão está na lista. A exceção é consciente: o monograma **não é um rótulo de função**,
> é a inicial de uma pessoa — o conteúdo é identidade, e o `<button>` é só o mecanismo de abrir o menu.
> É a única exceção do sistema, e não abre precedente para botões com rótulo de ação.

**IBM Plex Sans** — todo o resto: inputs, selects, tabelas, botões de ação, labels de campo, captions, tags, hints, corpo de texto, subtítulos, contadores, toast, itens do menu de conta.

**IBM Plex Mono** — apenas valores técnicos: URL gerada (`.url-cell`, `.mo-url-val`), builder code (`.cell-builder`), abreviação de opção (`.opt-abbr-tag`, `.tag-abbr`, `.sum-v .m`), contagem de valores de um campo variável (`.fg-count`), fórmula e total do resumo (`.sum-n`, `.sum-ft-v`).

O mono ganhou espaço na rodada 3 por coerência de leitura: contagem, fórmula (`2 × 3`) e total são **quantidades a conferir**, não prosa — a largura fixa do mono faz o olho comparar algarismos em vez de ler palavras.

### 3.2 Proibições explícitas

> **Nunca** usar Tinos em elemento funcional (input, botão, label de campo, célula de tabela, badge, tag).
> **Nunca** usar IBM Plex Sans em título principal (topbar, card, modal, painel) nem no wordmark.

A fronteira existe porque a serifada carrega a identidade e a sans carrega a operação. Misturar dissolve as duas: um botão em Tinos vira decoração; um título em Plex Sans vira mais uma linha de UI. Em tela nova, a pergunta é sempre "isto é identidade ou é operação?" — não "isto é grande ou pequeno?".

Nota de implementação: a serifada renderiza opticamente menor que a sans no mesmo `px`. Os seis elementos serifados já estão calibrados (14.5–18px) para pesar igual aos equivalentes sans do Struct original. Ao aplicar Tinos em um título novo, subir 1.5–2px em relação ao valor sans equivalente.

### 3.3 Inventário real de tamanhos

Valores literalmente presentes no mockup, com os seletores que os usam. **Texto apenas** — ícones em §3.5.

| px | Seletores | Papel |
|----|-----------|-------|
| 9 | `.sb-section-label`, `.sb-session-role`, `.mo-stat-lbl`, `.fg-req`, `.col-progress`, `.acct-k`, `.sum-k`, `.sum-ft-k` | **Caption tracked uppercase** — rótulo estrutural, atributo, progresso |
| 9.5 | `.sb-tagline`, `.preview-table th`, `.mo-section-label`, `.opt-abbr-tag`, `.tag-abbr`, `.mode-seg button` | Rótulo estrutural / abreviação / seletor de modo |
| 10 | `.url-cell`, `.sum-v .m` | Abreviação e URL em mono, dentro de bloco denso |
| 10.5 | `.card-step`, `.row-num`, `.var-dim-count`, `.mo-url-idx`, `.mo-url-val`, `.cell-builder`, `.preview-limit-badge` | Metadado / contador |
| 11 | `.card-sub`, `.form-hint`, `.generate-hint`, `.url-counter`, `.fg-count`, `.acct-mail` | Hint / subtítulo / contagem |
| 11.5 | `.preview-table td`, `.mo-url-criativo`, `.filter-bar-lbl`, `.preview-empty-sub`, `.var-hint`, `.acct-v`, `.sum-n`, `.sum-empty` | Corpo secundário / célula / valor de par rótulo-valor |
| 12 | `.form-label`, `.fg-name`, `.opt-btn`, `.var-tag` | Label de campo / chip |
| 12.5 | `.mo-sub`, `.btn-secondary`, `.btn-primary`, `.add-var-btn`, `.add-var-input`, `.sb-session-name`, `.acct-item`, `.sum-v`, `.toast` | Corpo padrão / botão |
| 13 | `.filter-sel`, `.input-field`, `.add-var-date`, `.preview-empty-title`, `.tb-ctx` *(serif)*, `.tb-mono` *(serif)*, `.var-dim-name` *(serif)* | Valor de input / contexto |
| 13.5 | `.btn-generate` | Botão de ação principal da tela |
| 14 | `.nav-item` *(serif)*, `.col-section-name` *(serif)*, `.sum-t` *(serif)* | Item de menu / título de bloco interno |
| 14.5 | `.card-title`, `.preview-title` *(serif)* | Título de card / painel |
| 15 | `.acct-name` *(serif)*, `.sum-ft-v` *(mono)* | Nome no menu de conta / total de destaque |
| 17 | `.sb-logo-name` *(serif)* | Wordmark |
| 17.5 | `.mo-title` *(serif)* | Título de modal |
| 18 | `.topbar-title` *(serif)* | Título de tela |
| 20 | `.mo-stat-val` | Número de destaque |

Pesos em uso: **400** (menu em repouso, tagline, "Source" do wordmark, chip não-selecionado, contexto da topbar) · **500** (corpo, inputs, tags, nome na sidebar) · **600** (labels, botões, captions tracked, estados selecionados) · **700** (títulos serifados, menu ativo).

> **Rodada 3 — o degrau de 8.5px desapareceu.** Era exclusivo dos três badges de pílula
> (`.sb-role-badge`, `.tb-user-role`, `.tb-bell-badge`), todos removidos. O papel que eles cumpriam
> migrou para o **caption tracked de 9px** (`letter-spacing: .13–.14em`, uppercase, peso 600), que
> virou o degrau único de rótulo estrutural do sistema — usado tanto para rótulo de seção quanto
> para atributo ("Obrigatório"), progresso ("2 de 3") e chave de par rótulo/valor.

### 3.4 Escala nomeada (proposta para telas futuras)

O inventário acima tem 17 tamanhos distintos — herança do Struct original, não desenho intencional. Para telas novas, consolidar nesta escala. **Os `px` são reais do mockup; o agrupamento em degraus nomeados é proposta deste documento, não estado implementado.**

| Nome | px | Aplicar em |
|------|-----|-----------|
| `2xs` | 9 | **Caption tracked uppercase**: rótulo de seção, atributo, progresso, chave de par rótulo/valor |
| `xs` | 9.5 | Cabeçalho de tabela, abreviação mono, tagline, seletor de modo |
| `sm` | 10.5 | Metadado, contador, numeração de linha |
| `md` | 11.5 | Célula de tabela, corpo secundário, hint |
| `base` | 12.5 | Corpo padrão, botão, chip, label |
| `lg` | 13 | Valor de input, contexto da topbar |
| `title-xs` | 14 *(serif)* | Título de bloco interno (coluna, dimensão, resumo) |
| `title-sm` | 14.5 *(serif)* | Título de card / painel |
| `title-md` | 17.5 *(serif)* | Título de modal |
| `title-lg` | 18 *(serif)* | Título de tela |
| `display` | 20 | Número de destaque (KPI, stat) |

Os degraus 11px, 12px, 13.5px, 15px e 17px do inventário colapsam nos vizinhos (`sm`/`md`, `base`, `lg`, `title-xs`, `title-md`). O degrau `micro` (8.5px) **saiu da escala** com os badges de pílula da rodada 3 e não deve voltar. `title-xs` (14px) foi promovido a degrau nomeado porque na rodada 3 deixou de ser exclusividade do `.nav-item` e passou a ser o tamanho padrão de título de bloco interno.

### 3.5 Escala de ícones (Material Symbols Outlined)

> **Complementada pela §10.10 (v2.1).** A escala abaixo é a do sistema anterior; a v3 sobe o ícone de navegação e de botão e acrescenta quadrado de ícone, selo e vocabulário por significado. Em conflito, vale a §10.10.

Os ícones seguem escala própria, independente do texto. Valores reais em uso:

| px | Onde |
|----|------|
| 14 | `.url-counter`, `.hint-warn`, `.var-tag .remove-tag` |
| 15 | `.add-var-btn`, `.toast` |
| 16 | `.btn-primary`, `.btn-secondary` |
| 17 | `.acct-item` (menu de conta) |
| 18 | `.nav-item`, `.sb-logout`, `.sel-arr` |
| 19 | `.btn-generate` |
| 20 | `.mo-close` |
| 21 | `.tb-bell` |
| 34 | `.preview-empty` (estado vazio) |

O degrau de 12px saiu com o `.var-badge` (rodada 3). O ícone de dimensão (`.var-dim-icon`, 15px dentro de um quadrado colorido) também saiu: cabeçalho de bloco passou a ser resolvido por tipografia serifada sobre hairline, sem ícone — ver §5.16.

---

## 4. Forma — raio e sombra

### 4.1 Raio: zero

> **Substituído pela linguagem visual v3 (v2.0, 14/12/2026).** O raio zero deixou de ser regra. Os raios são `--r-sm` 6px, `--r` 8px, `--r-lg` 12px e `--r-xl` 16px, com pílula em selo, chip e avatar. Vale a §10.2. O texto abaixo fica como registro do sistema anterior e ainda descreve o que não foi migrado (§10.9).

**Regra:** `border-radius: 0` em **todo** componente de UI — cards, botões, inputs, selects, modais, chips, tags, símbolo da logo, menus, listas de URL, toast, indicador de item ativo, monograma, réguas e filetes.

Auditado no mockup: nenhum `border-radius` diferente de `0` sobrevive, exceto as três exceções abaixo.

**Exceções — forma funcional, não forma de marca:**

| Elemento | Valor | Justificativa |
|----------|-------|--------------|
| `.spinner` | `50%` | O círculo **é** a mecânica do indicador: só um círculo comunica rotação contínua. Um quadrado girando lê como glitch |
| `.tb-bell-dot` | `9999px` | Ponto de notificação de 6px. Nessa dimensão a forma não é percebida como componente, e sim como sinal binário |
| `::-webkit-scrollbar-thumb` | `9999px` | Cromo do navegador, fora da superfície de marca |
| Pontos de legenda sem conteúdo (8px): legenda do diff da Auditoria, `.legend-dot` | `50%` | **Acrescentada em 24/10/2026 (A4):** indicador, não componente — critério abaixo. O `.col-section-dot` saiu da exceção: da Taxonomia Guiada na B3 e do Lote na B2 (24/10/2026), substituído pelo contador da §5.14 |

> **Rodada 3.** Duas exceções foram eliminadas em vez de mantidas. O `.col-section-dot` (dot verde de
> progresso) desapareceu com o header de coluna reformulado (§5.14). O `.tb-bell-badge` (pílula com a
> contagem de notificações) virou `.tb-bell-dot`: a contagem exata já existe na tela de Notificações e
> na topbar só importa "há algo novo" — trocar número por ponto elimina uma pílula, um degrau
> tipográfico (8.5px) e um raio, sem perder informação acionável.

O critério é: **é um componente (superfície que contém conteúdo) ou é um indicador (sinal sem conteúdo)?** Componente é reto. Indicador pode ser redondo.

### 4.2 Sombra

Três tokens de elevação declarados, todos com o navy institucional como base da cor:

| Token | Valor | Uso |
|-------|-------|-----|
| `--sh-1` | `0 1px 3px rgba(10,29,77,.05)` | Card e barra de filtro |
| `--sh-2` | `0 4px 16px rgba(10,29,77,.08)` | Toast |
| `--sh-4` | `0 24px 60px rgba(10,29,77,.20)` | Modal |

**Sombra de ação** — exclusiva de botões com fundo `--brand-primary` sólido. Não usa os tokens de elevação: usa a cor da própria ação, para que a sombra leia como energia do botão e não como profundidade da superfície.

| Estado | Valor |
|--------|-------|
| Normal | `box-shadow: 0 2px 6px rgba(10,67,214,.28)` |
| Hover | `box-shadow: 0 3px 10px rgba(10,67,214,.34)` |
| **Desabilitado** | **Nenhuma sombra** |

Aplicada em `.btn-primary`, `.add-var-btn` e `.btn-generate.ready`. A regra do desabilitado é estrutural: `.btn-generate` sem a classe `.ready` tem fundo `--border` e permanece plano — sombra em botão inativo promete uma ação que não existe.

```css
.btn-generate{...background:var(--border);color:var(--txt-4);cursor:not-allowed;...}
/* sombra só no estado habilitado — desabilitado permanece plano */
.btn-generate.ready{background:var(--brand-primary);color:var(--brand-primary-text);cursor:pointer;box-shadow:0 2px 6px rgba(10,67,214,.28);}
.btn-generate.ready:hover{background:var(--acc-dark);box-shadow:0 3px 10px rgba(10,67,214,.34);}
```

`.btn-secondary` (fundo branco) não recebe sombra em nenhum estado.

---

## 5. Componentes

> **Leia com a §10.4 (v2.0, 14/12/2026).** Os recortes de CSS desta seção são do sistema anterior (reto, com régua de 2px). Estrutura, estados e comportamento continuam valendo; forma, cor de seleção, selos e cabeçalhos seguem a tabela da §10.4. O CSS vigente é o de `css/design-system.css`.

Recortes literais do CSS do mockup. Estados listados são os efetivamente implementados.

### 5.1 Chip de opção selecionável — `.opt-btn`

Chip de valor dentro de um campo da estrutura. Núcleo da regra §2.6.

Estados: `default` · `hover` · `.selected`. **Um único estado de seleção**, idêntico em modo fixo e variável.

```css
.opt-btn{padding:6px 11px;border:1px solid var(--border);background:none;color:var(--txt-2);font-size:12px;font-weight:400;display:inline-flex;align-items:center;gap:7px;transition:border-color .12s,color .12s,background .12s;}
.opt-btn:hover{border-color:var(--txt-4);color:var(--txt-1);}
.opt-btn.selected{border-color:var(--navy);background:var(--navy-05);color:var(--txt-1);font-weight:600;}
.opt-abbr-tag{font-family:var(--mono);font-size:9.5px;color:var(--txt-4);}
.opt-btn.selected .opt-abbr-tag{color:var(--navy);}
```

Racional: seleção é estado, não ação — daí navy e não a primária (§2.6). O `:hover` também deixou de ser azul: passa a ser um simples escurecimento de borda e texto, porque um chip sob o cursor ainda não é nada, e prometer a cor de ação num item que só está sendo apontado é ruído. A abreviação mono acompanha o estado (`--txt-4` → `--navy`), o que dá ao chip selecionado dois níveis de reforço sem precisar de uma terceira cor.

### 5.2 Seletor de modo do campo — `.mode-seg`

Alterna o campo entre valor fixo e dimensão variável. **Par tipográfico com filete de 2px sob o ativo** — não é um botão, não é uma pílula, não tem ícone.

Estados: `default` · `hover` · `.on`.

```css
.mode-seg{display:inline-flex;align-items:baseline;margin-left:auto;}
.mode-seg button{background:none;border:none;padding:2px 9px 4px;font-size:9.5px;font-weight:600;letter-spacing:.13em;text-transform:uppercase;color:var(--txt-4);border-bottom:2px solid transparent;transition:color .12s,border-color .12s;}
.mode-seg button:hover{color:var(--txt-2);}
.mode-seg button.on{color:var(--navy);border-bottom-color:var(--navy);}
.mode-seg .sep{color:var(--border);font-size:11px;align-self:center;}
```

Racional: o controle anterior era um badge com ícone `shuffle` que dizia "Variável" e alternava entre apagado e aceso — o usuário tinha de inferir o estado atual a partir da aparência de um único rótulo. O par explícito mostra **as duas opções e qual está valendo**, sem inferência. O filete de 2px é a mesma unidade da régua da §1.4, aqui na escala mais fina (sob o texto em vez de na margem do bloco), o que faz o modo do campo e o item de menu ativo lerem como parentes.

Markup mínimo:

```html
<span class="mode-seg" id="mode-{fieldId}">
  <button class="on" onclick="…setFieldMode('{fieldId}','fixo')">Fixo</button>
  <span class="sep">/</span>
  <button onclick="…setFieldMode('{fieldId}','var')">Variável</button>
</span>
```

> **Copy.** `Fixo / Variável` usa o vocabulário do sistema (o mesmo par que aparece no card 2 e na
> documentação de uso). Uma alternativa que descreve o efeito em vez de nomear o conceito
> (`Combinar valores`) foi considerada e **não** adotada — decisão em aberto, ver §9.

### 5.3 Botão primário — `.btn-primary` / `.btn-generate.ready`

Duas variantes da mesma ação: `.btn-primary` no rodapé de modal, `.btn-generate` como CTA de largura total do painel de preview (com estado desabilitado e spinner).

Estados: `default` · `hover` · `disabled` (só `.btn-generate`).

```css
.btn-primary{flex:2;padding:10px;border-radius:0;border:none;background:var(--brand-primary);color:var(--brand-primary-text);font-size:12.5px;font-weight:600;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;transition:background .13s,box-shadow .13s;box-shadow:0 2px 6px rgba(10,67,214,.28);}
.btn-primary:hover{background:var(--acc-dark);box-shadow:0 3px 10px rgba(10,67,214,.34);}
```

### 5.4 Botão secundário — `.btn-secondary`

Ação alternativa em rodapé de modal. Sem fundo e sem sombra; assume a cor de ação apenas no hover.

```css
.btn-secondary{flex:1;padding:10px;border-radius:0;border:1px solid var(--border);background:var(--surface);font-size:12.5px;font-weight:500;color:var(--txt-2);cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;transition:all .13s;}
.btn-secondary:hover{border-color:var(--brand-primary);color:var(--brand-primary);}
```

Proporção no rodapé: `.btn-secondary{flex:1}` vs `.btn-primary{flex:2}` — a ação primária ocupa o dobro.

### 5.5 Card de etapa do formulário — `.card`

Bloco numerado do fluxo (1 · Página de Destino, 2 · Campos Fixos, 3 · Dimensões Variáveis).

```css
.card{background:var(--surface);border:1px solid var(--border-2);border-radius:0;box-shadow:var(--sh-1);overflow:hidden;}
.card-hd{padding:13px 16px;border-bottom:1px solid var(--border-2);background:var(--surface-2);display:flex;align-items:center;gap:11px;}
.card-step{width:22px;height:22px;border-radius:0;background:var(--brand-primary);display:flex;align-items:center;justify-content:center;font-size:10.5px;font-weight:600;color:var(--brand-primary-text);flex-shrink:0;}
.card-title{font-family:var(--font-serif);font-size:14.5px;font-weight:700;color:var(--txt-1);letter-spacing:0;}
.card-sub{font-size:11px;color:var(--txt-4);margin-top:1px;}
.card-body{padding:16px;}
```

O quadrado numerado (`.card-step`) é o único uso de fundo sólido de marca fora de botões — funciona como âncora de sequência, não como ação.

### 5.6 Item de navegação — `.nav-item`

Estados: `default` · `hover` · `.active`.

```css
.nav-item{display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:0;color:var(--brand-sidebar-muted);font-family:var(--font-serif);font-size:13.5px;font-weight:400;transition:background .12s,color .12s;cursor:pointer;border:none;background:none;width:100%;text-align:left;position:relative;}
.nav-item:hover{background:rgba(255,255,255,.07);color:var(--brand-sidebar-font);}
.nav-item:focus-visible{outline:2px solid #fff;outline-offset:-2px;}
.nav-item.active{background:rgba(10,67,214,.22);color:#fff;font-weight:700;}
.nav-item.active::before{content:'';position:absolute;left:0;top:6px;bottom:6px;width:2px;border-radius:0;background:var(--brand-primary);}
```

O estado ativo combina três sinais: tint azul, peso 700 e barra sólida de 2px à esquerda. A barra é reta (`border-radius: 0`), coerente com §4.1.

> **Valores conferidos no código em 07/11/2026.** Até a v1.8 esta seção trazia os valores
> do mockup (`gap: 11px`, `font-size: 14px`, hover `rgba(255,255,255,.06)`), que nunca
> chegaram ao `css/design-system.css`. O bloco acima é o que está em produção. O
> `:focus-visible` entrou em 07/11/2026 — antes não havia regra de foco e valia o
> contorno padrão do navegador (§5.6.1 c e g).

#### 5.6.1 Sidebar e painéis laterais (v3) — módulo

> **Substitui** a antiga §5.6.1 "Comportamento da sidebar" (27/10/2026). Módulo escrito
> em 07/11/2026 **a partir do código** — `js/nav.js`, `js/drawers.js`,
> `css/design-system.css`, `pages/app.html` e `pages/configuracoes.html` são a fonte de
> verdade de todo número, classe, ID, chave e tempo citados abaixo.
>
> **Obsoleto com a v3 e já fora do código:** o botão de fixar `#sbToggle`, que ficava na
> borda da sidebar, **fora** do `<aside>` (saiu em 27/10/2026 com todo o seu CSS e JS — o
> controle agora é o `#sbPin`, dentro do cabeçalho do menu aberto); a chave
> `localStorage('bfco_sidebar_collapsed')`; o `title` nos itens de menu; o badge de não
> lidas no item "Notificações" da sidebar; e os painéis abrindo pela direita.

##### a) Visão geral — os três estados

A sidebar tem **um** controle de modo (o alfinete `#sbPin`) e **três** estados visuais.
O estado é aplicado por `_applySidebarState()` (`js/nav.js`) em duas classes no
`<aside id="sidebar">` (`.collapsed`, `.peek`) e uma no `.main` (`.shifted`).

**1 · Trilho** — `.sidebar.collapsed` + `.main.shifted`. Padrão para todos, em toda carga.

```
+------+----------------------------------+
| 80px |  conteudo (.main a 80px)         |   .sidebar.collapsed
| mono |                                  |   .main.shifted
|  []  |                                  |
|Dash- |                                  |
|board |                                  |
|  ... |                                  |
|  |   |  <- regua de sessao (2 x 24)     |
+------+----------------------------------+
```

**2 · Aberta por cima** — `.sidebar.peek` (sem `.collapsed`), `.main` continua `.shifted`.
Hover, foco de teclado ou toque. O conteúdo **não se move**: a sidebar cobre 244px dele,
com sombra `--sh-2`.

```
+--------------------+--------------------+
| 244px (por cima)   |conteudo segue a 80 |   .sidebar.peek
| [] BF&CO. Source  P|  (nao se move)     |   .main.shifted
| OPERACAO           |                    |
| |Dashboard         |                    |
|  Taxonomia Guiada  |                    |
| | Ana Ribeiro      |                    |
+--------------------+--------------------+
      ^ sombra --sh-2 sobre o conteudo
```

**3 · Fixada** — sidebar sem `.collapsed` e sem `.peek`, `.main` **sem** `.shifted`.
Conteúdo ao lado, a 244px. Hover não faz nada.

```
+--------------------+--------------------+
| 244px              | conteudo a 244px   |   .sidebar
| [] BF&CO. Source  P| (empurrado)        |   .main
| ...                |                    |
+--------------------+--------------------+
```

Estado derivado, não um quarto modo: **com painel lateral aberto** a sidebar mostra o
trilho (`_sbPanel` força `.collapsed`), mas o `.main` mantém a margem que tinha — 244px
se estava fixada, 80px se não. Ver (e).

##### b) Anatomia

| Parte | Elemento / classe | Especificação (código) |
|-------|-------------------|------------------------|
| Contêiner | `<aside class="sidebar" id="sidebar">` | `position: fixed; left:0; top:0; height:100vh; overflow-y:auto; overflow-x:hidden; z-index:30`; fundo `--brand-sidebar-bg` (`#0A1D4D`); `transition: width .18s ease, box-shadow .18s ease` |
| Largura | `--sidebar-w: 244px` · `--sidebar-w-collapsed: 80px` | Tokens do `:root`. `.sidebar.collapsed{width:var(--sidebar-w-collapsed)}` |
| Conteúdo | `.main` / `.main.shifted` | `margin-left: var(--sidebar-w)` / `var(--sidebar-w-collapsed)`; `transition: margin-left .18s ease` |
| Sombra do "por cima" | `.sidebar.peek` | `box-shadow: var(--sh-2)` = `0 4px 16px rgba(10,29,77,.08)` |
| Topo (menu aberto) | `.sb-logo` > `.sb-logo-row` | `padding: 20px 16px 16px`; filete inferior 1px `rgba(255,255,255,.06)`; linha em `align-items: baseline`, `gap: 10px` |
| Símbolo | `img.sb-logo-img` (`assets/struct_symbol.svg`) | `height: 34px`; oculto no trilho |
| Monograma | `img.sb-logo-mono` (`assets/brand/bfco-monograma.svg`) | `44×34`, `object-fit: contain`; `display:none` → `block` só no trilho (§6.4) |
| Wordmark | `.sb-logo-name` + `.sb-logo-name-light` | Tinos 17px/700, `letter-spacing:-.02em`; "Source" em 300 com `opacity:.7`. Oculto no trilho |
| Tagline | `.sb-tagline` | "Campaign taxonomy & tracking infrastructure." — 9.5px/400, `line-height:1.5`, `letter-spacing:.04em`, `rgba(255,255,255,.58)`, `width: calc(var(--sidebar-w) - 32px)` (fixa, para não refluir na transição). Oculta no trilho |
| Alfinete | `button#sbPin.sb-pin` | 28×28, `margin-left:auto`, borda 1px transparente, cor `rgba(255,255,255,.62)`, ícone `push_pin` 15px. Oculto no trilho. Detalhe em (d) |
| Caption de grupo | `.sb-section-label` | 9px/700, `letter-spacing:.13em`, maiúsculas, cor `rgba(255,255,255,.50)` (literal, `opacity: 1` — 4.95:1 sobre o navy, ver (g)), `padding: 2px 8px 5px`. Textos: "Setup", "Operação", "Gestão" |
| Lista | `.sb-nav` > `div` > `.sb-section-items` | `.sb-nav`: `flex:1; padding:10px 9px; gap:18px`. Itens com `gap:1px` entre si |
| Item | `.nav-item` (`<a>` ou `<button>`) | `gap:10px; padding:9px 12px`; `font-family: var(--font-serif)`; 13.5px/400; cor `--brand-sidebar-muted`; ícone `.mat` 19px; `transition: background .12s, color .12s` |
| Rótulo do trilho | `.nav-rail` | `display:none` → `block` no trilho; `max-width:70px`; 10px/500; `line-height:1.2`. Conteúdo vem de `NAV_LINKS[].rail` (2 linhas fixas nos nomes longos) |
| Rodapé | `.sb-footer` | `padding: 8px 10px 12px`; filete superior 1px `rgba(255,255,255,.06)`; `gap:4px` |
| Item Configurações | `.nav-item.sb-config-item[data-nav-panel="settings"]` | Mesmo `.nav-item`, com `margin-bottom:4px` |
| Bloco de sessão | `.sb-session` (§5.11) | Régua `.sb-session-rule` de 2px (cor `--role-*` por `StructRoles.dark`) + nome 12.5px/500 + nível 9px/500 `.13em` maiúsculas `rgba(255,255,255,.52)` + `.sb-logout` (ícone `logout` 18px) |
| Botão de setup | `.nav-item.sb-setup-item` | Fundo `--acc-active`, borda 1px `rgba(10,67,214,.3)`, texto `rgba(255,255,255,.7)`, ícone `checklist` em `--acc`; pílula `.sb-setup-pill` ("Setup") em `--acc` 9px/700. Rótulo: "Passo X de 2" ou "Config. pendente" |

**Diferenças do trilho** (tudo sob `.sidebar.collapsed`, só CSS — o markup é o mesmo):

| Parte | No trilho |
|-------|-----------|
| `.sb-logo` | `padding: 16px 8px 14px`, filete `rgba(255,255,255,.10)`, linha centralizada; símbolo → monograma |
| `.sb-nav` | `padding: 6px 0; gap: 0` |
| `.sb-section-label` | Vira filete: `height:1px; margin:6px 16px; background:rgba(255,255,255,.10)`, texto em `font-size:0`/`color:transparent` (fica no fluxo, não some). O do **primeiro** grupo é `display:none` — o filete do topo já separa |
| `.nav-item` | `flex-direction: column; gap:4px; padding:9px 6px 8px; text-align:center; font-family: var(--font)`; `.mat` 20px; `.label` oculto; `.nav-rail` visível |
| `.sb-footer` | `padding: 6px 0 10px`, filete `rgba(255,255,255,.10)`, `gap: 0` |
| `.sb-session` | Só a régua: `justify-content:center; padding:10px 0 4px`; régua `align-self:center; height:24px`; `.sb-session-meta` e `.sb-logout` ocultos |
| `.sb-setup-item` | `width:auto; margin: 0 6px 2px` |
| `.sb-pin` | `display:none` |

> **Nota de precisão — resolvida em 07/11/2026.** A §5.6 trazia o `.nav-item` com os
> valores do mockup (`gap:11px`, 14px, hover `.06`) e a §2.7 dava `rgba(255,255,255,.44)`
> ao `.sb-section-label`; nenhum dos dois era o que estava no CSS. As duas seções foram
> corrigidas com os valores do código, e a cor da caption passou a ser literal por causa
> do contraste (ver (g)).

##### c) Estados do item

| Estado | Classe / atributo | Tratamento |
|--------|-------------------|------------|
| Padrão | `.nav-item` | Cor `--brand-sidebar-muted`, peso 400, sem fundo |
| Hover | `.nav-item:hover` | Fundo `rgba(255,255,255,.07)`, cor `--brand-sidebar-font` |
| Foco de teclado | `.nav-item:focus-visible` | `outline: 2px solid #fff; outline-offset: -2px` — contorno branco para dentro, sem raio (§4.1), 16.2:1 sobre o navy. Só `:focus-visible`: o clique de mouse não desenha nada. O `:focus-visible` também é lido pelo JS (`_sbIsFocusVisible`) para abrir o menu |
| Ativo (rota atual) | `.nav-item.active` + `aria-current="page"` | Fundo `rgba(10,67,214,.22)`, texto `#fff`, peso 700 (600 no trilho) e régua `::before` de 2px `--brand-primary` (`left:0; top:6px; bottom:6px`) |
| Bloqueado pelo setup | `button.nav-item.nav-item-locked` | `opacity:.5`, ícone `lock` no lugar do próprio, `aria-label` "`<tela>` (bloqueado, ver progresso do setup)". O clique abre o popup de setup (`_openSetupPopup()`), não navega |
| Abre painel | `button.nav-item[data-nav-panel]` | `aria-haspopup="dialog"` + `aria-expanded`. Dois itens: `notif` (Operação) e `settings` (rodapé) |
| Painel aberto | `.nav-item.active` no item do painel | Enquanto um painel está aberto, `setActiveNavItem()` tira o `.active` do item da rota e o dá ao item do painel; o `aria-current="page"` **continua** no item da rota |

Quem bloqueia o quê vem de `_SETUP_REQUIRED` em `js/nav.js`: `parametros-salvos.html` exige
`taxonomy`; `gerar_taxonomia.html`, `taxonomias.html` e `lote.html` exigem `outputs`.

##### d) Comportamento

**Mouse.** `pointerenter` no `<aside>` agenda abrir em **150ms** (`_SB_OPEN_DELAY`);
`pointerleave` agenda recolher em **300ms** (`_SB_CLOSE_DELAY`). Voltar antes cancela o
fechamento. Eventos com `pointerType === 'touch'` são ignorados nesses dois handlers.

**Teclado.** `focusin` num item com `:focus-visible` abre na hora (sem os 150ms). `focusout`
para fora do `<aside>` recolhe, se o ponteiro não estiver sobre ela. `Escape` (listener de
`document`, registrado uma vez por página) recolhe o menu aberto por cima. O fechamento por
timer é abortado enquanto houver foco de teclado dentro (`_sbKeyboardFocusInside`).

**Toque.** O **primeiro** toque no trilho só abre: o handler de `click` em captura faz
`preventDefault()` + `stopPropagation()` e liga o `.peek`, sem acionar o item tocado. Com o
menu já aberto, tocar num item aciona o item. `pointerdown` fora da sidebar (listener de
`document`, em captura) recolhe.

**Navegação recolhe.** Clicar num `.nav-item` (rota, painel ou popup de setup) chama
`_sbCollapseAfterNav()`; o `hashchange` do SPA chama a mesma função. Se o ponteiro ainda
estiver sobre a sidebar, entra o `_sbHoverSuppressed`: ela **não** reabre até o ponteiro
sair e entrar de novo. O mesmo vale depois do `Escape`.

**Fixar / desafixar.** `_toggleSidebarPin()` inverte `_sbPinned`, grava em `localStorage` e
reaplica o estado. Ao **fixar**, o `.main` perde `.shifted` e passa a 244px. Ao **desafixar**
com o ponteiro (ou o foco de teclado) ainda dentro, o menu **continua aberto por cima** até
o ponteiro sair — `_sbPeek = !_sbPinned && (_sbHover || _sbKeyboardFocusInside())`. O botão
é delegado no `<aside>` (o `#sbPin` é refeito a cada `buildNav()`); `_syncPinButton()` mantém
`aria-pressed`, `aria-label` e `title` em sincronia:

| Estado | Ícone | Cor | Fundo / borda | ARIA |
|--------|-------|-----|---------------|------|
| Desafixado | `push_pin` contornado (`FILL 0`) | `rgba(255,255,255,.62)` | sem fundo, borda 1px transparente | `aria-pressed="false"`, `aria-label`/`title` "Fixar menu aberto" |
| Fixado | `push_pin` preenchido (`FILL 1`) | `#fff` | `rgba(255,255,255,.10)`, borda 1px `rgba(255,255,255,.22)` | `aria-pressed="true"`, `aria-label`/`title` "Desafixar menu" |

**O que acontece com o `.main`:** só o alfinete mexe nele. `_applySidebarState()` faz
`main.classList.toggle('shifted', !_sbPinned)` — hover, foco, toque e painel **nunca**
mudam a largura do conteúdo.

**Onde os listeners moram.** Os do `<aside>` são presos uma vez por elemento (guarda
`aside._sbBound`, porque `buildNav()` só troca o `innerHTML`); os de `document`/`window`
(`pointerdown`, `keydown`, `hashchange`) uma vez por página (`window._sbDocBound`).

##### e) Painéis laterais — Configurações e Notificações

Contêiner `.lp` (a §5.20 traz o CSS completo); montagem e comportamento em `js/drawers.js`.

| Item | Configurações | Notificações |
|------|---------------|--------------|
| ID | `settings-drawer` | `notif-drawer` |
| Classe | `.lp.lp-settings` | `.lp.lp-notif` |
| Largura | 780px | 400px |
| De onde abre | Item do rodapé da sidebar e "Configurações" do menu de conta (§5.13) | Item da sidebar (Operação) e sino `.tb-bell` da topbar |
| Funções | `openSettingsDrawer` · `closeSettingsDrawer` · `toggleSettingsDrawer` | `openNotifDrawer` · `closeNotifDrawer` · `toggleNotifDrawer` |
| Conteúdo | `<iframe class="lp-frame" srcdoc>` com `configuracoes.html` (coluna `.cfg-nav` de 210px) | Abas Todas · Não lidas · Alertas, lista `.np-body`, rodapé "Limpar lidas" |
| Carregando | `.lp-loading` (`#lp-settings-loading`, `role="status"`): esqueleto no formato do painel — coluna de 210px em `--surface-2` + corpo, com blocos `.skel` (§5.19.5). Entra junto com o cabeçalho e sai quando o `<iframe>` é inserido | — (a lista tem estado próprio) |

**Posição e fundo.** Os dois são `position: fixed`, `left: var(--sidebar-w-collapsed)`
(80px), `top/bottom: 0`, `z-index: 41`, fundo `--surface`, sombra
`12px 0 32px rgba(10,29,77,.18)` e `max-width: calc(100vw - 80px)`. O véu
`#drawer-overlay.lp-scrim` vai de 80px até a direita, `rgba(10,29,77,.32)`, `z-index: 40`
— **o trilho fica visível e clicável**. O conteúdo da página **não se move** (o painel
cobre a faixa que falta).

**Cabeçalho (`.lp-hd`).** 64px, `padding: 0 14px 0 22px`, filete inferior 1px `--border`.
Título `.lp-title` em Tinos 17.5px/700; opcionalmente uma linha de apoio embaixo
(Notificações: a contagem de não lidas, `#np-unread-label`). À direita, `.lp-hd-actions`:
em Notificações, "Marcar todas como lidas"; sempre, o `.lp-close` de 36×36 (ícone `close`
de 20px, `aria-label="Fechar"`).

**Um por vez, e sempre limpo.** `_lpOpen(name)` fecha o outro painel antes de abrir.
Clicar no item do painel já aberto fecha (`toggle*`). Fechar um painel — por X, véu, Esc
ou troca de rota — passa antes por `_lpDrainTopLayers()`, que chama `_closeTopLayer()` até
não sobrar camada interna: o `<iframe>` das Configurações não é recarregado, então sem
isso o painel reabriria mostrando o modal de antes.

**A própria tela de Configurações.** Aberta como página (fora do iframe), ela não abre a
si mesma: `isSettingsStandalone()` (régua única em `js/nav.js`, `_isSettingsStandalone`)
faz `openSettingsDrawer`/`toggleSettingsDrawer` saírem sem fazer nada, o item do rodapé
vira um `<a data-nav-href="configuracoes.html">` marcado como ativo em vez do botão de
painel, e a entrada "Configurações" do menu de conta não é montada.

**Relação com a sidebar.** `_lpOpen`/`_lpClose` chamam `_navPanelState(name|null)`: o
trilho entra enquanto o painel está aberto; hover e foco **não** abrem o menu nesse período
(`_sbSetPeek` sai se `_sbPanel`); quem estava com a sidebar fixada volta a fixada ao fechar.
O item do painel fica `.active` no trilho.

**Fechar.** Botão X, clique no véu, `Escape` (ver (f)) e troca de rota no SPA
(`hashchange` → `_lpClose(false)`, sem devolver o foco). Enquanto um painel está aberto,
`document.body.style.overflow = 'hidden'`.

**Rolagem.** O painel é `display:flex; flex-direction:column; overflow:hidden`; quem rola é
o corpo — o `.lp-frame` (o iframe das Configurações rola por dentro) ou o `.np-body`
(`flex:1; overflow-y:auto`), com o cabeçalho e o rodapé fixos. A página por baixo não rola.

##### f) Pilha de camadas e Esc

| Camada | Seletor / origem | `z-index` |
|--------|------------------|-----------|
| Conteúdo | `#app-view` e o `.main` | — (fluxo) |
| Topbar | `.topbar` (`position: sticky`) | 10 |
| Cabeçalho fixo de tabela | `.th-sticky` (fragmento `taxonomias`) | 25 |
| Sidebar (trilho e menu) | `.sidebar` | 30 |
| Véu dos painéis | `#drawer-overlay.lp-scrim` | 40 |
| Painel lateral | `.lp` | 41 |
| Menu de conta / de tenant | `.acct-menu` | 50 |
| Modal de tela | `.mo` (fragmentos) · `.modal-overlay` (DS) | 60 · 100 |
| Popup de setup, toasts, dropdown do custom-select | `#_setup-overlay` · `#toast`/`.toast` · `.cs-dropdown` | 9999 |

O alfinete **não é uma camada**: vive dentro do `<aside>`, no fluxo do cabeçalho.

**Modal ou não modal (decisão de 07/11/2026).** O painel é um **diálogo NÃO modal**:
`role="dialog"` + `aria-labelledby`, **sem `aria-modal`**. Razão: o trilho continua
visível, clicável e operável com o painel aberto — é dele que se troca de painel e se sai
para outra rota —, e `aria-modal="true"` dizia à tecnologia assistiva o contrário. A
alternativa (véu cobrindo tudo, trilho inerte) tornaria o atributo verdadeiro, mas custaria
a troca de painel em um clique e escureceria o trilho, mudando o visual aprovado. Em troca,
o que o véu cobre — o `.main`, com topbar e conteúdo — recebe **`inert`** enquanto o painel
está aberto (`_lpSetContentInert`), e o `<aside>` **não**: o que está inoperável por baixo
do véu também está inoperável para teclado e leitor de tela, e o que está operável continua
alcançável. O Tab segue circulando dentro do painel (ver (g)); as saídas são Esc, o X, o
véu e o clique num item do trilho.

**Regra do Esc.** Três camadas, em ordem de precedência:

1. `_lpKeydown`, registrado em **`window`, em captura** (`js/drawers.js`). Só age com um
   painel aberto. Chama `_lpEscape()`, que tenta, nesta ordem: (a) o **popup de setup**,
   via `window._closeSetupTopLayer()` — ele é a camada mais alta da tela (`z-index: 9999`)
   e pode ser aberto pelo trilho com o painel aberto; (b) a **camada interna** do painel,
   `panel._closeTopLayer()` → `true` se fechou algo. Nas Configurações o hook aponta para o
   `closeTopLayer()` da página no iframe, que fecha (1) uma lista `.cs-list.open` aberta,
   devolvendo o foco ao gatilho dela, e (2) o último modal visível de `_TOP_LAYER_MODALS`
   (`conviteModal`, `deleteTeamModal`, `removeUserModal`, `atribuicaoModal`,
   `teamNameModal`); (c) sem nenhuma das duas, o painel. Como é captura com
   `stopPropagation()`, **o Esc não chega aos atalhos da tela por baixo**.
2. O `keydown` de `document` do `js/nav.js`, que roda quando não há painel aberto: fecha o
   popup de setup (mesma função `_closeSetupTopLayer`) e, se não havia popup, recolhe a
   sidebar aberta por cima.
3. O `keydown` de `document` do menu de conta (`_initAcctMenuListeners`), que fecha o menu
   de conta e o de tenant.

O mesmo teclado vale **dentro do iframe** das Configurações: `_lpFrameKeydown` é ligado ao
`contentWindow` no `load`, uma vez só (marca `__lpKeysBound` na própria window do `srcdoc`).
O clique no véu fecha o painel direto, mesmo com camada interna aberta — e a fecha junto.

##### g) Acessibilidade

| Elemento | Semântica |
|----------|-----------|
| Item de rota | `<a>` com `aria-label` = nome completo da tela e `aria-current="page"` quando é a rota atual. **Sem `title`** |
| Item bloqueado | `<button type="button">` com `aria-label` "`<tela>` (bloqueado, ver progresso do setup)" |
| Item que abre painel | `<button type="button">` com `aria-haspopup="dialog"` e `aria-expanded` sincronizado por `setActiveNavItem()` |
| Ícones | `<span class="mat" aria-hidden="true">`; o nome do trilho (`.nav-rail`) também é `aria-hidden` — o nome acessível é o `aria-label` |
| Alfinete | `aria-controls="sidebar"`, `aria-pressed`, `aria-label` e `title` ("Fixar menu aberto" / "Desafixar menu") |
| Painel | `role="dialog"` + `aria-labelledby` apontando para o `<h2 class="lp-title">`. **Sem `aria-modal`** — ver (f); o `.main` fica `inert` no lugar |
| Botão de fechar | `aria-label="Fechar"` |
| Popup de setup | `role="dialog"`, `aria-modal="true"` (esse é modal de verdade: cobre a tela toda), `aria-labelledby="_setup-title"`, X com `aria-label="Fechar"` |

**Foco no painel.** Ao abrir, o foco vai para o próprio painel
(`panel.focus({preventScroll:true})`; o `.lp` tem `tabIndex = -1` e `outline: none`).
`Tab`/`Shift+Tab` circulam dentro dele — `_lpFocusables()` considera links, botões, campos,
`iframe` e `[tabindex]` visíveis, e entra no documento do iframe para achar o último ponto.
Nas Configurações o `_lpFrameKeydown` fecha os dois sentidos: Tab no último campo do iframe
volta ao começo do painel, e **Shift+Tab no primeiro campo sobe para o X** em vez de
escapar. Com o `.main` inerte, nenhum Tab alcança a topbar ou o conteúdo.

**Foco devolvido.** Painel: volta a quem abriu (`_lpReturnTarget`); se aquele nó sumiu, vai
para o equivalente visível — item do menu de conta → `#tbMonoBtn`; item refeito pelo
`buildNav()` → o item do painel no trilho. A devolução passa por `_navRestoreFocus()`, que
usa a flag `_sbFocusRestore` para o `focusin` **não** abrir o menu. Popup de setup: o foco
entra no X ao abrir (`#_setup-close`) e volta ao item que o abriu
(`_setupOpener`/`_setupReturnTarget`, com o item de setup do trilho como alternativa);
`Tab` circula dentro do `#_setup-box`. Modais das Configurações: `_openModal(id)` guarda
quem abriu e põe o foco no primeiro campo, `_closeModal(id)` devolve — e, se o botão de
origem sumiu com um re-render, vai para "Convidar Usuário" (`#btnConvidar`) ou para o
primeiro foco da tela, nunca para o `<body>`.

**Foco visível.** `outline: 2px solid; outline-offset: -2px`, sem raio (§4.1):

| Elemento | Cor do contorno | Contraste com o fundo |
|----------|-----------------|------------------------|
| `.nav-item:focus-visible` · `.sb-pin:focus-visible` | `#fff` sobre `#0A1D4D` | 16.2:1 |
| `.lp-close:focus-visible` | `--brand-primary` sobre `--surface` | 7.5:1 |

**Contraste do texto sobre o navy** (`#0A1D4D`), medido por cálculo WCAG 2.1 em
07/11/2026. O mínimo AA para texto pequeno é 4.5:1:

| Texto | Antes | Depois |
|-------|-------|--------|
| `.sb-section-label` (caption de grupo) | `.72 × opacity .44` ≈ `.317` → **2.78:1** ✗ | `rgba(255,255,255,.50)`, `opacity: 1` → **4.95:1** ✓ |
| `.sb-tagline` | `rgba(255,255,255,.58)` → 6.20:1 ✓ | inalterado |
| `.sb-session-role` (nível) | `rgba(255,255,255,.52)` → 5.24:1 ✓ | inalterado |
| `.nav-item` em repouso | `--brand-sidebar-muted` (`.72`) → 8.87:1 ✓ | inalterado |

> A v1.8 deste documento afirmava que os três primeiros ficavam abaixo de 4.5:1. O cálculo
> mostrou que só a caption de grupo falhava; a tagline e o nível já passavam e **não** foram
> mexidos, para não alterar o visual aprovado sem motivo.

##### h) Movimento

| O que | Duração / easing |
|-------|------------------|
| Largura da sidebar e sombra do `.peek` | `width .18s ease, box-shadow .18s ease` |
| Margem do `.main` | `margin-left .18s ease` |
| Fundo e cor do item | `background .12s, color .12s` |
| Alfinete | `color .12s, background .12s, border-color .12s` |
| Painel | `transform .18s ease, opacity .18s ease` — entra de `translateX(-16px)` + `opacity:0`; `visibility` com `0s linear .18s` na saída |
| Véu | `opacity .18s ease` (mesmo tratamento de `visibility`) |
| Abrir/fechar no hover | Não é transição: são os atrasos de **150ms** e **300ms** de (d) |

`@media (prefers-reduced-motion: reduce)` zera a transição de `.sidebar`, `.main`, `.lp` e
`.lp-scrim` (e o `.lp` perde o `translateX`). Na **primeira aplicação do estado** em cada
carga, `_applySidebarState()` põe `html.sb-no-anim` (`.sb-no-anim .sidebar, .sb-no-anim
.main { transition: none !important }`) e o remove depois de dois `requestAnimationFrame` —
quem fixou não vê a sidebar "abrindo" a cada página. O markup das quatro páginas com sidebar
já nasce `<aside class="sidebar collapsed">` + `<div class="main shifted">`, então quem não
fixou também não vê o contrário.

##### i) Estado salvo

| Chave | Onde | Valores | Para quê |
|-------|------|---------|----------|
| `bfco_sidebar_pinned_v1` | `localStorage` | `'1'` fixada · `'0'` ou ausente desafixada | Único estado da sidebar que persiste. Leitura e gravação em `try/catch` |
| `struct_setup_v1` | `sessionStorage` | `{status:{taxonomy,outputs,incompleteGroups}}` | Itens bloqueados (`.nav-item-locked`) e o item "Setup" do topo |
| `struct_profile_v1` | `sessionStorage` | `{name, role, initials, email, tenantName, activeTenantName}` | Nome, nível e cor da régua do bloco de sessão, sem flash ao navegar |
| `struct_role` | `sessionStorage` | `worker` · `manager` · `admin` · `dev` | Quais itens entram na lista (`NAV_LINKS[].roles`) |
| `struct_notif_count` | `sessionStorage` | inteiro | Ponto do sino na topbar (`.tb-bell-dot`) — **não** o item da sidebar |

**Chave antiga ignorada:** `bfco_sidebar_collapsed` (era do controle `#sbToggle`). Não é
lida nem apagada: todo mundo começa no trilho.

##### j) Responsivo

**Não há regra própria de tela estreita.** A única `@media` que toca sidebar ou painel no
`css/design-system.css` é `prefers-reduced-motion: reduce`. Em concreto:

- O trilho de 80px e o menu de 244px têm a mesma largura em qualquer viewport.
- A única acomodação de tela estreita é o `max-width: calc(100vw - 80px)` do `.lp` e do
  `.lp-scrim`: abaixo de 860px o painel de Configurações encolhe (e o de Notificações
  abaixo de 480px), sempre deixando o trilho à mostra.
- Toque é tratado por `pointerType`, não por media query: o aparelho sem hover cai na regra
  do "primeiro toque só abre" de (d).
- O app não tem layout próprio para telas pequenas; o que existe é isto.

##### k) Faça / Não faça

| Faça | Não faça |
|------|----------|
| Montar a sidebar só pelo `js/nav.js`, em `NAV_LINKS` | Escrever item de menu direto no HTML de uma tela |
| Dar `rail` ao item cujo nome não cabe em uma linha de 70px | Abreviar o nome da tela no trilho (o `rail` só quebra em 2 linhas, não inventa apelido) |
| Deixar o nome acessível no `aria-label` | Pôr `title` em item de menu (o trilho já mostra o nome); `title` fica só no alfinete e no "Sair" |
| Usar o `#sbPin` do cabeçalho como único controle de modo | Criar um segundo controle de fixar (era o que o `#sbToggle` da borda fazia) |
| Abrir painel, popup e menu **fora** do `<aside>`, em `document.body` | Nascer menu, popover ou tooltip dentro da sidebar — ela tem `overflow-y:auto` e recorta |
| Mudar o `.main` só pelo alfinete | Mexer na largura do conteúdo no hover, no foco ou ao abrir painel |
| Expor `closeTopLayer()` em conteúdo novo de painel que tenha camada interna | Registrar um `keydown` de Esc próprio dentro do painel |
| Abrir e fechar modal pelos helpers da tela (`_openModal`/`_closeModal`), que cuidam do foco | Trocar `style.display` do modal na mão — o foco fica perdido ao fechar |
| Marcar `inert` o que o véu cobre, e só isso | Declarar `aria-modal="true"` em painel cujo trilho continua operável |
| Dar `:focus-visible` a todo alvo novo da sidebar ou do painel | Deixar no contorno padrão do navegador sobre o navy |
| Deixar o ponto de não lidas só no sino da topbar | Pôr badge, ponto ou contagem no item "Notificações" da sidebar (§5.12) |
| Manter um painel por vez | Abrir painel por cima de painel, ou pela direita |
| Usar os tokens `--sidebar-w` / `--sidebar-w-collapsed` | Escrever `80px`/`244px` literal em CSS de tela |

##### l) Referência técnica

| Onde | O quê |
|------|-------|
| `js/nav.js` | `buildNav()` · `setActiveNavItem()` · `injectTopbarRight()` · `_applySidebarState()` · `_syncPinButton()` · `_sbSetPeek()` / `_sbScheduleOpen()` / `_sbScheduleClose()` · `_sbCollapseAfterNav()` · `_toggleSidebarPin()` · `_navPanelState()` · `_navRestoreFocus()` · `_bindSidebarBehavior()` · `_isSettingsStandalone()` · popup de setup: `_openSetupPopup()` / `_closeSetupPopup()` / `_closeSetupTopLayer()` / `_setupTrapTab()` / `_setupReturnTarget()` · `_loadUserInfo()` / `_renderProfile()`. Constantes: `NAV_LINKS`, `SPA_ROUTES`, `_SETUP_REQUIRED`, `_SB_OPEN_DELAY` (150), `_SB_CLOSE_DELAY` (300), `_SIDEBAR_PIN_KEY` |
| `js/drawers.js` | `_lpOpen()` / `_lpClose()` · `_lpDrainTopLayers()` · `_lpSetContentInert()` · `_lpCreate()` / `_lpHeader()` · `_lpKeydown()` / `_lpFrameKeydown()` / `_lpEscape()` · `_lpFocusables()` / `_lpFocusLast()` / `_lpReturnTarget()` · `_lpSettingsLoading()` · `isSettingsStandalone()` · `_ensureOverlay()` · `openSettingsDrawer`/`injectSettingsDrawer` · `openNotifDrawer`/`injectNotifDrawer` · `_initNotifRealtime()` |
| `pages/configuracoes.html` | `_openModal(id)` / `_closeModal(id)` (foco de entrada e de volta) · `_modalFocusables()` · `closeTopLayer()` + `_TOP_LAYER_MODALS` |
| `js/roles.js` | `StructRoles.label(role)` e `StructRoles.dark(role)` — rótulo e cor da régua de sessão |
| `css/design-system.css` | `.sidebar` / `.sidebar.collapsed` / `.sidebar.peek` · `.main` / `.main.shifted` · `.sb-logo*` · `.sb-nav` · `.sb-section-label` · `.nav-item*` · `.nav-rail` · `.sb-pin` · `.sb-footer` · `.sb-session*` · `.sb-setup-*` · `.lp*` · `.sb-no-anim` |
| IDs | `#sidebar` · `#sbPin` · `#sbSession` / `#sbSessionRule` / `#sbUserName` / `#sbRoleLabel` · `#settings-drawer` / `#notif-drawer` / `#drawer-overlay` · `#settings-iframe` · `#_setup-overlay` |
| Páginas com sidebar | `pages/app.html` (shell SPA) e os standalones `pages/parametro.html`, `pages/parametros-salvos.html`, `pages/configuracoes.html`. Nas quatro o markup nasce `sidebar collapsed` + `main shifted`; em `configuracoes.html` dentro do iframe o `body.in-iframe` oculta sidebar e topbar |

##### m) Pendências — o que foi corrigido em 07/11/2026

As 11 pendências levantadas na v1.8 foram todas fechadas. Harness no Chrome sobre o `dist/`
com a CSP do `vercel.json` e o Supabase interceptado: **99 de 99** (no commit anterior, 62
de 99 — as 37 diferenças são exatamente o que mudou).

| # | Pendência da v1.8 | Como ficou |
|---|-------------------|-----------|
| 1 | Modal interno das Configurações não devolvia o foco | `_openModal`/`_closeModal` guardam quem abriu, põem o foco no primeiro campo e devolvem ao fechar; `#btnConvidar` é a alternativa quando o botão de origem some num re-render. Fechar uma `.cs-list` pelo Esc também devolve o foco ao gatilho |
| 2 | Painel reaberto mostrava o modal antigo | `_lpDrainTopLayers()` roda em todo fechamento (X, véu, Esc, troca de rota) e drena as camadas internas antes de o painel sumir |
| 3 | `aria-modal="true"` com o trilho clicável | `aria-modal` saiu: o painel é um diálogo **não modal** e o `.main` fica `inert`. Justificativa em (f) |
| 4 | Esc não fechava o popup de setup | `window._closeSetupTopLayer()` entrou na fila do Esc, antes da camada interna do painel; o popup ganhou `role="dialog"`, foco ao abrir, `Tab` circulando dentro e foco devolvido |
| 5 | Painel de Configurações abria vazio | `.lp-loading` (`role="status"`) com blocos `.skel` no formato do painel, removido quando o `<iframe>` entra |
| 6 | Shift+Tab de dentro do iframe escapava | `_lpFrameKeydown` trata os dois sentidos: do primeiro campo, Shift+Tab sobe para o X do painel |
| 7 | Sem foco visível próprio | `:focus-visible` para `.nav-item`, `.sb-pin` (branco sobre navy) e `.lp-close` (primária sobre branco) — ver (g) |
| 8 | Contraste abaixo de 4.5:1 em três textos | O cálculo mostrou **um**, não três: a caption de grupo (2.78:1) foi para 4.95:1. Tagline (6.20:1) e nível (5.24:1) já passavam e ficaram como estavam — tabela em (g) |
| 9 | `body.style.overflow` devolvido como `''` | `_LP.prevOverflow` guarda o valor na 1ª abertura (trocar de painel não regrava) e `_lpClose()` o devolve |
| 10 | `configuracoes.html` abria a si mesma | `isSettingsStandalone()` barra `openSettingsDrawer`/`toggleSettingsDrawer`, o item do rodapé vira link de rota ativo e a entrada do menu de conta não é montada |
| 11 | Divergências doc × código em §5.6 e §2.7 | As duas seções corrigidas com os valores do código; este documento ganhou índice |

**O que segue em aberto** (conhecido, sem correção prevista nesta rodada):

- Os modais dentro do `<iframe>` das Configurações **não têm armadilha de foco própria**:
  o Tab circula no painel inteiro, não só no modal. O foco entra e volta certo; o que falta
  é confinar o Tab ao modal enquanto ele está aberto.
- Entre o `append` do `<iframe>` e o `load` dele, o `_lpFrameKeydown` ainda não está ligado.
  Na prática a janela é inalcançável (o foco só entra no iframe depois de ele renderizar),
  mas um script que force o foco antes disso não terá Esc dentro do frame.
- O popup de setup é `aria-modal="true"` e cobre a tela, mas não torna o resto `inert`;
  a armadilha de Tab resolve o teclado, não o cursor virtual.

### 5.7 Modal — `.mo-box`

Contêiner: `.mo` (backdrop) → `.mo-box` → `.mo-hd` / `.mo-body` / `.mo-ft`.

```css
.mo{position:fixed;inset:0;background:rgba(10,29,77,.58);backdrop-filter:blur(3px);z-index:60;display:flex;align-items:center;justify-content:center;padding:24px;opacity:0;pointer-events:none;transition:opacity .2s;}
.mo.show{opacity:1;pointer-events:auto;}
.mo-box{background:var(--surface);border-radius:0;box-shadow:var(--sh-4);width:100%;max-width:540px;overflow:hidden;}
.mo-title{font-family:var(--font-serif);font-size:17.5px;font-weight:700;color:var(--txt-1);letter-spacing:-.005em;}
.mo-icon{width:40px;height:40px;border-radius:0;display:flex;align-items:center;justify-content:center;flex-shrink:0;}
```

`max-width: 540px` é o padrão; modais com lista usam `700px`/`720px` inline. O `.mo-icon` recebe a cor semântica do contexto (`--amber-bg` para aprovação, `--green-bg` para sucesso) — nunca a cor de marca.

Para modal com lista longa, o padrão é `max-height:80vh; display:flex; flex-direction:column` no `.mo-box` e `flex:1; overflow-y:auto; min-height:0` no `.mo-body` (regra 38b do `CLAUDE.md`).

### 5.8 Chip/tag de variação — `.var-tag`

Valor já adicionado a uma dimensão variável. Diferente de `.opt-btn`: não é selecionável, é um item confirmado com ação de remoção.

```css
.var-tag{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:0;border:1px solid var(--border);background:var(--surface);font-size:12px;font-weight:500;color:var(--txt-2);}
.var-tag .tag-abbr{font-size:9.5px;font-family:var(--mono);opacity:.55;}
.var-tag .remove-tag{background:none;border:none;cursor:pointer;color:var(--txt-4);padding:0;display:flex;align-items:center;transition:color .1s;font-family:'Material Symbols Outlined';font-size:14px;line-height:1;}
.var-tag .remove-tag:hover{color:var(--red);}
```

### 5.9 Tabela de preview — `.preview-table`

> **Substituído pela linguagem visual v3 (v2.0, 14/12/2026).** O cabeçalho navy com borda azul de 2px saiu: cabeçalho de tabela é claro (`--surface-2`, 11.5px/600 `--txt-3`). Vale a §10.4. O texto abaixo fica como registro do sistema anterior e ainda descreve o que não foi migrado (§10.9).

Cabeçalho fixo na cor institucional, com o acento de marca como borda inferior.

```css
.preview-table{width:100%;border-collapse:collapse;}
.preview-table th{position:sticky;top:0;background:var(--brand-table-hdr);color:var(--brand-table-hdr-text);border-bottom:2px solid var(--brand-primary);padding:9px 13px;font-size:9.5px;font-weight:600;text-transform:uppercase;letter-spacing:.08em;text-align:left;z-index:1;white-space:nowrap;}
.preview-table th.th-out{color:rgba(255,255,255,.62);}
.preview-table td{padding:9px 13px;border-bottom:1px solid var(--border-2);font-size:11.5px;color:var(--txt-2);vertical-align:middle;}
.preview-table tr:last-child td{border-bottom:none;}
.preview-table tr:hover td{background:var(--acc-bg);}
```

`.th-out` marca colunas de output (Builder, Campaign, Ad Set, Ad Name) por opacidade do texto, não por cor de fundo — o `thead` permanece um único bloco navy. Isso preserva a regra 42 do `CLAUDE.md` (nunca usar fundos diferentes por tipo de coluna no `thead`).

### 5.10 Campo do formulário — `.fg` / `.fg.is-var`

Contêiner de um campo da estrutura: nome, atributo "Obrigatório", seletor de modo (§5.2), grade de chips (§5.1) e contagem de valores.

Estados: `default` · `.is-var` (modo variável).

```css
.fg{display:flex;flex-direction:column;gap:8px;}
.fg.is-var{padding-left:13px;border-left:2px solid var(--navy);}
.fg-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;}
.fg-name{font-size:12px;font-weight:600;color:var(--txt-2);}
.fg-req{font-size:9px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--txt-4);}
.fg-req::before{content:'·';margin-right:6px;color:var(--border);}
.fg-count{font-size:11px;font-family:var(--mono);color:var(--txt-4);}
```

Racional — **régua no campo inteiro, não no chip**: em modo variável, o que mudou não foi o valor, foi o *comportamento do campo* (deixa de escolher um valor e passa a multiplicar combinações). A régua de 2px na margem esquerda marca o bloco todo como "em foco", que é o escopo real da mudança, e libera o chip de carregar essa informação (§2.6). O `.fg-count` (`N valores`, mono) só aparece em modo variável e é o feedback direto de quanto aquele campo está contribuindo para a multiplicação.

Racional — **"Obrigatório" como caption, não como badge**: obrigatoriedade é um **atributo permanente** do campo, não um alerta. Preenchida em laranja, ela piscava como problema em campos que estavam perfeitamente corretos, e roubava atenção do único ponto que de fato precisa de laranja na tela (o hint de "faltam campos" no rodapé do preview). Como caption tracked em `--txt-4`, precedida de um `·` separador, informa sem interromper.

### 5.11 Bloco de sessão da sidebar — `.sb-session`

> **Substituído pela linguagem visual v3 (v2.0, 14/12/2026).** `.sb-session-rule` deixou de ser uma régua de 2px na cor do nível e virou um avatar redondo de 32px com as iniciais (o id `#sbSessionRule` foi mantido). Nome em 13px/600 e nível em 11px, sem caixa-alta. No trilho, só o avatar. Vale a §10.4. O texto abaixo fica como registro do sistema anterior e ainda descreve o que não foi migrado (§10.9).

Identidade do usuário no rodapé da sidebar: régua de nível + nome + nível em caption + sair.

```css
.sb-session{display:flex;align-items:center;gap:11px;padding:11px 12px 11px 10px;margin-top:4px;}
.sb-session-rule{width:2px;align-self:stretch;flex-shrink:0;background:var(--role-manager);}
.sb-session-name{color:var(--brand-sidebar-font);font-size:12.5px;font-weight:500;line-height:1.15;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.sb-session-role{display:block;margin-top:4px;font-size:9px;font-weight:500;letter-spacing:.13em;text-transform:uppercase;color:rgba(255,255,255,.52);}
```

A cor de `.sb-session-rule` vem da escala `--role-*` (§2.3) e é escolhida em runtime pelo `role` do JWT. **Sem avatar, sem pílula, sem fundo translúcido, sem azul** — o bloco perdeu três superfícies e ganhou legibilidade: o nome deixou de disputar espaço com um quadrado de 32px e o nível deixou de ser um retângulo sólido na cor de ação, que era a violação mais visível da §1.3 na tela inteira.

**Trilho (decisão de 24/10/2026, B1; trilho de 80px desde 27/10/2026).** No trilho (§5.6.1), o bloco fica **só com a régua** — 2px × 24px, centralizada na coluna de 80px, mesma cor da escala —, abaixo do item Configurações. Nome, nível e sair aparecem quando a sidebar abre por cima ou está fixada, e o sair fica também no menu de conta (§5.13). Até 26/10/2026 nome e nível iam no `title` do bloco, removido porque o hover passou a mostrá-los. Nenhum elemento novo: é o mesmo signo da sidebar aberta. No topo do trilho, o símbolo dá lugar ao monograma (§6.4).

**Divisão de papéis (R1):** a **sidebar** responde *"quem sou e com que permissão"*; a **topbar** responde *"onde estou operando"* (§5.12). Por isso o tenant **não** aparece aqui e o nível **não** aparece lá. Os dois se reencontram no menu de conta (§5.13), que é onde quem precisar confirmar vai olhar.

### 5.12 Contexto e monograma da topbar — `.tb-ctx` / `.tb-mono`

A direita da topbar deixou de repetir a identidade do usuário e passou a declarar o **contexto de operação**: nome do tenant, divisor, sino, monograma.

```css
.topbar-right{display:flex;align-items:center;gap:14px;flex-shrink:0;margin-left:auto;}
.tb-ctx{font-family:var(--font-serif);font-size:13px;color:var(--txt-2);white-space:nowrap;}
.tb-div{width:1px;height:20px;background:var(--border);flex-shrink:0;}
.tb-bell{position:relative;background:none;border:none;padding:3px;display:flex;align-items:center;color:var(--txt-3);}
.tb-bell .mat{font-size:21px;}
.tb-bell-dot{position:absolute;top:1px;right:1px;width:6px;height:6px;border-radius:9999px;background:var(--red);border:1.5px solid var(--surface);}
.tb-mono{width:32px;height:32px;border:1px solid var(--border);background:none;display:flex;align-items:center;justify-content:center;font-family:var(--font-serif);font-size:13px;color:var(--txt-2);transition:border-color .12s,color .12s;}
.tb-mono:hover,.tb-mono.open{border-color:var(--navy);color:var(--navy);}
```

Racional: numa plataforma multi-tenant, "quem sou eu" é constante durante toda a sessão e "em qual cliente estou operando" é a informação que muda e que gera erro caro se for lida errado. Ocupar a topbar com nome + nível + avatar era gastar o ponto mais visível da tela com o dado menos volátil.

**Notificações (decisão de 24/10/2026, B1):** o `.tb-bell-dot` é o **único** indicador de não lidas da tela — o item "Notificações" da sidebar não leva badge, ponto nem contagem (a contagem exata vive no drawer de Notificações).

O monograma é **contorno**, não preenchimento: pelo vocabulário da §1.4, ele é um alvo selecionável (abre um menu), não uma ação primária. Quando o menu está aberto ele ganha `.open`, que é o mesmo tratamento do `:hover` — borda e texto em navy —, dando feedback de estado sem introduzir cor nova.

O tenant fictício do mockup é **"Acme Mídia"**: o tenant é o *cliente que opera a plataforma*, não a BF&CO. que a fornece — usar "BF&CO." ali faria o wordmark aparecer duas vezes na mesma tela.

### 5.13 Menu de conta — `.acct-menu`

Aberto pelo monograma (§5.12). Cabeçalho com nome e e-mail, **pares rótulo/valor** para nível e tenant, e três itens de ação.

```css
.acct-menu{position:absolute;top:calc(var(--topbar-h) - 6px);right:26px;width:250px;background:var(--surface);border:1px solid var(--border);box-shadow:var(--sh-2);z-index:50;display:none;}
.acct-menu.show{display:block;}
.acct-hd{padding:14px 15px 13px;border-bottom:1px solid var(--border-2);}
.acct-name{font-family:var(--font-serif);font-size:15px;line-height:1.1;color:var(--txt-1);}
.acct-mail{font-size:11px;color:var(--txt-3);margin-top:5px;}
.acct-row{display:flex;justify-content:space-between;align-items:center;padding:10px 15px;border-bottom:1px solid var(--border-2);}
.acct-k{font-size:9px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--txt-4);}
.acct-v{font-size:11.5px;color:var(--txt-1);font-weight:500;}
.acct-item{display:flex;align-items:center;gap:10px;padding:10px 15px;font-size:12.5px;color:var(--txt-2);background:none;border:none;width:100%;text-align:left;}
.acct-item .mat{font-size:17px;color:var(--txt-4);}
.acct-item:hover{background:var(--bg);}
.acct-item.exit{border-top:1px solid var(--border-2);color:var(--red);}
.acct-item.exit .mat{color:var(--red);}
```

O par rótulo/valor (caption tracked à esquerda, valor à direita) é o padrão do sistema para **dado de conferência** — o mesmo do resumo de combinações (§5.15). Nível e tenant vivem aqui em texto, não em pílula colorida: quem abre o menu está confirmando um dado, e confirmação se lê, não se reconhece por cor.

O `.acct-menu` exige `position: relative` no `.topbar`. Fecha por clique fora e por `Escape`.

### 5.14 Header de coluna da estrutura — `.col-section-hd`

Cabeçalho de uma coluna da taxonomia (Campanha, Grupo de Anúncio, Anúncio), com o progresso de preenchimento.

```css
.col-section{background:var(--surface);border:1px solid var(--border-2);padding:14px 16px 16px;margin-bottom:10px;}
.col-section-hd{padding:0 0 9px;background:none;border-bottom:1px solid var(--navy);display:flex;align-items:baseline;gap:10px;margin-bottom:16px;}
.col-section-name{font-family:var(--font-serif);font-size:14px;font-weight:700;color:var(--txt-1);flex:1;}
.col-progress{font-size:9px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--txt-4);}
.col-section.complete .col-progress{color:var(--navy);}
.col-section-body{padding:0;display:flex;flex-direction:column;gap:20px;}
```

Racional: o header antigo era uma barra cinza (`--surface-2`) com um dot verde de 7px, um nome em sans 12.5px e um contador — três materiais para dizer uma coisa. Agora é **nome em serifada sobre régua navy**, exatamente como o título do resumo (§5.15), e o sinal de "coluna completa" é o **próprio contador virando navy**: a informação já estava escrita (`2 de 3`), o dot só a repetia em outra linguagem.

O texto do contador encolheu de `2 / 3 campos` para `2 de 3` — a palavra "campos" é redundante dentro de um bloco cujo conteúdo são campos, e a barra confundia com fração de valor.

### 5.15 Resumo de combinações — `.sum`

Fecha o card "Dimensões Variáveis". Substitui os cards que repetiam, um a um, os chips já selecionados nos campos acima.

```css
.sum{border:1px solid var(--border);background:var(--surface);margin-top:11px;}
.sum-hd{display:flex;align-items:baseline;gap:10px;padding:11px 14px;border-bottom:1px solid var(--navy);}
.sum-t{font-family:var(--font-serif);font-size:14px;font-weight:700;color:var(--txt-1);flex:1;}
.sum-n{font-family:var(--mono);font-size:11.5px;color:var(--txt-3);}
.sum-row{display:flex;gap:14px;padding:10px 14px;border-bottom:1px solid var(--border-2);align-items:baseline;}
.sum-row:last-of-type{border-bottom:none;}
.sum-k{width:120px;flex-shrink:0;font-size:9px;font-weight:600;letter-spacing:.13em;text-transform:uppercase;color:var(--txt-4);}
.sum-v{font-size:12.5px;color:var(--txt-1);line-height:1.6;}
.sum-v .m{font-family:var(--mono);font-size:10px;color:var(--txt-4);}
.sum-ft{display:flex;justify-content:space-between;align-items:baseline;padding:11px 14px;border-top:1px solid var(--navy);}
.sum-ft-k{font-size:9px;font-weight:600;letter-spacing:.13em;text-transform:uppercase;color:var(--txt-3);}
.sum-ft-v{font-family:var(--mono);font-size:15px;color:var(--txt-1);}
.sum-empty{padding:13px 14px;font-size:11.5px;color:var(--txt-4);}
```

Regras de conteúdo:

| Item | Regra |
|------|-------|
| Linhas | Uma `.sum-row` por dimensão com ao menos um valor, na ordem **Criativo → Data de Ativação → campos variáveis** (na ordem da estrutura) |
| Valores | Separados por `·`. Abreviação (quando houver) em `<span class="m">` logo após o rótulo |
| `.sum-n` | Fórmula: tamanhos das dimensões unidos por ` × `. Uma dimensão só → apenas o número dela |
| `.sum-ft-v` | O produto — lido de `getCombinations._lastTotal`, **nunca recalculado** |
| Acima do limite | Número em `--red` e rótulo passa a `Taxonomias a gerar (limite: 150)` |
| Vazio | Só `.sum-empty`, sem cabeçalho nem rodapé |

Racional: o bloco anterior era **eco** — os mesmos chips, com a mesma aparência, dois blocos abaixo de onde tinham sido clicados. Repetição não é confirmação: o que o usuário precisa antes de gerar 150 URLs não é rever os valores um a um, é entender **o que multiplica com o quê e quanto sai disso**. Pares rótulo/valor em texto corrido dão a leitura por dimensão; a fórmula dá a estrutura; o total dá a consequência.

> **R2 — a fórmula mora aqui, e só aqui.** O header do painel de preview tinha um `#previewFormula`
> repetindo a mesma informação; foi removido. O preview ficou com contador e badge de limite —
> ele mostra o *resultado*, o resumo explica a *composição*. O aviso vermelho de estouro de limite
> permanece no preview, porque é sobre o que será exibido ali.

### 5.16 Componentes removidos na rodada 3

Quem for aplicar esta identidade no produto precisa saber que estas classes devem **sumir**, não ser recoloridas. Nenhuma delas tem substituto 1:1 — em todos os casos o papel foi absorvido por régua, tipografia ou contorno.

| Removido | Era | Absorvido por |
|----------|-----|---------------|
| Família `--var*` (`#5B6472`) | Matiz próprio do estado "variável" | §2.6 — tratamento único de seleção |
| `.opt-btn.var-selected` | Segundo estado de seleção do chip | `.opt-btn.selected` (§5.1) |
| `.var-badge` (+ ícone `shuffle`) | Toggle do modo do campo | `.mode-seg` (§5.2) |
| `.field-req-badge` (+ `--orange-bg`) | Preenchimento laranja de "Obrigatório" | `.fg-req` — caption tracked (§5.10) |
| `.col-section-dot` (+ verde de progresso) | Dot de coluna completa | `.col-section.complete .col-progress` (§5.14) |
| `.sb-avatar` · `.sb-role-badge` | Avatar sólido e pílula de nível na sidebar | `.sb-session-rule` + `.sb-session-role` (§5.11) |
| `.tb-avatar` · `.tb-user` · `.tb-user-name` · `.tb-user-role` | Identidade duplicada na topbar | `.tb-ctx` + `.tb-mono` (§5.12) |
| `.tb-bell-badge` | Pílula com contagem de notificações | `.tb-bell-dot` (§5.12) |
| `.var-dim-icon` / `.var-dim-icon.alt` | Quadrado colorido no header de dimensão | Nome em serifada sobre hairline (§5.15) |
| `.field-group` · `.field-label` · `.field-label-row` | Contêiner antigo do campo | `.fg` · `.fg-name` · `.fg-row` (§5.10) |
| `--acc-08` | Tint azul de seleção | `--navy-05` (§2.6) |

Sobreviveram como **declarados e não utilizados**, sem consumidor no mockup atual: `.var-hint` e `.var-tag .tag-abbr` — sub-partes de componentes vivos que perderam a única instância que os exercitava. Mesmo status de `--navy-2` e `--green-border`.

### 5.17 Componentes ainda não definidos

Não existem no mockup e **não devem ser inferidos** a partir dele:

| Componente | Situação |
|-----------|----------|
| Tabela de dados genérica (com paginação, ordenação, filtro por coluna) | **A definir.** A `.preview-table` é read-only, sem paginação — não serve de base para a tela Taxonomia |
| Estados de erro/validação de input | **A definir.** O mockup só tem `:focus` e `:hover` |
| Estado de carregamento (skeleton) | **Definido em 24/10/2026** — §5.19.5 |
| Drawer lateral | **Definido em 27/10/2026** — painel lateral esquerdo, §5.20; comportamento completo no módulo §5.6.1 |
| Gráficos | **Definido em 24/10/2026** — escala só de navy, §5.19.4 |
| Toggle | **Definido em 24/10/2026** — §5.19.2 |
| Card de KPI | **Definido em 24/10/2026** — §5.19.3; faixa de indicadores da Visão Geral e da Auditoria em §5.19.3a |
| Avatar / monograma em lista | **Definido em 24/10/2026** — §5.19.1 |
| Tabs, tooltip, popover, date picker | **A definir** |

### 5.18 Componentes da documentação de uso (`pages/documentacao.html`)

Definidos em 2026-10-24 para a migração da documentação de uso. Não existiam no
mockup de referência; foram derivados da gramática da §1.4 (régua = ativo/em
foco; contorno = selecionável/selecionado; filete sob o texto = opção ativa num
par; preenchimento sólido = só ação primária), da §2.6 (tratamento único de
seleção), da §4.1 (raio 0) e da §1.3 (sem gradiente, sem acento múltiplo).

**Regra de cor desta seção:** nenhum destes componentes usa `--brand-primary`.
Na documentação, `#0A43D6` aparece só nos papéis que a §2.1 já prevê — item de
menu ativo (§5.6), acento do `thead` (§5.9) e foco do campo de busca. A página não
tem ação primária própria.

**Mockups SVG da documentação:** retratam o produto **como está hoje**. Onde o
produto já segue este documento, o mockup segue o documento; onde o produto ainda
diverge (§7.4, §7.5), o mockup copia o valor que o produto usa — **exceto teal, que
não aparece em mockup nenhum**. Builder Code e URL final seguem este documento
(§2.4 `--navy`, §2.2 `--acc-dark`), em mono e sem fundo.

> `--navy-05` (`rgba(10,29,77,.05)`), usado pela seleção, **entrou no `:root`** de
> `css/design-system.css` em 2026-10-24.

#### 5.18.1 Callout — `.callout.info` / `.callout.tip` / `.callout.warn` / `.callout.danger`

Bloco de nota dentro do texto corrido. **Não usa régua de 2px**: régua significa
"ativo/em foco" (§1.4) e um callout não está em nenhum dos dois estados. O tipo é
dito por **caption tracked** (§3.3, degrau `2xs`) e ícone, não por matiz.

| Variante | Quando | Fundo | Borda | Ícone | Caption |
|---|---|---|---|---|---|
| `info` | Contexto, explicação de comportamento | `--surface` | `--border` | `info` · `--txt-3` | "Nota" · `--txt-4` |
| `tip` | Atalho ou boa prática | `--surface` | `--border` | `lightbulb` · `--navy` | "Dica" · `--txt-4` |
| `warn` | Atenção acionável (algo bloqueia ou muda resultado) | `--amber-bg` | `--amber-bg` | `warning` · `--amber` | "Atenção" · `--amber` |
| `danger` | Consequência destrutiva ou quebra de integração | `--red-bg` | `--red-border` | `error` · `--red` | "Cuidado" · `--red` |

```css
.callout{display:flex;gap:12px;padding:12px 16px;border:1px solid var(--border);border-radius:0;background:var(--surface);}
.callout .mat{font-size:18px;flex-shrink:0;margin-top:1px;color:var(--txt-3);}
.callout-k{display:block;font-size:9px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--txt-4);margin-bottom:4px;}
.callout p{font-size:12.5px;color:var(--txt-2);line-height:1.7;}
.callout.tip .mat{color:var(--navy);}
.callout.warn{background:var(--amber-bg);border-color:var(--amber-bg);}
.callout.warn .mat,.callout.warn .callout-k{color:var(--amber);}
.callout.danger{background:var(--red-bg);border-color:var(--red-border);}
.callout.danger .mat,.callout.danger .callout-k{color:var(--red);}
.callout.warn p,.callout.danger p{color:var(--txt-1);}
```

Racional: `info` e `tip` não são feedback (§2.5) — são texto de apoio. Pintá-los
de azul ou verde-água criava dois acentos sem papel no sistema. Só `warn` e
`danger` carregam semântica, e por isso só eles têm fundo. O corpo sobe para
`--txt-1` sobre fundo semântico para manter contraste.

#### 5.18.2 Chips do mockup interativo — `.hl-chip`

Seletores que destacam uma região do mockup SVG. São **selecionáveis**, então
seguem a §2.6 sem exceção: contorno quando em repouso, contorno navy + tint +
peso 600 quando selecionados. **Nunca preenchimento sólido, nunca a primária.**

| Estado | Borda | Fundo | Texto |
|---|---|---|---|
| repouso | `1px --border` | nenhum | `--txt-2` · 500 |
| hover | `1px --txt-4` | nenhum | `--txt-1` |
| selecionado (`[data-active="1"]`) | `1px --navy` | `--navy-05` | `--txt-1` · **600** |

```css
.hl-chip{padding:5px 11px;border:1px solid var(--border);border-radius:0;background:none;font-size:12px;font-weight:500;color:var(--txt-2);cursor:pointer;user-select:none;transition:border-color .12s,color .12s,background .12s;}
.hl-chip:hover{border-color:var(--txt-4);color:var(--txt-1);}
.hl-chip[data-active="1"]{border-color:var(--navy);background:var(--navy-05);color:var(--txt-1);font-weight:600;}
.mockup-hl-bar-label{font-size:9px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--txt-4);}
```

O estado passa a ser lido do atributo `data-active` (já mantido pelo `_docStep`),
e não escrito em `style` inline pelo JS.

> A variante vertical `.hl-side-item` (com `.mockup-hl-wrap`/`.mockup-hl-side`) e o
> `.pipeline` não tinham consumidor e foram **removidos** do CSS da documentação em
> 2026-10-24 — não fazem parte do sistema.

**Destaque da região no SVG** (`_docHighlight`): é "em foco", então usa a régua —
`outline: 2px solid var(--navy)`, sem `drop-shadow` (sombra é elevação, §4.2, não
foco). As demais regiões do grupo continuam esmaecidas (`opacity: .35`).

#### 5.18.3 Info-card — `.info-card`

Card de conceito em grade. Mesma família do `.card` (§5.5), sem cabeçalho cinza.

```css
.info-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px;}
.info-card{background:var(--surface);border:1px solid var(--border-2);border-radius:0;box-shadow:var(--sh-1);padding:16px 18px;display:flex;flex-direction:column;gap:8px;}
.info-card-hd{display:flex;align-items:baseline;gap:8px;padding-bottom:8px;border-bottom:1px solid var(--border-2);}
.info-card-hd .mat{font-size:16px;color:var(--txt-4);align-self:center;}
.info-card-title{font-family:var(--font-serif);font-size:14px;font-weight:700;color:var(--txt-1);}
.info-card-body{font-size:12.5px;color:var(--txt-3);line-height:1.7;}
```

Racional: o quadrado colorido atrás do ícone (`.info-card-icon`, hoje em cinco
matizes) **sai**, pelo mesmo motivo do `.var-dim-icon` (§5.16): cabeçalho de bloco
se resolve por serifada sobre hairline. O ícone fica, monocromático, como apoio.

#### 5.18.4 Lista de passos — `.steps-list`

Sequência numerada de instruções. O número é **âncora de sequência**, não ação
nem estado — por isso é contorno, não preenchimento (o `.card-step` da §5.5 é
sólido porque numera etapas de um formulário que leva à ação primária; aqui não
há ação).

```css
.step-item{display:flex;gap:14px;position:relative;padding-bottom:22px;}
.step-item:last-child{padding-bottom:0;}
.step-num{width:24px;height:24px;border:1px solid var(--navy);border-radius:0;background:var(--surface);display:flex;align-items:center;justify-content:center;font-family:var(--mono);font-size:11px;color:var(--navy);flex-shrink:0;position:relative;z-index:1;}
.step-line{display:none;position:absolute;left:11.5px;top:24px;bottom:0;width:1px;background:var(--border);}
.step-item:not(:last-child) .step-line{display:block;}
.step-title{font-size:13px;font-weight:600;color:var(--txt-1);margin-bottom:3px;}
.step-desc{font-size:12.5px;color:var(--txt-3);line-height:1.7;}
```

O conector entre passos é **hairline lisa** de 1px em `--border` — sem gradiente
(§1.3) e sem 2px (não é régua: o conector não está ativo). O número usa mono pela
mesma razão da §3.1: é quantidade a conferir. `.step-title` permanece em Plex Sans:
é rótulo de linha, não título de bloco.

#### 5.18.5 FAQ — `.faq-item-doc`

Acordeão de perguntas. Aberto = **em foco**, então ganha a régua — na margem
esquerda do item inteiro, como o `.fg.is-var` (§5.10).

```css
.faq-list{display:flex;flex-direction:column;gap:0;border-top:1px solid var(--border-2);}
.faq-item-doc{background:var(--surface);border-bottom:1px solid var(--border-2);border-left:2px solid transparent;border-radius:0;}
.faq-item-doc.open{border-left-color:var(--navy);}
.faq-item-doc-hd{display:flex;align-items:center;justify-content:space-between;padding:13px 16px;cursor:pointer;user-select:none;}
.faq-item-doc-hd:hover{background:var(--surface-2);}
.faq-q{font-size:13px;font-weight:600;color:var(--txt-1);line-height:1.4;flex:1;padding-right:12px;}
.faq-toggle{width:24px;height:24px;border:1px solid var(--border);border-radius:0;background:none;display:flex;align-items:center;justify-content:center;}
.faq-toggle .mat{font-size:16px;color:var(--txt-3);transition:transform .2s;}
.faq-item-doc.open .faq-toggle{border-color:var(--navy);}
.faq-item-doc.open .faq-toggle .mat{color:var(--navy);transform:rotate(180deg);}
.faq-body-doc{display:none;padding:0 16px 16px;font-size:12.5px;color:var(--txt-3);line-height:1.75;}
.faq-item-doc.open .faq-body-doc{display:block;}
```

A pergunta fica em Plex Sans 600 (§3.2): o cabeçalho do acordeão é um controle
clicável, não um título. Itens deixam de ser cartões separados com raio e passam a
ser linhas sobre hairline — a régua só funciona como sinal se a lista não for uma
pilha de caixas.

### 5.19 Decisões da Onda C — componentes e regras (24/10/2026)

> **Substituído pela linguagem visual v3 (v2.0, 14/12/2026).** Revistas: **C1** (nível por régua e opacidade de navy) vira selo em pílula; **C2** (monograma quadrado em Tinos) vira avatar redondo em IBM Plex Sans; **C5** (cabeçalho de tabela navy, sem roxo) vira cabeçalho claro, e o violeta volta como cor da família Lote; **C7** (ícone de template monocromático) vira ícone em quadrado colorido. Vale a §10.3 e §10.4. O texto abaixo fica como registro do sistema anterior e ainda descreve o que não foi migrado (§10.9).

Aprovadas em 24/10/2026 a partir do inventário `documentacao/INVENTARIO_PENDENCIAS_DS.md` (itens C1–C8).
**Status (24/10/2026):** implementadas C6 e C7 (C-a, `42abaca`), C5, C3 e C9 (C-b, `4f5dc6c`), C1 e C2 (C-c, `1d29a34`) e C4 e C8 (C-d). Pendente só o agrupamento "Outros" acima de 6 categorias e o separador de 1px (§5.19.4). O card de KPI (§5.19.3) foi aplicado sobre as classes existentes (`.kpi-card`/`.kpi-label`/`.kpi-val`/`.kpi-var`/`.kpi-badge`), não renomeadas para `.kpi-k`/`.kpi-v`/`.kpi-d`; o ícone ficou, em `--txt-4` e sem quadrado. O skeleton (§5.19.5) é a classe global `.skel`. Onde o produto diverge, a divergência é pendência
da frente "Pendências do DS no produto" (`progress.md`), não exceção a esta seção.

#### 5.19.1 Monograma de usuário em lista (C2)

Substitui todo avatar colorido (círculo com iniciais, cor sorteada por hash do id ou por nível).

```css
.mono-av{width:32px;height:32px;border-radius:0;background:var(--navy-05);color:var(--navy);display:flex;align-items:center;justify-content:center;font-family:var(--font-serif);font-size:13px;flex-shrink:0;}
```

Tamanhos permitidos: 24 / 32 / 36px (fonte 11 / 13 / 14px). **Sem cor por hash e sem cor por nível**: o
nível vai escrito ao lado, com a régua da §2.3. É o mesmo raciocínio do `.tb-mono` (§5.12) — iniciais são
identidade, por isso Tinos.

#### 5.19.2 Toggle (C3)

Liga/desliga é **estado**, não ação: nunca preenchimento sólido (§1.4). Vale para todos os toggles,
**inclusive o do Prefixo** (sem roxo).

| Estado | Trilho | Botão |
|---|---|---|
| desligado | contorno 1px `--border`, sem fundo | quadrado `--txt-4`, à esquerda |
| ligado | contorno 1px `--navy`, fundo `--navy-05` | quadrado `--navy`, à direita |
| foco (teclado) | `box-shadow: 0 0 0 3px var(--acc-active)` | — |
| desabilitado | `opacity: .5`, `cursor: not-allowed` | — |

```css
.tgl{position:relative;display:inline-block;width:34px;height:18px;flex-shrink:0;}
.tgl input{position:absolute;opacity:0;width:0;height:0;}
.tgl-track{position:absolute;inset:0;border:1px solid var(--border);border-radius:0;background:none;transition:border-color .15s,background .15s;cursor:pointer;}
.tgl-thumb{position:absolute;top:3px;left:3px;width:12px;height:12px;border-radius:0;background:var(--txt-4);transition:transform .15s,background .15s;pointer-events:none;}
.tgl input:checked + .tgl-track{border-color:var(--navy);background:var(--navy-05);}
.tgl input:checked ~ .tgl-thumb{transform:translateX(16px);background:var(--navy);}
.tgl input:focus-visible + .tgl-track{box-shadow:0 0 0 3px var(--acc-active);}
.tgl input:disabled + .tgl-track{opacity:.5;cursor:not-allowed;}
```

#### 5.19.3 Card de KPI (C4)

**Neutro**: sem traço colorido (topo ou lateral), sem card preenchido, sem ícone em quadrado colorido.

```css
.kpi{background:var(--surface);border:1px solid var(--border-2);border-radius:0;box-shadow:var(--sh-1);padding:14px 16px;display:flex;flex-direction:column;gap:6px;}
.kpi-k{font-size:9px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--txt-4);}
.kpi-v{font-size:20px;font-weight:600;color:var(--txt-1);line-height:1.1;}
.kpi-d{font-size:11px;color:var(--txt-3);}
.kpi.is-link{cursor:pointer;transition:border-color .12s;}
.kpi.is-link:hover{border-color:var(--navy);}
```

O card "em destaque" deixa de existir como variante visual — destaque é posição (primeiro da linha), não
cor. A única variante com cor é o **card de atenção** da Auditoria (§5.21): filete âmbar quando há edição depois
da ativação. É feedback de atenção (§2.5), não destaque, e volta a neutro com valor 0. Variação (`↑ +12%`) em `--txt-3`: comparativo não é feedback de sucesso/erro (§2.5).

#### 5.19.3a Frase-resumo e faixa de indicadores (28/10/2026)

Topo das telas de leitura de período: **Visão Geral** e **Auditoria**. As classes vivem em
`css/design-system.css` (antes cada tela tinha a sua cópia); as duas telas usam as mesmas, sem estilo local.
O `.kpi-card` (§5.19.3) continua para os cards soltos das outras telas.

| Classe | O que é | Medidas |
|---|---|---|
| `.sum-eyebrow` | Linha de contexto acima da frase: "ÚLTIMOS 30 DIAS · TODAS AS CONTAS" | 10.5px, 600, `.18em`, caixa-alta, `--txt-3`, 10px abaixo |
| `.sum-sentence` | Frase-resumo | Tinos 30px, entrelinha 1.22, `-.01em`, `--txt-1`, máx. 30ch. `strong` (700) só na variação; números sem negrito |
| `.ind-band` (+ `.n5`) | Faixa: células separadas por filete de 1px (`--border` no gap) | 4 colunas a partir de 1200px (`.n5` = 5), 2 de 640 a 1199px, 1 abaixo. Em 2 colunas, célula ímpar no fim ocupa a linha inteira: nunca sobra célula vazia |
| `.ind-stat` | Célula; `<button>`/`<a>` quando abre detalhe, `.is-static` quando não | `--surface`, padding 20/22, gap 6, raio 0; hover = filete interno de 1px `--navy` |
| `.ind-k` / `.ind-v` / `.ind-d` | Rótulo, número, legenda | 10.5px `.14em` `--txt-3` · Tinos 30px (`.lg` = 40px, só no 1º card) · 12.5px `--txt-3`, `b` em `--txt-1` |
| `.ind-v .of` / `.sep` | "3 de 5", "12 · 4" | `.of` 18px `--txt-3`; `.sep` `--txt-4` |
| `.ind-row` | Número + gráfico lado a lado | gráfico encolhe até 56px e desce para baixo do número se não couber |
| `.ind-stat.is-warn` | Card de atenção (§5.19.3) | filete superior 2px `--amber` e rótulo em `--amber`; só com valor > 0 |

**Gráfico interno — três tipos, um por card no máximo:**

| Tipo | Classe | Quando usar | Forma |
|---|---|---|---|
| Sparkline | `.ind-spark` | Série diária **contínua** (quase todo dia tem valor): taxonomias geradas | `<svg>` 232×44 sem proporção fixa, linha 2px `--brand-chart-color`, folga de 3; caixa 56–120 × 40px ao lado do número |
| Mini colunas | `.ind-cols` | Contagem diária de **eventos** que muitos dias ficam em 0 (edições depois de gerar; mudanças de regra e equipe) | Mesma caixa da sparkline; base de 1px `--border-2`, uma coluna `--navy` por dia com valor; dia sem valor fica só na base |
| Barra de proporção | `.ind-split` | **Parte de um todo** com o todo no mesmo card (N de M edições depois da ativação). Na Visão Geral, dois segmentos (`.faint` + cheio) | Trilho de 6px `--border-2` entre o número e a legenda; preenchimento `--brand-chart-color`, ou `.warn` (`--amber`) no card de atenção. Some quando o todo é 0 |

Regras: período de um dia ("Hoje") não tem sparkline nem colunas (um ponto só); a barra de proporção
continua. Todo gráfico interno tem `role="img"` e `aria-label` com o número que ele mostra ("Taxonomias por
dia nos últimos 30 dias, pico de 20 em 27/10"); a legenda escrita embaixo repete a informação. Sem eixo, sem
tooltip e sem cor fora da escala de navy, exceto o âmbar do card de atenção.

#### 5.19.4 Gráficos — escala só de navy (C7)

Série única: `--brand-chart-color` (`#0A1D4D`). Várias categorias (rosca, barras por conta): a escala abaixo,
na ordem, do maior para o menor valor. Valores sólidos (o canvas 2D não lê `var()`): navy sobre branco nas
opacidades indicadas.

| Passo | Opacidade de navy | Hex |
|---|---|---|
| 1 | 100% | `#0A1D4D` |
| 2 | 80% | `#3B4A71` |
| 3 | 60% | `#6C7794` |
| 4 | 40% | `#9DA5B8` |
| 5 | 25% | `#C2C7D3` |
| 6 | 12% | `#E2E4EA` |

Mais de 6 categorias: as 5 maiores + "Outros" no passo 6. Fatias e barras adjacentes separadas por 1px de
`--surface`. Legenda sempre com o nome e o valor escritos — a cor não é o único portador da informação.
Sem `--brand-primary`, `--purple`, `--blue` nem cores semânticas em gráfico.

#### 5.19.5 Skeleton (C8)

Bloco liso em `--border-2`, pulsando por opacidade. **Sem gradiente/shimmer.**

```css
.skel{background:var(--border-2);border-radius:0;animation:skel-pulse 1.2s ease-in-out infinite;}
@keyframes skel-pulse{0%,100%{opacity:1}50%{opacity:.45}}
@media (prefers-reduced-motion: reduce){.skel{animation:none;}}
```

#### 5.19.6 Sem roxo em Galeria, Prefixo, Outputs e Matomo (C5)

O roxo sai do sistema. Cada ponto passa a um tratamento já existente:

| Onde | Passa a |
|---|---|
| Cabeçalho da tabela da Taxonomia (grupo Outputs) | §5.9: `thead` num bloco navy único, borda inferior 2px `--brand-primary` para todos os grupos; colunas de output marcadas só por opacidade do texto (`rgba(255,255,255,.62)`, `.th-out`) |
| Galeria (card "Abrir Galeria", botão no nível da coluna, chip do template) | Contorno **tracejado** 1px `--txt-4`, texto `--txt-2`; chip de template escolhido: tracejado `--navy` + `--navy-05` (§2.6) |
| Prefixo do Builder (linha, valores, "+ Adicionar prefixo", aviso de imutabilidade) | Mesmo tratamento de uma coluna da estrutura; valor do prefixo em `--mono` `--navy` (é parte do Builder Code, §2.4); aviso = callout `warn` (§5.18.1); toggle = §5.19.2 |
| Outputs em Config. Outputs (rótulos fixos, `builder_code`, ícones) | Rótulos em caption `--txt-4`; `builder_code` como §5.19.7; ícone monocromático `--txt-4`, sem quadrado |
| Matomo (chip ligado, nota do `utm_term`/`mtm_kwd` automático) | Chip ligado = §2.6; nota = callout `info` (§5.18.1) |

#### 5.19.7 Builder Code (C6)

Sempre `font-family: var(--mono)`, cor `--navy`, **sem fundo e sem badge** — em tabela, drawer, modal,
preview e ranking (§2.4). URL final: `--mono` em `--acc-dark` (§2.2).

#### 5.19.8 Elementos sem papel no sistema ficam neutros (C7)

| Elemento | Passa a |
|---|---|
| Selos "EM BREVE" | Caption tracked 9px `--txt-4`, sem fundo |
| Times (ícone e rótulo) | Ícone `--txt-4`, texto `--txt-2` |
| Ícones de documentos legais | Monocromáticos `--txt-4`, sem quadrado colorido |
| Contagens de ranking | `--txt-1`, peso 600 (números em `--mono` quando comparáveis em coluna) |
| Tipos legados de log (ex.: `VALIDATION_ALERT_IGNORED`) | Selo neutro: `--bg` / `--txt-3` |
| Gráficos | §5.19.4 |

#### 5.19.9 Sem gradiente (C8)

Nenhum gradiente decorativo no produto (§1.3). Skeleton = §5.19.5. **Painel do login: navy liso**
(`--brand-sidebar-bg`), sem `linear-gradient`.


#### 5.19.10 Texto de código sobre fundo escuro (C9)

Código exibido sobre `--navy` (preview de URL, modal de URL final) segue a mesma regra de **luminosidade** do
cabeçalho de tabela (§5.9) e do funil ativo — sem matizes de "syntax highlight":

| Parte | Valor |
|---|---|
| Chave do parâmetro (`utm_source`…) | `rgba(255,255,255,.62)` |
| Valor | `#FFFFFF` |
| Separadores (`?`, `&`, `=`) | `rgba(255,255,255,.3)` |
| Builder Code | `#FFFFFF`, peso 600 |

Sobre fundo claro, o Builder Code volta a `--navy` (§5.19.7).

### 5.20 Painel lateral esquerdo — `.lp` (27/10/2026)

Contêiner de **Configurações** (desde 19/12/2026, Notificações é a lista sob o sino, §5.24). Abre pela esquerda, colado no trilho da sidebar, por cima do conteúdo da página, que **não se move**. Montado pelo `js/drawers.js`; estilo em `css/design-system.css`. Um painel por vez: abrir o outro troca.

> Esta seção é a **referência de CSS e anatomia** do contêiner. O comportamento completo —
> relação com os três estados da sidebar, Esc e pilha de camadas, foco, movimento e
> pendências — está no módulo **§5.6.1 "Sidebar e painéis laterais (v3)"**, que é a fonte
> única em caso de divergência.

**Anatomia.** Véu (`.lp-scrim`) → painel (`.lp`) → cabeçalho (`.lp-hd`) → corpo (o conteúdo de cada painel, sem mudança).

| Parte | Especificação |
|-------|---------------|
| Painel | `position: fixed`, `left: 80px` (`--sidebar-w-collapsed`), `top: 0; bottom: 0`, `z-index: 41`, fundo `--surface`, sombra `12px 0 32px rgba(10,29,77,.18)` |
| Larguras | Configurações 780px; Notificações 400px; ambos com `max-width: calc(100vw - 80px)` |
| Véu | `left: 80px` até a direita, altura total, `rgba(10,29,77,.32)`, `z-index: 40`. O trilho fica visível e clicável |
| Cabeçalho | 64px; título em Tinos 17.5px, peso 700 (uma linha de apoio opcional embaixo, ex.: "2 não lidas"); botão X 36×36 à direita; filete inferior 1px `--border` |
| Ações no cabeçalho | Notificações: "Marcar todas como lidas", à esquerda do X |

```css
.lp-scrim{position:fixed;top:0;bottom:0;left:var(--sidebar-w-collapsed);right:0;background:rgba(10,29,77,.32);z-index:40;}
.lp{position:fixed;top:0;bottom:0;left:var(--sidebar-w-collapsed);max-width:calc(100vw - var(--sidebar-w-collapsed));background:var(--surface);z-index:41;box-shadow:12px 0 32px rgba(10,29,77,.18);display:flex;flex-direction:column;}
.lp-settings{width:780px;} .lp-notif{width:400px;}
.lp-hd{height:64px;display:flex;align-items:center;gap:10px;padding:0 14px 0 22px;border-bottom:1px solid var(--border);}
.lp-title{font-family:var(--font-serif);font-size:17.5px;font-weight:700;color:var(--txt-1);}
.lp-close{width:36px;height:36px;}
```

**Como abre.** Configurações: item do rodapé da sidebar e "Configurações" do menu de conta (§5.13). Notificações: item da sidebar e sino da topbar (o mesmo painel). Clicar no item do painel já aberto fecha. Ao abrir, a sidebar volta ao trilho (§5.6.1) e o item do painel fica ativo.

**Fechar.** Botão X, clique no véu ou Esc (também com o foco dentro do iframe das Configurações). Trocar de rota no SPA também fecha. O Esc fecha **o que estiver mais em cima**:

1. Com uma camada interna aberta, fecha só ela e o painel continua aberto. Camada interna é um modal das Configurações (convite, nome do time, atribuição, confirmações de remoção) ou uma lista de select aberta.
2. Sem camada interna, fecha o painel.

O Esc nunca chega aos atalhos da tela por baixo. O clique no véu fecha o painel mesmo com uma camada interna aberta. Contrato: o conteúdo expõe `closeTopLayer()` (devolve `true` se fechou algo), ligado ao painel em `panel._closeTopLayer`. Notificações não tem camada interna hoje; se ganhar, segue o mesmo contrato.

**Foco.** `role="dialog"` e nome pelo título (`aria-labelledby`); **sem `aria-modal`** desde 07/11/2026 — o trilho continua operável, e quem fica inerte é o `.main` (§5.6.1 f). Ao abrir, o foco vai para o painel. Tab e Shift+Tab circulam dentro dele, inclusive pelos campos do iframe das Configurações, nos dois sentidos. Ao fechar, o foco volta ao botão que abriu, sem abrir o menu. Se esse botão sumiu, o foco vai para o equivalente visível: o item do menu de conta vira o monograma da topbar, e um item refeito vira o item do painel no trilho.

**Animação.** Entra deslizando da esquerda: `translateX(-16px)` + opacidade em `.18s ease` (o véu só com opacidade). Sem animação com `prefers-reduced-motion: reduce`.

**Configurações por dentro.** A página `configuracoes.html` continua carregada num `<iframe srcdoc>`. Enquanto ela é buscada, o corpo do painel mostra o esqueleto `.lp-loading` (blocos `.skel` da §5.19.5, `role="status"`), no formato do painel: coluna de 210px em `--surface-2` + conteúdo. A mesma página, aberta **fora** do iframe, não abre um painel de si mesma (§5.6.1 e). A coluna de seções (`.cfg-nav`) tem 210px, fundo `--surface-2` e filete à direita `--border-2`. Captions CONTA / SISTEMA / AJUDA em 9px, `.14em`, maiúsculas, `--txt-3`. Itens em 12.5px com ícone de 17px. A seção selecionada segue o padrão da §2.6 (contorno navy + `--navy-05` + peso 600). "Sair" fica no pé da coluna, em `--red`, separado por filete. O conteúdo de cada aba não mudou.

**Notificações por dentro.** Abas, lista e rodapé sem mudança; só o contêiner e o cabeçalho.

### 5.21 Auditoria — o que a tela usa (28/10/2026)

A Auditoria (`pages/fragments/gerencial.html`) é montada com componentes já descritos aqui. O que é novo está marcado e vale só para o papel indicado.

| Parte | Componente | Observação |
|-------|-----------|------------|
| Período (Hoje · 7 · 30 · 90 dias) e chips do registro | `.filter-chip` (seleção, §2.6) | Os chips do registro somam; "Todos" limpa |
| Conta · Pessoa · Time | `.sel-wrap` + `.filter-sel` nativo (`data-no-cs`) | |
| Exportar registro | `.btn-secondary` (§5.4) | |
| Frase-resumo | `.sum-eyebrow` + `.sum-sentence` (§5.19.3a), iguais aos da Visão Geral; números sem negrito | Uma manchete só, como a da Visão Geral: "N pessoas geraram G taxonomias e fizeram E edições, K delas depois da ativação." (28/10/2026; antes duas frases em Tinos 17px) |
| Faixa de 5 números | `.ind-band.n5` + `.ind-stat` (§5.19.3a): 5 → 2 (5ª em largura total) → 1 coluna | Os 4 primeiros são botões (abrem o registro filtrado); "Pessoas ativas" é estático, no formato "3 de 5" |
| Gráficos dos cards | sparkline em "Taxonomias geradas"; mini colunas em "Edições depois de gerar" (`por_dia[].edicoes`) e em "Mudanças de regra e equipe" (`por_dia[].configuracao`); barra de proporção `.warn` em "Editadas após a ativação" (após ativação ÷ edições) | §5.19.3a. Em "Hoje", sem sparkline e sem colunas; a barra continua |
| **Card de atenção (novo)** | `.ind-stat.is-warn`: filete superior 2px `--amber` (`box-shadow: inset 0 2px 0`) e caption em `--amber` | **Só** "Editadas após a ativação" com valor > 0. É feedback de atenção (§2.5), não destaque: com 0, o card volta a neutro e a barra some |
| Cards de bloco | fundo `--surface`, borda `--border`, título Tinos 19px, subtítulo 12.5px `--txt-3`, raio 0 | Mesmo cartão da Visão Geral |
| Ritmo da operação | Barras empilhadas em SVG: individuais `#0A1D4D` (passo 1), em lote `#9DA5B8` (passo 4) da escala §5.19.4; **marca de 2px `--amber`** no topo do dia com edição depois da ativação | Legenda escrita, tooltip `--navy` com os números do dia; some no período "Hoje" |
| Tabelas (Por conta, Atividade da equipe, Registro) | cabeçalho em caption 10.5px `.12em`, linhas com filete `--border-2`, números em `--mono` alinhados à direita | Ordenação por botão no cabeçalho + `aria-sort`; nome clicável aplica o filtro |
| Pessoa | régua vertical de 2px na escala clara de nível (§2.3) + nome + caption "Nível · Time" | Nível sempre escrito |
| % em lote | trilho 56×6 `--border-2` com preenchimento `--brand-chart-color` + número | |
| **Selo numérico de atenção (novo)** | `--amber-bg` / `--amber`, `--mono` 12px peso 600, sem raio | Coluna "Após ativação" da Atividade da equipe, quando > 0 |
| **Régua de família no registro (novo)** | 2px à esquerda do rótulo da ação, na escala de navy (§5.19.4): Taxonomias passo 1, Edições passo 2, Lotes passo 3, Regras e Rastreamento passo 4, Equipe passo 5; demais `--txt-4` | A cor só agrupa; o rótulo em português diz a ação |
| **Paginação do registro (nova)** | rodapé com `.btn-secondary` "‹ Anterior" e "Próxima ›" (desabilitado: opacidade .5, cursor `not-allowed`, sem hover), "Página P de N" 12.5px `--txt-2` com números tabulares, e à direita "Mais recentes primeiro · X–Y de T ações" 12px `--txt-3` | 20 por página. Sem total conhecido, só "Página P" e "X–Y". Sem ação nenhuma, sem rodapé. Foco visível do DS; ao trocar de página o foco fica no botão usado (ou no outro, se ele desabilitou) |
| Builder Code | §5.19.7 (`--mono`, `--navy`, sem fundo) | |
| Antes → depois | colunas Antes | Depois em `--surface` com borda `--border`; legenda e cores do diff da Auditoria (alterado `#FEF9C3`/`#D1FAE5`, adicionado `--acc-light`, removido `--red-bg`, decisão D1) | Ação que mexeu em várias linhas mostra uma dupla por linha |
| Drawer "Ver antes → depois" | painel à direita, 760px, véu `rgba(10,29,77,.58)`, cabeçalho Tinos 17.5px | Esc fecha e devolve o foco a quem abriu |
| Estados | skeleton `.skel` (§5.19.5) em todos os blocos; erro no próprio bloco ("Não foi possível carregar. Tente novamente." + botão) | |

---

### 5.22 Painel lateral de contexto — `.ctx-*` (18/12/2026, Prompt 09)

Layout de duas colunas para telas em que uma escolha (aqui, Cliente › Campanha) governa o que aparece ao lado. Hoje só a Config. Taxonomia usa; CSS em `css/design-system.css`.

- **Contêiner:** `.content.ctx-layout` (linha, `gap:16px`, `overflow:hidden`). À esquerda o painel (`.ctx-panel`, card `--r-lg` com `--sh-1`); à direita a estrutura (`.ctx-main`, `flex:1; min-width:0`).
- **Largura:** aberto **296px**; recolhido (`.is-collapsed`) **faixa de 56px**. A estrutura ocupa o resto.
- **Rolagem separada:** o painel tem uma parte fixa no alto (`.ctx-top`: busca, seletores, botões) e um corpo que rola (`.ctx-scroll`: identidade e etapas); a estrutura rola sozinha (`.ctx-main`, `overflow-y:auto`). Estrutura longa não move o painel. O painel em si **não** tem `overflow`, de propósito: a lista da busca e a lista dos seletores saem do painel e não podem ser cortadas.
- **Menu e listas flutuantes:** nada de popover dentro do corpo que rola. O menu Ações é um só elemento `.camp-menu.ctx-float` (`position:fixed`, `z-index:45`), posicionado por JS ao lado do botão que o abriu (aberto: abaixo do botão, para a direita; recolhido: sobe a partir do botão, ao lado da faixa), com `max-height` pela janela. Fecha com Esc, clique fora ou rolagem do corpo.
- **Aberto, de cima para baixo:** busca + botão recolher (`«`, `aria-expanded`); Cliente; Campanha (rótulo `.conta-label` à esquerda, select na largura restante); "Mostrar arquivadas"; "Novo cliente" e "Nova campanha" (`.btn-secondary`, metade cada); identidade da campanha (logo 36×36, "Cliente › Campanha" em Tinos 16px, botão `···` só com ícone, e uma linha que quebra com código `.camp-code`, situação `.pill`, período e ID Campaign); etapas; rodapé.
- **Etapas na vertical (`.ctx-step`), três estados:** **pronta** — círculo verde com check, título "1 · Estrutura", resumo embaixo, "Editar" (`.lnk`) à direita quando existe; **pendente** — selo `.pill.sm.warn` "Pendente", motivo e ação; a pendente **atual** (`.cur`, `aria-current="step"`) fica num bloco no tom âmbar (`--amber-bg`/`--amber-border`) e leva o **único** `.btn-primary` da tela (na etapa 1, o primário é o "Nova coluna" da estrutura); as outras pendentes levam `.btn-secondary`; **aguardando** — cinza (`--surface-2`), selo "Aguardando" e o texto de dependência. Rodapé: `.callout.ok` quando tudo está pronto e a campanha está aberta; senão "Falta 1 etapa…"/"Faltam N etapas…".
- **Recolhido (faixa de 56px), de cima para baixo:** abrir (`»`), buscar (lupa; abre o painel com o foco na busca), logo ou iniciais do cliente (`.mono-av.md`) com o código `C-0012`, os três indicadores de etapa, que são o **mesmo círculo** das etapas do painel aberto (`.ctx-step-n` + `.ok`/`.pend`/`.cur`/`.wait`, em botão `.ctx-step-btn`: verde sólido com check branco, âmbar, cinza; `aria-label` "Etapa 2 · Rastreamento · Pendente"; clicar abre o painel) e, no pé, Ações (`···`). Sem campanha, só abrir e buscar.
- **Estado guardado:** `localStorage('bfco_cfgtax_panel_v1')`, valores `'open'` e `'collapsed'`, sempre em `try/catch`. Sem valor salvo, abre **recolhido** se a janela tem menos de 1280px de largura **no carregamento**, aberto nos outros casos. **Sem listener de `resize`.**
- **Faixa de campanha encerrada ou arquivada:** `.callout.warn.camp-banner` no topo da estrutura (é sobre o que pode ser editado), não no painel.
- **Acessibilidade:** `<aside aria-label>`; todo botão só com ícone tem `aria-label`; recolher e abrir levam `aria-expanded` e `aria-controls`; o foco vai para o botão que passa a valer depois da troca.

### 5.23 Templates da Galeria por agência — `.tpl-c*`, `.tp-*` (18/12/2026, Prompt 10b)

Usado pela aba "Padrões da agência" do Glossário e pela Galeria da Config. Taxonomia; CSS em `css/design-system.css`.

- **Quadrado de ícone:** `.cti` + `.tpl-c1`…`.tpl-c5` (família `--cat-*`), cor fixa pela chave do padrão (`quarter`→1, `mes`→2, `praca`→3, `midia`→4, `tipo_compra`→5) e pelo id nos templates próprios.
- **Selo de origem** (`.pill.sm`, ícone dispensado por ser rótulo de classificação, o texto diz tudo): **Padrão BF&CO.** neutro, **Editado** `.info`, **Próprio** `.ok`; **Oculto** `.warn`. Na Galeria só aparecem "Editado" e "Próprio".
- **Linha da lista (gestão):** `.tp-row` (cartão `--r-lg`, `--sh-1`). Oculto = `.is-hidden`: fundo `--surface-2`, sem sombra, corpo em `opacity:.55` (os botões ficam inteiros). Resumo `.tp-sum`, nota "N abreviações diferentes do padrão" `.tp-diff-note` (`--info`), chips `.tp-chip` "Nome `abrev`" (o que difere do padrão em `.diff`, azul claro).
- **Aviso "padrão: fb":** `.tp-std-hint`, `--info`, ao lado da abreviação que difere do padrão, no formulário.
- **Menu `···`:** um só elemento `.tp-menu` (`position:fixed`, `z-index:45`), nunca dentro de contêiner que rola; fecha com Esc ou clique fora. Item de exclusão em `--red`.
- **Visão do worker:** `.tp-wk` (linha que expande, botão com `aria-expanded`) com grade `.tp-wk-grid` das opções.
- **Painel do formulário:** `.tp-panel` (janela centralizada desde 19/12/2026, 640px, §5.24; antes à direita, 560px, `z-index:50`, véu `.tp-scrim` 48; o modal de confirmação `.modal-overlay` fica acima, em 100). "Voltar ao padrão BF&CO." (`.tp-restore`) à esquerda do rodapé, em `--amber`, sem aparência de botão. Seletor de ícone `.tp-icons` (selecionado em navy cheio).
- **Rodapé da Galeria:** `.gallery-ft`.

### 5.24 Janela centralizada e lista sob o sino (19/12/2026)

**Regra:** nada abre como painel pela direita. Formulário, lista longa ou detalhe que antes era drawer abre **no centro da tela**, para ler de uma vez:

- `position:fixed; top:50%; left:50%; transform:translate(-50%,-50%)` (ou um contêiner de véu com `align-items/justify-content:center; padding:24px`);
- largura `min(N, calc(100vw - 48px))`, `max-height: calc(100vh - 48px)`;
- raio `--r-xl` nos quatro cantos, sombra `--sh-4`, véu navy com blur;
- cabeçalho e rodapé fixos; o corpo rola por dentro (`flex:1 1 auto; min-height:0; overflow-y:auto`);
- altura fixa só para lista paginada larga (Taxonomia "Ver URLs", até 860px);
- entrada: opacidade + 2% de deslocamento vertical, `.2s`, nada com `prefers-reduced-motion`.

| Tela | Elemento | Largura |
|---|---|---|
| Glossário, editar template | `.tp-panel` | 640px |
| Config. Taxonomia (coluna, campo, campanha, cliente, prefixo) | `.drawer` (Galeria `.gallery-overlay` por cima, z-index 70) | 560px |
| Taxonomia, Ver URLs | `.drw-panel` | 1120px |
| Visão Geral | `.vg-dw-panel` | 880px |
| Auditoria, antes → depois | `.au-dw-panel` | 800px |

O painel de Configurações (§5.20, pela esquerda) é a exceção.

**Notificações:** sem item na sidebar. O sino da topbar abre `.np-pop` embaixo dele, alinhado à direita (400px, raio `--r-lg`, `--sh-4`, z-index 45, sem véu e sem `inert` no conteúdo); posição calculada pelo `drawers.js` (`_npPlace`). Fecha com clique fora, Esc, X, troca de rota ou ao abrir Configurações, e devolve o foco ao sino (`aria-expanded`).

## 6. Logo e símbolo

### 6.1 Especificação

| Elemento | Especificação |
|----------|--------------|
| Símbolo | Quadrado sólido `30×30px`, preenchido com `--brand-primary` `#0A43D6`. **Sem sigla, letra ou ícone interno. Sem raio.** |
| Wordmark | "BF&CO. Source" em Tinos 17px. "BF&CO." em peso 700; "Source" em peso 400 com `opacity: .78` |
| Alinhamento | `align-items: flex-end` — a **base** do wordmark alinha com a base do quadrado |
| Espaçamento | `gap: 11px` entre símbolo e wordmark |

```css
.sb-logo-row{display:flex;align-items:flex-end;gap:11px;}
.sb-logo-mark{width:30px;height:30px;border-radius:0;background:var(--brand-primary);flex-shrink:0;}
.sb-logo-name{font-family:var(--font-serif);color:var(--brand-sidebar-font);font-size:17px;font-weight:700;letter-spacing:-.01em;line-height:1;}
.sb-logo-name-light{font-weight:400;opacity:.78;}
```

O favicon repete o símbolo: SVG inline, `<rect>` sem `rx`, `fill: #0A43D6`.

### 6.2 Racional

O símbolo é vazio porque a marca já se identifica pelo wordmark — repetir "BF" dentro do quadrado duplica a informação e transforma um elemento gráfico em rótulo. O quadrado sólido, sem raio, funciona como marca d'água geométrica: é a forma reta da §4.1 na sua expressão mais pura.

O alinhamento pela base (`flex-end`, não `center`) segue a construção do logo institucional da BF&CO., em que o símbolo assenta na linha de base do texto em vez de flutuar centralizado. Centralizar verticalmente faria o quadrado parecer um ícone de aplicativo; alinhar pela base o faz parte da assinatura.

### 6.3 Tagline

> **"Campaign taxonomy & tracking infrastructure."**

| Propriedade | Valor |
|-------------|-------|
| Posição atual | Sidebar, abaixo do bloco de logo |
| Classe | `.sb-tagline` |
| Estilo | 9.5px / 400 / `line-height: 1.5` / `letter-spacing: .04em` / `color: rgba(255,255,255,.58)` / `margin-top: 11px` |

```css
.sb-tagline{margin-top:11px;font-size:9.5px;font-weight:400;line-height:1.5;letter-spacing:.04em;color:rgba(255,255,255,.58);}
```

Em inglês por decisão de marca (o produto é em português). Reaplicável em: tela de login (abaixo do logo), `<meta name="description">`, cabeçalho de e-mail transacional, capa de export/relatório. **Não** usar como subtítulo de tela nem dentro do fluxo operacional — é assinatura institucional, não texto de interface.

### 6.4 Trilho da sidebar — monograma

No trilho (80px, §5.6.1), o símbolo do topo dá lugar ao **monograma** "BF&CO.": o wordmark empilhado em duas linhas, com o quadrado `#0A43D6` no lugar do ponto. Com a sidebar aberta (fixada ou por cima do conteúdo) nada muda (símbolo + "BF&CO. Source" + tagline, com o alfinete à direita). O trilho é o estado padrão desde 26/10/2026. Vale para o app e para os três standalones que montam a sidebar (`parametro.html`, `parametros-salvos.html`, `configuracoes.html`), todos pelo `js/nav.js`.

| Propriedade | Valor |
|-------------|-------|
| Arquivo | `assets/brand/bfco-monograma.svg`: letras `#FFFFFF`, quadrado `#0A43D6`, sem fundo, viewBox 752×498 |
| Elemento | `<img class="sb-logo-mono" alt="BF&CO.">`, ao lado do símbolo (`.sb-logo-img`) na `.sb-logo-row` |
| Tamanho | 44px de largura (~44×29 pela proporção do SVG), numa caixa de 34px de altura (a do símbolo), com `object-fit: contain` |
| Posição | Centralizado na coluna de 80px (padding lateral de 8px no `.sb-logo` e `justify-content: center` na linha), com filete 1px `rgba(255,255,255,.10)` embaixo |
| Troca | Só por CSS. As duas imagens já estão no DOM, então o monograma carrega antes e não pisca ao recolher. A caixa com a altura do símbolo mantém o topo com a mesma altura nos dois estados, sem salto na transição |

```css
.sb-logo-mono{display:none;width:44px;height:34px;object-fit:contain;flex-shrink:0;}
.sidebar.collapsed .sb-logo{padding:16px 8px 14px;border-bottom-color:rgba(255,255,255,.10);}
.sidebar.collapsed .sb-logo-img{display:none;}
.sidebar.collapsed .sb-logo-mono{display:block;}
```

Racional: no trilho, a sidebar perde o wordmark e a tagline, e o quadrado sozinho vira o "ícone de aplicativo" que a §6.2 evita. O monograma devolve a marca na largura que sobra. O quadrado azul dele continua sendo o símbolo do logo, um dos três papéis do `#0A43D6` (§1.4).

---

## 7. Relação com os tokens existentes em `css/design-system.css`

### 7.1 Tokens com correspondência 1:1 no sistema atual

Os oito tokens `--brand-*` deste documento existem em `css/design-system.css`, no bloco `:root`, com valor **estático**. Não há injeção em runtime: o que está no `:root` é o que a plataforma inteira usa. **Os valores alvo foram aplicados na Onda 1 (`7520711`, 2026-09-29).**

| Token | Valor antes da Onda 1 | Valor atual (`:root`) |
|-------|------------------------|----------------------|
| `--brand-sidebar-bg` | `#0D1B2A` | `#0A1D4D` |
| `--brand-primary` | `#00A896` | `#0A43D6` |
| `--brand-table-hdr` | `#0D1B2A` | `#0A1D4D` |
| `--brand-sidebar-font` | `#FFFFFF` | `#FFFFFF` |
| `--brand-sidebar-muted` | `rgba(255,255,255,0.5)` | `rgba(255,255,255,.72)` |
| `--brand-primary-text` | `#FFFFFF` | `#FFFFFF` |
| `--brand-table-hdr-text` | `#FFFFFF` | `#FFFFFF` |
| `--brand-chart-color` | `#0D1B2A` | `#0A1D4D` |

Os quatro tokens de texto ficam em `#FFFFFF` nos dois cenários porque a fórmula ITU-R BT.601 (`0.299R + 0.587G + 0.114B`) dá luminância ≤ 0.5 para todos os fundos envolvidos — `#0D1B2A`, `#00A896`, `#0A1D4D` e `#0A43D6`. Antes esse cálculo era feito em runtime; hoje o par fundo/texto é decidido aqui e escrito literalmente no `:root`.

> **Ressalva — `--brand-sidebar-muted`.** O valor anterior era `rgba(255,255,255,0.5)`; o do mockup,
> `rgba(255,255,255,.72)`, foi elevado para corrigir contraste insuficiente sobre `#0A1D4D`.
> Aplicado na Onda 1.

> **Nomenclatura.** O prefixo `--brand-*` é herança do White Label removido. Os nomes foram
> **mantidos deliberadamente**: renomeá-los exigiria varrer os ~200 usos de `var(--brand-*)`
> espalhados por 13 arquivos de uma vez só. Se essa renomeação for desejada, é trabalho da
> migração visual, não pré-requisito dela.

### 7.2 Tokens novos em relação ao sistema anterior

Não existiam em `css/design-system.css` antes da Onda 1. Cada um precisava de decisão: **entrar no `:root` como token do design system** (disponível para todas as telas) ou **ficar local** ao CSS da tela que o usa.

> **Status (2026-10-24):** `--font-serif` e a escala `--acc*` **entraram no `:root`** na Onda 1.
> **`--navy-05`, `--role-*-light` (C-c) e `--role-*` (B1) entraram no `:root` em 2026-10-24.** A família `--var*` foi criada na Onda 1 e removida
> em `e002808`. Ressalva: `--acc-08`, que a rodada 3 mandou não criar, **existe no `:root` e tem
> consumidores** (`custom-select.js`, `taxonomias` e `parametros-salvos` fragmento + standalone) —
> ver §7.5.

| Token | Valor | Recomendação | Justificativa |
|-------|-------|--------------|--------------|
| `--font-serif` | `'Tinos', Georgia, 'Times New Roman', serif` | **Entrar no `:root`** | A serifada é estrutural nesta identidade (títulos e itens de menu, §3), não decoração de uma tela. Hoje só existe `--font` (Inter Tight) no sistema. Sem um token próprio, cada tela repetiria a font-stack literal — exatamente o que a regra central da §1.1 proíbe. Ver §7.4 |
| `--navy-05` | `rgba(10,29,77,.05)` | **Entrar no `:root`** | Tint único do estado "selecionado" (§2.6). Derivação mecânica de `--navy` com alpha fixo. É a peça que devolve `--brand-primary` aos três papéis da §1.4 — sem ela, toda tela nova volta a pintar seleção com a cor de ação |
| `--role-worker` / `--role-manager` / `--role-admin` / `--role-dev` | `rgba(255,255,255,.24 / .55 / .88)` / `#0A43D6` | **Entrar no `:root`** | Escala de nível de acesso (§2.3). Vale para todas as telas que exibem usuários (sidebar, Equipe, Auditoria) e precisa ser consistente entre elas. Os três primeiros são branco sobre o navy da sidebar — **só funcionam sobre fundo escuro**; para uso sobre fundo claro (Equipe/Auditoria) a escala precisa de um par claro, ainda **a definir** |
| `--acc` / `--acc-dark` / `--acc-light` / `--acc-bg` / `--acc-active` | ver §2.2 | **Entrar no `:root`** | Substituem a família `--teal*`, que **não** acompanha `--brand-primary` — ver bloqueador abaixo |

> **Saíram desta tabela na rodada 3:** `--acc-08` e a família `--var*` (`--var`, `--var-border`,
> `--var-08`, `--var-bg`). Os dois eram tints de estado de seleção; com o tratamento único da §2.6
> ficaram sem consumidor e foram removidos do mockup. **Não criar esses tokens no `:root`.**

#### Bloqueador verificado — a família `--teal*` é independente de `--brand-primary`

Este é o item mais relevante do documento para a migração, e está confirmado no código:

```css
/* css/design-system.css — :root, linhas 13-17 */
--teal:        #00A896;
--teal-dark:   #007A6E;
--teal-light:  #E6F7F5;
--teal-bg:     #F0FAF8;
--teal-active: rgba(0,168,150,.16);
```

A família `--teal*` é uma **segunda família de cor**, declarada no `:root` ao lado dos 8 tokens `--brand-*` e completamente independente deles. Trocar `--brand-primary` **não** toca em nenhum `--teal*`.

E eles estão em uso em seletores vivos:

| Seletor | Propriedade | Consequência para a BF&CO. |
|---------|------------|---------------------------|
| `.filter-chip.active` | `background: var(--teal-light)` | Chip ativo com fundo verde-água e texto azul |
| `.filter-chip:hover` | `background: var(--teal-bg)` | Idem no hover |
| `.badge-teal` | `background: var(--teal-light)` | Badge verde-água |
| `.sb-avatar` | `background: var(--teal)` | Avatar da sidebar sólido em `#00A896` |
| `.sb-role-badge` | `background: var(--teal)` | Badge de role sólido em `#00A896` |

Trocar `--brand-primary` para `#0A43D6` **não** remove nenhuma dessas ocorrências: a interface fica azul nos pontos `--brand-*` e verde-água nos pontos `--teal*`. Resolver isso — substituindo `--teal*` pela escala `--acc*` derivada da primária (§2.2) — é **pré-requisito da migração visual**, não um detalhe de acabamento: sem isso, o resultado é uma interface bicolor.

> **Status (2026-10-24, B1): resolvido.** As cinco declarações `--teal*` saíram do `:root` e nada no
> produto nem na documentação de uso usa `var(--teal` ou um literal da família. Histórico abaixo.
>
> **Status anterior (2026-10-24): resolvido quase por inteiro.** As Ondas 2 e a cauda (`f7971eb`)
> migraram os consumidores para `--acc*`. Restam: `var(--teal)` em três seletores de
> `css/design-system.css` — `.sb-avatar`, `.sb-role-badge` e `.role-badge` (os dois primeiros são
> componentes removidos pela §5.16 e ainda montados por `js/nav.js`); o literal `#3DD6C4` em
> `.th-funnel.active` (`pages/fragments/taxonomias.html`); e a documentação de uso inteira
> (258 literais da família teal). As cinco declarações `--teal*` seguem no `:root`.

> **Ressalva da rodada 3.** As duas últimas linhas da tabela (`.sb-avatar`, `.sb-role-badge`) **não
> devem ser recoloridas** — os dois componentes foram removidos do sistema (§5.16) e o bloco de sessão
> passou a ser `.sb-session` (§5.11). Trocar `var(--teal)` por `var(--brand-primary)` ali resolveria o
> bicolor e recriaria, em azul, exatamente o preenchimento sólido que a rodada 3 eliminou.

### 7.3 Divergências deliberadas em relação ao que está em produção

| Ponto | Em produção hoje | BF&CO. Source (alvo) | Motivo |
|-------|------------------|----------------------|--------|
| Item de menu ativo | **Alinhado em 24/10/2026 (`a7bc952`):** segue a §5.6 — régua `::before` de 2px, `rgba(10,67,214,.22)`, raio 0; antes era `color-mix(in srgb, var(--brand-primary) 16%, transparent)`, com raio 8px e sem régua | `rgba(10,67,214,.22)` | `color-mix()` exige Chrome 111+/Safari 16.2+/Firefox 113+. Como a primária agora é fixa, o valor literal é calculável em tempo de design e remove a dependência de suporte do browser |
| Raio dos componentes | Variado (5–16px) | `0` em todos | Decisão de marca (§4.1) |
| Fonte da UI | Inter Tight | IBM Plex Sans + Tinos | Decisão de marca (§3) |
| Tamanho da sidebar | **Alinhado (D2, 24/10/2026):** `244px` (era `232px`) | `244px` | Acomoda os itens de menu em serifada, que ocupam mais largura |
| **Cor de nível de acesso** | Paleta por matiz: `#1E3A5F` worker · `#007A6E` manager · `#C55A11` admin · `#7C3AED` dev, aplicada como **fundo sólido** de avatar e badge de role | Escala `--role-*` por **luminosidade** (§2.3), aplicada como **régua de 2px** | Quatro matizes transformam uma hierarquia ordenada em quatro categorias sem relação, e violam a §1.3 ("sem cores de acento múltiplas"). Luminosidade preserva a ordem e não introduz cor nova |
| **Identidade do usuário** | Assinada **duas vezes**: avatar + nome + badge de role na sidebar **e** avatar + nome + badge na topbar | Sidebar = quem sou e com que permissão; topbar = em qual tenant estou operando (R1, §5.11–5.12) | O dado mais visível da tela era o menos volátil. Em multi-tenant, "qual cliente" é o que muda e o que gera erro caro |
| **Estado de seleção** | Dois tratamentos (azul para fixo, grafite para variável) | Um só: contorno navy + `--navy-05` (§2.6) | O modo do campo já é dito por régua e por par tipográfico; um terceiro sinal só acrescentava cor |

### 7.4 O que falta para aplicar isto em produção

Levantamento honesto do gap entre este documento e o produto real:

Com o White Label removido, **nada aqui é resolvido por configuração** — tudo é alteração de código. O que muda entre os itens é o tamanho da varredura:

1. **Cores dos 8 tokens `--brand-*`** — o item mais barato: 8 linhas no `:root` de `css/design-system.css`. Nenhuma tela precisa ser tocada, porque todas já consomem via `var(--brand-*)`.
2. **Tipografia** — `'Inter Tight'` está em `css/design-system.css`, no `<body>` de `pages/app.html` e no `--font` de cada fragmento em `pages/fragments/`. Exige varredura em todos esses pontos, mais um token novo para a serifada (§7.2).
3. **Wordmark e tagline** — o wordmark está hardcoded no template da sidebar (`js/nav.js`) e nas telas pré-auth. **Não há tagline em lugar nenhum** — precisa ser adicionada onde fizer sentido (§6).
4. **Raio zero** — não há token de raio no sistema; os valores estão espalhados literalmente pelo CSS de cada tela. É a varredura mais extensa da lista.
5. **Família `--teal*`** — bloqueador verificado no código (§7.2). Sem isso, a interface fica bicolor: azul nos pontos `--brand-*`, verde-água nos pontos `--teal*`.
6. **`--brand-sidebar-muted`** — ver ressalva §7.1. Uma linha.

**Itens acrescentados pela rodada 3:**

7. **Bloco de sessão da sidebar** (`js/nav.js`) — o template da sidebar monta hoje `.sb-avatar` + `.sb-role-badge`, e `injectTopbarRight()` monta avatar + nome + badge na topbar. Substituir pelo `.sb-session` (§5.11) e pelo par `.tb-ctx`/`.tb-mono` + `.acct-menu` (§5.12–5.13). Exige também o nome do tenant no perfil em cache (`sessionStorage 'struct_profile_v1'`), que hoje guarda nome/role mas **não** o tenant — é a única dependência de dado nova da rodada.
8. **Paleta de roles herdada** — `nav.js` tem as quatro cores hardcoded (`worker:'#1E3A5F'`, `manager:'#00A896'`, `dev:'#7C3AED'`, admin `#C55A11`), aplicadas como `background` do avatar. Remover e trocar pela escala `--role-*` na régua. **Atenção ao escopo:** a mesma paleta reaparece na aba Equipe e na Auditoria, onde o fundo é **claro** — a escala atual é branco-sobre-navy e não serve ali (ver ressalva na §7.2).
9. **Estrutura do modo de campo** (`pages/fragments/lote.html`) — **o item mais caro da lista, e o único que não é troca de CSS.** É alteração de markup *e* de JS: o `.var-badge` some, entra o par `.mode-seg`; o modo do campo deixa de ser lido de uma classe no DOM (`badge.classList.contains('active')`) e passa a viver em estado (`state.fieldMode[fieldId]`); `toggleVarField()` vira `setFieldMode(fieldId, mode)`; a classe `.var-selected` desaparece; `renderVarFieldCard`/`updateVarFieldCard` são substituídas por `renderCombinationSummary()`; e `#previewFormula` sai do header do preview. Nenhuma regra de negócio muda (normalização, produto cartesiano, `buildURL`, `MAX_URLS`, builder code e `output_rules` ficam intactos), mas é o único ponto da migração com risco de regressão funcional — deve ser testado, não só revisado visualmente.

Todos os nove exigem alteração de código no produto.

**Status em 2026-10-24** (Ondas 1–2 em `7520711`…`f7971eb`, ajustes de topbar/sidebar em set/2026):

| Item | Status |
|------|--------|
| 1. Cores `--brand-*` | **Feito** (Onda 1) |
| 2. Tipografia | **Feito (24/10/2026).** IBM Plex Sans + Tinos em todo o produto e na documentação de uso; telas de senha voltaram a carregar `css/design-system.css` (A0b, `0bcd289`); 65 `font-family` mono fora do DS → `var(--mono)` (A3, `2b5d6c3`). Restam só o valor de `--mono` no `:root` e os atributos SVG da documentação (não aceitam `var()`) |
| 3. Wordmark e tagline | **Feito.** Wordmark (`37ba945`); tagline `.sb-tagline` na sidebar abaixo do logo (D3, 24/10/2026, §6.3), escondida com a sidebar recolhida; login mantém a sua |
| 4. Raio zero | **Feito (24/10/2026, A4).** 94 declarações zeradas (cantos do `design-system.css`, pílulas de `100px`, avatares, números em círculo, controles — inclusive em templates de JS e nas páginas legais). Restam só as exceções da §4.1: spinner, ponto do sino, scrollbar e os pontos de legenda de 8px |
| 5. Família `--teal*` | **Feito (B1, 24/10/2026)** — declarações removidas do `:root`, zero consumidores (§7.2) |
| 6. `--brand-sidebar-muted` | **Feito** (Onda 1) |
| 7. Sessão da sidebar / topbar | Topbar **feita** (`7953780`: `.tb-ctx`/`.tb-mono`/`.acct-menu`; `.tb-bell-dot`). Sidebar **feita (B1, 24/10/2026)**: `.sb-session` (§5.11) com régua `--role-*`; `.sb-avatar`/`.sb-role-badge` removidos; item Notificações sem badge (`.sb-notif-badge` removido, §5.12) |
| 8. Paleta de roles | **Fundo claro feito (C-c, 24/10/2026):** mapa único em `js/roles.js` (`StructRoles`) com `--role-*-light` — régua de 2px + nome em Configurações (Perfil, Equipe) e Auditoria; avatares de `acompanhamento`, `gerencial` e `configuracoes` viraram monograma neutro, sem cor sorteada; `AVATAR_COLORS` (código morto de `parametro`) removido. **Sidebar feita (B1, 24/10/2026):** `_ROLE_BADGE_BG` removido; a régua usa `StructRoles.dark(role)` (`--role-*`) do mesmo mapa |
| 9. Modo de campo no lote | **Feito (B2, 24/10/2026)** — `.mode-seg` (§5.2) com o modo em `state.fieldMode` (`setFieldMode`), um único `.selected` (§2.6), campo em `.fg` (§5.10), header de coluna §5.14 (sem `.col-section-dot`; na Taxonomia Guiada saiu na B3), dimensões sem `.var-dim-icon` e resumo `.sum` (§5.15) com a fórmula que saiu do `#previewFormula`. Equivalência do `getCombinations` provada em node |

### 7.5 Divergências entre o `:root` atual e este documento

As Ondas trocaram marca, neutros, fontes e raio, e **deixaram intocados por escopo** os tokens
semânticos, de sombra e de layout. **D1 (24/10/2026):** semânticos e sombras alinhados — `:root` com os
valores deste documento e todas as cópias literais dos valores antigos trocadas por `var()` (no SVG da
documentação de uso, pelo hex novo). Sombras com base preta: por papel da §4.2 (card → `--sh-1`,
toast → `--sh-2`, modal → `--sh-4`, botão de ação → sombra de ação); as sem papel aqui (drawer lateral,
dropdown, tooltip, cartão das páginas legais e do bloqueio de setup, aba ativa) mantêm a forma com a cor
trocada para navy `rgba(10,29,77,α)`. **D2 (24/10/2026):** `--sidebar-w` 244px — **divergências do `:root` resolvidas**;
a tabela abaixo fica como registro.

| Token | `:root` atual | Este documento | Observação |
|---|---|---|---|
| `--red` | `#C0392B` (D1; era `#E05252`) | `#C0392B` | §2.5 — alinhado |
| `--red-bg` | `#FBECEA` (D1; era `#FDECEC`) | `#FBECEA` | §2.5 — alinhado |
| `--red-border` | `#F2CFCA` (D1; era `#F9CACA`) | `#F2CFCA` | §2.5 — alinhado |
| `--green-bg` | `#E4F2EA` (D1; era `#E2F0D9`) | `#E4F2EA` | §2.5 — alinhado |
| `--green-border` | `#C3E3D2` (D1; era `#C6E5B5`) | `#C3E3D2` | §2.5 — alinhado; no produto, borda das mensagens de sucesso das telas de senha e do passo concluído do popup de setup |
| `--orange` | `#9A5B12` (D1; era `#C55A11`) | `#9A5B12` | §2.5 — alinhado |
| `--orange-bg` | **removido no A1 (`af70ab6`)** | removido | §2.5, rodada 3 — alinhado |
| `--acc-08` | **removido no A1 (`af70ab6`)** | removido | §2.2, rodada 3 — alinhado |
| `--sh-1` / `--sh-2` / `--sh-4` | base navy (D1, 24/10/2026; era `rgba(0,0,0,…)`) | base navy `rgba(10,29,77,…)` | §4.2 — alinhado |
| `--sidebar-w` | `244px` (D2; era `232px`) | `244px` | §7.3 — alinhado |
| `--navy-05` | `rgba(10,29,77,.05)` (desde 2026-10-24) | `rgba(10,29,77,.05)` | §2.6 — alinhado; consumido só pela documentação de uso |
| `--role-*` / `--role-*-light` | **criados** — `--role-*-light` na C-c, `--role-*` na B1 (24/10/2026); valores iguais ao DS | escala §2.3 (sidebar) + escala sobre fundo claro (C1, §2.3) | acréscimo — a criar na implementação da Onda C |
| `--purple*` / `--blue*` | **removidos** — `--purple*` na B2, `--blue*` no D1b (24/10/2026) | não definidos | sem papel neste documento (§1.3) |
| `--teal*` | **removidos (B1, 24/10/2026)** | substituídos por `--acc*` | alinhado (§7.2) |

O toggle ligado (`.toggle input:checked + .toggle-track`) usa `var(--acc)` — um quarto papel para a
cor de ação, fora dos três da §1.4. Toggle não está definido neste documento (§5.17).

---

## 8. Escopo e status

| Item | Status |
|------|--------|
| Guia para outros produtos | **§11** (v2.1, 19/12/2026) |
| Tela de referência | "Geração em Lote" (`pages/fragments/lote.html`) — mockup aprovado |
| Telas cobertas por este documento | 1 de 8 (mais a documentação de uso, §5.18) |
| Componentes documentados | 26 (§5.1–5.15, §5.18.1–5.18.5, §5.19.1–5.19.5 e §5.20) |
| Componentes removidos na rodada 3 | 11 (§5.16) |
| Componentes pendentes de definição | 6 (§5.17) |
| **Linguagem visual v3 (v2.0, 14/12/2026)** | **Aplicada** na fundação, na casca e nas telas do app, em Configurações, nas páginas de antes do login e nas legais. **Não aplicada** em `pages/documentacao.html`, na landing, no site e nos modelos de e-mail (§10.9) |
| Aplicação em produto (sistema anterior) | Tokens, fontes e raio **aplicados** nas Ondas 1–2 (set/2026) a todo o produto, **exceto `pages/documentacao.html`**. Pendências estruturais na §7.4; divergências de valor na §7.5 |

Ao migrar telas novas, este documento é a fonte de tokens. Componentes que não constam na §5 devem ser **definidos e adicionados aqui** antes de serem implementados — não inferidos por analogia.

---

## 9. Decisões deliberadamente em aberto

Registradas para não serem tomadas por omissão em uma tela futura.

| Questão | Situação |
|---------|----------|
| **Campos com muitas opções** | Existe uma variante aprovada **em estudo** (lista com marcador quadrado) para campos com mais de ~6 opções, no lugar da nuvem de chips. **Não foi escolhida** — todos os campos usam `.opt-btn` (§5.1) por ora |
| **Copy do seletor de modo** | Mantido `Fixo / Variável`, que usa o vocabulário do sistema. A alternativa `Combinar valores` — que descreve o efeito em vez de nomear o conceito — segue disponível, **sem decisão** |
| **Alcance da v3 fora do app** | A v3 foi aprovada para o app do Source (14/12/2026). **Sem decisão** para landing, site, modelos de e-mail e `pages/documentacao.html`: seguem no sistema anterior até decisão. Este documento vale para a BF&CO. inteira, então a decisão precisa ser tomada antes de qualquer peça nova nesses meios |
| **Mapa de famílias do Source** | As cores e os ícones de família da §10.3 foram propostos na aplicação da v3 e podem ser ajustados. Trocar é mexer só nas classes `.c-*` e nos tokens `--cat-*` do `design-system.css` |
| ~~**Escala `--role-*` sobre fundo claro**~~ | **Fechada em 24/10/2026 (decisão C1)** — escala por opacidade de navy, ver §2.3 "Escala sobre fundo claro". Texto original: A escala de §2.3 é branco sobre o navy da sidebar. Equipe e Auditoria exibem usuários sobre fundo **claro** e precisarão de um par escuro equivalente — **a definir**, ver §7.2 e §7.4 item 8 |

---

## 10. Linguagem visual v3 (14/12/2026)

**Esta seção vence qualquer outra deste documento quando houver conflito.** As seções 1 a 9 descrevem o sistema anterior (forma reta, régua de 2px, cor de ação em três papéis) e seguem como registro e como referência do que ainda não foi migrado (§10.9).

### 10.1 De onde veio e o que não muda

A linguagem nasceu no protótipo do **BF&CO. Campaign** (`prototipoCampaign/prototipo/src/00-base.css` e `01-componentes.css`; a regra dos três códigos está no `CONTRATO.md` de lá, item 6) e foi aprovada pelo dono do produto para o **BF&CO. Source** em 14/12/2026. O motivo: o sistema anterior, reto e quase sem cor, deixava as telas iguais entre si e não dava pista visual do que era cada coisa.

| Continua igual | Muda |
|---|---|
| Navy `#0A1D4D` e azul `#0A43D6` como cores de marca | Raio zero dá lugar a cantos arredondados (§10.2) |
| Tinos em título, número grande e marca | A régua de 2px deixa de ser o signo de "ativo" (§10.4) |
| IBM Plex Sans na interface, IBM Plex Mono em valor técnico | Cor passa a ter significado: família e situação (§10.3) |
| Sidebar navy, com trilho, aberta por cima e fixada (§5.6.1) | Ícone ganha papel: identifica a família dentro de um quadrado colorido |
| Painéis pela esquerda e toda a regra de foco e teclado (§5.6.1, §5.20) | Legenda em caixa-alta sai; cabeçalho de tabela fica claro |
| Um botão primário por vista | Seleção passa a ser preenchida (navy cheio), não contorno com tint |

### 10.2 Tokens

Fonte única: o `:root` de `css/design-system.css`. Não criar token local em tela.

| Grupo | Tokens |
|---|---|
| Raio | `--r-sm` 6px (controle pequeno, item de menu) · `--r` 8px (botão, campo, quadrado de ícone) · `--r-lg` 12px (cartão, dropdown, toast) · `--r-xl` 16px (modal, painel). `--radius-sm/md/lg/xl` são apelidos dos mesmos valores. Selo, chip de filtro e avatar em pílula (`999px` ou `50%`) |
| Sombra | `--sh-1` `0 1px 2px rgba(10,29,77,.05)` (cartão) · `--sh-2` `0 6px 20px rgba(10,29,77,.10)` (hover, dropdown, toast) · `--sh-4` `0 24px 60px rgba(10,29,77,.22)` (modal, janela, painel). Sombra só indica camada, nunca enfeite. O botão primário mantém a sombra de ação azul da §4.2 |
| Superfície | `--bg` `#F4F6FA` · `--surface` branco · `--surface-2` `#F8FAFC` · `--border` `#DFE4EC` · `--border-2` `#EBEEF4` (divisória interna) · `--border-hover` `#B9C6EA` |
| Texto | `--txt-1` (corpo) · `--txt-2` `#334155` · `--txt-3` `#5F6F86` (era `#64748B`, que dá 4,40:1 sobre `--bg` e 4,27:1 sobre `--amber-bg`; trocado na revisão final do BF&CO. Class, 12/2026, para ficar ≥ 4,5:1 em todos os fundos claros; o slate de ícones segue `#64748B` em `--cat-slate`) · `--txt-4` `#94A3B8` |
| Ação | `--brand-primary` `#0A43D6` (= `--acc`) · `--acc-dark` `#0833A8` (hover) · `--acc-light` `#E8EEFD` · `--acc-bg` `#F3F6FE` · `--acc-active` `rgba(10,67,214,.16)` (anel de foco) |
| Navy | `--navy` `#0A1D4D` · `--navy-2` `#16306B` · `--navy-10` `#E6EAF5` (fundo de avatar, selo e quadrado de ícone navy) · `--navy-05` `rgba(10,29,77,.05)` |
| Situação | `--green` `#15803D` · `--red` `#C62828` · `--amber` `#B45309` (cada um com `-bg` e `-border`: verde `#E3F4E8`/`#BFE3CB`, vermelho `#FDECEC`/`#F6CACA`, âmbar `#FEF3C7`/`#F3D48A`) · `--info` `#0A43D6` / `--info-bg` · `--mute` `#475569` / `--mute-bg` |
| Família | `--cat-cyan` `#0891B2` · `--cat-violet` `#7C3AED` · `--cat-pink` `#DB2777` · `--cat-orange` `#EA580C` · `--cat-slate` `#64748B` (cada um com `-bg`) |

| Espaço e medidas | `--space-1` 4 · `-2` 8 · `-3` 12 · `-4` 16 · `-5` 20 · `-6` 24px · `--radius-full` 9999px · `--sidebar-w` 244px · `--sidebar-w-collapsed` 80px · `--topbar-h` 60px |
| Fonte | `--font` IBM Plex Sans · `--font-serif` Tinos · `--mono` IBM Plex Mono |

Regras de forma:

- `border-radius: 0` só em elemento colado na borda da tela ou dentro de um contêiner que já recorta os cantos (`overflow: hidden`).
- Borda é `1px solid var(--border)`. Bordas de `1.5px` e `2px` do sistema anterior viram `1px`.
- Foco em campo: borda `--brand-primary` + `box-shadow: 0 0 0 3px var(--acc-active)`. No resto: `outline: 2px solid var(--brand-primary)` com `outline-offset: 2px` (regra global de `:focus-visible`). Sobre o navy da sidebar o contorno continua branco (§5.6.1).

### 10.3 Os três códigos visuais

Cada código responde a uma pergunta. **Não inventar um quarto.**

| Código | Pergunta | Forma | Classes |
|---|---|---|---|
| **Família** | O que é isto? | Cor + ícone num quadrado | `.cti` (32px; `.sm` 22px; `.big` 40px) e `.ind-ic` (28px, no rótulo do indicador) com uma classe `.c-*` |
| **Situação** | Como está? | Selo em pílula com ícone e texto | `.pill` com `.ok`, `.info`, `.warn`, `.bad`, `.nv` ou sem tom (neutro); `.pill.sm` em lista densa |
| **Andamento** | Quanto falta? | Barra de segmentos ou passos numerados em círculo | `.trk` / `.trk-b` / `.trk-l`; `.card-step` |

**Famílias do Source** (a cor identifica o tipo de coisa em qualquer tela e nunca indica situação):

| Classe | Família | Cor | Ícone |
|---|---|---|---|
| `.c-taxo` | Taxonomia gerada (individual) | ciano | `account_tree` |
| `.c-lote` | Lote | violeta | `dynamic_feed` |
| `.c-edicao` | Edição de taxonomia | laranja | `edit` |
| `.c-rastreio` | Rastreamento (GA4, Matomo, Adobe) | rosa | `track_changes` |
| `.c-estrutura` | Estrutura, regras de nome e prefixo | navy | `settings_input_component` |
| `.c-equipe`, `.c-sistema` | Pessoas e sistema | cinza | `group`, `settings` |

**Situações:**

| Tom | Quando |
|---|---|
| `ok` (verde) | pronto, configurado, ativo |
| `info` (azul) | em andamento, agendado |
| `warn` (âmbar) | pendente, pede atenção |
| `bad` (vermelho) | erro, bloqueio |
| sem tom (cinza) | encerrada, arquivada, inativa |
| `nv` (navy) | rótulo de destaque sem juízo |

Regras:

- Selo **nunca** é só cor: sempre ícone e texto. `<span class="pill warn"><span class="mat">schedule</span>Pendente</span>`.
- Selo colorido só para o que pede atenção ou já terminou. Estado calmo fica neutro ou em texto simples.
- Quadrado com tom (`.cti.ok/.warn/.bad/.info/.nv`) vale quando o ícone representa uma situação (um aviso), não uma família.
- Cor de família não entra em botão, link, borda de cartão nem texto corrido.

### 10.4 O que muda nos componentes

| Componente | Antes | v3 |
|---|---|---|
| Botão primário | navy ou azul, reto | azul `--brand-primary`, texto branco 13px/600, raio `--r`, sombra leve; hover `--acc-dark`; desabilitado `--border` + `--txt-4`. Um por vista (`.btn-primary`) |
| Botão secundário | contorno reto | `1px --border`, fundo branco, raio `--r`; hover borda e texto azuis + `--acc-bg` (`.btn-secondary`) |
| Botão de ícone | quadrado com borda | 30×30 sem borda, raio `--r-sm`; hover `--mute-bg`; de excluir, hover `--red-bg` (`.btn-icon`) |
| Campo, select, textarea | reto, borda 1.5px | `1px --border`, raio `--r`, anel de foco de 3px (`.input-field`) |
| Cartão | reto, cabeçalho cinza | raio `--r-lg`, `--sh-1`, cabeçalho sem fundo com filete `--border-2`, título Tinos 16 a 17px/700 (`.card`) |
| Modal | reto | raio `--r-xl`, `--sh-4`, véu `rgba(10,29,77,.50)` com `backdrop-filter: blur(3px)`, título Tinos 20px, rodapé `--surface-2` (`.modal-card`) |
| Painel pela esquerda (`.lp`) | reto | cantos direitos `--r-xl` |
| Formulário, lista longa e detalhe (antes drawer pela direita) | painel colado à direita, reto | **janela centralizada** (§5.24): `--r-xl` nos 4 cantos, `--sh-4`, mesmo véu do modal, largura `min(N, 100vw - 48px)`, cabeçalho e rodapé fixos, corpo rola. **Nada abre pela direita** |
| Lista de notificações | painel pela esquerda | `.np-pop` embaixo do sino, alinhada à direita, 400px, `--r-lg`, `--sh-4`, sem véu (§5.24) |
| Painel de contexto (escolha que governa o conteúdo) | seletores no topo da tela | coluna de 296px (ou faixa de 56px) com `--r-lg` e `--sh-1`, rolagem própria (§5.22) |
| Dropdown, popover, menu | reto | raio `--r-lg`, `--sh-2`, `padding: 6px`; item com raio `--r-sm` e hover `--mute-bg` |
| Chip de filtro | reto; ativo com contorno navy + tint | pílula; **ativo navy cheio**, texto branco 600 (`.filter-chip`) |
| Opção de formulário (`.opt-btn` e parecidos) | contorno navy + tint | raio `--r`; **selecionada navy cheio**, texto branco |
| Item selecionado em lista lateral | régua ou tint | borda `--brand-primary`, fundo `--acc-bg`, anel de 3px `--acc-active` |
| Controle segmentado (`.mode-seg`) | filete de 2px sob o texto | trilho `--mute-bg` com raio `--r`; opção ativa branca com raio 6px e sombra leve (`.seg`) |
| Abas | caixa | texto com traço de 2px azul na ativa (`.tabs` / `.tab`) |
| Chave liga/desliga | quadrada | trilho em pílula, botão redondo, `--brand-primary` quando ligada (`.tgl`) |
| Selo, badge, tag de estado | reto, caixa-alta | `.pill` com ícone e texto |
| Nível de acesso | régua de 2px (`--role-*`) | selo em pílula `--navy-10` com ponto na cor do nível (`.role-badge`); na sidebar, avatar redondo com as iniciais e o nível escrito embaixo do nome |
| Avatar e monograma | quadrado, Tinos | redondo, `--navy-10` com `--navy`, IBM Plex Sans 600 (`.mono-av`, `.tb-mono`). Logo de cliente: raio `--r`, dimensão igual |
| Item de menu ativo (sidebar) | régua de 2px à esquerda | fundo `--brand-primary` cheio, texto branco 600, raio `--r` |
| Legenda | caixa-alta com `letter-spacing` | 12px/600 `--txt-3`, sem caixa-alta. Exceções: rótulo de grupo da sidebar e cabeçalho de grupo em lista longa |
| Cabeçalho de tabela | bloco navy com borda azul de 2px | fundo `--surface-2`, 11.5px/600 `--txt-3`, filete `--border`; linha com filete `--border-2` e hover `--acc-bg` |
| Aviso, faixa, nota | faixa reta | `.callout` (`.warn`, `.danger`, `.ok`, `.info`): raio `--r-lg`, ícone + título 12.5px/600 + texto 13px |
| Estado vazio | texto solto | moldura tracejada, raio `--r-lg`, ícone 34px `--txt-4`, título Tinos 18px, uma frase que diz o que fazer (`.hint-card`) |
| Barra de proporção | reta | 6 a 8px de altura, raio 3 a 4px, trilho `--border-2` |
| Toast | navy reto | navy, raio `--r-lg`, `--sh-2`. Posição e comportamento iguais |
| Link de ação | texto com seta ou filete | azul 13px/500, sublinha no hover (`.lnk`) |

### 10.5 Frase-resumo e faixa de indicadores

Substitui os valores da §5.19.3a; a estrutura e o comportamento de lá continuam.

- Frase-resumo: `.sum-eyebrow` 12px/500 sem caixa-alta; `.sum-sentence` Tinos **26px**, máximo **38ch**.
- Faixa: `.ind-band` com `gap: 14px`, sem fundo nem borda própria. Cada `.ind-stat` é um cartão (`1px --border`, raio `--r-lg`, `--sh-1`; hover `--border-hover` + `--sh-2` quando clicável).
- Rótulo `.ind-k`: 12px/600, com o quadrado `.ind-ic` da família à esquerda. Valor `.ind-v`: Tinos 32px/700.
- Card de atenção `.is-warn`: borda âmbar e gradiente claro; o filete de 2px saiu.

### 10.6 Tipografia

A §3 continua valendo para famílias e proibições. Ajustes:

- Tinos: título de tela (topbar, 19px/700), de cartão (16 a 17px/700), de modal e painel (20px/700), número grande e marca. Nunca em item de menu, rótulo, botão ou tabela.
- IBM Plex Sans: item de menu 13.5px/500 (ativo 600), botão 13px, campo 13.5px, rótulo 12px/600.
- IBM Plex Mono: URL, builder code, parâmetro, abreviação e nome gerado. Em valor curto, dentro de pílula `--mute-bg`.

### 10.7 Acessibilidade

- Nenhuma informação só por cor: família tem ícone, situação tem ícone e texto.
- Contraste do texto dos selos e dos quadrados de ícone sobre o próprio fundo: no mínimo 4.5:1 (os pares de `--green`, `--red`, `--amber`, `--info`, `--mute` e `--cat-*` com o `-bg` foram escolhidos para isso).
- Ícone decorativo com `aria-hidden="true"`; quando o ícone é o único conteúdo de um botão, o botão tem `aria-label`.
- Foco visível em todo alvo (§10.2). Toda a regra de teclado da sidebar e dos painéis (§5.6.1) continua.

### 10.8 Faça e não faça

| Faça | Não faça |
|---|---|
| Use a classe da fundação (`.pill`, `.cti`, `.callout`, `.btn-*`, `.input-field`) | Recriar o componente com outro nome no CSS da tela |
| Dê a cada coisa a cor da família dela, a mesma em toda tela | Usar cor de família para indicar situação, ou escolher cor por gosto |
| Um botão azul por vista | Dois botões primários lado a lado |
| Selo com ícone e texto | Ponto colorido sozinho, ou texto colorido sem ícone |
| Token no lugar de hexadecimal | Literal de cinza ou navy no CSS da tela |
| Sombra para indicar camada | Sombra em tudo, gradiente decorativo, ilustração |

### 10.9 Onde está aplicada e o que ficou de fora

| Onde | Situação em 14/12/2026 |
|---|---|
| Fundação (`css/design-system.css`) e casca (`js/nav.js`, `js/drawers.js`, `js/custom-select.js`, `js/setup.js`, `pages/app.html`) | Aplicada. Em 18 e 19/12/2026 entraram o painel de contexto (§5.22), os templates por agência (§5.23), as janelas centralizadas e as notificações sob o sino (§5.24) |
| Telas do app (8 fragmentos), as 2 páginas com `?group_id=`, Configurações, páginas de antes do login e páginas legais | Aplicada |
| Documentação de uso (`pages/documentacao.html`) | **Não aplicada.** Segue na paleta própria (§5.18) |
| Landing, site e modelos de e-mail (`docs/email-templates/`) | **Não aplicada.** Decisão em aberto (§9) |

Detalhe por tela e o que foi conferido: `progress.md`, seção "Linguagem visual v3".

### 10.10 Ícones (v2.1, 19/12/2026)

O sistema usa **Material Symbols Outlined** (fonte variável do Google), sempre como texto de ligadura dentro de `<span class="mat">nome_do_icone</span>`. Não há SVG de ícone no sistema nem outra biblioteca: ícone novo é um nome do Material Symbols, nunca um arquivo. Os únicos SVG são a marca (§6) e os gráficos.

**Carregar** (no `<head>`, uma vez):

```html
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap" rel="stylesheet"/>
```

**Classes** (em `css/design-system.css`):

| Classe | Eixos | Uso |
|---|---|---|
| `.mat` | `FILL` 0 · `wght` 400 · `GRAD` 0 · `opsz` 24 | Padrão. Contorno. Todo ícone de interface |
| `.matf` | `FILL` 1 · `wght` 500 | Cheio. Só para estado ligado (alfinete fixado, favorito marcado, check de etapa pronta). Nunca como enfeite |

Regras:

- **Tamanho vem do contêiner, não do ícone solto.** Defina `font-size` na regra do componente (`.btn-primary .mat`, `.pill .mat`), não em cada uso. Use `width:1em; overflow:hidden` quando o ícone fica dentro de quadrado, para a ligadura não vazar enquanto a fonte carrega.
- **Cor herda do contexto**: `--txt-3` em repouso, `--brand-primary` no hover de ação, cor de situação ou de família só dentro de selo e de quadrado de ícone (§10.3).
- **Sempre decorativo ou nomeado**: ícone ao lado de texto leva `aria-hidden="true"`; botão só com ícone leva `aria-label` (§10.7).
- **Nunca só o ícone para informar situação**: selo = ícone + texto.
- Enquanto a fonte carrega, o nome do ícone aparece como texto. Mantenha `display=swap` e o `width:1em` nos quadrados.

**Escala por contexto** (valores do CSS atual; substitui a tabela da §3.5 onde diferirem):

| px | Onde |
|---|---|
| 12 | Ícone de `.pill.sm`; chip de variação em KPI |
| 14 | `.pill`; `.cti.sm` (quadrado de 22px); campo de data |
| 15 | `.filter-chip`; alfinete da sidebar |
| 16 | `.btn-danger`; botão de segmento `.seg` |
| 17 | `.btn-primary`, `.btn-secondary`; `.ind-ic`; busca; item do menu de conta |
| 18 | `.cti` (quadrado de 32px); `.btn-icon`; seta de select; sair |
| 19 | item da sidebar aberta; `.callout`; botão de contexto da topbar |
| 20 | item da sidebar em trilho; X de painel (`.lp-close`) |
| 21 | sino e ajuda da topbar |
| 24 | `.cti.big` (quadrado de 40px) |
| 34 | estado vazio (`.hint-card`) |

**Quadrado de ícone (`.cti`)**: 32px, raio `--r`, fundo `--cc-bg`, ícone `--cc` (`.sm` 22px/raio 6, `.big` 40px/raio 10). Variante de família (`.c-*`, §10.3) ou de situação (`.ok/.warn/.bad/.info/.nv`). `.ind-ic` é o mesmo conceito com 28px, no rótulo de indicador.

**Vocabulário** (um significado, um ícone, em todas as telas; trocar um ícone é trocar o significado):

| Significado | Ícone | | Significado | Ícone |
|---|---|---|---|---|
| Taxonomia gerada | `account_tree` | | Criar, adicionar | `add` |
| Lote | `dynamic_feed` | | Editar | `edit` |
| Edição | `edit` | | Excluir | `delete_outline` |
| Rastreamento | `track_changes` | | Copiar | `content_copy` |
| Estrutura e regras | `settings_input_component` | | Colar da planilha | `content_paste` |
| Pessoas, equipe | `group` | | Baixar, exportar | `download` |
| Configurações, sistema | `settings` | | Buscar | `search` |
| Cliente | `business` | | Filtrar | `filter_alt` · `filter_list` |
| Campanha | `campaign` | | Abrir em outra aba | `open_in_new` |
| Coluna, campo | `view_column` · `tag` | | Link | `link` · `link_off` |
| Acesso, bloqueio | `lock` · `shield_person` | | Fechar | `close` |
| Ajuda, dica | `help` · `tips_and_updates` | | Expandir, recolher | `expand_more` · `chevron_right` · `unfold_more` |
| Informação | `info` | | Voltar, avançar | `arrow_back` · `arrow_forward` |
| Atenção | `warning` | | Ordenar | `arrow_upward` · `arrow_downward` |
| Erro | `error` | | Mais ações | `more_horiz` |
| Concluído | `check_circle` · `check` | | Pendente, agendado | `schedule` · `event_available` |
| Atualizar | `sync` · `refresh` | | Histórico | `history` |

Os nomes acima são os de maior uso no Source. Ícone novo só entra aqui quando for reaproveitado em mais de uma tela.

## 11. Guia de adoção em outro produto (19/12/2026)

Para quem vai começar um sistema ou site novo da BF&CO. com esta identidade. A regra central da §1.1 continua: **aplicar é consumir os tokens, nunca escrever cor, raio ou sombra solta.**

### 11.1 O que copiar

| Arquivo | Para quê |
|---|---|
| `css/design-system.css` | Fonte única: `:root` com todos os tokens e as classes dos componentes da fundação |
| `assets/brand/` | Wordmark, símbolo e monograma (§6) |
| `js/escape.js` | `escapeHtml` e `safeHref`: todo dado entra em HTML por aqui (regra de segurança do Source, vale para qualquer produto) |
| `js/roles.js` | Só se o produto tiver nível de acesso (§2.3) |

O CSS é independente de framework. Quem usar React, Vue ou outro não reescreve os componentes: usa as mesmas classes e os mesmos tokens. Não copiar `nav.js`, `drawers.js` e `router.js`: são a casca do Source e dependem do banco dele. O comportamento da sidebar e dos painéis está especificado na §5.6.1 e na §5.24 para ser reimplementado.

### 11.2 Esqueleto mínimo de página

```html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1"/>
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&family=IBM+Plex+Mono:wght@400;500&family=Tinos:ital,wght@0,400;0,700;1,400&display=swap" rel="stylesheet"/>
  <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap" rel="stylesheet"/>
  <link rel="stylesheet" href="css/design-system.css"/>
  <script src="js/escape.js"></script>
</head>
<body>
  <!-- conteúdo: .card, .btn-primary, .pill, .cti, .callout... -->
</body>
</html>
```

Se o produto tiver política de segurança de conteúdo (CSP), libere `fonts.googleapis.com` (estilo) e `fonts.gstatic.com` (fonte). Sem isso a interface cai em fonte genérica e os ícones aparecem como texto.

### 11.3 Receita de uma tela

1. **Fundo** `--bg`; conteúdo em `.card` (raio `--r-lg`, `--sh-1`). Título de tela e de cartão em Tinos.
2. **Uma ação principal** por vista: `.btn-primary`. O resto é `.btn-secondary` e `.btn-icon`.
3. **O que é cada coisa** (família): `.cti` com `.c-*`. **Como está** (situação): `.pill` com ícone e texto. **Quanto falta** (andamento): `.trk` ou passos em círculo. Não inventar um quarto código (§10.3).
4. **Formulário**: `.input-field`, rótulo 12px/600, erro embaixo do campo; opção selecionada em navy cheio.
5. **Camadas**: modal pequeno (`.modal-card`) para confirmar; **janela centralizada** para formulário e detalhe (§5.24); lista sob o botão que a abriu para notificações e menus. Nada pela direita.
6. **Vazio**: `.hint-card` com ícone, título e uma frase que diz o que fazer.
7. **Ícones**: `.mat`, do vocabulário da §10.10.

### 11.4 Checklist de conformidade

- [ ] Nenhum literal de cor, raio ou sombra fora do `:root` (`grep -nE "#[0-9a-fA-F]{3,6}\b|border-radius:\s*[0-9]" css-da-tela`)
- [ ] `border-radius: 0` só em elemento colado na borda ou recortado pelo contêiner
- [ ] Um `.btn-primary` por vista
- [ ] Todo selo com ícone e texto; nenhuma informação só por cor
- [ ] Cor de família só em quadrado de ícone e selo, nunca em botão, link ou borda de cartão
- [ ] Botão só com ícone tem `aria-label`; ícone decorativo tem `aria-hidden="true"`
- [ ] Foco visível em todo alvo (`outline: 2px solid var(--brand-primary)`; campo com anel de 3px)
- [ ] Título em Tinos; interface em IBM Plex Sans; URL, código e abreviação em IBM Plex Mono
- [ ] Sem gradiente decorativo, sem ilustração, sombra só para indicar camada
- [ ] Todo dado do usuário em HTML passa por `escapeHtml`
- [ ] `prefers-reduced-motion` sem animação

### 11.5 O que fica por conta de cada produto

Cor de família é do **domínio**: o mapa da §10.3 (taxonomia, lote, edição, rastreamento…) é do Source. Outro produto define as próprias famílias reaproveitando os tokens `--cat-*` e a mesma regra (cor + ícone num quadrado, nunca situação). Em dúvida entre criar componente e usar o da fundação, use o da fundação (§10.8). Componente novo entra neste documento antes de entrar no código (§8).

---

*Documento criado em 2026-08-13. **Atualizado em 2026-12-19 (v2.1)**: valores de sombra e tokens completos (§10.2), janela centralizada e notificações sob o sino (§10.4), ícones (§10.10) e guia de adoção em outro produto (§11). **Atualizado em 2026-12-14 (v2.0)**: linguagem visual v3 (§10), com avisos de substituição nas §1.3, §1.4, §2.3, §2.6, §4.1, §5, §5.9, §5.11 e §5.19. **Atualizado em 2026-10-27 (v1.5)**: trilho de 80px com ícone + nome e alfinete no cabeçalho (§5.6.1, §5.11, §6.4); painel lateral esquerdo (§5.20). **Atualizado em 2026-10-24 (v1.4)**: decisões C1–C8 da Onda C como especificação (§2.3 escala clara, §5.19, §9 fechada). **Atualizado em 2026-10-24 (v1.3)**: status de aplicação corrigido (cabeçalho, §7.1–7.5, §8) e componentes da documentação de uso (§5.18; pipeline e `.hl-side-item` retirados por não terem consumidor; `--navy-05` no `:root`). **Atualizado em 2026-08-16 (v1.2) — rodada 3 de ajustes visuais incorporada**: régua de 2px como signo de sistema (§1.4), escala de nível de acesso por luminosidade (§2.3), tratamento único de seleção (§2.6), seis componentes novos (§5.10–5.15) e onze removidos (§5.16). Tokens extraídos de `mockups/bfco-source-lote-mockup.html` (mockup aprovado). Identidade institucional verificada em https://bfecompany.com — ver ressalva de proveniência na §1.2.*
