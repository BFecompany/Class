# BF&CO. Class — Protótipo HTML interativo

Leia `documentacao/BFCO_CLASS_CONTEXT.md` integralmente antes de qualquer tarefa. Este arquivo resume as regras que não podem ser quebradas.

## O que estamos construindo
- Apresentação comercial + demonstração navegável dos 5 perfis (Secretaria, Gestão escolar, Professor, Família, Estudante) e da BF&CO. Academy.
- **Não** é sistema de produção: sem backend, login real, banco, API, envio de mensagens, pagamentos ou certificado real.
- Idioma da interface: português do Brasil.

## Stack e estrutura
- HTML/CSS/JS puros, sem build e sem dependências externas em tempo de execução. Deve abrir com duplo clique em `index.html` (file://), então **não usar ES modules**; usar `<script>` clássicos com um namespace global `BFCO` (`js/core/ns.js`). Sem `fetch`, sem URL externa.
- Fontes (Tinos, IBM Plex Sans/Mono) e Material Symbols Outlined empacotados em `assets/fonts/` (woff2 + licenças), declarados em `css/fonts.css` com fallback de sistema. Marca oficial em `assets/brand/` (não editar).
- `css/design-system.css`: `:root` com todos os tokens (cores, raios, sombras, espaços, medidas, fontes, escala de gráfico, tokens do Class) + classes da fundação (botões, cards, pílulas, quadrados de ícone, callouts, campos, chips, abas, modal, janela, popover, toast, tabela, andamento, indicadores). É o **único** lugar com literal de cor, raio ou sombra (com `css/marca-rede.css`, o white label, e `css/acessibilidade.css`, a acessibilidade pessoal: texto ampliado, alto contraste e modo calmo). Nunca repetir literais nas telas.
- `css/shell.css`: faixa de demonstração, sidebar, topbar, shell mobile, mockup de aparelho, apresentação. `css/telas.css`: layout por tela, só `var(--…)`.
- `js/core/`: `ns.js`, `escape.js` (`escapeHtml`, `safeHref`), `dom.js` (`h()`, `html` com crases (template marcado com escape automático)), `datas.js`, `aleatorio.js`, `bus.js`, `textos.js`, `store.js` (estado de interface + reset), `router.js` (rotas por hash, `#/professor/diario`).
- `js/db/`: dataset fictício único em tabelas normalizadas (`esquema.js`, `seed-*.js`, `db.js`, `consultas.js`, `verificar.js`); `BFCO.db.reset()` restaura tudo. Sem banco, sem SQL gerado.
- `js/ui/`: componentes; `js/shell/`: navegação por perfil, faixa de demonstração, desktop, mobile, aparelho; `js/views/<perfil>/`: uma view por tela; `js/apresentacao/`: os 13 passos; `js/app.js`: inicialização.
- `ferramentas/conferir.sh`: greps de conformidade (literais, `innerHTML`, recurso externo, módulos). Estrutura completa e ordem de carregamento: `documentacao/PLANO.md` §1.3 e §1.4.

## Regras inegociáveis
1. Academy é formação complementar online da BF&CO. Nunca altera notas, frequência, histórico ou grade oficial; fica em menu/área separada.
2. Sem kits de robótica, aulas presenciais, diplomas técnicos ou cursos "já existentes". Catálogo é ilustrativo.
3. Certificado sempre marcado "MODELO ILUSTRATIVO — SEM VALIDADE", sem QR funcional.
4. Selo discreto e permanente "Demonstração · dados fictícios" em telas com registros/indicadores. Ações simuladas confirmam com honestidade ("Atividade publicada na demonstração").
5. Nenhum dado pessoal real, nenhuma prefeitura/brasão real, nenhum resultado apresentado como comprovado.
6. Sem chat privado irrestrito adulto–menor, sem ranking de alunos, sem localização individual de transporte.
7. Segurança: nunca `innerHTML` com texto digitado; usar `textContent`/criação de nós.
8. Acessibilidade: contraste ≥ 4,5:1, foco visível, teclado, `aria-label` em botões só com ícone, estados com texto além de cor, `prefers-reduced-motion`.
9. Inclusão (CTX §22): nenhuma tela com diagnóstico, CID ou laudo; apoios e PEI só para a equipe autorizada e a família do estudante; nenhum estudante marcado como público da educação especial diante da turma (chamada, listas, telas projetáveis); Secretaria só com agregados; nada de "portador" ou "especial" como rótulo.

## Design System (resumo — o DS v2.1 completo em `documentacao/DESIGN_SYSTEM_BFCO.md` prevalece; dentro dele, §10 e §11 vencem as seções 1–9)
- Marca: quadrado sólido `#0A43D6` sem raio + wordmark Tinos "**BF&CO.** Class".
- Navy `#0A1D4D` / `#16306B`; primário `#0A43D6`, hover `#0833A8`; bg `#F4F6FA`; surface `#FFF`; bordas `#DFE4EC`; texto `#0B1220`/`#334155`/`#5F6F86`.
- Raios 6/8/12/16px; espaçamento 4–24px; Tinos para títulos e números grandes, IBM Plex Sans para interface.
- Shell desktop: sidebar navy 244px (recolhe para 80px), item ativo azul cheio; topbar 60px; notificações em popover; formulários em modal central (nunca drawer à direita).
- Família/Estudante: mobile-first, barra inferior Início · Agenda · Mensagens · Mais; mockup de celular no desktop.
- Famílias de cor só em ícones/selos: navy (rede), ciano `#0891B2` (alunos/famílias), violeta `#7C3AED` (pedagogia/Academy), rosa `#DB2777` (comunicação), laranja `#EA580C` (operações), slate `#64748B` (equipe).
- Situação: verde `#15803D`, vermelho `#C62828`, âmbar `#B45309`, azul `#0A43D6`, cinza.

## Fluxo de demonstração que sempre precisa funcionar
Professor seleciona turma → diário → marca presença → salva. Publica atividade de disciplina existente → aparece na agenda da Família → aparece no portal do Estudante. Estudante entra na Academy → conclui etapa → progresso atualiza → vê certificado ilustrativo. "Reiniciar demonstração" volta tudo.

Inclusão (a partir da E11b, CTX §22.7): Professor publica atividade com versão adaptada para a Estudante 02 → só ela e o Responsável 02 veem a versão adaptada (com pictogramas, "Ouvir", linguagem simples e quadro de Libras) → professor registra evolução no PEI → família vê → diário casa–escola nos dois sentidos → Secretaria só com agregados.

## Como trabalhar
- Uma etapa por vez, commits pequenos e descritivos.
- Testar em 1440, 1280 e 390px antes de concluir uma etapa.
- Decisões não fechadas (catálogo, faixas etárias, certificação, modelo comercial) ficam como "a validar".
