# BF&CO. Class — Plano de execução do protótipo

**Versão:** 1.1 · 19/12/2026 (decisões do dono incorporadas)
**Quem planejou:** sessão de planejamento (Opus). **Quem executa:** Fable, uma etapa por sessão.
**Par deste arquivo:** `documentacao/modelo-de-dados.md` (tabelas, campos e relações).

## 0. Como usar este plano

- Cada etapa (§6) é autossuficiente: diz o que fazer, o que não tocar, como aceitar e como testar. O prompt pronto de cada etapa está na §7.
- Os documentos citados ficam em `documentacao/` (o pedido original falava em `docs/`; o repositório usa `documentacao/`, e é o que vale). Abreviações usadas no plano:
  - **CTX** = `documentacao/BFCO_CLASS_CONTEXT.md`
  - **DS** = `documentacao/DESIGN_SYSTEM_BFCO.md` (v2.1; §10 e §11 vencem as §1–9)
  - **PDF** = `documentacao/BFCO_Class_Apresentacao_do_Produto.pdf`
  - **MD** = `documentacao/modelo-de-dados.md`
- Hierarquia em conflito: pedido do dono do projeto > CTX > DS §10/§11 > DS §1–9 > PDF. **Decisão confirmada pelo dono em 19/12/2026:** onde o PDF diverge, vale o CTX (o CTX já traz as correções). Casos conhecidos:
  - PDF p. 19 (Academy Kids com "robótica lúdica, construção com blocos", maquete em grupo e educador conduzindo): **não usar**. Kids é curso online de lógica, sequências e criatividade digital, com simulação na tela (CTX §2.2, §12.2).
  - PDF p. 14 (Estudante 01 no 9º ano): vale o CTX: Estudante 01 está no 5º ano A.
  - PDF p. 5 (frequências 96/94/97%): vale o CTX: E. M. Horizonte 94,8%.
  - PDF p. 29 (cita Quadra, Porangaba e Cesário Lange): **nenhuma cidade real aparece no protótipo**, nem como mercado-alvo (CTX §1, §3).
- Suposições estão marcadas **[suposição]**; o que precisa do dono está em §8.

---

## 1. Resumo e decisões de arquitetura

### 1.1 O que se constrói

Um sistema de demonstração comercial que abre com duplo clique em `index.html` (protocolo `file://`), sem build, sem framework, sem rede. Duas camadas conectadas (CTX §3):

1. **Apresentação** em 13 passos (CTX §16), com modo tela cheia e atalhos para a demonstração.
2. **Demonstração** com os 5 perfis (Secretaria, Gestão escolar, Professor, Família, Estudante) e a BF&CO. Academy, todas as telas ligadas entre si, dados fictícios coerentes e ações simuladas em memória.

### 1.2 Interpretação de "SQL, sem base de dados"

**Adotado:** não há banco, backend nem API. Os dados vivem em JavaScript como **tabelas normalizadas** com `id` e chaves estrangeiras (MD §3), acessadas por funções de consulta (`BFCO.db.select('atividades', { turma_id: 'hz-5a' })`) e por consultas nomeadas (MD §4). O desenho já serve de modelo para um SQL futuro (MD §5).
**Decisão do dono (§8, P1):** é exatamente esta leitura. Nesta fase não se cria banco nenhum (nem Supabase, nem SQLite, nem outro serviço), por custo e porque o objetivo é a apresentação comercial. Também não se geram arquivos `.sql` nem se usa sql.js; isso fica para quando o projeto for para produção. O `modelo-de-dados.md` segue como referência para o banco futuro.

### 1.3 Estrutura de pastas

```text
index.html                     entrada única; carrega CSS e scripts clássicos
assets/
  fonts/                       Tinos, IBM Plex Sans, IBM Plex Mono (woff2) + Material Symbols Outlined (woff2) + licenças
  brand/                       oficiais (entregues pelo dono): bfco-monograma.svg, favicon.svg, bfco-logo-navy.png,
                               bfco-logo-branco.png, bfco-logo-preto.png; criado na E8: rede-exemplo-simbolo.svg
css/
  fonts.css                    @font-face locais com fallback de sistema
  design-system.css            :root completo (DS §10.2) + tokens do Class + classes da fundação (DS §10.4)
  shell.css                    faixa de demonstração, sidebar, topbar, shell mobile, mockup de aparelho, apresentação
  telas.css                    layout por tela (grades, colunas); só var(--…), nunca literal
  marca-rede.css               bloco de tokens do tema "Rede Municipal Exemplo" (white label)
js/
  core/ns.js                   window.BFCO = { core, db, q, ui, shell, views, apresentacao, textos }
  core/escape.js               escapeHtml, safeHref (DS §11.1)
  core/dom.js                  h() (cria nós), html`` (template com escape automático), limpar(), focoSeguro()
  core/datas.js                HOJE fixo, formatação pt-BR, semanas, faixas
  core/aleatorio.js            PRNG determinístico (mulberry32) para os geradores do seed
  core/bus.js                  on / off / emit
  core/textos.js               rótulos de situação, mensagens de toast, avisos fixos
  core/store.js                estado de interface (perfil, contexto, layout, marca) + reset
  core/router.js               rotas por hash, parâmetros, rota-janela, foco ao trocar de tela
  db/esquema.js                lista de tabelas, prefixos de id e chaves estrangeiras (validação em modo dev)
  db/seed-rede.js              rede, escolas, indicadores agregados, movimentações, planos
  db/seed-escola.js            Horizonte: turmas, salas, disciplinas, profissionais, grade
  db/seed-pessoas.js           geradores: estudantes, matrículas, responsáveis, vínculos
  db/seed-rotina.js            aulas, frequências, atividades, entregas, avaliações, notas, eventos
  db/seed-comunicacao.js       comunicados, conversas, mensagens, notificações, documentos
  db/seed-operacoes.js         cardápios, estoque, rotas, chamados, patrimônio, biblioteca
  db/seed-academy.js           linhas, cursos, módulos, aulas, matrículas, certificados, indicadores
  db/db.js                     motor: select, get, insert, update, remove, count, snapshot, reset
  db/consultas.js              BFCO.q.* (MD §4)
  db/verificar.js              asserções de coerência (somas do CTX §13.1, fks válidas) — roda com ?dev=1
  ui/*.js                      componentes: janela, modal, toast, popover, tabela, filtros, vazio, selo,
                               icone, trilho (progresso), graficos, calendario, abas, seg, campo, avatar
  shell/nav.js                 mapa de navegação por perfil (fonte única dos menus)
  shell/faixa-demo.js          faixa de demonstração (perfil, apresentação, reiniciar, marca)
  shell/desktop.js             sidebar (3 estados, DS §5.6.1) + topbar + sino
  shell/mobile.js              topo institucional + barra inferior + seletor de estudante
  shell/aparelho.js            mockup de aparelho e alternância Celular/Web
  views/secretaria/*.js        uma view por tela
  views/gestao/*.js
  views/professor/*.js
  views/familia/*.js
  views/estudante/*.js
  views/academy/*.js
  views/comum/*.js             escolha de perfil, tela não encontrada, vitrine de componentes (dev)
  apresentacao/passos.js       conteúdo e composição dos 13 passos
  apresentacao/apresentacao.js navegação, teclado, tela cheia
  app.js                       inicialização: db.reset(), store.init(), shell, router.start()
ferramentas/
  conferir.sh                  greps de conformidade (literais, innerHTML, fontes externas)
```

### 1.4 Ordem de carregamento (scripts clássicos, sem `type="module"`)

No fim do `<body>`, nesta ordem: `core/ns` → `core/escape` → `core/dom` → `core/datas` → `core/aleatorio` → `core/bus` → `core/textos` → `db/esquema` → `db/seed-*` (rede, escola, pessoas, rotina, comunicacao, operacoes, academy) → `db/db` → `db/consultas` → `db/verificar` → `core/store` → `ui/*` → `shell/*` → `views/**` → `apresentacao/*` → `core/router` → `app.js`. Cada arquivo só **registra** coisas no namespace; quem executa é o `app.js`. Nenhum `fetch`, nenhum `import`, nenhum recurso externo.

### 1.5 Dados (`BFCO.db`)

- O seed é montado uma vez por `BFCO.db.construirSeed()` (determinístico: mesma semente, mesmos dados) e congelado. `db.reset()` copia o seed (`structuredClone`, com alternativa `JSON.parse(JSON.stringify())`) para as tabelas vivas.
- API: `select(tabela, filtro, opcoes)` (filtro por igualdade em objeto ou função; `opcoes.ordenar`, `opcoes.limite`), `get(tabela, id)`, `insert(tabela, linha)` (gera `id` com o prefixo da tabela), `update(tabela, id, patch)`, `remove(tabela, id)`, `count(tabela, filtro)`.
- Toda escrita emite `bus.emit('db:mudou', { tabela, op, id })`.
- Em `?dev=1`, `db/verificar.js` confere: somas do CTX §13.1 (8 / 3.420 / 142 / 186 / 2.860 / 2.031 / 640 / 286 / 4.820), toda fk aponta para linha existente, Academy sem fk para tabelas curriculares. Falha vira `console.error` e um `.callout.danger` na vitrine.
- Nada vai para `localStorage`/`sessionStorage` além da preferência de sidebar fixada (`bfco_sidebar_pinned_v1`, DS §5.6.1 i), que não é dado pessoal.

### 1.6 Estado de interface (`BFCO.store`)

Objeto em memória, separado dos dados:

| Chave | Valores | Observação |
|---|---|---|
| `perfil` | `secretaria` · `gestao` · `professor` · `familia` · `estudante` | troca só pela faixa de demonstração ou pela escolha de perfil |
| `escolaId` | `hz` (padrão) e as outras 7 | contexto de Gestão escolar; muda pela Secretaria ("Abrir visão da escola") ou pela faixa de demonstração |
| `turmaId` | `hz-5a` (padrão) · `hz-5b` | turma do Professor; muda no seletor de turma (recurso do produto) |
| `estudanteFamiliaId` | `est-001` · `est-em-01` | estudante selecionado pela Família (recurso do produto) |
| `personaEstudante` | `est-001` (Kids) · `est-em-01` (Future) | qual estudante o perfil Estudante representa (controle da demonstração) |
| `layoutMobile` | `celular` · `web` | como Família e Estudante aparecem no desktop |
| `marca` | `bfco` · `rede` | white label |
| `passoApresentacao` | 1–13 | para o "Voltar à apresentação" |

`store.set(chave, valor)` emite `bus.emit('store:mudou', { chave })`. `store.reset()` volta aos padrões (exceto sidebar fixada).

### 1.7 Eventos entre perfis (`BFCO.bus`)

| Evento | Quem emite | Efeito |
|---|---|---|
| `db:mudou` | `db` | o roteador re-renderiza a view atual se ela declarou a tabela em `view.tabelas`; o sino recalcula a contagem |
| `store:mudou` | `store` | shell e view atual se atualizam (troca de turma, de estudante, de marca) |
| `demo:reiniciada` | ação "Reiniciar demonstração" | fecha camadas, re-renderiza tudo, toast "Demonstração reiniciada" |
| `rota:mudou` | `router` | sidebar recolhe (DS §5.6.1 d), popover fecha, foco vai ao título |

As ações entre perfis são **escritas em tabelas**, nunca mensagens diretas entre views. Exemplo: publicar atividade = `insert('atividades')` + `insert('eventos')` (prazo) + `insert('entregas')` pendentes + `insert('notificacoes')` para os responsáveis e estudantes da turma. A agenda da Família e o portal do Estudante só leem as tabelas.

### 1.8 Roteador (`BFCO.router`)

- Hash: `#/<perfil>/<tela>[/<id>][?chave=valor]`. Ex.: `#/professor/diario?turma=hz-5a`, `#/gestao/alunos/est-001`, `#/academy/curso/acd-fundtec/aula/acd-ft-a3`.
- Registro: `router.add('/familia/agenda/:id', { perfil: 'familia', layout: 'mobile', view: V, janela: true, pai: '/familia/agenda', nav: 'agenda' })`.
- **Rota-janela:** rota com `janela: true` renderiza a rota `pai` e abre a view como **janela centralizada** no layout desktop/web, e como página cheia com "Voltar" no layout celular. Esc ou fechar navega para `pai`. Assim todo detalhe tem endereço e o botão Voltar do navegador funciona.
- Trocar de rota: fecha popovers e janelas não ligadas à rota, recolhe a sidebar aberta por cima, rola ao topo, põe o foco no `<h1>` da tela (`tabindex="-1"`), atualiza `document.title` ("Diário de classe · BF&CO. Class").
- Rota do perfil diferente do perfil atual: troca o perfil automaticamente (é o que permite os atalhos da apresentação). Rota desconhecida: `#/nao-encontrada`.
- `#/` abre `#/apresentacao/1`.

### 1.9 Padrão de view

```js
BFCO.views.professor.diario = {
  titulo: function (ctx) { return 'Diário de classe'; },
  tabelas: ['aulas', 'frequencias'],          // re-render quando mudarem
  render: function (ctx) {                    // ctx = { params, query, store, layout }
    var h = BFCO.h;
    return h('section', { class: 'view' },
      h('h1', { class: 'view-titulo', tabindex: '-1' }, 'Diário de classe'));
  },
  acoes: {                                    // ligadas por delegação: data-acao="salvarDiario"
    salvarDiario: function (ev, el, ctx) { /* db.update(...) + toast */ }
  }
};
```

- `render` devolve um nó; não lê o DOM global. Estado efêmero da tela (filtro digitado, aba aberta) fica em `ctx.local`, preservado entre re-renders da mesma rota.
- Eventos por delegação no contêiner da view (`data-acao`), nunca `onclick` inline.
- Uma view serve aos dois layouts: o contêiner `.view-root` tem `container-type: inline-size` e o CSS da tela usa **container queries** (e não media queries de viewport) para reorganizar grades. Por isso a mesma view funciona dentro do mockup de 390px no desktop e na viewport de 390px do celular. O atributo `data-layout="desktop|mobile"` no contêiner só decide a estrutura do shell (sidebar × barra inferior), nunca o conteúdo.

### 1.10 Camadas (DS §5.24, §10.4, §5.6.1 f)

| Camada | Componente | Uso no Class |
|---|---|---|
| Janela centralizada | `BFCO.ui.janela.abrir({ titulo, largura, corpo, rodape, retorno })` | formulários (Nova atividade, Novo aluno, Novo comunicado, Novo chamado, Novo plano), detalhes longos (aluno da Secretaria, compromisso na versão web, certificado). Larguras: 560 (formulário), 720 (detalhe), 880 (documento) |
| Modal pequeno | `.modal-card` via `BFCO.ui.modal.confirmar()` | confirmar "Reiniciar demonstração", descartar formulário com dados |
| Popover | `.np-pop` (sino, 400px) e menus (`--r-lg`, `--sh-2`) | notificações, menu de conta, seletor de contexto, menu da faixa de demonstração |
| Toast | `BFCO.ui.toast(texto, { acao })` | confirmação honesta de toda ação simulada |

Regras: nada abre pela direita; Esc fecha a camada do topo e devolve o foco a quem abriu; Tab circula dentro de janela e modal; véu `rgba(10,29,77,.50)` com blur; o que está sob janela/modal recebe `inert`; `prefers-reduced-motion` zera transições. Uma pilha única (`BFCO.ui.camadas`) decide quem recebe o Esc.

### 1.11 Onde ficam os textos

- `core/textos.js`: rótulos de enum (situações, tipos), mensagens de toast, avisos fixos ("Demonstração · dados fictícios", "MODELO ILUSTRATIVO — SEM VALIDADE", "Catálogo ilustrativo", "Benefício pretendido, a medir após piloto"), nomes de perfil.
- Texto de cada tela fica na própria view. Conteúdo da apresentação em `apresentacao/passos.js`. Conteúdo das aulas da Academy no seed (`academy_aulas.conteudo`).
- Linguagem: português do Brasil, frases curtas, sem jargão técnico nas telas de Família e Estudante.

### 1.12 Segurança de DOM

- Toda montagem usa `BFCO.h(tag, attrs, ...filhos)` (cria nós; texto entra por `textContent`) ou `BFCO.html\`...\`` (template marcado que passa **toda** interpolação por `escapeHtml`). `.innerHTML =` só pode aparecer em `js/core/dom.js`; `ferramentas/conferir.sh` falha se aparecer em outro arquivo.
- `href` dinâmico passa por `safeHref` (aceita só `#/…`); não há link externo na demonstração.
- Texto digitado (mensagem simulada, título de atividade) é guardado cru na tabela e exibido só por `textContent`.

### 1.13 Web e mobile

