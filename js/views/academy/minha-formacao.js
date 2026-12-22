/* js/views/academy/minha-formacao.js — A5 Minha formação (#/academy/minha-formacao; PLANO §3.8; CTX §12.4 tela 5):
   cursos em andamento e concluídos com o progresso por módulo, e os projetos feitos nos cursos (portfólio privado).
   Também serve à Família (#/familia/academy) como acompanhamento só de leitura do estudante selecionado: sem link para
   curso ou aula e sem a lista de projetos. Contagens simples; nada de pontos, medalhas ou comparação entre estudantes. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, db = BFCO.db, P = BFCO.views.comum.partes, A = BFCO.views.academy.partes;

  function stat(icone, rotulo, valor, apoio) {
    return h('div', { class: 'ind-stat' }, h('div', { class: 'ind-k' }, ui.indIc(icone, 'c-pedag'), rotulo), h('div', { class: 'ind-v' }, String(valor)), h('div', { class: 'ind-d' }, apoio));
  }
  function secao(id, titulo, filhos) {
    return h('section', { class: 'acad-sec', 'aria-labelledby': id }, h('h2', { class: 'acad-sec-titulo', id: id }, titulo), filhos);
  }

  var view = {
    titulo: function (ctx) { return ctx.def.perfil === 'familia' ? 'Acompanhamento na Academy' : 'Minha formação'; },
    descricao: function (ctx) {
      return ctx.def.perfil === 'familia'
        ? 'A Família acompanha o progresso e os certificados do estudante selecionado na formação complementar. Só leitura: as aulas são feitas pelo estudante, no perfil dele.'
        : 'Cursos em andamento e concluídos, progresso por módulo e projetos. Tudo separado de notas, frequência e histórico escolar.';
    },
    tabelas: ['academy_matriculas', 'academy_progresso', 'academy_certificados', 'vinculos'],
    render: function (ctx) {
      var c = A.contexto(ctx), nome = c.est ? c.est.nome : 'o estudante';
      if (c.familia && !c.autorizado) {
        return h('section', { class: 'view view-acad' }, A.cabecalho(c, { titulo: 'Acompanhamento na Academy' }),
          P.vazio({ icone: 'lock', titulo: 'Acompanhamento não autorizado', texto: 'O vínculo com ' + nome + ' não inclui o acompanhamento da Academy nesta demonstração.', acao: { rotulo: 'Voltar para Mais', icone: 'arrow_back', href: '#/familia/mais' } }));
      }
      var mats = q.matriculasAcademy(c.estId).filter(function (p) { return p && p.curso; });
      var andamento = mats.filter(function (p) { return !p.concluido; }).sort(function (a, b) { return b.pct - a.pct; });
      var concluidos = mats.filter(function (p) { return p.concluido; });
      var etapas = mats.reduce(function (s, p) { return s + p.concluidas; }, 0);
      var modelos = mats.filter(function (p) { return !!p.certificado; }).length;
      var projetos = c.familia ? [] : db.select('portfolio_itens', { estudante_id: c.estId, origem: 'academy' }, { ordenar: '-data' });

      var vazio = P.vazio(c.familia
        ? { icone: 'auto_stories', titulo: 'Nenhum curso iniciado', texto: nome + ' ainda não iniciou cursos da Academy.' }
        : { icone: 'auto_stories', titulo: 'Nenhum curso iniciado', texto: 'Escolha um curso da sua linha para começar.', acao: { rotulo: 'Abrir catálogo', icone: 'auto_stories', href: '#/academy/catalogo' } });

      return h('section', { class: 'view view-acad view-acad-formacao' + (c.kids && !c.familia ? ' is-kids' : '') },
        A.cabecalho(c, c.familia
          ? { titulo: 'Acompanhamento na Academy', sub: 'Progresso de ' + nome + ' nos cursos livres online. Só leitura: as aulas são feitas pelo estudante, no perfil dele.' }
          : { titulo: 'Minha formação', sub: c.kids ? 'Seus cursos e o quanto você já fez.' : 'Seus cursos, o progresso por módulo e os projetos que você fez. Só você, sua família autorizada e a escola acompanham.' }),
        mats.length ? h('div', { class: 'ind-band jornada-resumo' },
          stat('sync', 'Em andamento', andamento.length, T.plural(andamento.length, 'curso', 'cursos')),
          stat('check_circle', 'Concluídos', concluidos.length, T.plural(concluidos.length, 'curso', 'cursos')),
          c.familia ? stat('workspace_premium', 'Modelos', modelos, 'de certificado') : stat('task_alt', 'Etapas', etapas, 'concluídas')) : null,
        mats.length ? null : vazio,
        andamento.length ? secao('acad-h-and', 'Em andamento', h('div', { class: 'acad-grade' }, andamento.map(function (p) { return A.cardMatricula(p, c); }))) : null,
        concluidos.length ? secao('acad-h-conc', 'Concluídos', h('div', { class: 'acad-grade' }, concluidos.map(function (p) { return A.cardMatricula(p, c); }))) : null,
        c.familia
          ? h('a', { class: 'btn-secondary acad-sec-acao', href: c.base + '/certificados' }, ui.icone('workspace_premium'), 'Ver certificados')
          : P.card('Projetos', projetos.length ? h('ul', { class: 'lista-simples' }, projetos.map(function (it) {
            var m = db.get('academy_matriculas', it.ref_id), cu = m ? db.get('academy_cursos', m.curso_id) : null;
            return h('li', { class: 'ag-item' }, h('span', { class: 'ag-quando mono' }, D.fmtCurta(it.data)), ui.cti('lightbulb', 'c-pedag', { tam: 'sm' }),
              h('span', { class: 'ag-corpo' }, h('span', { class: 'ag-titulo' }, it.titulo), cu ? h('span', { class: 'ag-desc' }, cu.titulo) : null));
          })) : P.vazio({ icone: 'lightbulb', titulo: 'Nenhum projeto ainda', texto: 'Os projetos finais dos cursos aparecem aqui.' }),
            { icone: 'lightbulb', familia: 'c-pedag', sub: 'Portfólio privado: não é público nem comparado com o de outros estudantes' }),
        A.avisoSeparada(),
        A.rodapeLegenda());
    }
  };

  BFCO.views.academy.minhaFormacao = view;
  BFCO.views.familia.academy = view;   // Família › Mais › Academy: acompanhamento do estudante selecionado
})(window.BFCO);
