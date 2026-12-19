# BF&CO. Class — Protótipo HTML interativo

Leia `documentacao/BFCO_CLASS_CONTEXT.md` integralmente antes de qualquer tarefa. Este arquivo resume as regras que não podem ser quebradas.

## O que estamos construindo
- Apresentação comercial + demonstração navegável dos 5 perfis (Secretaria, Gestão escolar, Professor, Família, Estudante) e da BF&CO. Academy.
- **Não** é sistema de produção: sem backend, login real, banco, API, envio de mensagens, pagamentos ou certificado real.
- Idioma da interface: português do Brasil.

## Stack e estrutura
- HTML/CSS/JS puros, sem build e sem dependências externas em tempo de execução. Deve abrir com duplo clique em `index.html` (file://), então **não usar ES modules**; usar `<script>` clássicos com um namespace global `BFCO`.
- Fontes (Tinos, IBM Plex Sans/Mono) e Material Symbols Outlined empacotados em `assets/`, com fallback.
- `css/tokens.css`: todas as cores, raios, espaçamentos, sombras e fontes em `:root`. Nunca repetir literais nas telas.
- `css/components.css`: botões, cards, tabelas, pílulas, modais, toasts, shell.
- `js/data.js`: dataset fictício único (Rede Municipal Exemplo, E. M. Horizonte, 5º ano A, Professor(a) 01, Estudante 01, Responsável 01...).
- `js/state.js`: estado em memória derivado do dataset; `resetDemo()` restaura tudo.
- `js/router.js`: navegação por hash (`#/professor/diario`).
- `js/views/*.js`: uma view por perfil/área.

## Regras inegociáveis
1. Academy é formação complementar online da BF&CO. Nunca altera notas, frequência, histórico ou grade oficial; fica em menu/área separada.
2. Sem kits de robótica, aulas presenciais, diplomas técnicos ou cursos "já existentes". Catálogo é ilustrativo.
3. Certificado sempre marcado "MODELO ILUSTRATIVO — SEM VALIDADE", sem QR funcional.
4. Selo discreto e permanente "Demonstração · dados fictícios" em telas com registros/indicadores. Ações simuladas confirmam com honestidade ("Atividade publicada na demonstração").
5. Nenhum dado pessoal real, nenhuma prefeitura/brasão real, nenhum resultado apresentado como comprovado.
6. Sem chat privado irrestrito adulto–menor, sem ranking de alunos, sem localização individual de transporte.
7. Segurança: nunca `innerHTML` com texto digitado; usar `textContent`/criação de nós.
8. Acessibilidade: contraste ≥ 4,5:1, foco visível, teclado, `aria-label` em botões só com ícone, estados com texto além de cor, `prefers-reduced-motion`.

## Design System (resumo — o DS v2.1 completo em `documentacao/DESIGN_SYSTEM_BFCO.md` prevalece; dentro dele, §10 e §11 vencem as seções 1–9)
- Marca: quadrado sólido `#0A43D6` sem raio + wordmark Tinos "**BF&CO.** Class".
- Navy `#0A1D4D` / `#16306B`; primário `#0A43D6`, hover `#0833A8`; bg `#F4F6FA`; surface `#FFF`; bordas `#DFE4EC`; texto `#0B1220`/`#334155`/`#64748B`.
- Raios 6/8/12/16px; espaçamento 4–24px; Tinos para títulos e números grandes, IBM Plex Sans para interface.
- Shell desktop: sidebar navy 244px (recolhe para 80px), item ativo azul cheio; topbar 60px; notificações em popover; formulários em modal central (nunca drawer à direita).
- Família/Estudante: mobile-first, barra inferior Início · Agenda · Mensagens · Mais; mockup de celular no desktop.
- Famílias de cor só em ícones/selos: navy (rede), ciano `#0891B2` (alunos/famílias), violeta `#7C3AED` (pedagogia/Academy), rosa `#DB2777` (comunicação), laranja `#EA580C` (operações), slate `#64748B` (equipe).
- Situação: verde `#15803D`, vermelho `#C62828`, âmbar `#B45309`, azul `#0A43D6`, cinza.

## Fluxo de demonstração que sempre precisa funcionar
Professor seleciona turma → diário → marca presença → salva. Publica atividade de disciplina existente → aparece na agenda da Família → aparece no portal do Estudante. Estudante entra na Academy → conclui etapa → progresso atualiza → vê certificado ilustrativo. "Reiniciar demonstração" volta tudo.

## Como trabalhar
- Uma etapa por vez, commits pequenos e descritivos.
- Testar em 1440, 1280 e 390px antes de concluir uma etapa.
- Decisões não fechadas (catálogo, faixas etárias, certificação, modelo comercial) ficam como "a validar".