| Experiência | Perfis | Shell | Larguras de teste |
|---|---|---|---|
| Web/desktop | Secretaria, Gestão escolar, Professor | faixa de demonstração + sidebar navy (trilho 80px padrão, aberta por cima, fixada pelo alfinete; DS §5.6.1) + topbar 60px | 1440, 1280, 1024 (Professor e Gestão precisam funcionar bem); 390 sem quebrar |
| Mobile-first | Família, Estudante, Academy do estudante | topo institucional (marca da rede/escola, seletor de estudante, sino) + barra inferior **Início · Agenda · Mensagens · Mais** | 430, 390, 360 |
| Mobile no desktop | Família, Estudante | palco com **mockup de aparelho** (390×844, centralizado) + painel ao lado "O que esta tela mostra" e atalhos; alternância **Celular / Web** | 1440, 1280, 1024 |
| Família/Estudante web | Família, Estudante | mesmo shell desktop (sidebar com os itens do perfil), mesmas views | 1440, 1280 |

Regras de reaproveitamento:

- O mapa de navegação (`shell/nav.js`) tem, por perfil, a lista de itens com `rota`, `icone`, `rotulo`, `rail` e `aba` (`inicio`, `agenda`, `mensagens`, `mais` ou nenhuma). O shell desktop desenha todos os itens na sidebar; o shell mobile desenha as 4 abas e põe o resto na tela **Mais**. Um menu, dois desenhos.
- As views não sabem em que shell estão; reorganizam-se por container query (§1.9).
- Abaixo de **600px de viewport**: não há mockup; a tela mobile ocupa a viewport, sem moldura, sem rolagem horizontal, sem zoom obrigatório; a faixa de demonstração fica compacta. Perfis desktop abaixo de 600px: a sidebar sai do fluxo e abre por cima pela esquerda a partir de um botão de menu na topbar **[suposição: o DS §5.6.1 j não define tela estreita; esta é a acomodação mínima, pela esquerda, sem drawer à direita]**.
- Alvos de toque ≥ 44×44px no shell mobile; nada depende de hover.

### 1.14 Faixa de demonstração (componente novo do Class)

Uma faixa fina (`--demo-bar-h`, 40px) no topo de toda tela da demonstração, separada visualmente do produto (fundo `--surface-2`, filete `--border`), com:

- à esquerda, selo permanente `.pill.nv` com ícone `science` e o texto **"Demonstração · dados fictícios"**;
- "Perfil: Professor ▾" (menu com os 5 perfis e, no perfil Estudante, as duas personas; no perfil Gestão, a unidade);
- "Apresentação" (volta ao último passo), "Marca: BF&CO. Class ▾" (white label), "Reiniciar demonstração" (`restart_alt`, confirma em modal pequeno);
- abaixo de 600px: só o selo curto ("Demo · fictício") e um botão "Demonstração" que abre o mesmo conteúdo num popover.

Ela resolve três regras de uma vez: selo permanente (CLAUDE.md regra 4), troca de perfil claramente fora do produto (CTX §3) e apresentação × demonstração (CTX §17). Sidebar e topbar ficam abaixo dela (`top: var(--demo-bar-h)`).

### 1.15 White label

- `store.marca = 'rede'` põe `data-marca="rede"` no `<html>`; `css/marca-rede.css` redefine só tokens de marca: `--brand-sidebar-bg`, `--brand-primary`, `--acc-dark`, `--acc-light`, `--acc-bg`, `--acc-active`, e o símbolo/wordmark trocam para "Rede Municipal Exemplo" (símbolo genérico, sem brasão).
- Proposta de tema **[suposição, a validar]**: primário `#0B6E63` (branco sobre ele ≈ 6:1), hover `#08564D`, sidebar `#0C2B33`. A etapa E8 mede contraste de todos os pares antes de aceitar.
- Não mudam: dados, estrutura, cores de situação, cores de família, escala de gráfico, identidade **BF&CO. Academy** (cursos e certificados continuam BF&CO. Academy, CTX §12.5). Rodapé da sidebar aberta: "Tecnologia BF&CO. Class".

### 1.16 Data da demonstração

`BFCO.datas.HOJE = '2026-09-14'` (segunda-feira), meio do 3º bimestre. **Decisão do dono (19/12/2026):** data em período letivo, não no fim do ano. Janeiro não serve: é férias escolares no calendário brasileiro. Nada usa o relógio do computador para conteúdo; a data fixa garante que a agenda nunca fica vazia.

Calendário letivo fictício de 2026 **[suposição, a validar com a rede]**: 1º bimestre 02/02–24/04 · 2º bimestre 27/04–03/07 · recesso 06–24/07 · 3º bimestre 27/07–02/10 · 4º bimestre 05/10–18/12. Feriados citados: 07/09 (passado) e 12/10 (futuro). Semana demonstrada: 14 a 18/09.

### 1.17 Componentes novos do Class

O DS §8 e §11.5 pedem que componente novo seja documentado antes do código. Estes são específicos do Class e esta seção é a especificação deles; por decisão do dono não serão registrados no DS (§8, P9):

| Componente | Classe | Especificação |
|---|---|---|
| Faixa de demonstração | `.demo-bar` | §1.14 |
| Mockup de aparelho | `.device-escala`, `.device`, `.device-bezel`, `.device-screen` | tela 390×844 (tokens `--device-w`, `--device-h`, raio `--device-tela-r`); corpo 432×886 = aro `--device-frame` 7px com fio de brilho `--device-frame-hi` + borda preta `--device-bezel` 14px, raio externo `--device-corpo-r` 69px; ilha 97×28 com câmera, botões laterais (ação, volume +/−, power), indicador de home 134×5 e sombra no chão, todos decorativos (`aria-hidden`); barra de status 50px com "9:41" em IBM Plex Sans 600; a tela interna rola sozinha, sem barra visível, focável por teclado; o aparelho inteiro escala por igual pela altura disponível (`--device-escala`, 0,7–1, calculada em `aparelho.js`; abaixo disso a página rola); some abaixo de 600px |
| Barra inferior mobile | `.mnav`, `.mnav-item` | altura `--mobile-nav-h` 64px, 4 itens (ícone 22px + rótulo 12px), ativo em `--brand-primary` com texto 600 (equivalente mobile do item ativo da sidebar), `aria-current="page"` |
| Topo mobile | `.mtop` | marca da instituição, título Tinos 20px, seletor de estudante (botão com avatar redondo + nome + `expand_more`), sino |
| Seletor de estudante | `.est-switch` | popover com os estudantes vinculados; cada item mostra nome, série, escola |
| Grade de chamada | `.chamada` | linha por estudante com controle segmentado Presente/Ausente/Justificada (`.seg`), selo de situação, "Marcar todos presentes" |
| Card de compromisso | `.ag-item` | data/hora em `--mono`, título, `.cti.sm` da família, selo opcional |
| Certificado modelo | `.cert` | documento com marca BF&CO. Academy, faixa diagonal fixa "MODELO ILUSTRATIVO — SEM VALIDADE" e o mesmo texto no rodapé; área de QR é um quadro tracejado com a legenda "Validação prevista, não disponível" |
| Ouvir em voz alta | `.ouvir` | botão secundário pequeno com `volume_up` "Ouvir" / `stop_circle` "Parar", `aria-pressed`; some quando o navegador não tem `speechSynthesis` (§1.18) |
| Quadro de Libras | `.libras-quadro` | quadro navy 16:9 com `sign_language` e legenda "Vídeo em Libras produzido por intérprete — ilustrativo na demonstração" (§1.18) |
| Rotina visual | `.rotina`, `.rotina-item` | sequência vertical de pictogramas (`.cti` grande + rótulo + horário em `--mono`), item "agora" destacado com texto além de cor (§3.10 E11) |
| Cartão de comunicação | `.caa`, `.caa-cartao` | grade 2–3 colunas de cartões ≥ 120px com ícone 48px e rótulo; tocado, abre em tela cheia e lê em voz alta (§3.10 E12) |
| Passo da apresentação | `.ap-passo` | seção de largura total, título Tinos 44–56px, abertura e fechamento em navy |

Tokens novos vão no `:root` de `design-system.css`, num bloco comentado "Tokens do Class": `--demo-bar-h`, `--device-w`, `--device-h`, `--device-r`, `--mobile-nav-h`, `--mobile-top-h`, e os do corpo do aparelho (`--device-aro`, `--device-borda`, `--device-corpo-*`, `--device-*-r`, `--device-chao`, cores `--device-frame`, `--device-frame-hi`, `--device-bezel`, `--device-island`, `--device-cam`, `--device-home`, `--device-shadow` e sombras `--device-sh-*`).


### 1.18 Acessibilidade pessoal e inclusão (CTX §22; E11a/E11b)

- **Onde fica a preferência:** tabela `preferencias_acessibilidade` (MD §3.9), uma linha por pessoa (responsável ou estudante); o painel "Acessibilidade" lê e grava nela, então "Reiniciar demonstração" restaura. A preferência de quem está em uso vira atributos no `<html>`: `data-a11y-calmo`, `data-a11y-texto="ampliado"`, `data-a11y-contraste="alto"`, `data-a11y-simples`, `data-a11y-libras`. Profissionais (Secretaria, Gestão, Professor) usam uma linha própria da demonstração.
- **Painel "Acessibilidade":** botão com ícone `accessibility_new` e `aria-label` no topo de todos os shells (topbar desktop, `.mtop` mobile, cabeçalho da Academy); abre um popover (desktop) ou página cheia com "Voltar" (celular) com chaves: modo calmo, texto ampliado, alto contraste, linguagem simples, Libras, ouvir em voz alta. Cada chave diz o estado em texto.
- **Tokens:** texto ampliado e alto contraste redefinem só tokens (tamanhos e cores de texto, borda e foco), como o white label. Os literais ficam em `css/acessibilidade.css`, registrado em `ferramentas/conferir.sh` como o terceiro arquivo autorizado (com `design-system.css` e `marca-rede.css`). Alto contraste: todo par texto/fundo ≥ 7:1, medido e registrado no cabeçalho do arquivo. Texto ampliado: ≥ 125% sem estouro em 360px.
- **Modo calmo:** desliga transições e animações (como `prefers-reduced-motion`), reduz itens secundários no Início do Estudante, suaviza destaques por token e agrupa notificações. Nunca esconde informação obrigatória (selo de demonstração, avisos de simulação).
- **Ouvir em voz alta:** `window.speechSynthesis`, só vozes com `localService === true` e `lang` começando por `pt` (nada vai para a internet); botão "Ouvir" e "Parar"; sem voz local em português, aviso honesto "Este aparelho não tem voz em português instalada". Componente novo `.ouvir` (§1.17).
- **Libras:** quadro ilustrativo `.libras-quadro` (navy, ícone `sign_language`, legenda "Vídeo em Libras produzido por intérprete — ilustrativo na demonstração"), mostrado em comunicados e atividades quando a preferência Libras está ligada. Sem VLibras nem vídeo externo (regra de nenhuma dependência externa).
- **Linguagem simples:** campo `texto_simples` em `comunicados` e `atividades`; com a preferência ligada, a versão simples vem primeiro e "Ver texto completo" mostra a original. Sem texto simples cadastrado, mostra a original sem aviso de erro.
- **Pictogramas:** ícones do Material Symbols já empacotado, sempre com rótulo em texto embaixo; registrar a lista na tabela de ícones abaixo. Um produto real usaria conjunto de pictogramas validado e licenciado para uso comercial (a validar).
- **Privacidade (CTX §22.4):** nenhuma tela mostra diagnóstico, CID ou laudo; `apoios_estudante` e `peis` só aparecem para Gestão, Professor da turma (só os estudantes das próprias turmas) e a família do estudante; a Secretaria lê só `indicadores_inclusao_escola`. Diário, chamada, listas de turma e telas projetáveis não marcam quem tem apoio. A versão adaptada de uma atividade só aparece ao estudante dela e à família.
- **Linguagem nas telas:** "estudante com plano de apoio", "público da educação especial", "AEE (atendimento educacional especializado)", "PEI (Plano Educacional Individualizado)". Nunca "portador", "especial" como rótulo, "problema" ou nome de condição.

| Significado | Ícone | Família |
|---|---|---|
| Acessibilidade (painel) | `accessibility_new` | aluno |
| Inclusão, plano de apoio, PEI | `diversity_3` | aluno |
| Libras | `sign_language` | com. |
| Ouvir em voz alta | `volume_up` / parar `stop_circle` | — |
| Modo calmo | `self_improvement` | — |
| Rotina visual | `view_timeline` | aluno |
| Cartões de comunicação | `back_hand` | aluno |
| Atividade adaptada | `tune` | pedag. |
| Diário casa–escola | `edit_note` | com. |
| Acessibilidade física da escola | `accessible` | oper. |

Pictogramas em uso no protótipo (E11a; fonte: `js/db/consultas.js` `ICONE_DISCIPLINA` e `js/db/seed-inclusao.js`), sempre com rótulo em texto:

| Onde | Pictogramas |
|---|---|
| Rotina visual: componentes | Língua Portuguesa `menu_book` · Matemática `calculate` · Ciências `science` · História `history_edu` · Geografia `public` · Arte `palette` · Educação Física `sports_soccer` · Língua Inglesa `translate` · Biologia `eco` · Física `bolt` · Química `science` · outro `school` |
| Rotina visual: outros itens | Recreio `restaurant` · Mudou `published_with_changes` · Agora `play_circle` · Depois `arrow_forward` · Já foi `check` |
| Mudanças de rotina | troca de horário `swap_vert` · outro(a) professor(a) `co_present` · passeio `directions_walk` |
| Cartões de comunicação (12) | Quero água `water_drop` · Quero ir ao banheiro `wc` · Preciso de pausa `pause_circle` · Estou com dor `healing` · Sim `thumb_up` · Não `thumb_down` · Preciso de ajuda `help` · Terminei `task_alt` · Não entendi `question_mark` · Quero brincar `toys` · Preciso descansar `bedtime` · Tem barulho demais `volume_off` |

---

## 2. Famílias de cor e vocabulário de ícones do Class

### 2.1 Famílias (CTX §14.3, a validar como decisão do produto)

A cor responde "o que é isto?" e só aparece no quadrado de ícone (`.cti`, `.ind-ic`) e em selo de classificação. Nunca em botão, link, borda de cartão ou texto corrido (DS §10.3).

| Classe | Família | Token | O que entra |
|---|---|---|---|
| `.c-rede` | Estrutura e gestão da rede | navy (`--navy`/`--navy-10`) | rede, escolas, turmas, salas, calendário letivo, períodos, planos de ação, movimentações |
| `.c-aluno` | Alunos e famílias | ciano `--cat-cyan` | estudantes, responsáveis, vínculos, matrículas, autorizações |
| `.c-pedag` | Pedagogia e Academy | violeta `--cat-violet` | diário, frequência, atividades, avaliações, notas, materiais, Academy (cursos, trilhas, certificados) |
| `.c-com` | Comunicação | rosa `--cat-pink` | agenda/eventos, comunicados, mensagens, reuniões, notificações, galeria |
| `.c-oper` | Operações | laranja `--cat-orange` | merenda, transporte, manutenção, patrimônio, biblioteca, espaços, serviços de apoio |
| `.c-equipe` | Equipe e sistema | slate `--cat-slate` | profissionais, documentos/solicitações administrativas, configurações, perfis de acesso |

Academy e pedagogia curricular dividem o violeta (proposta do CTX). A separação vem de **ícone, título e área**: a Academy tem sub-shell próprio com a marca "BF&CO. Academy" e o selo `.pill.nv` "Formação complementar" em toda tela; nenhuma tela curricular mostra dado da Academy e vice-versa (exceto os painéis de Academy na rede e o card "Minha trilha Academy" da Minha jornada, que são atalhos rotulados). Se a reunião de validação achar confuso, a troca é uma linha no CSS (§8, P7).

### 2.2 Situações

| Tom | Ícone | Usos no Class |
|---|---|---|
| `ok` (verde) | `check_circle` | Presente, Entregue, Publicado, Concluído, Pronto, Autorizada, Leitura confirmada |
| `info` (azul) | `schedule` · `sync` | Em revisão, Em atendimento, Agendada, Em andamento, Em análise, No prazo |
| `warn` (âmbar) | `warning` · `pending` | Ausente, Pendente, Atrasada, Revisão (cardápio), Pendente de documento, Atenção (plano), Diário pendente |
| `bad` (vermelho) | `error` | Bloqueado (chamado), Suspensa (rota) — só bloqueio real |
| neutro | `remove` · `inventory` | Rascunho, Planejado, Não iniciado, Arquivado, Ausência justificada, Encerrada |
| `nv` (navy) | `science` · `workspace_premium` | "Demonstração · dados fictícios", "Formação complementar", "Modelo ilustrativo", "Catálogo ilustrativo" |

Regra do DS: estado calmo fica neutro ou em texto simples; selo colorido só para o que pede atenção ou terminou. Nenhum selo sem ícone e texto.

### 2.3 Andamento

`.trk` (barra de segmentos) para progresso de curso e de módulo da Academy, etapas de plano de ação e de solicitação de documento; passos numerados em círculo para o ciclo da atividade (Planejar → Publicar → Acompanhar → Comunicar) e os 13 passos da apresentação. Frequência **não** é andamento: é proporção, desenhada como barra de proporção na escala de navy (DS §5.19.4).

### 2.4 Vocabulário de ícones (Material Symbols Outlined)

