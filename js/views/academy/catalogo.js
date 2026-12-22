/* js/views/academy/catalogo.js — A2 Catálogo (#/academy/catalogo; PLANO §3.8; CTX §12.4 tela 2): no modo Estudante só
   aparece a linha adequada à etapa da persona (Estudante 01 vê Kids; Estudante EM 01 vê Future), com o aviso dizendo
   isso, e filtro por tema. O filtro redesenha só a lista (o foco fica no chip). Catálogo ilustrativo, sem compra. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, q = BFCO.q, P = BFCO.views.comum.partes, A = BFCO.views.academy.partes;
  var TODOS = 'todos';

  BFCO.views.academy.catalogo = {
    titulo: function () { return 'Catálogo'; },
    descricao: 'Catálogo ilustrativo de cursos livres online. O estudante vê só a linha adequada à própria etapa e filtra por tema.',
    tabelas: ['academy_matriculas', 'academy_progresso'],
    render: function (ctx) {
      var c = A.contexto(ctx), local = ctx.local;
      var cursos = c.linha ? q.cursosDaLinha(c.linha.id) : [];
      var temas = [];
      cursos.forEach(function (cu) { if (temas.indexOf(cu.tema) < 0) { temas.push(cu.tema); } });
      temas.sort();
      if (local.tema !== TODOS && temas.indexOf(local.tema) < 0) { local.tema = TODOS; }

      var lista = h('div', { class: 'acad-grade g3' });
      function filtrados() { return cursos.filter(function (cu) { return local.tema === TODOS || cu.tema === local.tema; }); }
      function resumo(n) { return n + ' ' + T.plural(n, 'curso', 'cursos') + (local.tema === TODOS ? '' : ' de ' + local.tema); }
      function desenhar() {
        var f = filtrados();
        BFCO.dom.limpar(lista);
        f.forEach(function (cu) { lista.appendChild(A.cardCurso(cu, c)); });
        return f.length;
      }
      var filtros = ui.filtros({
        rotuloChips: 'Filtrar por tema', ativo: local.tema,
        chips: [{ chave: TODOS, rotulo: 'Todos', contagem: cursos.length }].concat(temas.map(function (t) {
          return { chave: t, rotulo: t, contagem: cursos.filter(function (cu) { return cu.tema === t; }).length };
        })),
        aoEscolher: function (chave) { local.tema = chave; filtros.resumo(resumo(desenhar())); },
        resumo: ' '
      });
      filtros.resumo(resumo(desenhar()));

      return h('section', { class: 'view view-acad view-acad-catalogo' + (c.kids ? ' is-kids' : '') },
        A.cabecalho(c, { titulo: 'Catálogo', sub: c.kids ? 'Escolha um curso para começar.' : 'Cursos livres online, de nível introdutório. Abra um curso para ver objetivos, módulos e critérios de conclusão.', direita: ui.seloCatalogo({ sm: true }) }),
        c.linha
          ? h('div', { class: 'callout info' }, ui.icone('filter_alt'), h('div', null,
            h('span', { class: 'callout-k' }, 'Mostrando cursos da linha ' + c.linha.nome.replace('Academy ', '') + ', adequada à sua etapa'),
            h('p', null, c.linha.nome + ' · ' + c.linha.faixa + '. As outras linhas ficam disponíveis para estudantes das respectivas faixas etárias.')))
          : null,
        cursos.length ? filtros.el : null,
        cursos.length ? lista : P.vazio({ icone: 'auto_stories', titulo: 'Nenhum curso para esta etapa', texto: 'Não há linha da Academy configurada para a idade desta persona na demonstração.' }),
        A.avisoSeparada(),
        A.rodapeLegenda());
    }
  };
})(window.BFCO);
