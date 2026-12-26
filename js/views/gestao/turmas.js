/* js/views/gestao/turmas.js — G4 Turmas (#/gestao/turmas; PLANO §3.4, §6 E4): resumo da unidade, alternância Cards/Tabela
   (ctx.local.modo), chips de turno e busca. Cada turma mostra série, turno, sala, regência, ocupação (proporção) e a situação
   do diário de hoje quando há aulas registradas (na demonstração: 5º A e 5º B). Nas unidades sem dado nominal: .hint-card
   e a tabela "Estudantes por etapa e turno" vinda dos agregados. Na Mirante, a turma de amostra aparece como card, com o
   aviso de amostra, entre os indicadores agregados e essa tabela. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, P = BFCO.views.comum.partes, G = BFCO.views.gestao.comum, db = BFCO.db;

  function enriquecer(t) {
    var diario = q.diarioDoDia(t.id, D.HOJE), freq = q.frequenciaTurma(t.id);
    var profs = {};
    db.select('turma_disciplinas', { turma_id: t.id }).forEach(function (td) { profs[td.profissional_id] = true; });
    return Object.assign(t, { diario: diario, freq: freq, professores: Object.keys(profs).length, ocupacao: t.capacidade ? Math.round(100 * t.estudantes / t.capacidade) : 0 });
  }
  function seloDiario(t) {
    if (!t.diario.aulas.length) { return ui.pill('Sem diário hoje', { sm: true, icone: 'event_busy', title: t.escola_id === 'hz' ? 'Na demonstração, só o 5º A e o 5º B têm aulas registradas' : 'Na amostra, as aulas registradas vão até a última sexta-feira' }); }
    return ui.selo('diario', t.diario.salvo ? 'salvo' : 'pendente', { sm: true });
  }
  function cardTurma(t) {
    return h('article', { class: 'card turma-card', 'aria-labelledby': 'gt-' + t.id },
      h('div', { class: 'card-hd' }, ui.cti('class', 'c-rede'),
        h('div', { style: { minWidth: '0' } }, h('h2', { class: 'card-title', id: 'gt-' + t.id }, h('a', { class: 'tbl-link', href: '#/gestao/turmas/' + t.id }, t.nome)), h('div', { class: 'card-sub' }, (t.serie ? t.serie.nome : '') + ' · ' + T.rotulo('turno', t.turno) + (t.sala ? ' · ' + t.sala.nome : ''))),
        h('div', { class: 'card-acoes' }, seloDiario(t))),
      h('div', { class: 'card-bd stack' },
        ui.proporcao({ valor: t.estudantes, total: t.capacidade, rotulo: 'Ocupação', texto: t.estudantes + ' de ' + t.capacidade + ' vagas' }),
        h('div', { class: 'row' },
          t.regente ? ui.pill('Regência: ' + t.regente.nome, { sm: true, icone: 'badge' }) : ui.pill(G.plural(t.professores, 'professor', 'professores'), { sm: true, icone: 'badge' }),
          t.freq.pct !== null ? ui.pill('Frequência ' + T.percentual(t.freq.pct), { sm: true, icone: 'percent' }) : null)),
      h('div', { class: 'card-ft' },
        h('a', { class: 'btn-secondary btn-sm', href: '#/gestao/turmas/' + t.id }, ui.icone('open_in_new'), 'Abrir turma'),
        h('a', { class: 'btn-secondary btn-sm', href: '#/gestao/alunos?t=' + t.id }, ui.icone('person'), 'Alunos')));
  }

  BFCO.views.gestao.turmas = {
    titulo: function () { return 'Turmas'; },
    tabelas: ['turmas', 'matriculas', 'aulas', 'frequencias'],
    render: function (ctx) {
      var local = ctx.local, escola = G.escolaAtual(ctx), nominal = G.temNominal(escola.id), ind = q.indicadoresEscola(escola.id);
      var sl = q.salasDaEscola(escola.id), amostra = !nominal && G.temAmostra(escola.id);
      local.modo = local.modo || 'cards'; local.turno = local.turno || 'todos'; local.busca = local.busca || ''; local.tabela = local.tabela || {};
      var cabecalho = P.cabecalho({ eyebrow: G.eyebrow(ctx), titulo: 'Turmas', sub: 'Turmas da unidade por série e turno, com ocupação, regência e a situação do diário de hoje. A grade curricular é definida pela rede e consultada aqui.' });
      var banda = h('div', { class: 'ind-band' },
        G.stat('class', 'c-rede', 'Turmas', T.numero(ind.turmas), T.listaTurnos(escola.turnos)),
        G.stat('person', 'c-aluno', 'Estudantes', T.numero(ind.estudantes), 'Ocupação de ' + T.percentual(ind.ocupacaoPct)),
        G.stat('meeting_room', 'c-oper', 'Salas e espaços', T.numero(sl.total), (sl.completo ? T.numero(sl.aula) + ' salas de aula · capacidade' : 'Capacidade total') + ' de ' + T.numero(ind.capacidade) + ' estudantes'),
        G.stat('badge', 'c-equipe', 'Professores', T.numero(ind.professores), 'Lotados na unidade', { href: '#/gestao/equipe' }));
      if (!nominal) {
        var epe = q.estudantesPorEtapa(escola.id).map(function (r) { return Object.assign({}, r, { etapa: db.get('etapas', r.etapa_id) }); });
        return h('section', { class: 'view view-gestao-turmas' }, cabecalho, banda,
          amostra ? G.calloutAmostra(escola.id) : G.hintNominal({ complemento: 'e a distribuição por etapa e turno' }),
          amostra ? h('div', { class: 'turmas-grid' }, q.turmasDaEscola(escola.id).map(enriquecer).map(cardTurma)) : null,
          P.card('Estudantes por etapa e turno', ui.tabela({ caption: 'Estudantes por etapa e turno · ' + escola.nome_curto, estado: local.tabela, selo: true, unidade: 'linhas', linhas: epe, colunas: [
            { chave: 'etapa', rotulo: 'Etapa', valor: function (r) { return r.etapa ? r.etapa.nome : r.etapa_id; }, render: function (r) { return r.etapa ? r.etapa.nome : r.etapa_id; } },
            { chave: 'turno', rotulo: 'Turno', valor: function (r) { return T.rotulo('turno', r.turno); }, render: function (r) { return T.rotulo('turno', r.turno); } },
            { chave: 'estudantes', rotulo: 'Estudantes', num: true, render: function (r) { return h('span', { class: 'mono' }, T.numero(r.estudantes)); } },
            { chave: 'prop', rotulo: 'Proporção', ordenavel: false, render: function (r) { return ui.proporcao({ valor: r.estudantes, total: ind.estudantes, semLegenda: true, rotulo: r.etapa ? r.etapa.nome : '' }); } }
          ] }).el, { icone: 'bar_chart', familia: 'c-rede', sub: 'Indicadores agregados da unidade', semPadding: true }),
          h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
      }
      var todas = q.turmasDaEscola(escola.id).map(enriquecer);
      function filtrar() { return todas.filter(function (t) { return (local.turno === 'todos' || t.turno === local.turno) && (!local.busca || ui.filtros.casa(t.nome + ' ' + (t.serie ? t.serie.nome : '') + ' ' + (t.regente ? t.regente.nome : ''), local.busca)); }); }
      var contagens = { todos: todas.length };
      todas.forEach(function (t) { contagens[t.turno] = (contagens[t.turno] || 0) + 1; });
      var pendentes = todas.filter(function (t) { return t.diario.pendente; }).length;
      var lista = filtrar();
      var filtros = ui.filtros({
        busca: { valor: local.busca, placeholder: 'Buscar turma, série ou regente', rotulo: 'Buscar turmas', aoMudar: function (v) { local.busca = v; BFCO.router.atualizar(); } },
        chips: [{ chave: 'todos', rotulo: 'Todos os turnos', contagem: contagens.todos }].concat(escola.turnos.map(function (tn) { return { chave: tn, rotulo: T.rotulo('turno', tn), icone: tn === 'manha' ? 'wb_sunny' : (tn === 'tarde' ? 'wb_twilight' : 'dark_mode'), contagem: contagens[tn] || 0 }; })),
        ativo: local.turno, rotuloChips: 'Filtrar por turno', aoEscolher: function (c) { local.turno = c; BFCO.router.atualizar(); }
      });
      var seg = ui.seg({ sm: true, rotulo: 'Modo de exibição', valor: local.modo, opcoes: [{ valor: 'cards', rotulo: 'Cards', icone: 'grid_view' }, { valor: 'tabela', rotulo: 'Tabela', icone: 'table_rows' }], aoTrocar: function (v) { local.modo = v; BFCO.router.atualizar(); } });
      var corpo;
      if (!lista.length) { corpo = P.vazio({ icone: 'class', titulo: 'Nenhuma turma encontrada', texto: 'Ajuste a busca ou o turno.' }); }
      else if (local.modo === 'cards') { corpo = h('div', { class: 'turmas-grid' }, lista.map(cardTurma)); }
      else {
        corpo = P.card(null, ui.tabela({ caption: 'Turmas de ' + escola.nome_curto, estado: local.tabela, porPagina: 20, selo: true, unidade: 'turmas', linhas: lista, idLinha: function (t) { return t.id; }, aoClicarLinha: function (t) { BFCO.router.ir('#/gestao/turmas/' + t.id); }, colunas: [
          { chave: 'nome', rotulo: 'Turma', valor: function (t) { return (t.serie ? t.serie.ordem : 0) * 10 + t.nome; }, render: function (t) { return h('div', { class: 'td-pessoa' }, ui.cti('class', 'c-rede', { tam: 'sm' }), h('div', null, h('a', { class: 'tbl-link', href: '#/gestao/turmas/' + t.id }, t.nome), h('div', { class: 'td-sec' }, t.serie ? t.serie.nome : ''))); } },
          { chave: 'turno', rotulo: 'Turno', valor: function (t) { return T.rotulo('turno', t.turno); }, render: function (t) { return T.rotulo('turno', t.turno); } },
          { chave: 'sala', rotulo: 'Sala', valor: function (t) { return t.sala ? t.sala.nome : ''; }, render: function (t) { return t.sala ? t.sala.nome : '—'; } },
          { chave: 'regente', rotulo: 'Regência', valor: function (t) { return t.regente ? t.regente.nome : ''; }, render: function (t) { return t.regente ? t.regente.nome : h('span', { class: 'td-sec' }, G.plural(t.professores, 'professor', 'professores')); } },
          { chave: 'estudantes', rotulo: 'Estudantes', num: true, render: function (t) { return h('span', { class: 'mono' }, t.estudantes + ' / ' + t.capacidade); } },
          { chave: 'freq', rotulo: 'Frequência', num: true, valor: function (t) { return t.freq.pct; }, render: function (t) { return t.freq.pct !== null ? h('span', { class: 'mono' }, T.percentual(t.freq.pct)) : h('span', { class: 'td-sec' }, 'sem registros'); } },
          { chave: 'diario', rotulo: 'Diário hoje', valor: function (t) { return t.diario.aulas.length ? (t.diario.salvo ? 'salvo' : 'pendente') : 'zz'; }, render: seloDiario },
          { chave: 'acoes', rotulo: 'Ações', sr: true, classeTd: 'td-acoes', render: function (t) { return h('a', { class: 'btn-secondary btn-sm', href: '#/gestao/alunos?t=' + t.id, 'aria-label': 'Alunos de ' + t.nome }, 'Alunos'); } }
        ] }).el, { classe: 'card-tabela' });
      }
      return h('section', { class: 'view view-gestao-turmas' }, cabecalho, banda,
        h('div', { class: 'row turmas-barra' }, filtros.el, seg.el),
        pendentes ? G.callout('warn', 'pending', G.plural(pendentes, 'turma com diário de hoje pendente', 'turmas com diário de hoje pendente'), 'O professor salva o diário no perfil Professor; a situação muda aqui na hora.') : null,
        corpo,
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    },
    acoes: { usarHorizonte: G.usarHorizonte }
  };
})(window.BFCO);