Os ícones genéricos seguem a tabela do DS §10.10 (`add`, `edit`, `delete_outline`, `search`, `filter_list`, `download`, `close`, `arrow_back`, `expand_more`, `more_horiz`, `info`, `warning`, `error`, `check_circle`, `schedule`, `history`, `settings`, `group`, `help`). Os do domínio do Class:

| Significado | Ícone | Família |
|---|---|---|
| Rede | `account_balance` | rede |
| Escola, unidade | `school` | rede |
| Turma | `class` | rede |
| Sala, espaço | `meeting_room` | rede / oper. (reserva) |
| Calendário letivo, período | `calendar_month` | rede |
| Plano de ação | `flag` | rede |
| Movimentação de matrícula | `swap_horiz` | rede |
| Estudante | `person` | aluno |
| Responsável, família | `family_restroom` | aluno |
| Matrícula | `how_to_reg` | aluno |
| Autorização | `verified_user` | aluno |
| Diário de classe | `menu_book` | pedag. |
| Chamada, frequência | `fact_check` | pedag. |
| Atividade, tarefa | `assignment` | pedag. |
| Avaliação, nota | `grading` | pedag. |
| Material de apoio | `folder_open` | pedag. |
| Portfólio | `collections_bookmark` | pedag. |
| Academy (curso) | `auto_stories` | pedag. |
| Trilha / linha Academy | `route` | pedag. |
| Aula da Academy | `play_lesson` | pedag. |
| Certificado (modelo) | `workspace_premium` | pedag. |
| Agenda, evento | `event` | com. |
| Comunicado, aviso | `campaign` | com. |
| Mensagem, conversa | `chat` | com. |
| Reunião | `handshake` | com. |
| Notificação | `notifications` | com. (sino) |
| Galeria autorizada | `photo_library` | com. |
| Merenda | `restaurant` | oper. |
| Estoque | `inventory_2` | oper. |
| Transporte | `directions_bus` | oper. |
| Manutenção, chamado | `build` | oper. |
| Patrimônio | `chair` | oper. |
| Biblioteca | `local_library` | oper. |
| Serviços de apoio | `support_agent` | oper. |
| Profissional | `badge` | equipe |
| Documento, solicitação | `description` | equipe |
| Perfis de acesso | `shield_person` | equipe |
| Relatório (simulado) | `bar_chart` | equipe |
| Demonstração | `science` | selo `nv` |
| Reiniciar demonstração | `restart_alt` | — |
| Apresentação | `slideshow` | — |
| Tela cheia | `fullscreen` · `fullscreen_exit` | — |
| White label (marca) | `palette` | — |
| Fixar menu | `push_pin` | — |

Um significado, um ícone, em todas as telas. Ícone novo só entra se for reutilizado e passa por esta tabela.

---

## 3. Inventário de telas

### 3.1 Legendas

**Layout:** D = web/desktop · M = mobile-first (aparece em mockup no desktop e tem versão web) · J = rota-janela (janela no desktop, página no celular).

**Interações da CTX §17:** I1 trocar perfil · I2 selecionar unidade/turma · I3 buscar/filtrar · I4 abrir detalhe/formulário · I5 registrar chamada · I6 publicar atividade · I7 consultar calendário · I8 simular contato · I9 trocar estudante da família · I10 acessar curso · I11 ver certificado · I12 white label · I13 reiniciar demo. (I1, I12 e I13 vivem na faixa de demonstração e valem em toda tela.)

**Componentes** abreviados pelas classes do DS: `ind` = `.ind-band`/`.ind-stat` · `sum` = frase-resumo · `card` · `tab` = tabela · `fc` = `.filter-chip` · `seg` · `tabs` · `pill` · `cti` · `trk` · `hint` = `.hint-card` · `call` = `.callout` · `jan` = janela · `gr` = gráfico navy · `cal` = calendário · `ag` = `.ag-item` · `in` = `.input-field`.

**Tabelas:** L = lidas · E = escritas.

### 3.2 Comum e apresentação

| # | Rota | Tela | Lay. | Prio. | Componentes | Tabelas | Interações |
|---|---|---|---|---|---|---|---|
| C1 | `#/apresentacao/:n` (1–13) | Apresentação em 13 passos | D/M | P0 | `.ap-passo`, `ind`, `gr`, `card`, `cti`, passos numerados | L: agregados (`indicadores_*`, `academy_indicadores`, `contas_responsaveis`) | I1, I12 (passo 11) |
| C2 | `#/demo` | Explorar plataforma (escolha de perfil) | D/M | P0 | `card`, `cti`, `call` "a troca de perfil existe só na demonstração" | L: `usuarios_demo` | I1 |
| C3 | `#/nao-encontrada` | Tela não encontrada | D/M | P0 | `hint` | — | — |
| C4 | `#/_vitrine` (só com `?dev=1`) | Vitrine de componentes e verificação de dados | D | dev | todos | L: todas | — |

### 3.3 Secretaria de Educação (D)

Menu: Visão geral · Escolas · Indicadores · Matrículas · Equipe · Planos de ação · Serviços · Academy na rede · Comunicados · Relatórios · Configurações.

| # | Rota | Tela | Prio. | Componentes | Tabelas | Interações |
|---|---|---|---|---|---|---|
| S1 | `#/secretaria` | Visão geral da rede: `sum` + `ind` (escolas, estudantes, turmas, professores, contas de responsáveis), barras de frequência por escola, tabela de unidades, movimentações, demandas e planos | P0 | `sum`, `ind`, `gr`, `tab`, `card`, `pill` | L: `indicadores_escola`, `contas_responsaveis`, `movimentacoes`, `planos_acao`, `chamados` | I2, I4 |
| S2 | `#/secretaria/escolas` | Escolas: busca, filtros (etapa, turno, situação), capacidade × ocupação | P0 | `in` busca, `fc`, `tab`, barra de proporção, `hint` | L: `escolas`, `indicadores_escola`, `estudantes_por_etapa` | I2, I3 |
| S3 | `#/secretaria/escolas/:id` (J) | Detalhe da unidade + botão "Abrir visão da escola" → `#/gestao?escola=:id` | P0 | `jan` 720, `ind`, `tab`, `call` | L: `escolas`, `indicadores_escola`, `indicadores_escola_mensal` | I2, I4 |
| S4 | `#/secretaria/indicadores` | Indicadores: filtros de período e unidade, evolução mensal de frequência, estudantes por etapa, adesão das famílias, leitura de contexto ("sinal para análise humana") | P0 | `seg`, `fc`, `gr` (barras, linha), `call.info` | L: `indicadores_escola_mensal`, `estudantes_por_etapa`, `contas_responsaveis` | I3 |
| S5 | `#/secretaria/matriculas` | Matrículas e movimentações (matrículas, transferências, remanejamentos, vagas) | P1 | `ind`, `tab`, `fc`, `pill` | L: `movimentacoes`, `indicadores_escola` | I3 |
| S6 | `#/secretaria/equipe` | Alocação de profissionais por escola e função | P1 | `tab`, `fc`, avatar | L: `profissionais`, `lotacoes`, `indicadores_escola` | I3 |
| S7 | `#/secretaria/planos` | Planos de ação: lista, estados, responsável, prazo; janela "Novo plano"; detalhe com etapas | P1 | `tab`, `pill`, `trk`, `jan` | L/E: `planos_acao`, `planos_acao_etapas` | I3, I4 |
| S8 | `#/secretaria/servicos` | Serviços da rede: merenda, transporte, manutenção, materiais (agregado por escola) | P1 | `ind`, `card`, `cti` | L: `cardapios`, `rotas`, `chamados`, `estoque_itens` | I2 |
| S9 | `#/secretaria/academy` | Academy na rede (Academy tela 7): ativos, conclusões, horas por linha e escola, temas mais usados; painel apartado dos resultados escolares | P1 | `call.info` "separado do currículo", `ind`, `gr` | L: `academy_indicadores`, `academy_temas_uso`, `academy_linhas` | I3 |
| S10 | `#/secretaria/comunicados` | Comunicados gerais ou segmentados (unidades, público); janela "Novo comunicado" | P1 | `tab`, `jan`, `in`, `fc` | L/E: `comunicados`, `leituras_comunicado` | I4 |
| S11 | `#/secretaria/relatorios` | Relatórios conceituais: lista de modelos; "Gerar" mostra prévia e toast "Relatório simulado: nenhum documento oficial foi gerado" | P1 | `card`, `hint`, `call.warn` | L: agregados | I4 |
| S12 | `#/secretaria/configuracoes` | Configurações da rede: parâmetros, perfis de acesso (tela-resumo, sem efeito) | P1 | `card`, `tab`, `tgl` desabilitados com rótulo "Demonstração" | L: `parametros_rede`, `perfis_acesso` | — |

### 3.4 Gestão escolar (D)

Menu: Início · Alunos · Turmas · Equipe · Pedagógico · Agenda · Comunicação · Documentos · Merenda · Operações (Transporte, Manutenção, Outros módulos) · Galeria · Configurações. A unidade em uso aparece na topbar (`tb-ctx`).

| # | Rota | Tela | Prio. | Componentes | Tabelas | Interações |
|---|---|---|---|---|---|---|
| G1 | `#/gestao` | Dashboard da escola: `ind` (alunos 428, turmas 18 · 2 turnos, frequência 94,8%, professores), agenda de hoje, pendências, avisos operacionais, atalhos | P0 | `sum`, `ind`, `ag`, `card`, `pill`, `call` | L: `indicadores_escola`, `eventos`, `pendencias_escola`, `aulas`, `chamados`, `cardapios` | I2, I7 |
| G2 | `#/gestao/alunos` | Alunos: busca, filtros por turma e situação, paginação 25/página; janela "Novo aluno" (simulado, validação simples) | P0 | `in`, `fc`, `tab`, `pill`, `jan` 560, `hint` | L/E: `estudantes`, `matriculas`, `turmas` | I3, I4 |
| G3 | `#/gestao/alunos/:id` | Detalhe do aluno, abas: Resumo · Matrícula · Frequência · Registros acadêmicos · Responsáveis (registros restritos com `call` "acesso restrito a profissionais autorizados") | P0 | `tabs`, `card`, `tab`, barra de proporção, `call` | L: `estudantes`, `matriculas`, `frequencias`, `notas`, `vinculos`, `responsaveis`, `registros_pedagogicos` | I4 |
| G4 | `#/gestao/turmas` | Turmas em cards ou tabela (`seg`): série, turno, sala, regente, alunos/capacidade | P0 | `seg`, `card`, `tab`, barra de proporção, `fc` | L: `turmas`, `matriculas`, `salas`, `profissionais` | I2, I3 |
| G5 | `#/gestao/turmas/:id` | Detalhe da turma: lista de chamada, grade de horários, professores por disciplina, situação do diário | P0 | `tabs`, `tab`, grade semanal, `pill` | L: `turmas`, `matriculas`, `horarios`, `turma_disciplinas`, `aulas` | I4 |
| G6 | `#/gestao/pedagogico` | Coordenação pedagógica: períodos, calendário letivo, acompanhamento de diários por turma (atualizado/pendente), avaliações agendadas; nota "Academy fica em área separada" | P0 | `trk` períodos, `tab`, `pill`, `call` | L: `periodos`, `aulas`, `avaliacoes`, `eventos` | I3 |
| G7 | `#/gestao/agenda` | Agenda da escola: semana/mês, filtro por tipo e público, detalhe do evento | P0 | `seg`, `fc`, `cal`, `ag`, `jan` | L: `eventos`, `atividades` | I7 |
| G8 | `#/gestao/comunicacao` | Comunicação: abas Comunicados (com confirmação de leitura) · Atendimento (mensagens e solicitações recebidas, encaminhar) · Reuniões; janela "Novo comunicado" | P0 | `tabs`, `tab`, `pill`, `jan`, `trk` leitura | L/E: `comunicados`, `leituras_comunicado`, `conversas`, `mensagens`, `reunioes` | I4, I8 |
| G9 | `#/gestao/merenda` | Merenda: cardápio semanal com situação (planejado/revisão/publicado), "Publicar" dia em revisão, card de execução e estoque, restrições com acesso restrito | P0 | `tab`, `pill`, `ind`, `card`, `call` | L/E: `cardapios`, `execucao_merenda`, `estoque_itens` | I4 |
| G10 | `#/gestao/equipe` | Profissionais com filtros por função e vínculo | P1 | `fc`, `tab`, avatar | L: `profissionais`, `lotacoes`, `turma_disciplinas` | I3 |
| G11 | `#/gestao/documentos` | Central de solicitações: documentos, justificativas, permissões; mudar situação (simulado) | P1 | `tabs`, `tab`, `pill`, `trk` | L/E: `solicitacoes_documentos`, `justificativas`, `autorizacoes` | I3, I4 |
| G12 | `#/gestao/transporte` | Transporte: rotas, horários, pontos de referência (texto), estudantes atendidos (número), avisos às famílias; sem mapa nem localização individual | P1 | `card`, `tab`, `pill`, `jan` "Novo aviso", `call` | L/E: `rotas`, `avisos_transporte` | I4 |
| G13 | `#/gestao/manutencao` | Manutenção: chamados com prioridade, responsável, prazo, situação, histórico; janela "Novo chamado"; mudar situação | P1 | `fc`, `tab`, `pill`, `jan`, linha do tempo | L/E: `chamados`, `chamados_historico` | I3, I4 |
| G14 | `#/gestao/operacoes` | Outros módulos (mapa de funcionalidades): patrimônio, biblioteca, espaços e reservas, serviços de apoio — listagens representativas com selo "Módulo planejado" | P1 | `card`, `cti`, `tab`, `pill` neutro | L: `patrimonio_itens`, `biblioteca_itens`, `reservas_espacos` | — |
| G15 | `#/gestao/galeria` | Galeria autorizada: álbuns com público e moderação (blocos neutros "imagem ilustrativa", nenhuma foto) | P1 | `card`, `pill`, `call` | L/E: `galeria_albuns` | I4 |
| G16 | `#/gestao/configuracoes` | Configurações da unidade: ano letivo, turnos, salas, parâmetros (tela-resumo) | P1 | `card`, `tab` | L: `escolas`, `salas`, `periodos` | — |

### 3.5 Professor (D, responsivo até 1024)

Menu: Início · Minhas turmas · Diário · Atividades · Avaliações · Materiais · Agenda · Mensagens. Turma em uso no topo (seletor 5º ano A / 5º ano B).

| # | Rota | Tela | Prio. | Componentes | Tabelas | Interações |
|---|---|---|---|---|---|---|
| P1 | `#/professor` | Meu dia: próximas aulas de hoje, turmas, agenda, tarefas e pendências (diário de hoje pendente) | P0 | `sum`, `ag`, `card`, `pill`, `ind` | L: `horarios`, `aulas`, `eventos`, `entregas`, `notificacoes` | I2, I7 |
| P2 | `#/professor/turmas` | Minhas turmas e disciplinas oficiais (cards) → diário, atividades | P0 | `card`, `cti`, barra de proporção | L: `turma_disciplinas`, `turmas`, `matriculas` | I2 |
| P3 | `#/professor/diario?turma=` | Diário de classe: aula do dia (disciplina, conteúdo, observação), chamada (`.chamada`), "Marcar todos presentes", **Salvar diário** (único primário); depois de salvo, selo "Diário salvo na demonstração" | P0 | `.chamada`, `seg`, `pill`, `in`, `call` | L/E: `aulas`, `frequencias` | I2, I5 |
| P4 | `#/professor/atividades` | Atividades da turma: lista com situação e entregas; janela **Nova atividade** (turma, disciplina oficial da turma, tipo, título, descrição, prazo, anexo fictício, visibilidade); detalhe (J) com entregas e devolutiva | P0 | `tab`, `pill`, `jan` 560, `in`, `trk` entregas, passos do ciclo | L/E: `atividades`, `entregas`, `eventos`, `notificacoes` | I4, I6 |
| P5 | `#/professor/agenda` | Agenda semanal/mensal das turmas (provas, entregas, eventos, reuniões); a atividade nova aparece no prazo | P0 | `seg`, `cal`, `ag`, `jan` | L: `eventos`, `atividades`, `reunioes` | I7 |
| P6 | `#/professor/mensagens` | Mensagens institucionais com responsáveis e com estudantes das próprias turmas (abas Responsáveis · Estudantes): lista, conversa com contexto (estudante, turma), responder (simulado), solicitar reunião aos responsáveis | P0 | lista + conversa, `in`, `call` "canal institucional, com registro" | L/E: `conversas`, `mensagens`, `reunioes` | I8 |
| P7 | `#/professor/avaliacoes` | Avaliações e notas ilustrativas: registrar nota, publicar à família | P1 | `tab`, `in` numérico, `pill`, `tgl` | L/E: `avaliacoes`, `notas` | I4 |
| P8 | `#/professor/materiais` | Materiais de apoio (texto, PDF, vídeo, link autorizado — todos fictícios); janela "Novo material" | P1 | `card`, `cti`, `jan` | L/E: `materiais` | I4 |

### 3.6 Família (M, com versão web)

Abas: **Início · Agenda · Mensagens · Mais**. Topo: marca institucional, seletor de estudante (Estudante 01 · 5º ano A · E. M. Horizonte / Estudante EM 01 · 2ª série EM · E. M. Mirante), sino.

