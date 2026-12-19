/* js/views/professor/turmas.js — P2 "Minhas turmas" (#/professor/turmas; PLANO §3.5): cards com as turmas e os componentes
   curriculares oficiais em que o professor atua (grade definida pela rede, CTX §2.1), frequência do bimestre, situação do
   diário de hoje e atalhos para Diário e Atividades. Escolher uma turma aqui muda a "turma em uso" (store.turmaId). */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, P = BFCO.views.comum.partes;

  function cardTurma(t, emUso, profId) {
    var diario = q.diarioDoDia(t.id, D.HOJE), freq = q.frequenciaTurma(t.id);
    var minhas = q.disciplinasDoProfissionalNaTurma(t.id, profId);
    var outras = q.disciplinasDaTurma(t.id).filter(function (td) { return td.profissional_id !== profId; });
    var atvs = q.atividadesTurma(t.id).filter(function (a) { return a.situacao === 'publicada'; }).length;
    return h('article', { class: 'card turma-card' + (emUso ? ' is-em-uso' : ''), 'aria-labelledby': 'turma-' + t.id },
      h('div', { class: 'card-hd' }, ui.cti('class', 'c-rede'),
        h('div', { style: { minWidth: '0' } }, h('h2', { class: 'card-title', id: 'turma-' + t.id }, t.nome), h('div', { class: 'card-sub' }, t.escola.nome_curto + ' · ' + T.rotulo('turno', t.turno) + (t.sala ? ' · ' + t.sala.nome : '') + ' · ' + t.estudantes + ' estudantes')),
        h('div', { class: 'card-acoes' }, emUso ? ui.pill('Em uso', { tom: 'nv', icone: 'check_circle', sm: true }) : h('button', { type: 'button', class: 'btn-secondary btn-sm', 'data-acao': 'usarTurma', 'data-id': t.id }, 'Usar esta turma'))),
      h('div', { class: 'card-bd stack' },
        h('div', null, h('span', { class: 'legenda' }, 'Componentes que você leciona'),
          h('div', { class: 'row', style: { marginTop: '6px' } }, minhas.map(function (td) { return ui.pill(td.disciplina.nome, { familia: 'c-pedag', icone: 'menu_book', sm: true }); }))),
        outras.length ? h('div', null, h('span', { class: 'legenda' }, 'Outros componentes da grade oficial'),
          h('div', { class: 'row', style: { marginTop: '6px' } }, outras.map(function (td) { return ui.pill(td.disciplina.nome + ' · ' + (td.profissional ? td.profissional.nome : ''), { icone: 'menu_book', sm: true }); }))) : null,
        ui.proporcao({ pct: freq.pct || 0, rotulo: 'Frequência da turma · ' + (freq.periodo ? freq.periodo.nome : ''), texto: freq.pct !== null ? T.percentual(freq.pct) : 'sem registros' }),
        h('div', { class: 'row' },
          diario.aulas.length ? ui.selo('diario', diario.salvo ? 'salvo' : 'pendente', { sm: true }) : ui.pill('Sem aula hoje', { sm: true, icone: 'event_busy' }),
          ui.pill(atvs + ' ' + T.plural(atvs, 'atividade publicada', 'atividades publicadas'), { sm: true, icone: 'assignment' }),
          t.regente ? ui.pill('Regência: ' + t.regente.nome, { sm: true, icone: 'badge' }) : null)),
      h('div', { class: 'card-ft' },
        h('a', { class: 'btn-secondary btn-sm', href: '#/professor/diario?turma=' + t.id }, ui.icone('fact_check'), 'Diário'),
        h('a', { class: 'btn-secondary btn-sm', href: '#/professor/atividades?turma=' + t.id }, ui.icone('assignment'), 'Atividades'),
        h('a', { class: 'btn-secondary btn-sm', href: '#/professor/agenda?turma=' + t.id }, ui.icone('event'), 'Agenda')));
  }

  BFCO.views.professor.turmas = {
    titulo: function () { return 'Minhas turmas'; },
    tabelas: ['aulas', 'frequencias', 'atividades', 'turma_disciplinas'],
    render: function (ctx) {
      var ud = q.usuarioDemoAtual(), profId = ud ? ud.ref_id : 'prof-01';
      var turmaId = ctx.store.get('turmaId');
      var turmas = q.turmasDoProfessor(profId);
      return h('section', { class: 'view view-turmas' },
        P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def), titulo: 'Minhas turmas', sub: 'Turmas e componentes curriculares oficiais em que você atua neste ano letivo. A grade é definida pela rede e pela escola; aqui ela é consultada, não alterada.' }),
        h('div', { class: 'turmas-grid' }, turmas.map(function (t) { return cardTurma(t, t.id === turmaId, profId); })),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    },
    acoes: {
      usarTurma: function (ev, el, ctx) {
        var id = el.getAttribute('data-id');
        if (BFCO.db.get('turmas', id)) { ctx.store.set('turmaId', id); ui.toast('Turma em uso: ' + BFCO.db.get('turmas', id).nome, { icone: 'class' }); }
      }
    }
  };
})(window.BFCO);
