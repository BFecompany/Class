/* js/views/professor/meu-dia.js — P1 "Meu dia" (#/professor; PLANO §3.5; CTX §7): próximas aulas de hoje da turma em uso,
   pendências (diário de hoje, entregas em revisão, mensagens sem resposta), agenda da semana e as turmas do professor.
   Só leitura: as ações vivem no Diário, em Atividades e em Mensagens. Um único .btn-primary: "Abrir diário de hoje". */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, P = BFCO.views.comum.partes;

  function stat(icone, familia, rotulo, valor, detalhe, href) {
    var filhos = [
      h('div', { class: 'ind-k' }, ui.indIc(icone, familia), rotulo),
      h('div', { class: 'ind-v' }, String(valor)),
      detalhe ? h('div', { class: 'ind-d' }, detalhe) : null
    ];
    return href ? h('a', { class: 'ind-stat', href: href }, filhos) : h('div', { class: 'ind-stat' }, filhos);
  }
  function plural(n, um, varios) { return n + ' ' + T.plural(n, um, varios); }

  BFCO.views.professor.meuDia = {
    titulo: function () { return 'Meu dia'; },
    tabelas: ['aulas', 'frequencias', 'atividades', 'entregas', 'eventos', 'reunioes', 'conversas', 'mensagens'],
    render: function (ctx) {
      var ud = q.usuarioDemoAtual(), profId = ud ? ud.ref_id : 'prof-01';
      var turmaId = ctx.store.get('turmaId'), turma = q.turma(turmaId);
      var turmas = q.turmasDoProfessor(profId);
      var hoje = D.HOJE;
      var horarios = q.horariosDoDia(turmaId, hoje);
      var diario = q.diarioDoDia(turmaId, hoje);
      var aulasPorOrdem = {};
      diario.aulas.forEach(function (a) { aulasPorOrdem[a.ordem] = a; });
      var pendentes = turmas.filter(function (t) { return q.diarioDoDia(t.id, hoje).pendente; });
      var agenda = q.agendaProfessor(profId, hoje, D.somarDias(hoje, 6));
      var hojeItens = agenda.filter(function (i) { return D.soData(i.inicio) === hoje; });
      var emRevisao = 0;
      q.atividadesTurma(turmaId).forEach(function (a) { emRevisao += a.entregas.em_revisao || 0; });
      var conversas = q.conversasDoProfissional(profId).filter(function (c) { return c.situacao === 'aberta'; });
      var freq = q.frequenciaTurma(turmaId);
      var reunioesSemana = agenda.filter(function (i) { return i.origem === 'reuniao'; }).length;

      var frase = h('p', { class: 'sum-sentence' },
        D.fmtExtensa(hoje).replace(/^./, function (c) { return c.toUpperCase(); }) + '. ',
        h('strong', null, plural(horarios.length, 'aula', 'aulas')), ' no ' + (turma ? turma.nome : '') + ', ',
        h('strong', null, pendentes.length ? plural(pendentes.length, 'diário pendente', 'diários pendentes') : 'diários em dia'),
        reunioesSemana ? ' e ' + plural(reunioesSemana, 'reunião', 'reuniões') + ' nesta semana.' : '.');

      var aulas = horarios.length ? h('ul', { class: 'lista-simples' }, horarios.map(function (hr) {
        var a = aulasPorOrdem[hr.ordem];
        return h('li', { class: 'ag-item' },
          h('span', { class: 'ag-quando mono' }, hr.inicio + '–' + hr.fim),
          ui.cti('menu_book', 'c-pedag', { tam: 'sm' }),
          h('span', { class: 'ag-corpo' }, h('span', { class: 'ag-titulo' }, hr.disciplina ? hr.disciplina.nome : ''), a && a.conteudo ? h('span', { class: 'ag-desc' }, a.conteudo) : null),
          a ? ui.selo('diario', a.diario_situacao, { sm: true }) : null);
      })) : P.vazio({ icone: 'event_busy', titulo: 'Sem aulas hoje', texto: 'Esta turma não tem aulas previstas para hoje.' });

      var pend = [];
      pendentes.forEach(function (t) {
        pend.push(h('a', { class: 'ag-item ag-link', href: '#/professor/diario?turma=' + t.id },
          ui.cti('fact_check', 'c-pedag', { tam: 'sm' }), h('span', { class: 'ag-corpo' }, h('span', { class: 'ag-titulo' }, 'Diário de hoje · ' + t.nome), h('span', { class: 'ag-desc' }, 'Chamada e conteúdo ainda não salvos')), ui.selo('diario', 'pendente', { sm: true })));
      });
      if (emRevisao) {
        pend.push(h('a', { class: 'ag-item ag-link', href: '#/professor/atividades' },
          ui.cti('assignment', 'c-pedag', { tam: 'sm' }), h('span', { class: 'ag-corpo' }, h('span', { class: 'ag-titulo' }, plural(emRevisao, 'entrega em revisão', 'entregas em revisão')), h('span', { class: 'ag-desc' }, (turma ? turma.nome : '') + ' · aguardam devolutiva')), ui.selo('entrega', 'em_revisao', { sm: true })));
      }
      conversas.forEach(function (c) {
        pend.push(h('a', { class: 'ag-item ag-link', href: '#/professor/mensagens?conversa=' + c.id },
          ui.cti('chat', 'c-com', { tam: 'sm' }), h('span', { class: 'ag-corpo' }, h('span', { class: 'ag-titulo' }, c.assunto), h('span', { class: 'ag-desc' }, (c.responsavel ? c.responsavel.nome : (c.estudante ? c.estudante.nome : '')) + (c.estudante && c.responsavel ? ' · sobre ' + c.estudante.nome : '') + ' · aguarda resposta')), ui.selo('conversa', c.situacao, { sm: true })));
      });

      var agendaLista = agenda.filter(function (i) { return i.tipo !== 'feriado' || D.soData(i.inicio) >= hoje; }).slice(0, 8).map(function (i) {
        var href = i.atividade_id ? '#/professor/atividades/' + i.atividade_id : '#/professor/agenda';
        return P.itemAgenda(i, { href: href, selos: [i.turma ? ui.pill(i.turma.nome, { sm: true, icone: 'class' }) : (i.escopo === 'rede' ? ui.pill('Rede', { sm: true, icone: 'account_balance' }) : null)] });
      });

      var turmasLista = turmas.map(function (t) {
        var d = q.diarioDoDia(t.id, hoje);
        return h('a', { class: 'ag-item ag-link', href: '#/professor/turmas' },
          ui.cti('class', 'c-rede', { tam: 'sm' }),
          h('span', { class: 'ag-corpo' }, h('span', { class: 'ag-titulo' }, t.nome + (t.id === turmaId ? ' · em uso' : '')), h('span', { class: 'ag-desc' }, t.escola.nome_curto + ' · ' + T.rotulo('turno', t.turno) + ' · ' + plural(t.estudantes, 'estudante', 'estudantes'))),
          d.aulas.length ? ui.selo('diario', d.salvo ? 'salvo' : 'pendente', { sm: true }) : null);
      });

      return h('section', { class: 'view view-meu-dia' },
        P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def, turma ? turma.escola.nome_curto : ''), titulo: 'Meu dia',
          direita: h('a', { class: 'btn-primary', href: '#/professor/diario' }, ui.icone('fact_check'), 'Abrir diário de hoje') }),
        frase,
        h('div', { class: 'ind-band' },
          stat('menu_book', 'c-pedag', 'Aulas hoje', horarios.length, turma ? turma.nome : '', '#/professor/diario'),
          stat('fact_check', 'c-pedag', 'Diários pendentes', pendentes.length, pendentes.length ? pendentes.map(function (t) { return t.nome; }).join(' · ') : 'tudo salvo', '#/professor/diario'),
          stat('assignment', 'c-pedag', 'Entregas em revisão', emRevisao, turma ? turma.nome : '', '#/professor/atividades'),
          stat('chat', 'c-com', 'Mensagens sem resposta', conversas.length, 'canais institucionais', '#/professor/mensagens'),
          stat('percent', 'c-aluno', 'Frequência da turma', freq.pct !== null ? T.percentual(freq.pct) : '—', freq.periodo ? freq.periodo.nome : '', null)),
        h('div', { class: 'grade-2' },
          P.card('Aulas de hoje', aulas, { icone: 'menu_book', familia: 'c-pedag', sub: (turma ? turma.nome + ' · ' + turma.escola.nome_curto : '') + ' · ' + D.fmtCurta(hoje), rodape: h('a', { class: 'lnk', href: '#/professor/diario' }, 'Abrir diário de classe', ui.icone('arrow_forward')) }),
          P.card('Pendências', pend.length ? h('div', { class: 'lista-simples' }, pend) : P.vazio({ icone: 'task_alt', titulo: 'Nada pendente', texto: 'Diários salvos, entregas revisadas e mensagens respondidas.' }), { icone: 'pending_actions', familia: 'c-equipe', sub: plural(pend.length, 'item', 'itens') })),
        h('div', { class: 'grade-2' },
          P.card('Agenda da semana', agendaLista.length ? h('div', { class: 'lista-simples' }, agendaLista) : P.vazio({ icone: 'event', titulo: 'Semana livre', texto: 'Nenhum compromisso nos próximos 7 dias.' }), { icone: 'event', familia: 'c-com', sub: D.fmtCurta(hoje) + ' a ' + D.fmtCurta(D.somarDias(hoje, 6)), rodape: h('a', { class: 'lnk', href: '#/professor/agenda' }, 'Ver agenda completa', ui.icone('arrow_forward')) }),
          P.card('Minhas turmas', h('div', { class: 'lista-simples' }, turmasLista), { icone: 'class', familia: 'c-rede', sub: 'Troque a turma em uso no topo da tela', rodape: h('a', { class: 'lnk', href: '#/professor/turmas' }, 'Ver turmas e disciplinas', ui.icone('arrow_forward')) })),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios + ' · ' + T.avisos.nenhumEnvio));
    }
  };
})(window.BFCO);