| # | Rota | Tela | Prio. | Componentes | Tabelas | Interações |
|---|---|---|---|---|---|---|
| F1 | `#/familia` | Início: estudante selecionado, próximos compromissos (inclui a atividade publicada), comunicados, frequência do período, merenda de hoje, atalhos | P0 | `.mtop`, `card`, `ag`, barra de proporção, `cti` | L: `q.agendaFamilia`, `q.frequenciaEstudante`, `comunicados`, `cardapios` | I7, I9 |
| F2 | `#/familia/agenda` | Agenda diária/semanal/mensal com filtro (provas, entregas, eventos, reuniões) | P0 | `seg`, `fc`, `ag`, `hint` | L: `q.agendaFamilia` | I7, I9 |
| F3 | `#/familia/agenda/:id` (J) | Detalhe do compromisso ou atividade (instruções, prazo, disciplina, professor, anexo fictício); "Falar com o professor" | P0 | `jan`/página, `cti`, `pill` | L: `eventos`, `atividades` | I4, I7 |
| F4 | `#/familia/mensagens` | Canais da escola: Professor(a), Coordenação, Secretaria escolar, Comunicados (mural com confirmação de leitura) | P0 | lista, `pill`, `seg` | L/E: `conversas`, `comunicados`, `leituras_comunicado` | I8 |
| F5 | `#/familia/mensagens/:id` (J) | Conversa: histórico e envio simulado ("Mensagem registrada na demonstração. Nada foi enviado.") | P0 | bolhas, `in`, `call` | L/E: `mensagens` | I8 |
| F6 | `#/familia/boletim` | Boletim e frequência do estudante selecionado (somente dados publicados) | P0 | `seg` períodos, `tab` compacta, barra de proporção, `pill` | L: `q.boletim`, `q.frequenciaEstudante` | I9 |
| F7 | `#/familia/merenda` | Cardápio do dia e da semana (só dias publicados; "Em revisão pela escola" nos demais) | P0 | `seg`, `card`, `pill` | L: `q.cardapioSemana` | I9 |
| F8 | `#/familia/mais` | Mais: boletim, frequência, merenda, documentos, solicitações, galeria, transporte, Academy, configurações | P0 | lista com `cti` | — | — |
| F9 | `#/familia/academy` | Progresso Academy do estudante (se `pode_ver_academy`), com `call` "Formação complementar: não altera notas nem frequência" | P1 | `trk`, `card`, `pill.nv` | L: `academy_matriculas`, `q.progressoCurso` | I9 |
| F10 | `#/familia/transporte` | Transporte: rota, horários, pontos de referência, avisos; sem mapa e sem localização | P1 | `card`, `pill`, `call` | L: `rotas`, `avisos_transporte` | I9 |
| F11 | `#/familia/documentos` | Solicitações de documentos e justificativas de ausência (nova solicitação simulada; acompanhamento) | P1 | `card`, `trk`, `jan`, `in` | L/E: `solicitacoes_documentos`, `justificativas` | I4 |
| F12 | `#/familia/autorizacoes` | Autorizações e confirmações de participação | P1 | `card`, `pill`, botões Autorizar/Não autorizar | L/E: `autorizacoes` | I4 |
| F13 | `#/familia/galeria` | Galeria autorizada (blocos neutros, sem fotos reais) | P1 | `card`, `call` | L: `galeria_albuns` | — |
| F14 | `#/familia/configuracoes` | Preferências de notificação e canais alternativos de atendimento | P1 | `tgl`, `call` | L/E: `preferencias_notificacao` | — |

### 3.7 Estudante (M, com versão web)

Abas: **Início · Agenda · Mensagens · Mais**. A persona (Estudante 01, 5º ano, linha Kids · Estudante EM 01, 2ª série EM, linha Future) se escolhe na faixa de demonstração. Densidade e linguagem mudam com a persona (Kids: menos itens, textos mais curtos, botões maiores).

| # | Rota | Tela | Prio. | Componentes | Tabelas | Interações |
|---|---|---|---|---|---|---|
| E1 | `#/estudante` | Minha jornada: próxima atividade, atividades próximas, avisos, materiais novos, card "Minha trilha Academy" (atalho rotulado "Formação complementar") | P0 | `.mtop`, `card`, `ag`, `trk` | L: `q.atividadesEstudante`, `comunicados`, `materiais`, `q.progressoCurso` | — |
| E2 | `#/estudante/atividades` | Atividades com prazo e situação da própria entrega (sem comparação com colegas) | P0 | `fc`, `card`, `pill` | L: `q.atividadesEstudante` | I3 |
| E3 | `#/estudante/atividades/:id` (J) | Detalhe da atividade (a mesma publicada pelo professor), "Marcar como entregue" (simulado) | P0 | `jan`/página, `pill`, `call` | L/E: `atividades`, `entregas` | I4, I6 (ponta) |
| E4 | `#/estudante/agenda` | Agenda de aulas e atividades | P0 | `seg`, `ag` | L: `q.agendaTurma`, `horarios` | I7 |
| E5 | `#/estudante/mensagens` | Avisos da turma e da escola + **Falar com o professor**: o estudante escreve só aos professores das próprias disciplinas (nunca a outros adultos nem a outros estudantes); conversa institucional, com registro, que a coordenação pode acompanhar e o responsável pode consultar | P0 | lista, conversa, `in`, `call.info` "Conversa com registro, acompanhada pela escola" | L/E: `comunicados`, `conversas` (`estudante_professor`), `mensagens` | I8 |
| E6 | `#/estudante/mais` | Mais: disciplinas, materiais, avaliações, portfólio, Academy | P0 | lista com `cti` | — | — |
| E7 | `#/estudante/materiais` | Materiais e biblioteca digital autorizados | P1 | `card`, `fc` | L: `materiais`, `biblioteca_itens` | I3 |
| E8 | `#/estudante/avaliacoes` | Notas e devolutivas liberadas (só as próprias) | P1 | `tab` compacta, `pill` | L: `q.boletim` | — |
| E9 | `#/estudante/disciplinas` | Disciplinas e grade existente | P1 | grade semanal, `cti` | L: `horarios`, `turma_disciplinas` | — |
| E10 | `#/estudante/portfolio` | Portfólio privado (atividades e projetos próprios) | P1 | `card`, `call` "privado" | L: `portfolio_itens` | — |

### 3.8 BF&CO. Academy (M/D, área separada)

Sub-shell próprio: cabeçalho "BF&CO. Academy" (símbolo + wordmark Tinos), selo `.pill.nv` "Formação complementar", saída "Voltar ao Class". No celular, a barra inferior vira **Início · Catálogo · Minha formação · Mais** (Mais leva a Certificados e "Voltar ao Class") **[suposição]**. No desktop, sidebar com os mesmos itens.

| # | Rota | Tela | Prio. | Componentes | Tabelas | Interações |
|---|---|---|---|---|---|---|
| A1 | `#/academy` | Home: proposta de valor, linhas Kids/Junior/Future (Professional citada como oferta à parte, sem link para menores), "Continuar aprendendo", destaques do catálogo, `call` "Catálogo ilustrativo; não altera notas, frequência ou histórico" | P0 | `card`, `cti`, `trk`, `call` | L: `academy_linhas`, `academy_cursos`, `academy_matriculas` | I10 |
| A2 | `#/academy/catalogo` | Catálogo com filtros por linha/faixa etária e tema; no modo Estudante, só a linha da persona (com aviso "Mostrando cursos da linha Future, adequada à sua etapa") | P0 | `fc`, `card`, `pill`, `hint` | L: `academy_cursos`, `academy_linhas` | I3, I10 |
| A3 | `#/academy/curso/:id` | Detalhe: objetivos, módulos, duração ilustrativa, critérios de conclusão, "Iniciar curso"/"Continuar" | P0 | `card`, lista de módulos, `trk`, `pill` | L/E: `academy_cursos`, `academy_modulos`, `academy_aulas`, `academy_matriculas` | I10 |
| A4 | `#/academy/curso/:id/aula/:aulaId` | Ambiente de aula: cabeçalho do curso, menu lateral de módulos (no celular, lista recolhível), área de "vídeo ilustrativo" (quadro navy com legenda "Vídeo ilustrativo produzido para a demonstração", sem vídeo de terceiros), texto, uma questão simples, **Concluir etapa** | P0 | `trk`, `seg`, `in`, `call`, `pill` | L/E: `academy_aulas`, `academy_progresso` | I10 |
| A5 | `#/academy/minha-formacao` | Minha formação: cursos em andamento e concluídos, projetos, progresso por módulo | P0 | `trk`, `card`, `pill` | L: `academy_matriculas`, `q.progressoCurso`, `portfolio_itens` | I10 |
| A6 | `#/academy/certificados` | Certificados elegíveis (cards) | P0 | `card`, `pill.nv` "Modelo ilustrativo" | L: `academy_certificados` | I11 |
| A7 | `#/academy/certificados/:id` (J, 880) | Documento `.cert` "MODELO ILUSTRATIVO — SEM VALIDADE", estudante fictício, curso livre, carga horária ilustrativa, data, emissor BF&CO. Academy, campo de código "EXEMPLO-0000", área de QR tracejada sem QR | P0 | `.cert`, `jan` | L: `academy_certificados`, `academy_cursos` | I11 |

A visão de rede/operação da Academy (CTX §12.4 tela 7) é a S9.

### 3.9 Contagem

| Grupo | Telas | P0 | P1 | Layout |
|---|---:|---:|---:|---|
| Comum e apresentação (C1–C3; C4 é dev) | 3 (+13 passos) | 3 | 0 | D/M |
| Secretaria | 12 | 4 | 8 | D |
| Gestão escolar | 16 | 9 | 7 | D |
| Professor | 8 | 6 | 2 | D |
| Família | 14 | 8 | 6 | M |
| Estudante | 10 | 6 | 4 | M |
| Academy | 7 | 7 | 0 | M/D |
| **Total** | **70** | **43** | **27** | 39 web/desktop · 31 mobile-first com versão web |


### 3.10 Inclusão e acessibilidade (CTX §22; E11a/E11b)

O painel "Acessibilidade" (§1.18) não é tela: é popover/página cheia disponível em todos os perfis. As telas novas:

| # | Rota | Tela | Prio. | Etapa | Tabelas | Interações |
|---|---|---|---|---|---|---|
| E11 | `#/estudante/rotina` | Minha rotina: o dia em pictogramas a partir da grade da turma, "agora" e "depois", mudanças antecipadas dos próximos dias, "Ouvir" | P1 | E11a | L: `horarios`, `mudancas_rotina`, `preferencias_acessibilidade` | — |
| E12 | `#/estudante/comunicar` | Cartões de comunicação: grade de cartões grandes; tocar amplia em tela cheia e lê em voz alta; não envia mensagem | P1 | E11a | L: `cartoes_comunicacao` | — |
| S13 | `#/secretaria/inclusao` | Educação inclusiva na rede: estudantes atendidos pelo AEE por escola e por tipo de apoio, salas de recursos, profissionais de apoio, intérpretes, transporte adaptado, acessibilidade física (tem / falta); só agregados, ordem alfabética | P1 | E11b | L: `indicadores_inclusao_escola` | I3 |
| G17 | `#/gestao/inclusao` | Inclusão na escola (acesso restrito): estudantes com plano de apoio e situação do PEI, agenda do AEE, profissionais de apoio | P1 | E11b | L: `peis`, `atendimentos_aee`, `profissionais` | I3, I4 |
| G18 | `#/gestao/inclusao/pei/:id` (J, 880) | PEI: apoios, metas com evolução, adaptações, participação da família, próxima revisão; "Registrar evolução" | P1 | E11b | L/E: `peis`, `pei_metas`, `pei_registros`, `apoios_estudante` | I4 |
| P9 | `#/professor/apoios` | Apoios da turma: orientações práticas dos estudantes da turma em uso que têm plano de apoio, metas do PEI com "Registrar evolução"; nada de diagnóstico | P1 | E11b | L/E: `apoios_estudante`, `pei_metas`, `pei_registros` | I4 |
| F15 | `#/familia/plano-de-apoio` | Plano de apoio do estudante selecionado (só se houver PEI): metas em linguagem simples, evolução registrada pela escola, próxima revisão | P1 | E11b | L: `peis`, `pei_metas`, `pei_registros` | — |
| F16 | `#/familia/diario` | Diário casa–escola: registros dos dois lados (noite, alimentação, como foi o dia) com pictogramas e texto curto; "Novo registro" | P1 | E11b | L/E: `diario_casa_escola` | I4 |

Telas existentes que mudam: P4 (janela de atividade ganha "Versão adaptada": estudante da turma com plano de apoio + adaptações + texto adaptado), P7 (avaliação mostra adaptação indicada para quem tem: tempo extra, ledor, enunciado em áudio, só na janela do professor), E3/F3 (o estudante da versão adaptada e sua família veem a versão adaptada, com "Ouvir"), F4/F5 e comunicados (linguagem simples e quadro de Libras pela preferência), F14 (seção "Acessibilidade" com as mesmas chaves do painel), G1 e G5 (atalho para a inclusão, sem nomes no dashboard), faixa de demonstração (personas Estudante 02 e Responsável 02), apresentação (passo "Inclusão e acessibilidade", total 14 passos).

Contagem depois da E11: 79 telas (71 + 8).

---

## 4. Mapa de navegação

```mermaid
flowchart LR
  AP["Apresentação 1–13"] -->|Explorar plataforma| DEMO["Escolha de perfil"]
  AP -->|atalhos por passo| S1
  AP --> G1
  AP --> P3
  AP --> F1
  AP --> E1
  AP --> A1
  DEMO --> S1 & G1 & P1 & F1 & E1

  subgraph SEC["Secretaria"]
    S1["Visão geral"] --> S2["Escolas"] --> S3["Detalhe da unidade"]
    S1 --> S4["Indicadores"]
    S1 --> S7["Planos de ação"]
    S1 --> S9["Academy na rede"]
  end
  S3 -->|Abrir visão da escola| G1

  subgraph GES["Gestão escolar"]
    G1["Dashboard"] --> G2["Alunos"] --> G3["Detalhe do aluno"]
    G1 --> G4["Turmas"] --> G5["Detalhe da turma"]
    G1 --> G6["Pedagógico"]
    G1 --> G7["Agenda"]
    G1 --> G8["Comunicação"]
    G1 --> G9["Merenda"]
  end
  G5 -->|aluno| G3

  subgraph PRO["Professor"]
    P1["Meu dia"] --> P2["Minhas turmas"] --> P3["Diário"]
    P2 --> P4["Atividades"]
    P4 -->|Nova atividade| PUB(("atividade publicada"))
    P1 --> P5["Agenda"]
    P1 --> P6["Mensagens"]
  end

  PUB -.->|eventos + notificações| F2
  PUB -.-> E2
  PUB -.-> P5
  PUB -.->|toast: Ver como Família| F2

  subgraph FAM["Família (celular)"]
    F1["Início"] --> F2["Agenda"] --> F3["Detalhe da atividade"]
    F1 --> F4["Mensagens"] --> F5["Conversa"]
    F1 --> F6["Boletim e frequência"]
    F1 --> F7["Merenda"]
    F3 -->|Falar com o professor| F5
  end
  F5 -.->|mensagem simulada| P6
  G9 -.->|cardápio publicado| F7
  P3 -.->|chamada salva| F6

  subgraph EST["Estudante"]
    E1["Minha jornada"] --> E2["Atividades"] --> E3["Detalhe"]
    E1 --> E4["Agenda"]
    E1 -->|Minha trilha Academy| A1
  end

  subgraph ACA["BF&CO. Academy"]
    A1["Home"] --> A2["Catálogo"] --> A3["Curso"] --> A4["Aula"]
    A4 -->|Concluir etapa| A5["Minha formação"]
    A5 --> A6["Certificados"] --> A7["Modelo ilustrativo"]
  end
  A4 -.->|progresso agregado| S9
```

Ligações que a demonstração **precisa** mostrar (fluxo do CLAUDE.md):

1. Professor seleciona turma → Diário → marca presença → **Salvar diário** → toast "Diário salvo na demonstração".
2. Professor → Atividades → **Nova atividade** (Matemática, disciplina existente da turma) → **Publicar** → toast "Atividade publicada na demonstração" com a ação "Ver como Família".
3. Família (Responsável 01, Estudante 01) → Agenda: a atividade aparece no dia do prazo, com selo "Nova"; o sino mostra a notificação.
4. Estudante (Estudante 01) → Atividades: a mesma atividade, mesmo título e prazo.
5. Estudante (persona Estudante EM 01) → Academy → Princípios de tecnologia → Aula → **Concluir etapa** → progresso vai a 100% → Certificados → modelo ilustrativo.
6. **Reiniciar demonstração** → a atividade some, o diário volta a pendente, o progresso volta a 89%.

---

## 5. Dataset fictício

### 5.1 Cenário (CTX §13.1)

