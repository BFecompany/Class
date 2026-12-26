/* js/views/estudante/disciplinas.js — E9 "Disciplinas" (#/estudante/disciplinas; PLANO §3.7, §6 E9b; CTX §9): componentes
   curriculares oficiais da turma, com o(a) professor(a) e as aulas por semana, e a grade de horários. No contêiner largo
   a grade é uma tabela (horário × dia); no estreito, uma lista por dia (sem rolagem lateral). A grade é a oficial da rede e
   da escola: a BF&CO. Academy não aparece aqui nem altera esta grade. Só leitura. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, P = BFCO.views.comum.partes;
  var DIAS = ['segunda', 'terça', 'quarta', 'quinta', 'sexta'];
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function gradeTabela(g, turma, hoje) {
    return h('div', { class: 'tbl-wrap grade-wrap grade-larga' }, h('table', { class: 'tbl tbl-grade' },
      h('caption', { class: 'sr-only' }, 'Grade de horários semanal da turma ' + turma.nome),
      h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Horário'), DIAS.map(function (d, i) { return h('th', { scope: 'col', class: hoje === i + 1 ? 'is-hoje' : null }, cap(d) + (hoje === i + 1 ? ' · hoje' : '')); }))),
      h('tbody', null, g.slots.map(function (s) {
        var cels = [h('th', { scope: 'row', class: 'grade-slot' }, h('span', { class: 'mono' }, s.inicio + '–' + s.fim), h('span', { class: 'td-sec' }, s.ordem + 'ª aula'))];
        for (var d = 1; d <= 5; d++) { var hr = g.dias[d] && g.dias[d][s.ordem]; cels.push(h('td', null, hr && hr.disciplina ? h('span', { class: 'grade-disc' }, hr.disciplina.nome) : h('span', { class: 'td-sec' }, '—'))); }
        return h('tr', null, cels);
      }))));
  }
  function gradeLista(g, hoje) {
    return h('div', { class: 'grade-dias' }, DIAS.map(function (d, i) {
      var doDia = g.dias[i + 1] || {};
      return h('section', { class: 'grade-dia' + (hoje === i + 1 ? ' is-hoje' : ''), 'aria-label': cap(d) + '-feira' },
        h('h3', { class: 'grade-dia-titulo' }, cap(d) + (hoje === i + 1 ? ' · hoje' : '')),
        h('ol', { class: 'grade-dia-aulas' }, g.slots.map(function (s) {
          var hr = doDia[s.ordem];
          return h('li', null, h('span', { class: 'mono grade-dia-hora' }, s.inicio), h('span', { class: 'grade-disc' }, hr && hr.disciplina ? hr.disciplina.nome : '—'));
        })));
    }));
  }

  BFCO.views.estudante.disciplinas = {
    titulo: function () { return 'Disciplinas'; },
    descricao: 'Componentes curriculares oficiais da turma, com professor(a) e aulas por semana, e a grade de horários. A grade é a da rede e da escola.',
    tabelas: ['turma_disciplinas', 'horarios'],
    render: function (ctx) {
      var ud = q.usuarioDemoAtual(), estId = ud ? ud.ref_id : ctx.store.get('personaEstudante');
      var kids = P.eKids(estId), tb = q.turmaDoEstudante(estId), turma = tb ? q.turma(tb.id) : null;
      if (!turma) {
        return h('section', { class: 'view' }, P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def), titulo: 'Disciplinas' }), P.vazio({ icone: 'class', titulo: 'Sem turma na demonstração', texto: 'Este estudante não tem matrícula ativa nesta demonstração.' }));
      }
      var tds = q.disciplinasDaTurma(turma.id), g = q.gradeDaTurma(turma.id), hoje = D.diaSemana(D.HOJE);
      var lista = tds.length ? h('ul', { class: 'lin-lista card', 'aria-label': 'Componentes curriculares de ' + turma.nome }, tds.map(function (td) {
        return h('li', { class: 'lin disc-lin' }, ui.cti('menu_book', 'c-pedag'),
          h('span', { class: 'lin-txt' }, h('span', { class: 'lin-titulo' }, td.disciplina.nome), h('span', { class: 'lin-sub' }, td.profissional ? td.profissional.nome : 'Professor(a) a definir')),
          td.aulas_semana ? h('span', { class: 'lin-selos' }, ui.pill(td.aulas_semana + ' ' + T.plural(td.aulas_semana, 'aula por semana', 'aulas por semana'), { sm: true, icone: 'schedule' })) : null);
      })) : P.vazio({ icone: 'menu_book', titulo: 'Componentes não detalhados', texto: 'A lista de componentes desta turma não está carregada na demonstração.' });
      var grade = g.vazia
        ? h('div', { class: 'callout' }, ui.icone('calendar_view_week'), h('div', null, h('span', { class: 'callout-k' }, 'Grade de horários não detalhada'), h('p', null, 'Na demonstração, a grade por horário está carregada só para algumas turmas. Os componentes da sua turma estão na lista acima.')))
        : h('div', { class: 'grade-bloco' }, gradeTabela(g, turma, hoje), gradeLista(g, hoje));

      return h('section', { class: 'view view-est-disciplinas' + (kids ? ' is-kids' : '') },
        P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def, turma.nome), titulo: 'Disciplinas', sub: kids ? 'O que você estuda e quando.' : 'Componentes curriculares da sua turma e a grade de horários da semana.' }),
        h('div', { class: 'mais-bloco' }, h('h2', { class: 'mais-titulo' }, 'Componentes curriculares'), lista),
        h('div', { class: 'mais-bloco' }, h('h2', { class: 'mais-titulo' }, 'Grade de horários'), grade),
        h('div', { class: 'callout info' }, ui.icone('info'), h('div', null, h('span', { class: 'callout-k' }, 'Grade oficial da escola'), h('p', null, 'Definida pela rede e pela escola. A BF&CO. Academy é formação complementar, fica em área separada e não altera esta grade.'))),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    }
  };
})(window.BFCO);