| Indicador | Valor | Onde está |
|---|---:|---|
| Escolas | 8 | `escolas` |
| Estudantes com matrícula ativa | 3.420 | soma de `indicadores_escola.estudantes` |
| Turmas | 142 | soma de `indicadores_escola.turmas` |
| Professores | 186 | soma de `indicadores_escola.professores` |
| Contas de responsáveis vinculadas | 2.860 | soma de `contas_responsaveis.vinculadas` |
| Contas que acessaram no período | 2.031 (71,0%) | soma de `contas_responsaveis.acessaram_periodo` |
| Estudantes ativos na Academy | 640 (18,7% ≈ 19%) | soma de `academy_indicadores.estudantes_ativos` |
| Conclusões de cursos Academy | 286 | soma de `academy_indicadores.conclusoes` |
| Horas de aprendizagem na Academy | 4.820 h | soma de `academy_indicadores.horas` |

Ativos, conclusões, horas e contas **nunca** são somados entre si nem apresentados como pessoas únicas (CTX §13.2).

### 5.2 Escolas (à mão; nomes fictícios, Horizonte/Caminhos/Ipê vêm do PDF)

| id | Escola | Etapas | Turnos | Estudantes | Turmas | Prof. | Capacidade | Freq. período |
|---|---|---|---|---:|---:|---:|---:|---:|
| `hz` | E. M. Horizonte | EF 1º–9º | manhã, tarde | 428 | 18 | 24 | 480 | 94,8% |
| `cm` | E. M. Caminhos | EF anos iniciais | manhã, tarde | 512 | 21 | 27 | 560 | 93,9% |
| `ip` | E. M. Ipê | EF anos finais | manhã, tarde | 466 | 19 | 26 | 500 | 95,6% |
| `au` | E. M. Aurora | EI + EF anos iniciais | manhã, tarde | 318 | 14 | 18 | 360 | 92,7% |
| `jt` | E. M. Jatobá | EF 1º–9º | manhã, tarde | 604 | 25 | 32 | 640 | 94,1% |
| `pv` | E. M. Primavera | EF anos iniciais | manhã | 236 | 10 | 13 | 280 | 96,2% |
| `nc` | E. M. Nascente (rural) | EF anos iniciais | manhã | 148 | 7 | 9 | 180 | 91,8% |
| `mr` | E. M. Mirante | EF anos finais + EM | manhã, tarde, noite | 708 | 28 | 37 | 760 | 93,4% |
| | **Total** | | | **3.420** | **142** | **186** | **3.760** | **94,1%** (ponderada, calculada) |

A E. M. Mirante oferece ensino médio (decisão do dono, §8, P5), o que dá lugar ao estudante da Academy Future que o CTX §13.1 pede. As frequências do período são valores do seed; a da rede é sempre calculada (`q.totaisRede`), nunca escrita.

Distribuição de `contas_responsaveis` e `academy_indicadores` por escola: à mão na etapa E1, proporcional ao número de estudantes, com as somas da §5.1 conferidas por `db/verificar.js`. A Academy na rede só conta estudantes com idade de oferta escolar (Kids, Junior, Future).

### 5.3 E. M. Horizonte em detalhe

- **18 turmas:** 1º ao 9º ano, turma A de manhã e B à tarde, 9 salas compartilhadas entre os turnos. Estudantes por turma: 1ºA 22, 1ºB 21, 2ºA 23, 2ºB 22, 3ºA 24, 3ºB 23, 4ºA 24, 4ºB 23, **5ºA 24**, 5ºB 23, 6ºA 25, 6ºB 24, 7ºA 25, 7ºB 24, 8ºA 25, 8ºB 24, 9ºA 26, 9ºB 26 = **428**. Capacidade: 26 por turma do 1º ao 5º, 27 do 6º ao 8º, 29 no 9º = **480**.
- **24 profissionais docentes:** 10 regentes dos anos iniciais (1º–5º, um por turma, exceto 5º A e 5º B, que têm o mesmo regente) — **Professor(a) 01 é regente do 5º ano A (manhã) e do 5º ano B (tarde)** — e especialistas de Arte, Educação Física, Inglês e das disciplinas dos anos finais. Mais Direção 01, Coordenação 01, Secretaria escolar 01, Nutricionista 01 (rede).
- **Disciplinas oficiais** (já definidas pela rede; a BF&CO. não as escolhe): Língua Portuguesa, Matemática, Ciências, História, Geografia, Arte, Educação Física, Língua Inglesa.
- **Estudantes:** "Estudante 01" a "Estudante 24" no 5º ano A (preserva os nomes do CTX e do PDF); os demais numerados de 25 a 428 na ordem 5ºB, 1ºA, 1ºB … 9ºB. Data de nascimento derivada da série (5º ano → 10 anos). Estudante 01 tem 10 anos → linha **Kids**.
- **Responsáveis:** "Responsável NN" para cada "Estudante NN" (gerado). **Responsável 01** tem dois vínculos autorizados: Estudante 01 (5º ano A, Horizonte) e **Estudante EM 01** (2ª série do EM, E. M. Mirante, 16 anos, linha **Future**). Assim a troca de estudante mostra unidades diferentes sem misturar dados (CTX §4, §8).
- **Agenda da semana (14–18/09/2026), à mão:** seg 14 08:00 Reunião pedagógica (equipe) · seg 14 10:00 Atividade de leitura (5º A, Português) · seg 14 14:00 Atendimento às famílias · qua 16 Entrega: Lista de frações (5º A, Matemática) · qui 17 08:00 Reunião de planejamento (equipe) · sex 18 09:00 Mostra de projetos da escola (famílias). Próximas semanas: ter 22/09 Avaliação de Ciências (5º A) · sex 02/10 Encerramento do 3º bimestre · seg 05/10 Conselho de classe · seg 12/10 Feriado.
- **Atividades seed (5º A):** 6 publicadas (Português, Matemática, Ciências, História, Geografia, Arte) com entregas geradas (maioria entregue, algumas pendentes ou em revisão; Estudante 01 com uma pendente), 1 rascunho, 1 agendada.
- **Pendências do dashboard:** Documentos 6, Justificativas 3 (à mão), Diários pendentes = calculado de `aulas` (hoje começa em 2: 5º A e 5º B; salvar o diário do 5º A baixa para 1).
- **Merenda:** semana 14–18/09 (seg–qua publicado, qui revisão, sex planejado) e semana anterior toda publicada; cardápios genéricos do PDF ("Arroz, feijão, frango e legumes"…), marcados "Cardápio ilustrativo".
- **Mensagens seed:** Responsável 01 ↔ Professor(a) 01 ("Dúvida sobre a atividade de leitura"), Responsável 01 ↔ Coordenação 01 ("Solicitação de reunião"), Responsável 01 ↔ Secretaria escolar 01 ("Declaração de matrícula"), mural com 3 comunicados (1 pede confirmação).
- **Manutenção:** 8 chamados (2 abertos, 3 em atendimento, 2 concluídos, 1 bloqueado aguardando material). **Transporte:** 3 rotas com pontos de referência em texto e número de estudantes atendidos.

### 5.4 Gerado por função determinística × escrito à mão

| Gerado (`BFCO.aleatorio` com semente fixa `20260914`) | À mão |
|---|---|
| estudantes, matrículas, responsáveis e vínculos da Horizonte | rede, escolas, indicadores por escola, contas de responsáveis, movimentações, planos de ação |
| grade horária do 5º A e 5º B | turmas, salas, disciplinas, profissionais e lotações |
| aulas do 3º bimestre do 5º A e 5º B, de 27/07 até hoje (14/09) | eventos, comunicados, conversas, mensagens, notificações iniciais |
| frequências (≈95% de presença, ausências espalhadas; Estudante 01 com 2 ausências no bimestre, 1 justificada) | atividades seed e seus textos; avaliações |
| entregas das atividades seed e notas do 5º A (1º e 2º bimestres publicados, 3º parcial) | cardápios, estoque, rotas, chamados, patrimônio, biblioteca, galeria |
| `indicadores_escola_mensal` (variação de ±1,5 ponto em torno da frequência do período, média igual a ela) | Academy inteira: linhas, cursos, módulos, aulas (conteúdo escrito para o demo), matrículas, certificado, indicadores |
| execução da merenda de setembro (até hoje) | personas da demonstração (`usuarios_demo`) |

A chamada de **hoje** (14/09) nasce sem registro: o professor vê todos sugeridos como "Presente" e só grava ao salvar. Isso torna o passo "marcar presença → salvar" visível.

### 5.5 Academy (à mão; catálogo ilustrativo, CTX §12.2)

| Linha | Cursos (online, ilustrativos) |
|---|---|
| Kids (6–10) | Lógica e sequências · Criatividade digital · Escolhas conscientes no dia a dia |
| Junior (11–14) | Pensamento computacional · Cidadania digital · Organização de projetos |
| Future (15–17) | Cursos preparatórios online (temas definidos pelo dono): **Princípios de tecnologia** (12 h ilustrativas, 3 módulos, 9 etapas; é o curso do fluxo da demonstração; nome definido pelo cliente na E7, id `acd-fundtec` mantido) · IA básica e uso responsável · Administração e processos · Educação financeira · Fundamentos de gestão · Comunicação e carreira · Marketing e CRM introdutórios |
| Professional (adultos) | citada só como oferta independente, sem cursos no catálogo do estudante |

Nada de kit, robótica física, aula presencial, diploma técnico ou curso "já existente". Kids usa simulação na tela (ex.: ordenar blocos de instrução numa sequência).

Matrículas seed:

- Estudante EM 01: **Princípios de tecnologia** com 8 de 9 etapas concluídas (89%; falta "Concluir etapa" na última) · **Comunicação e carreira** concluído, com modelo de certificado disponível · IA básica e uso responsável com 40%.
- Estudante 01: **Lógica e sequências** (Kids) com 50%.

Conteúdo escrito para o demo: as 9 etapas de Princípios de tecnologia (texto curto + uma questão de múltipla escolha em 3 delas) e 4 etapas de Lógica e sequências. Os demais cursos só têm título, resumo, objetivos e módulos.


### 5.6 Inclusão (à mão; CTX §22.6; E11a/E11b)

- **Estudante 02** (`est-002`, 5º ano A, E. M. Horizonte): `necessita_apoio: true`; preferências de acessibilidade com modo calmo e rotina visual ligados; PEI vigente do 3º bimestre com 3 metas (comunicação, autonomia na rotina, leitura) e 2–3 registros de evolução cada; apoios práticos ("avisar antes de mudar de atividade", "fone de proteção auditiva disponível", "enunciado curto com pictogramas", "pausa combinada com sinal"); AEE 2 vezes por semana no contraturno com o Professor(a) AEE 01 na sala de recursos multifuncionais; diário casa–escola com ~6 registros da semana anterior.
- **Responsável 02** (`resp-002`): preferências Libras e linguagem simples ligadas; vira persona da Família na faixa de demonstração.
- **Outros estudantes com `necessita_apoio`** na Horizonte: aparecem em G17 com PEI "em elaboração" ou "vigente" sem detalhe ("não detalhado na demonstração"); sem apoios nem metas.
- **Equipe nova da Horizonte:** Professor(a) AEE 01 (`funcao` `professor_aee`) e Profissional de apoio 01 (`funcao` `apoio_escolar`); sala `hz-srm` "Sala de recursos multifuncionais".
- **Agregados da rede** (`indicadores_inclusao_escola`, uma linha por escola): na Horizonte, estudantes com plano de apoio = contagem de `necessita_apoio` dos dados (`verificar.js` confere); nas demais, números fictícios plausíveis em torno de 4% das matrículas, somando no total da rede; salas de recursos, profissionais de apoio, intérpretes, vagas de transporte adaptado e itens de acessibilidade física (tem / falta), com pelo menos uma escola com falta em cada item para a tela mostrar o que falta.
- **Cartões de comunicação:** 12 cartões genéricos (quero água, banheiro, preciso de pausa, estou com dor, sim, não, ajuda, terminei, não entendi, quero brincar, estou cansado(a), barulho demais).
- **Mudanças de rotina:** 3 na semana da demonstração para o 5º A (troca de horário de Educação Física, passeio, professor substituto), com pictograma e texto curto.
- **Atividade e comunicado:** pelo menos um comunicado da Horizonte e uma atividade publicada do 5º A com `texto_simples` preenchido; nenhuma atividade seed com versão adaptada (o professor cria na demonstração).

---

## 6. Etapas de execução

Ajuste em relação à sequência sugerida: a fundação foi dividida em duas sessões (E0 visual, E1 dados e navegação), porque o seed com geradores e verificações é grande demais para dividir sessão com o `design-system.css`; e a etapa de P1 foi dividida em duas (E9a rede/escola, E9b professor/família/estudante). Total: **12 etapas** (E0–E8, E9a, E9b, E10).

Toda etapa termina com: roteiro de teste executado (navegador automatizado se houver; senão, listado para o dono), `ferramentas/conferir.sh` sem erro (a partir da E0), resumo do que foi feito e um commit pequeno e descritivo (`feat: …`, `fix: …`, `docs: …`) direto na branch `staging`, terminado com a linha `Co-Authored-By` exigida pela ferramenta, se houver, e envio (`git push origin staging`). Decisão do dono: sem branch por etapa.

Checklist DS §11.4 abreviado como **K1–K11** (na ordem do DS): K1 sem literal de cor/raio/sombra fora do `:root` · K2 raio 0 só onde colado/recortado · K3 um `.btn-primary` por vista · K4 selo com ícone e texto · K5 cor de família só em quadrado e selo · K6 `aria-label` em botão só de ícone, `aria-hidden` em ícone decorativo · K7 foco visível · K8 Tinos em título, Plex Sans na interface, Plex Mono em código · K9 sem gradiente/ilustração, sombra só para camada · K10 dado do usuário por `escapeHtml`/`textContent` · K11 `prefers-reduced-motion`.

### E0 — Fundação visual

- **Objetivo:** estrutura de pastas, fontes locais, `design-system.css` completo, marca, favicon, `escape.js`, `dom.js`, `conferir.sh` e um `index.html` que mostra a vitrine de componentes estáticos.
- **Criar:** `index.html`, `assets/fonts/*` (woff2 + licenças OFL/Apache), `css/fonts.css`, `css/design-system.css`, `css/shell.css` (vazio comentado), `css/telas.css` (vazio comentado), `js/core/ns.js`, `js/core/escape.js`, `js/core/dom.js`, `ferramentas/conferir.sh`, `README.md` (como abrir: duplo clique em `index.html`).
- **Alterar:** `CLAUDE.md`, só a seção "Stack e estrutura", para refletir os arquivos deste plano (`css/design-system.css` no lugar de `tokens.css`/`components.css`; `js/db/*` no lugar de `js/data.js`) — e somente se o dono não tiver dito o contrário (§8, P2).
- **Não tocar:** `documentacao/*` (exceto se o dono pedir), `.github/`.
- **Dependências:** nenhuma.
- **Conteúdo do `design-system.css`:** `:root` com todos os tokens da DS §10.2 (raios, sombras, superfícies, texto, ação, navy, situação com `-bg`/`-border`, família `--cat-*` com `-bg`, espaços, medidas, fontes) + `--brand-sidebar-bg`, `--brand-sidebar-font`, `--brand-sidebar-muted`, `--brand-primary-text`, `--brand-chart-color` e a escala de gráfico §5.19.4 (`--chart-1`…`--chart-6`) + bloco "Tokens do Class" (§1.17); regra global de `:focus-visible`; `.mat`/`.matf` (DS §10.10); classes da fundação: `.btn-primary`, `.btn-secondary`, `.btn-icon`, `.btn-danger`, `.card` (+ cabeçalho/título), `.pill` (`.ok .info .warn .bad .nv`, `.sm`), `.cti` (`.sm`, `.big`, `.c-rede .c-aluno .c-pedag .c-com .c-oper .c-equipe`, `.ok .warn .bad .info .nv`), `.callout` (`.info .ok .warn .danger`), `.input-field` (+ rótulo, erro), `.filter-chip`, `.seg`, `.tabs`/`.tab`, `.tgl`, `.modal-card` e janela (`.win`), `.hint-card`, `.trk`, `.ind-band`/`.ind-stat`/`.ind-ic`/`.ind-k`/`.ind-v`/`.ind-d`, `.sum-eyebrow`/`.sum-sentence`, `.np-pop`, `.toast`, `.lnk`, `.mono-av`, `.skel`, tabela (`.tbl`); `@media (prefers-reduced-motion: reduce)`.
- **Fontes:** baixar Tinos (400, 700, 400 itálico), IBM Plex Sans (300, 400, 500, 600, 700, 400 itálico), IBM Plex Mono (400, 500) e Material Symbols Outlined (variável) em woff2; `@font-face` com `font-display: swap` e pilha de fallback (`Georgia, 'Times New Roman', serif` / `system-ui, 'Segoe UI', Roboto, sans-serif` / `'Courier New', monospace`). Se não houver acesso à rede, parar e pedir os arquivos ao dono (§8, P3).
- **Marca:** os arquivos oficiais já estão em `assets/brand/` (§8, P4) e não devem ser editados. `bfco-monograma.svg` (letras brancas e quadrado `#0A43D6`) vai no trilho da sidebar (DS §6.4). `favicon.svg` é o favicon. `bfco-logo-navy.png` (fundo claro), `bfco-logo-branco.png` (fundo navy) e `bfco-logo-preto.png` são a assinatura institucional "BF&CO." para a apresentação (abertura e encerramento "BF&CO. — Estrutura para evoluir."); têm 200×50px, então use no máximo nessa largura para não ficar borrado. No produto, o logo "BF&CO. Class" segue a DS §6.1: símbolo = quadrado sólido `--brand-primary` em CSS, sem raio e sem letra, mais o wordmark em texto Tinos "**BF&CO.** Class" (700 + 400), base alinhada (`align-items: flex-end`, gap 11px).
- **`conferir.sh`:** falha se encontrar (1) `#[0-9a-fA-F]{3,8}\b` ou `rgba?\(` ou `border-radius:\s*[0-9]` ou `box-shadow:` com valor literal em `css/*.css` fora de `design-system.css`/`marca-rede.css`; (2) `innerHTML` em `js/` fora de `js/core/dom.js`; (3) `http://` ou `https://` em `index.html`, `css/` ou `js/`; (4) `type="module"` ou `fetch(`.
- **Aceite:** `index.html` abre por `file://` sem erro no console em Chrome, Edge e Firefox; a vitrine mostra cada classe da fundação com Tinos, Plex e ícones carregados **offline** (testar com a rede desligada); `conferir.sh` passa; marca idêntica à DS §6.
- **Teste:** abrir com duplo clique; DevTools → Network offline → recarregar: fontes e ícones continuam; Tab por todos os controles da vitrine mostra foco azul; ativar "reduzir movimento" no sistema e conferir que nada anima; 1440 e 390px sem rolagem horizontal.
- **Checklist DS:** K1–K11 (todos se aplicam à fundação).

### E1 — Dados, estado, roteador e controles da demonstração

- **Objetivo:** dataset completo (MD inteiro), `db`, consultas, verificação, `store`, `bus`, `router`, faixa de demonstração, escolha de perfil, "Reiniciar demonstração", tela não encontrada e páginas de perfil provisórias (título + "Em construção nesta etapa" com `.hint-card`).
- **Criar:** `js/core/datas.js`, `aleatorio.js`, `bus.js`, `textos.js`, `store.js`, `router.js`; `js/db/*` (todos); `js/shell/nav.js` (mapa completo de menus de todos os perfis); `js/shell/faixa-demo.js`; `js/ui/modal.js`, `js/ui/toast.js`, `js/ui/popover.js` (mínimos, completados na E2); `js/views/comum/escolha-perfil.js`, `nao-encontrada.js`, `vitrine.js`; `js/app.js`.
- **Não tocar:** tokens e classes da fundação (só acrescentar se faltar algo, documentando no commit).
- **Dependências:** E0.
- **Aceite:** com `?dev=1`, `db/verificar.js` passa todas as asserções (somas da §5.1 e §5.2, 428 estudantes na Horizonte com 24 no 5º A, Responsável 01 com 2 vínculos, nenhuma fk órfã, nenhuma fk da Academy para tabelas curriculares); `BFCO.db.reset()` restaura o estado depois de `insert` manual pelo console; trocar de perfil pela faixa carrega a rota inicial do perfil; `#/xyz` mostra a tela não encontrada; o selo "Demonstração · dados fictícios" aparece em toda rota da demonstração; o gerador é determinístico (dois `reset` → mesmos dados, conferido por uma soma de verificação impressa na vitrine).
- **Teste:** `#/demo` → cada um dos 5 perfis; faixa → Reiniciar → modal → Confirmar → toast; botão Voltar do navegador entre rotas; 1440, 1024, 390 (faixa compacta abaixo de 600px).
- **Checklist DS:** K3, K4, K6, K7, K10, K11.

### E2 — Shells e componentes base

- **Objetivo:** shell desktop (sidebar com 3 estados e alfinete, DS §5.6.1; topbar 60px com título Tinos, contexto, sino com `.np-pop`, menu de conta com o perfil em uso), shell mobile (topo + barra inferior), mockup de aparelho com alternância Celular/Web, Academy sub-shell, e os componentes: janela centralizada, modal, toast, popover, pilha de camadas com Esc, tabela (ordenação por botão + `aria-sort`, paginação), filtros, estado vazio, abas, controle segmentado, calendário semanal/mensal, gráficos SVG (barras horizontais, colunas, linha, barra de proporção) na escala de navy.
- **Criar/alterar:** `js/shell/desktop.js`, `mobile.js`, `aparelho.js`, `js/ui/*.js`, `css/shell.css`, vitrine atualizada com todos os componentes.
- **Não tocar:** seeds e consultas (exceto correção de bug, registrada no commit).
- **Dependências:** E1.
- **Aceite:** sidebar começa em trilho de 80px, abre por cima no hover (150ms) e no foco de teclado, recolhe ao sair (300ms) e com Esc, fixa e desafixa pelo alfinete (único estado salvo), item ativo azul cheio com `aria-current`; topbar com sino que abre popover alinhado à direita e devolve foco ao fechar; Família e Estudante aparecem no mockup no desktop e sem moldura abaixo de 600px; a mesma view de teste muda de 1 para 2 colunas por container query dentro e fora do mockup; Esc fecha só a camada do topo; janela tem cabeçalho e rodapé fixos e corpo rolável; gráficos com `role="img"`, `aria-label` com os números e legenda escrita.
- **Teste:** teclado do começo ao fim (Tab, Shift+Tab, Enter, Esc) no shell desktop; abrir janela → abrir modal por cima → Esc duas vezes; toque simulado (DevTools) no trilho: primeiro toque só abre; 1440, 1280, 1024, 430, 390, 360.
- **Checklist DS:** K1–K11.

### E3 — Fluxo integrado P0: Professor → Família → Estudante

- **Objetivo:** telas P1–P6 do Professor; F1, F2, F3 da Família; E1, E2, E3 do Estudante; o fluxo completo de §4 (itens 1 a 4 e 6).
- **Criar:** `js/views/professor/*.js` (meu-dia, turmas, diario, atividades, agenda, mensagens), `js/views/familia/inicio.js`, `agenda.js`, `compromisso.js`, `js/views/estudante/jornada.js`, `atividades.js`, `atividade.js`, CSS em `telas.css`.
- **Não tocar:** shells (só corrigir bug), seeds de outras áreas.
- **Dependências:** E2.
- **Regras:** Nova atividade só oferece disciplinas de `turma_disciplinas` da turma escolhida (currículo existente; CTX §2.3); validação simples (título e prazo obrigatórios, prazo ≥ hoje) com erro embaixo do campo; publicar cria atividade, evento de prazo, entregas pendentes e notificações (Responsável 01 e Estudante 01 inclusos); toast "Atividade publicada na demonstração" com ação "Ver como Família"; salvar diário grava frequências de hoje e mostra "Diário salvo na demonstração"; mensagem simulada aparece na conversa e no professor com rótulo "Enviada na demonstração".
- **Aceite:** o fluxo §4 (1–4 e 6) roda sem recarregar a página; título, disciplina e prazo da atividade são idênticos nas três visões; frequência do Estudante 01 na Família muda se ele for marcado ausente hoje; reiniciar desfaz tudo.
- **Teste:** roteiro do fluxo em 1440 (Família no mockup) e repetido com a janela do navegador em 390 (Família sem moldura); Professor em 1024 (chamada vira lista de cartões por container query); teclado na grade de chamada.
- **Checklist DS:** K3 (Salvar diário e Publicar são os únicos primários das suas vistas), K4, K6, K7, K10.

### E4 — Gestão escolar P0

- **Objetivo:** G1–G9.
- **Criar:** `js/views/gestao/*.js` (inicio, alunos, aluno, turmas, turma, pedagogico, agenda, comunicacao, merenda).
- **Não tocar:** views de outros perfis.
- **Dependências:** E3 (agenda e mensagens já lêem as mesmas tabelas).
- **Aceite:** dashboard mostra 428 / 18 · 2 turnos / 94,8% e pendências coerentes (diários pendentes caem ao salvar o diário do 5º A); busca e filtros de alunos atualizam a lista e mostram estado vazio; Novo aluno valida e mostra toast "Cadastro simulado na demonstração. Nenhum dado foi salvo fora desta tela." (o aluno entra na lista até reiniciar); detalhe do aluno com as 5 abas e registros restritos sinalizados; publicar um dia de cardápio em revisão reflete na Merenda da Família; trocar de unidade (pela faixa ou pela Secretaria) troca o dashboard e, para escolas sem dado nominal, as listas mostram `.hint-card` "Na demonstração, a lista nominal está disponível para a E. M. Horizonte" com atalho.
- **Teste:** 1440, 1280, 1024; teclado em tabela (ordenação), filtros e janela; 390 sem quebra.
- **Checklist DS:** K1, K3, K4, K5, K6, K7, K10.

### E5 — Secretaria P0 com gráficos

- **Objetivo:** S1–S4.
- **Criar:** `js/views/secretaria/*.js` (visao-geral, escolas, escola, indicadores).
- **Dependências:** E4 (para "Abrir visão da escola").
- **Regras:** gráficos só na escala de navy (DS §5.19.4), legenda com nome e valor escritos, barras ordenadas do maior para o menor valor; nenhum dado individual na visão macro; alertas como "sinal para análise humana", nunca ranking (sem "melhor/pior escola", sem medalha; ordenação é escolha do usuário); toda faixa de indicadores com a linha "Dados fictícios · período ilustrativo".
- **Aceite:** S1 mostra 8 / 3.420 / 142 / 186 / 2.860 e a frequência ponderada 94,1% calculada; clicar numa escola abre o detalhe (janela) e "Abrir visão da escola" leva ao dashboard da Gestão daquela unidade; filtros de período/unidade em S4 atualizam gráficos e texto.
- **Teste:** 1440, 1280, 1024; leitor de tela lê o `aria-label` dos gráficos; 390 sem rolagem horizontal (gráficos encolhem).
- **Checklist DS:** K1, K4, K5, K7, K8, K9.

### E6 — Família e Estudante completos (P0 restantes)

- **Objetivo:** F4–F8 e a troca de estudante; E4–E6 e a troca de persona; versão Web de ambos.
- **Criar:** `js/views/familia/mensagens.js`, `conversa.js`, `boletim.js`, `merenda.js`, `mais.js`; `js/views/estudante/agenda.js`, `mensagens.js`, `mais.js`; seletor de estudante no `.mtop`.
- **Dependências:** E3.
- **Regras:** trocar o estudante na Família muda **todas** as telas e o sino (nenhum dado do outro estudante aparece); comunicado com confirmação de leitura grava `leituras_comunicado`; o Estudante só escreve aos professores das próprias disciplinas, a conversa mostra o aviso de registro e acompanhamento e aparece na aba Estudantes do Professor; Estudante 01 (Kids) vê uma Minha jornada mais simples que a do Estudante EM 01.
- **Aceite:** todas as abas e itens do Mais levam a telas que funcionam (P1 ainda não feitas mostram `.hint-card` "Disponível em breve na demonstração", nunca link morto); 430, 390 e 360 sem corte; Celular/Web alterna sem perder a rota.
- **Teste:** rodar Família e Estudante em 360 com toque (DevTools), conferir alvos ≥ 44px; Esc e Voltar em rota-janela.
- **Checklist DS:** K3, K4, K6, K7, K10, K11.

### E7 — BF&CO. Academy

- **Objetivo:** A1–A7 e o fluxo §4 item 5.
- **Criar:** `js/views/academy/*.js`, sub-shell da Academy em `shell/`, componente `.cert`.
- **Dependências:** E6.
- **Regras:** área separada com marca "BF&CO. Academy" e selo "Formação complementar" em toda tela; catálogo do estudante filtrado pela linha da persona; "vídeo ilustrativo" sem vídeo de terceiros; concluir etapa grava `academy_progresso` e recalcula progresso; certificado sempre com "MODELO ILUSTRATIVO — SEM VALIDADE" (faixa e rodapé), código "EXEMPLO-0000", área de QR tracejada sem QR; nenhuma tela da Academy mostra nota, frequência ou disciplina oficial, e nenhuma tela curricular muda por causa da Academy; sem publicidade, compra, ranking ou gamificação compulsiva (sem pontos, medalhas ou placar).
- **Aceite:** Estudante EM 01 → Princípios de tecnologia → última etapa → Concluir → 100% → certificado acessível; Estudante 01 vê só Kids; Reiniciar volta a 89%.
- **Teste:** 1440 (Web e Celular), 390, 360; teclado no menu de módulos e na questão.
- **Checklist DS:** K3, K4, K5 (violeta só em quadrado/selo), K6, K7, K9.

### E8 — Apresentação (13 passos) e white label

- **Objetivo:** C1 completo e o white label.
- **Criar:** `js/apresentacao/passos.js`, `apresentacao.js`, `css/marca-rede.css`, `assets/brand/rede-exemplo-simbolo.svg`.
- **Dependências:** E5, E7 (atalhos para as telas).
- **Passos (CTX §16):** 1 Abertura (navy, "Conectando a educação ao futuro.") · 2 Propósito (três pilares) · 3 Arquitetura de públicos (5 perfis clicáveis) · 4 Secretaria · 5 Gestão escolar · 6 Professor · 7 Família (mockup) · 8 Estudante · 9 Academy (Kids, Junior, Future; certificado ilustrativo) · 10 Indicadores e impacto (big numbers fictícios + "Benefícios pretendidos, a medir após eventual piloto") · 11 White label (alternância ao vivo) · 12 Governança e implantação (acesso por perfil, proteção de dados, validação, roadmap de 4 fases do CTX §19) · 13 Encerramento (navy, "Educação conectada. Oportunidades ampliadas." + proposta de validação e próximo passo, sem oferta contratual).
- **Regras:** passos 4–9 têm prévia montada com os componentes reais e os mesmos dados (não captura de tela) e botão "Ver na demonstração" com rota exata; ← → e PageUp/PageDown navegam; tela cheia pela Fullscreen API com botão e alternativa se não suportada; a faixa da demonstração mostra "Voltar à apresentação"; nenhum número apresentado como resultado comprovado; nenhuma cidade real.
- **White label:** tema "Rede Municipal Exemplo" troca só tokens de marca e símbolo/nome; medir contraste de cada par alterado (≥ 4,5:1) e registrar os valores no commit; dados idênticos antes e depois.
- **Aceite:** percorrer 1→13 só com teclado; cada atalho cai na tela certa e o retorno volta ao mesmo passo; white label em qualquer tela sem recarregar.
- **Teste:** 1440 e 1280 em tela cheia; 1024; 390 (passos em coluna, sem rolagem horizontal).
- **Checklist DS:** K1, K8, K9, K11.

### E9a — P1 da rede e da escola, operações

- **Objetivo:** S5–S8, S9 (Academy na rede), S10–S12; G10–G16 (com transporte e manutenção funcionais: CTX §10 "demonstração mínima").
- **Dependências:** E5, E7.
- **Aceite:** manutenção: novo chamado (janela) e mudança de situação com histórico; transporte: novo aviso às famílias aparece em F10 depois da E9b (até lá, gravado na tabela); planos de ação: novo plano e etapas marcáveis; Academy na rede com ativos, conclusões e horas em cartões separados e `call` "separado dos resultados escolares"; módulos de G14 com selo "Módulo planejado"; relatórios só simulados.
- **Teste:** 1440, 1280, 1024; teclado em formulários; estados vazios por filtro.
- **Checklist DS:** K1, K3, K4, K5, K7, K10.

### E9b — P1 de professor, família e estudante

- **Objetivo:** P7, P8; F9–F14; E7–E10.
- **Dependências:** E6, E7, E9a.
- **Aceite:** nota registrada e publicada no P7 aparece no boletim F6/E8; justificativa enviada em F11 aparece em G11; autorização respondida em F12 aparece em G11; Academy na Família só se `pode_ver_academy` e com o aviso de separação; transporte sem mapa nem localização; galeria sem fotos; os `.hint-card` "Disponível em breve" da E6 somem.
- **Teste:** 430, 390, 360 e Web; troca de estudante em cada nova tela.
- **Checklist DS:** K3, K4, K6, K7, K10.

### E10 — Revisão final

- **Objetivo:** passar o protótipo inteiro contra CTX §20, CLAUDE.md, DS §11.4 e este plano; corrigir.
- **Tarefas:** varredura de acessibilidade (contraste medido de todos os pares texto/fundo, foco, teclado, `aria-*`, `prefers-reduced-motion`, zoom 200%); 6 larguras em todas as 70 telas (planilha de conferência no resumo da sessão); consistência de dados entre telas (lista dos números que aparecem em mais de uma tela e onde); textos: nenhum "comprovado", "garantido", "aumenta", "reduz" como fato; Academy sempre "curso livre online"/"formação complementar"; nada de cidade real, brasão, dado pessoal; `conferir.sh` limpo; README com instruções e o roteiro de 10 minutos para a reunião.
- **Aceite:** cada item do CTX §20 marcado com a evidência (tela e passo); fluxo do CLAUDE.md roda 3 vezes seguidas com reinício entre elas.
- **Checklist DS:** K1–K11.


### E11a — Inclusão: acessibilidade para quem usa (camada 1)

- **Objetivo:** painel "Acessibilidade" em todos os perfis (§1.18), com modo calmo, texto ampliado, alto contraste, linguagem simples, Libras (quadro ilustrativo) e ouvir em voz alta; personas Estudante 02 e Responsável 02 na faixa de demonstração; E11 Minha rotina e E12 Cartões de comunicação; F14 com a seção Acessibilidade; comunicados e atividades com linguagem simples e quadro de Libras.
- **Dependências:** E10.
- **Aceite:** cada chave muda a tela na hora e volta ao desligar, sem perder dados nem quebrar layout; alto contraste ≥ 7:1 medido; texto ampliado sem estouro em 360px; "Ouvir" usa só voz local em português e avisa quando não há; Estudante 02 entra com modo calmo e vê a rotina do dia a partir da grade real; mudanças de rotina aparecem antes do dia; cartões ampliam e leem, sem enviar nada; Responsável 02 vê comunicado em linguagem simples e com quadro de Libras; trocar de persona troca as preferências; "Reiniciar demonstração" restaura tudo; nenhuma tela mostra diagnóstico.
- **Teste:** 1440, 1280, 1024, 430, 390 e 360, cada chave ligada; teclado e leitor de tela nos painéis novos; `prefers-reduced-motion`; `conferir.sh`.
- **Checklist DS:** K1, K3, K6, K7, K8, K10, K11.

### E11b — Inclusão: a escola organizando o apoio (camada 2) e passo da apresentação

- **Objetivo:** S13, G17, G18, P9, F15, F16; versão adaptada na janela de atividade (P4) e no detalhe do Estudante e da Família (E3/F3); adaptação indicada na avaliação (P7); passo "Inclusão e acessibilidade" na apresentação, depois da Academy (14 passos).
- **Dependências:** E11a.
- **Aceite:** o fluxo do CTX §22.7 roda de ponta a ponta; a versão adaptada aparece só para a Estudante 02 e o Responsável 02 (Estudante 01 e a Família do Estudante 01 não veem que existe); evolução registrada no P9 ou G18 aparece em F15; registro do diário em F16 aparece para a escola (G18 ou P9) e vice-versa; S13 só com agregados, em ordem alfabética, sem ranking, com o total da Horizonte batendo com os dados; diário de classe, chamada e listas de turma sem marcação de apoio; o passo novo usa prévias reais e "Ver na demonstração", e o total de passos vem do motor (nada de "de 13" fixo); "Reiniciar demonstração" volta tudo.
- **Teste:** 1440, 1280, 1024 (Secretaria, Gestão, Professor); 430, 390, 360 e Web (Família, Estudante); troca de persona; apresentação 1→14 por teclado; `conferir.sh`.
- **Checklist DS:** K1, K3, K4, K5, K6, K7, K10.

---

## 7. Prompts para o Fable

Cole um prompt por sessão, na ordem. Cada um é autossuficiente.

### Prompt E0

```text
Você vai executar a etapa E0 (Fundação visual) do protótipo BF&CO. Class. Faça só esta etapa.

Leia antes, na íntegra: CLAUDE.md; documentacao/PLANO.md (§0, §1 inteira, §2, §6 E0); documentacao/BFCO_CLASS_CONTEXT.md §3, §14 e §18; documentacao/DESIGN_SYSTEM_BFCO.md §10 inteira, §11 inteira, §6 (logo), §5.6.1 (para saber o que a fundação precisa suportar), §5.19.4 (escala de gráfico) e §5.24. A §10 e a §11 do DS vencem as §1–9.

Faça exatamente o que a E0 do PLANO lista: estrutura de pastas, fontes empacotadas em assets/fonts (woff2 + licenças), css/fonts.css, css/design-system.css com o :root completo da DS §10.2 + tokens do Class (PLANO §1.17) + classes da fundação, marca e favicon (DS §6) usando os arquivos oficiais que já estão em assets/brand/ (monograma, favicon e assinaturas em PNG; não edite esses arquivos), js/core/ns.js, escape.js, dom.js (h() e html`` com escape automático), ferramentas/conferir.sh, README.md e um index.html com a vitrine estática dos componentes. Atualize a seção "Stack e estrutura" do CLAUDE.md para os nomes de arquivo do PLANO §1.3.

Restrições: HTML/CSS/JS puros, scripts clássicos sob window.BFCO, sem ES modules, sem fetch, nenhuma URL externa em index.html/css/js. Telas nunca escrevem literal de cor, raio ou sombra. Se não conseguir baixar as fontes, pare e peça os arquivos ao dono; não use Google Fonts por link.

Não toque em documentacao/ nem em .github/.

Teste (PLANO §6 E0): abrir index.html por file:// em Chrome/Edge e, se possível, Firefox; desligar a rede no DevTools e recarregar (fontes e ícones continuam); Tab por todos os controles (foco visível); reduzir movimento; larguras 1440 e 390 sem rolagem horizontal; rodar ferramentas/conferir.sh. Se não tiver navegador automatizado, liste o roteiro para o dono executar.

Ao terminar: resumo do que foi feito, do que ficou pendente e dos itens K1–K11 conferidos; commit pequeno e descritivo na branch staging (ex.: "feat: fundação visual do protótipo (design system, fontes locais, marca)") e push para origin/staging.
```

### Prompt E1

```text
Você vai executar a etapa E1 (Dados, estado, roteador e controles da demonstração) do protótipo BF&CO. Class. Faça só esta etapa.

Leia antes, na íntegra: CLAUDE.md; documentacao/PLANO.md (§0, §1, §3.1, §3.9, §4, §5 inteira, §6 E1); documentacao/modelo-de-dados.md inteiro; documentacao/BFCO_CLASS_CONTEXT.md §2, §3, §4, §13 e §17; documentacao/DESIGN_SYSTEM_BFCO.md §10.3, §10.4, §5.24 e §11.3.

Implemente: js/core/datas.js (HOJE = 2026-09-14), aleatorio.js (mulberry32, semente 20260914), bus.js, textos.js, store.js, router.js (rotas por hash, parâmetros, rota-janela, foco no h1, document.title); js/db/esquema.js, todos os seed-*.js, db.js, consultas.js e verificar.js conforme o modelo de dados e a §5 do PLANO; js/shell/nav.js com o mapa de menus de todos os perfis (PLANO §3); js/shell/faixa-demo.js (PLANO §1.14); modal, toast e popover mínimos; views comuns (escolha de perfil, não encontrada, vitrine com ?dev=1); páginas provisórias por perfil; js/app.js. Reiniciar demonstração confirma em modal pequeno e restaura dataset e estado.

Regras: nenhum dado pessoal real, nomes só pseudônimos numerados; as somas do CONTEXTO §13.1 precisam bater e são conferidas por db/verificar.js; a Academy não tem chave para tabelas curriculares; nada em localStorage além da sidebar fixada; textos digitados só por textContent ou escapeHtml.

Não altere tokens nem classes da fundação (se faltar algo, acrescente e explique no commit).

Teste (PLANO §6 E1): abrir com ?dev=1 e conferir a verificação; #/demo → 5 perfis; Reiniciar; Voltar do navegador; #/xyz; larguras 1440, 1024, 390; rodar ferramentas/conferir.sh. Se não tiver navegador automatizado, liste o roteiro para o dono.

Ao terminar: resumo, pendências, checklist K3, K4, K6, K7, K10, K11; commit pequeno e descritivo na branch staging e push para origin/staging.
```

### Prompt E2

```text
Você vai executar a etapa E2 (Shells e componentes base) do protótipo BF&CO. Class. Faça só esta etapa.

Leia antes, na íntegra: CLAUDE.md; documentacao/PLANO.md (§1.9, §1.10, §1.13, §1.14, §1.17, §2, §6 E2); documentacao/DESIGN_SYSTEM_BFCO.md §5.6.1 inteira (sidebar: trilho 80px, aberta por cima, fixada; teclado, toque, Esc, foco, movimento), §5.12, §5.13, §5.19.3a, §5.19.4, §5.24, §10 inteira e §11.4; documentacao/BFCO_CLASS_CONTEXT.md §8 (navegação mobile), §14.5 e §14.6.

Implemente: shell desktop (sidebar com três estados e alfinete, topbar 60px com título Tinos, contexto, sino com .np-pop, menu de conta com o perfil em uso), shell mobile (topo institucional e barra inferior Início · Agenda · Mensagens · Mais), mockup de aparelho com alternância Celular/Web e sem moldura abaixo de 600px, sub-shell da Academy, e os componentes: janela centralizada, modal, toast, popover, pilha de camadas com Esc e devolução de foco, tabela com ordenação e paginação, filtros, estado vazio, abas, controle segmentado, calendário semanal/mensal, gráficos SVG na escala de navy. As views reorganizam-se por container query (PLANO §1.9). Atualize a vitrine com todos os componentes.

Não mexa em seeds e consultas, exceto para corrigir bug (registre no commit). Nada abre pela direita.

Teste (PLANO §6 E2): só teclado no shell desktop; janela + modal + Esc; toque simulado no trilho; larguras 1440, 1280, 1024, 430, 390, 360; ferramentas/conferir.sh. Se não tiver navegador automatizado, liste o roteiro para o dono.

Ao terminar: resumo, pendências, checklist K1–K11; commit pequeno e descritivo na branch staging e push para origin/staging.
```

### Prompt E3

```text
Você vai executar a etapa E3 (Fluxo integrado P0: Professor → Família → Estudante) do protótipo BF&CO. Class. Faça só esta etapa.

Leia antes, na íntegra: CLAUDE.md (seção "Fluxo de demonstração que sempre precisa funcionar"); documentacao/PLANO.md (§1.7, §3.5, §3.6, §3.7, §4, §5.3, §5.4, §6 E3); documentacao/BFCO_CLASS_CONTEXT.md §2.3, §7, §8, §9, §11 e §17; documentacao/DESIGN_SYSTEM_BFCO.md §10.3, §10.4, §11.3 e §11.4.

Implemente as telas P1–P6 do Professor, F1–F3 da Família e E1–E3 do Estudante, e o fluxo do PLANO §4 (itens 1 a 4 e 6): selecionar turma, diário, marcar presença, salvar; publicar atividade de disciplina já existente da turma; a mesma atividade na agenda da Família (Responsável 01, Estudante 01) e no portal do Estudante; notificação no sino; reiniciar desfaz tudo. Confirmações honestas: "Diário salvo na demonstração", "Atividade publicada na demonstração", "Mensagem registrada na demonstração. Nada foi enviado."

Regras: um .btn-primary por vista; disciplinas da Nova atividade só as da turma; validação simples com erro sob o campo; texto digitado só por textContent; nenhum ranking ou comparação entre estudantes; nada de conversa irrestrita entre adulto e estudante (a do estudante é só com os professores das próprias disciplinas, com registro e acompanhamento).

Não altere os shells (só corrigir bug) nem as áreas de Gestão, Secretaria e Academy.

Teste (PLANO §6 E3): o fluxo inteiro em 1440 com a Família no mockup, depois em 390 sem moldura; Professor em 1024; teclado na grade de chamada; ferramentas/conferir.sh. Se não tiver navegador automatizado, liste o roteiro para o dono.

Ao terminar: resumo, pendências, checklist K3, K4, K6, K7, K10; commit pequeno e descritivo na branch staging e push para origin/staging.
```

### Prompt E4

```text
Você vai executar a etapa E4 (Gestão escolar P0) do protótipo BF&CO. Class. Faça só esta etapa.

Leia antes, na íntegra: CLAUDE.md; documentacao/PLANO.md (§3.4, §5.2, §5.3, §6 E4); documentacao/BFCO_CLASS_CONTEXT.md §6, §10, §11 e §13; documentacao/DESIGN_SYSTEM_BFCO.md §5.19.3a, §5.24, §10.3–§10.5 e §11.4.

Implemente G1–G9: dashboard da escola, alunos (busca, filtros, paginação, janela Novo aluno simulada), detalhe do aluno com 5 abas, turmas (cards/tabela) e detalhe, pedagógico, agenda, comunicação (comunicados com confirmação de leitura, atendimento, reuniões), merenda com publicação de cardápio. Unidades sem dado nominal mostram o .hint-card do PLANO §6 E4.

Regras: os números vêm de BFCO.q.* (mesmo valor em todas as telas); registros restritos sinalizados com .callout; nenhum dado sensível inventado (sem diagnóstico, sem endereço); toda ação simulada confirma com honestidade.

Não altere telas de outros perfis.

Teste (PLANO §6 E4): 1440, 1280, 1024 e 390; teclado em tabela, filtros e janela; salvar o diário do 5º A no Professor e conferir a pendência no dashboard; publicar cardápio e conferir na Família; ferramentas/conferir.sh. Se não tiver navegador automatizado, liste o roteiro para o dono.

Ao terminar: resumo, pendências, checklist K1, K3, K4, K5, K6, K7, K10; commit pequeno e descritivo na branch staging e push para origin/staging.
```

### Prompt E5

```text
Você vai executar a etapa E5 (Secretaria P0 com gráficos) do protótipo BF&CO. Class. Faça só esta etapa.

Leia antes, na íntegra: CLAUDE.md; documentacao/PLANO.md (§3.3, §5.1, §5.2, §6 E5); documentacao/BFCO_CLASS_CONTEXT.md §5, §13 e §1 (nenhum resultado como comprovado); documentacao/DESIGN_SYSTEM_BFCO.md §5.19.3a, §5.19.4, §10.5 e §11.4.

Implemente S1–S4: visão geral da rede, escolas (busca, filtros, capacidade × ocupação), detalhe da unidade em janela com "Abrir visão da escola" (vai ao dashboard da Gestão daquela unidade), indicadores com filtros de período e unidade.

Regras: gráficos só na escala de navy, com legenda escrita, role="img" e aria-label com os números; nenhum dado individual na visão macro; alertas como sinal para análise humana, sem ranking nem "melhor/pior"; toda faixa de indicadores com "Dados fictícios · período ilustrativo"; frequência da rede sempre calculada por BFCO.q.totaisRede().

Não altere telas de outros perfis.

Teste (PLANO §6 E5): 1440, 1280, 1024 e 390; leitor de tela nos gráficos; atalho para a escola; ferramentas/conferir.sh. Se não tiver navegador automatizado, liste o roteiro para o dono.

Ao terminar: resumo, pendências, checklist K1, K4, K5, K7, K8, K9; commit pequeno e descritivo na branch staging e push para origin/staging.
```

### Prompt E6

```text
Você vai executar a etapa E6 (Família e Estudante completos, P0) do protótipo BF&CO. Class. Faça só esta etapa.

Leia antes, na íntegra: CLAUDE.md; documentacao/PLANO.md (§1.13, §3.6, §3.7, §5.3, §6 E6); documentacao/BFCO_CLASS_CONTEXT.md §8, §9, §11 e §14.6; documentacao/DESIGN_SYSTEM_BFCO.md §10.3, §10.7 e §11.4.

Implemente F4–F8 (mensagens, conversa, boletim e frequência, merenda, Mais) e a troca de estudante da Família; E4–E6 (agenda, mensagens com avisos e "Falar com o professor", Mais) e a diferença de densidade entre Estudante 01 (Kids) e Estudante EM 01 (Future); versão Web dos dois perfis.

Regras: trocar o estudante não pode deixar nenhum dado do outro estudante em tela nem no sino; o Estudante escreve só aos professores das próprias disciplinas, em conversa com registro que a coordenação pode acompanhar e o responsável pode consultar (CLAUDE.md regra 6: nada de conversa irrestrita); itens P1 do Mais levam a um .hint-card "Disponível em breve na demonstração", nunca a link morto; alvos de toque de pelo menos 44px.

Não altere Professor, Gestão, Secretaria e Academy (só corrigir bug).

Teste (PLANO §6 E6): 430, 390 e 360 com toque simulado; Celular/Web no desktop; Esc e Voltar em rota-janela; ferramentas/conferir.sh. Se não tiver navegador automatizado, liste o roteiro para o dono.

Ao terminar: resumo, pendências, checklist K3, K4, K6, K7, K10, K11; commit pequeno e descritivo na branch staging e push para origin/staging.
```

### Prompt E7

```text
Você vai executar a etapa E7 (BF&CO. Academy) do protótipo BF&CO. Class. Faça só esta etapa.

Leia antes, na íntegra: CLAUDE.md (regras 1, 2 e 3); documentacao/PLANO.md (§2.1, §3.8, §4 item 5, §5.5, §6 E7); documentacao/BFCO_CLASS_CONTEXT.md §2 inteira e §12 inteira; documentacao/DESIGN_SYSTEM_BFCO.md §10.3, §10.4 e §11.4. Onde o PDF diverge do contexto (por exemplo, robótica com blocos e maquete na Academy Kids), vale o contexto.

Implemente A1–A7: home, catálogo filtrado pela linha da persona, detalhe do curso, ambiente de aula com menu de módulos, vídeo ilustrativo (quadro com legenda, sem vídeo de terceiros), texto, questão simples e "Concluir etapa", Minha formação, certificados e o documento .cert. Fluxo: Estudante EM 01 conclui a última etapa de Princípios de tecnologia, o progresso vai de 89% a 100% e o modelo de certificado fica acessível.

Regras: área separada com marca BF&CO. Academy e selo "Formação complementar" em toda tela; certificado sempre "MODELO ILUSTRATIVO — SEM VALIDADE" com código EXEMPLO-0000 e sem QR; nada de kit, robótica física, aula presencial, diploma técnico ou curso "já existente"; sem compra, publicidade, ranking, pontos ou medalhas; nenhuma tela da Academy mostra nota, frequência ou disciplina oficial.

Não altere telas curriculares.

Teste (PLANO §6 E7): 1440 em Web e Celular, 390, 360; teclado no menu de módulos e na questão; Reiniciar volta a 89%; ferramentas/conferir.sh. Se não tiver navegador automatizado, liste o roteiro para o dono.

Ao terminar: resumo, pendências, checklist K3, K4, K5, K6, K7, K9; commit pequeno e descritivo na branch staging e push para origin/staging.
```

### Prompt E8

```text
Você vai executar a etapa E8 (Apresentação em 13 passos e white label) do protótipo BF&CO. Class. Faça só esta etapa.

Leia antes, na íntegra: CLAUDE.md; documentacao/PLANO.md (§1.14, §1.15, §3.2, §6 E8); documentacao/BFCO_CLASS_CONTEXT.md §1, §3, §14.4, §14.7, §16, §19 e §21; documentacao/DESIGN_SYSTEM_BFCO.md §6, §10.5, §10.8 e §11.4. Use o PDF só como referência de composição; onde divergir, vale o contexto (nenhuma cidade real).

Implemente os 13 passos do contexto §16 com prévias montadas pelos componentes reais e os mesmos dados, botões "Ver na demonstração" com a rota exata, navegação por teclado, tela cheia, "Voltar à apresentação" na faixa da demonstração; e o white label (css/marca-rede.css, símbolo genérico da Rede Municipal Exemplo, sem brasão), que troca só tokens de marca.

Regras: nenhum número como resultado comprovado ("benefícios pretendidos, a medir após eventual piloto"); encerramento com proposta de validação, não oferta contratual; contraste de cada par alterado pelo white label medido (≥ 4,5:1) e registrado no commit; Academy continua BF&CO. Academy no tema da rede.

Teste (PLANO §6 E8): 1→13 só com teclado, cada atalho e a volta ao mesmo passo; white label em qualquer tela; 1440 e 1280 em tela cheia, 1024 e 390; ferramentas/conferir.sh. Se não tiver navegador automatizado, liste o roteiro para o dono.

Ao terminar: resumo, pendências, checklist K1, K8, K9, K11; commit pequeno e descritivo na branch staging e push para origin/staging.
```

### Prompt E9a

```text
Você vai executar a etapa E9a (P1 da rede e da escola, operações) do protótipo BF&CO. Class. Faça só esta etapa.

Leia antes, na íntegra: CLAUDE.md; documentacao/PLANO.md (§3.3, §3.4, §6 E9a); documentacao/BFCO_CLASS_CONTEXT.md §5.2, §6.3, §6.5, §10, §11, §12.4 (tela 7) e §13; documentacao/DESIGN_SYSTEM_BFCO.md §5.24, §10.3 e §11.4.

Implemente S5–S12 (matrículas, equipe, planos de ação com etapas, serviços, Academy na rede, comunicados, relatórios simulados, configurações) e G10–G16 (equipe, documentos, transporte, manutenção funcional, outros módulos com selo "Módulo planejado", galeria sem fotos, configurações).

Regras: transporte sem mapa e sem localização individual; relatórios e exportações só simulados ("nenhum documento oficial foi gerado"); Academy na rede separada dos resultados escolares, com ativos, conclusões e horas em cartões distintos; planos de ação sem classificação punitiva.

Não altere telas de Professor, Família, Estudante e Academy.

Teste (PLANO §6 E9a): 1440, 1280, 1024; teclado em formulários; estados vazios; ferramentas/conferir.sh. Se não tiver navegador automatizado, liste o roteiro para o dono.

Ao terminar: resumo, pendências, checklist K1, K3, K4, K5, K7, K10; commit pequeno e descritivo na branch staging e push para origin/staging.
```

### Prompt E9b

```text
Você vai executar a etapa E9b (P1 de professor, família e estudante) do protótipo BF&CO. Class. Faça só esta etapa.

Leia antes, na íntegra: CLAUDE.md; documentacao/PLANO.md (§3.5, §3.6, §3.7, §6 E9b); documentacao/BFCO_CLASS_CONTEXT.md §7, §8, §9 e §11; documentacao/DESIGN_SYSTEM_BFCO.md §10.3 e §11.4.

Implemente P7 (avaliações e notas, publicar à família), P8 (materiais), F9–F14 (Academy da família se autorizado, transporte, documentos e justificativas, autorizações, galeria, preferências) e E7–E10 (materiais e biblioteca, avaliações, disciplinas, portfólio privado). Remova os .hint-card "Disponível em breve" que a E6 deixou.

Regras: o que a família envia aparece na Gestão (documentos, justificativas, autorizações); Academy na Família com aviso de que não altera notas nem frequência; galeria sem fotos reais; transporte sem localização.

Teste (PLANO §6 E9b): 430, 390, 360 e Web; troca de estudante em cada tela nova; ferramentas/conferir.sh. Se não tiver navegador automatizado, liste o roteiro para o dono.

Ao terminar: resumo, pendências, checklist K3, K4, K6, K7, K10; commit pequeno e descritivo na branch staging e push para origin/staging.
```

### Prompt E10

```text
Você vai executar a etapa E10 (Revisão final) do protótipo BF&CO. Class. Faça só esta etapa.

Leia antes, na íntegra: CLAUDE.md; documentacao/PLANO.md inteiro; documentacao/BFCO_CLASS_CONTEXT.md §2, §17, §18 e §20; documentacao/DESIGN_SYSTEM_BFCO.md §10.7, §10.8 e §11.4.

Revise o protótipo inteiro e corrija: acessibilidade (contraste medido, foco, teclado, aria, prefers-reduced-motion, zoom 200%); as 70 telas nas larguras 1440, 1280, 1024, 430, 390 e 360; consistência dos números que aparecem em mais de uma tela; textos (nada como resultado comprovado, Academy sempre "curso livre online"/"formação complementar", nenhuma cidade real, brasão ou dado pessoal); ferramentas/conferir.sh limpo; README com instruções de abertura e um roteiro de 10 minutos para a reunião.

Aceite: cada item do contexto §20 marcado com a evidência (tela e passo); o fluxo do CLAUDE.md roda 3 vezes seguidas com Reiniciar entre elas.

Ao terminar: resumo com a planilha de conferência (tela × largura), pendências e o checklist K1–K11; commit pequeno e descritivo na branch staging e push para origin/staging.
```


### Prompt E11a

```text
Você vai executar a etapa E11a (Inclusão: acessibilidade para quem usa) do protótipo BF&CO. Class. Faça só esta etapa.

Leia antes, na íntegra: CLAUDE.md; documentacao/BFCO_CLASS_CONTEXT.md §18 e §22 (inteira); documentacao/PLANO.md (§1.17, §1.18, §3.10, §5.6, §6 E11a); documentacao/modelo-de-dados.md §3.9; documentacao/DESIGN_SYSTEM_BFCO.md §10.7 e §11.4.

Implemente o painel "Acessibilidade" em todos os perfis (modo calmo, texto ampliado, alto contraste, linguagem simples, Libras como quadro ilustrativo, ouvir em voz alta), as personas Estudante 02 e Responsável 02 na faixa de demonstração, E11 Minha rotina, E12 Cartões de comunicação, a seção Acessibilidade em F14 e a linguagem simples e o quadro de Libras em comunicados e atividades. Crie as tabelas preferencias_acessibilidade, mudancas_rotina e cartoes_comunicacao e o campo texto_simples, num seed novo carregado por último (não desloque a sequência do gerador).

Regras: nenhuma tela com diagnóstico, CID ou laudo; nada marca o estudante diante da turma; literais de cor só em css/acessibilidade.css (registre em conferir.sh); alto contraste ≥ 7:1 medido e registrado; "Ouvir" com speechSynthesis só de vozes locais em português, com aviso honesto se não houver; nenhum vídeo, VLibras ou recurso externo; pictogramas do Material Symbols com rótulo em texto.

Não altere Secretaria, Gestão nem a apresentação nesta etapa (o passo novo e as telas da escola são da E11b).

Teste (PLANO §6 E11a): 1440, 1280, 1024, 430, 390 e 360 com cada chave ligada; teclado e leitor de tela nos painéis novos; prefers-reduced-motion; troca de persona; Reiniciar; ferramentas/conferir.sh. Se não tiver navegador automatizado, liste o roteiro para o dono.

Ao terminar: resumo, pendências, checklist K1, K3, K6, K7, K8, K10, K11; commit pequeno e descritivo na branch staging e push para origin/staging.
```

### Prompt E11b

```text
Você vai executar a etapa E11b (Inclusão: a escola organizando o apoio, e o passo da apresentação) do protótipo BF&CO. Class. Faça só esta etapa.

Leia antes, na íntegra: CLAUDE.md; documentacao/BFCO_CLASS_CONTEXT.md §16 e §22 (inteira); documentacao/PLANO.md (§1.18, §3.10, §5.6, §6 E11b); documentacao/modelo-de-dados.md §3.9; documentacao/DESIGN_SYSTEM_BFCO.md §10.3 e §11.4.

Implemente S13, G17, G18, P9, F15 e F16; a versão adaptada na janela de atividade do Professor (P4) e no detalhe da atividade do Estudante e da Família (E3/F3); a adaptação indicada na avaliação (P7); e o passo "Inclusão e acessibilidade" na apresentação, logo depois da Academy (a apresentação passa a ter 14 passos). Crie as tabelas apoios_estudante, peis, pei_metas, pei_registros, atendimentos_aee, adaptacoes, diario_casa_escola e indicadores_inclusao_escola, com os dados da PLANO §5.6.

Regras: sem diagnóstico, CID ou laudo; apoios e PEI só para Gestão, Professor da turma e a família do estudante; Secretaria só com agregados, escolas em ordem alfabética, sem ranking; diário de classe, chamada e listas de turma sem marcação de apoio; a versão adaptada só para o estudante dela e a família; textos com "estudante com plano de apoio", "AEE", "PEI", nunca "portador" ou "especial" como rótulo; ações confirmam "na demonstração". O total de passos vem do motor da apresentação: troque os "de 13" fixos (faixa-demo.js) pelo total real.

Teste (PLANO §6 E11b): o fluxo do CTX §22.7 de ponta a ponta; 1440, 1280 e 1024 (Secretaria, Gestão, Professor); 430, 390, 360 e Web (Família, Estudante); troca de persona; apresentação 1→14 só com teclado; Reiniciar; ferramentas/conferir.sh. Se não tiver navegador automatizado, liste o roteiro para o dono.

Ao terminar: resumo, pendências, checklist K1, K3, K4, K5, K6, K7, K10; commit pequeno e descritivo na branch staging e push para origin/staging.
```

---

## 8. Riscos e perguntas em aberto

### 8.1 Decisões do dono e o que segue em aberto

Respostas de 19/12/2026. As linhas "em aberto" mantêm a suposição até a resposta.

| # | Tema | Situação | O que vale no plano |
|---|---|---|---|
| P1 | O que "SQL" quer dizer no pedido | **Decidido: opção 1** (resposta de quem escreveu o prompt) | Tabelas normalizadas em JS acessadas por funções de consulta, estado só em memória, "Reiniciar demonstração" volta ao início; sem banco, backend, API, dependência externa, arquivos `.sql` ou sql.js (§1.2) |
| P2 | Atualizar "Stack e estrutura" do CLAUDE.md | **Decidido: sim** | E0 atualiza a seção |
| P3 | Internet para baixar as fontes | **Decidido: sim** | Fable baixa as fontes na E0 |
| P4 | SVG oficial do logo e do monograma | **Decidido: entregues e salvos em `assets/brand/`** | E0 usa os oficiais (monograma, favicon e assinaturas em PNG); o wordmark "BF&CO. Class" do produto é texto em Tinos (DS §6.1) |
| P5 | Ensino médio na E. M. Mirante | **Decidido: sim** | Estudante EM 01 na 2ª série EM da E. M. Mirante |
| P6 | Catálogo de cursos da Academy e faixas etárias | **Decidido: seguir o CTX §12.2**, com os temas que o dono listou para os cursos preparatórios online: Administração, Educação financeira, Princípios de tecnologia, IA básica, Gestão e outros | Catálogo da §5.5, todo rotulado "catálogo ilustrativo"; faixas Kids 6–10, Junior 11–14, Future 15–17; termos do CTX §2.2: "curso livre online", "formação complementar", "curso preparatório de competências" |
| P7 | Cor da Academy | **Decidido: sugestão do planejador** | Academy e pedagogia compartilham o violeta, como propõe o CTX §14.3. O DS só tem seis famílias de cor e todas já têm dono; criar uma sétima quebraria a regra "não inventar" do DS §10.3. A separação fica por área própria, marca "BF&CO. Academy", selo "Formação complementar" em toda tela e ícones próprios (§2.1, §2.4) |
| P8 | Ícones finais | **Decidido: os da §2.4** | — |
| P9 | Registrar os componentes novos no DS | **Decidido: não precisa** | Especificação fica só na §1.17 deste plano |
| P10 | Tema do white label | **Decidido: aprovado** | `#0B6E63` / `#08564D` / sidebar `#0C2B33`; E8 ainda mede o contraste de cada par |
| P11 | Data da demonstração | **Decidido: data letiva** | Segunda-feira 14/09/2026, 3º bimestre (§1.16). Janeiro descartado por ser férias escolares |
| P12 | Mensagens do Estudante | **Decidido: só direto aos professores** | O estudante escreve apenas aos professores das próprias disciplinas; conversa institucional, com registro, que a coordenação pode acompanhar e o responsável pode consultar, para respeitar a regra 6 do CLAUDE.md (nada de conversa irrestrita adulto–menor) |
| P14 | Camada de inclusão e acessibilidade (CTX §22) | **Decidido em 26/12/2026: as duas camadas** | E11a (acessibilidade para quem usa) e E11b (a escola organizando o apoio) |
| P15 | Inclusão na apresentação | **Decidido: passo próprio** | Passo "Inclusão e acessibilidade" depois da Academy; a apresentação passa a 14 passos |
| P16 | Personas de inclusão | **Decidido: sim** | Estudante 02 (5º A, autista na narrativa, sem diagnóstico na tela) e Responsável 02 (surdo, Libras e linguagem simples) (§5.6) |
| P17 | Ouvir em voz alta | **Decidido: voz do próprio navegador** | `speechSynthesis` só com vozes locais em português; a voz varia por aparelho e a tela avisa quando não há (§1.18) |
| P13 | Fluxo de git | **Decidido: direto em `staging`** | Cada etapa faz commit em `staging` e `git push origin staging` |

### 8.2 Riscos

| Risco | Mitigação |
|---|---|
| Fontes não carregam em `file://` no Firefox (política de origem de arquivo) | Fontes em subpasta de onde está o `index.html` (permitido); testar no Firefox na E0; fallback de sistema e `width:1em` nos ícones |
| Material Symbols completo pesa ~3–4 MB | Aceitável para uso local; se pesar na abertura, gerar subconjunto só com os ícones da §2.4 (registrar a lista) |
| Volume de telas (70) para 12 sessões | P0 primeiro (E0–E8 cobrem as 43 P0); P1 são listagens com o mesmo padrão; se uma sessão estourar, dividir pela metade da lista de telas e registrar no PLANO |
| Números divergentes entre telas | Consultas nomeadas (MD §4) e `db/verificar.js`; E10 confere a lista de números repetidos |
| Container queries em navegador antigo | Navegadores atuais suportam; o shell usa `data-layout` e a view continua legível em uma coluna se a query falhar |
| Academy parecer disciplina ou serviço já em operação | Sub-shell próprio, selo em toda tela, avisos "catálogo ilustrativo" e "não altera notas", painel de rede separado; revisão de texto na E10 |
| Troca de perfil confundida com permissão real | Faixa de demonstração separada do produto, aviso na escolha de perfil (CTX §3) |
| Dados de menores na tela, mesmo fictícios | Só pseudônimos numerados, nenhum contato, nenhuma foto, registros restritos sinalizados, sem detalhe sensível |
| Agente apagar ou "corrigir" a documentação | Todas as etapas mandam não tocar em `documentacao/` |

### 8.3 Sugestões fora do escopo atual

- **Sugestão, fora do escopo atual:** um "modo roteiro" que destaca o próximo clique do apresentador durante o fluxo (ajuda em reunião, mas não está no CTX).
- **Sugestão, fora do escopo atual:** exportar o roteiro de 10 minutos como PDF de apoio ao apresentador.
