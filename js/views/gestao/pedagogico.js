/* js/views/gestao/pedagogico.js — G6 Coordenação pedagógica (#/gestao/pedagogico; PLANO §3.4, §6 E4; CTX §6): períodos letivos
   (passos), diários por turma (hoje e no bimestre), avaliações agendadas e calendário do mês. Os números saem de BFCO.q.*
   (mesma pendência de diário do dashboard). Academy fica fora: só o lembrete de que é formação complementar separada.
   Nas unidades sem dado nominal: proporção "diários em dia" do indicador agregado e o .hint-card. Na Mirante, os indicadores
   agregados continuam e a turma de amostra entra em "Diários por turma" e "Avaliações agendadas", com o aviso de amostra. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, P = BFCO.views.comum.partes, G = BFCO.views.gestao.comum, db = BFCO.db;

  function passosPeriodos() {
    var periodos = db.select('periodos', null, { ordenar: 'ordem' }), atual = D.periodoAtual();
    return h('div', { class: 'steps steps-periodos' }, periodos.map(function (p) {
      var feito = p.fim < D.HOJE, cur = atual && atual.id === p.id;
      return h('div', { class: 'step' + (cur ? ' cur' : '') }, h('span', { class: 'card-step' + (feito ? ' done' : (cur ? '' : ' todo')), 'aria-hidden': 'true' }, feito ? ui.icone('check') : String(p.ordem)),
        h('span', { class: 'step-txt' }, h('span', null, p.nome), h('span', { class: 'td-sec' }, D.fmtCurta(p.inicio) + ' a ' + D.fmtCurta(p.fim) + ' · ' + T.situacao('periodo', p.situacao).rotulo)));
    }));
  }
  function proporcaoBimestre() {
    var p = D.periodoAtual();
    if (!p) { return null; }
    var total = D.diasLetivos(p.inicio, p.fim).length, feitos = D.diasLetivos(p.inicio, D.HOJE).length;
    return ui.proporcao({ valor: feitos, total: total, rotulo: p.nome + ' · dias letivos decorridos', texto: feitos + ' de ' + total + ' dias letivos' });
  }

  BFCO.views.gestao.pedagogico = {
    titulo: function () { return 'Pedagógico'; },
    tabelas: ['aulas', 'frequencias', 'avaliacoes', 'eventos', 'turmas'],
    render: function (ctx) {
      var local = ctx.local, escola = G.escolaAtual(ctx), nominal = G.temNominal(escola.id), ind = q.indicadoresEscola(escola.id);
      var amostra = !nominal && G.temAmostra(escola.id);
      local.turno = local.turno || 'todos'; local.cal = local.cal || { modo: 'mes', data: D.HOJE }; local.tabela = local.tabela || {}; local.tabAval = local.tabAval || {};
      var eventos = q.agendaEscola(escola.id, '2026-02-01', '2026-12-31').filter(function (i) { return i.publico !== 'estudantes'; }).map(function (i) { return { id: i.id, inicio: i.inicio, titulo: i.titulo + (i.turma_id && db.get('turmas', i.turma_id) ? ' · ' + db.get('turmas', i.turma_id).nome : ''), tipo: i.tipo, href: '#/gestao/agenda' }; });
      var cal = ui.calendario({ estado: local.cal, eventos: eventos, rotulo: 'Calendário pedagógico', semSeletor: true });
      var cabecalho = P.cabecalho({ eyebrow: G.eyebrow(ctx), titulo: 'Coordenação pedagógica', sub: 'Períodos letivos, situação dos diários por turma, avaliações agendadas e calendário. A coordenação acompanha; o registro é do professor.' });
      var academy = G.callout('info', 'auto_stories', 'BF&CO. Academy em área separada', T.avisos.academySeparada);
      var cPeriodos = P.card('Períodos letivos', h('div', { class: 'stack' }, passosPeriodos(), proporcaoBimestre()), { icone: 'date_range', familia: 'c-rede', sub: 'Ano letivo 2026 · 4 bimestres' });
      var agregados = nominal ? null : h('div', { class: 'grade-2' },
            P.card('Diários em dia', h('div', { class: 'stack' }, ui.proporcao({ pct: ind.diarios_em_dia_pct, rotulo: 'Indicador agregado da unidade', lg: true, warn: ind.diarios_em_dia_pct < 90 }), h('p', { class: 'small txt-3' }, 'Diários pendentes informados pela unidade: ' + T.numero(ind.pendencias.diarios || 0) + '.')), { icone: 'fact_check', familia: 'c-pedag' }),
            P.card('Frequência no bimestre', ui.proporcao({ pct: ind.frequencia_periodo, rotulo: 'Média da unidade', lg: true }), { icone: 'percent', familia: 'c-aluno' }));
      if (!nominal && !amostra) {
        return h('section', { class: 'view view-gestao-pedagogico' }, cabecalho, cPeriodos, agregados,
          G.hintNominal({ complemento: 'e não detalha diários por turma nem avaliações' }),
          P.card(null, cal.el, { classe: 'card-cal' }), academy, h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
      }
      var periodo = D.periodoAtual();
      var turmas = q.turmasDaEscola(escola.id).map(function (t) { return Object.assign(t, { diario: q.diarioDoDia(t.id, D.HOJE), resumo: q.resumoDiarioTurma(t.id, periodo ? periodo.id : null), freq: q.frequenciaTurma(t.id) }); });
      var comRegistro = turmas.filter(function (t) { return t.resumo.aulas > 0; }), pendHoje = turmas.filter(function (t) { return t.diario.pendente; });
      var lista = turmas.filter(function (t) { return amostra || local.turno === 'todos' || t.turno === local.turno; });
      var avals = q.avaliacoesDaEscola(escola.id, D.HOJE);
      var filtros = ui.filtros({ chips: [{ chave: 'todos', rotulo: 'Todos os turnos', contagem: turmas.length }].concat(escola.turnos.map(function (tn) { return { chave: tn, rotulo: T.rotulo('turno', tn), contagem: turmas.filter(function (t) { return t.turno === tn; }).length }; })), ativo: local.turno, rotuloChips: 'Filtrar turmas por turno', aoEscolher: function (c) { local.turno = c; BFCO.router.atualizar(); } });
      var tabelaDiarios = ui.tabela({ caption: 'Diários por turma · ' + escola.nome_curto, estado: local.tabela, porPagina: 20, selo: true, unidade: lista.length === 1 ? 'turma' : 'turmas', linhas: lista, idLinha: function (t) { return t.id; }, aoClicarLinha: function (t) { BFCO.router.ir('#/gestao/turmas/' + t.id + '?aba=diario'); },
        rodapeExtra: h('span', { class: 'td-sec' }, amostra ? 'Na amostra, as aulas registradas vão até a última sexta-feira; hoje ainda não tem diário.' : 'Na demonstração, só o 5º A e o 5º B têm aulas registradas; as demais turmas mostram "sem registros".'),
        colunas: [
          { chave: 'nome', rotulo: 'Turma', valor: function (t) { return (t.serie ? t.serie.ordem : 0) * 10 + t.nome; }, render: function (t) { return h('div', { class: 'td-pessoa' }, ui.cti('class', 'c-rede', { tam: 'sm' }), h('div', null, h('a', { class: 'tbl-link', href: '#/gestao/turmas/' + t.id + '?aba=diario' }, t.nome), h('div', { class: 'td-sec' }, T.rotulo('turno', t.turno)))); } },
          { chave: 'regente', rotulo: 'Regência', valor: function (t) { return t.regente ? t.regente.nome : ''; }, render: function (t) { return t.regente ? t.regente.nome : h('span', { class: 'td-sec' }, '—'); } },
          { chave: 'hoje', rotulo: 'Aulas hoje', num: true, valor: function (t) { return t.diario.aulas.length; }, render: function (t) { return t.diario.aulas.length ? String(t.diario.aulas.length) : h('span', { class: 'td-sec' }, '—'); } },
          { chave: 'diario', rotulo: 'Diário de hoje', valor: function (t) { return t.diario.aulas.length ? (t.diario.salvo ? 'salvo' : 'pendente') : 'zz'; }, render: function (t) { return t.diario.aulas.length ? ui.selo('diario', t.diario.salvo ? 'salvo' : 'pendente', { sm: true }) : h('span', { class: 'td-sec' }, 'sem registros'); } },
          { chave: 'emdia', rotulo: 'Diários em dia no bimestre', num: true, valor: function (t) { return t.resumo.pct; }, render: function (t) { return t.resumo.pct !== null ? ui.proporcao({ pct: t.resumo.pct, rotulo: t.nome, texto: T.percentual(t.resumo.pct) + ' · ' + t.resumo.salvas + ' de ' + t.resumo.aulas, warn: t.resumo.pct < 90 }) : h('span', { class: 'td-sec' }, 'sem registros'); } },
          { chave: 'freq', rotulo: 'Frequência', num: true, valor: function (t) { return t.freq.pct; }, render: function (t) { return t.freq.pct !== null ? h('span', { class: 'mono' }, T.percentual(t.freq.pct)) : h('span', { class: 'td-sec' }, '—'); } }
        ] });
      var tabelaAval = ui.tabela({ caption: 'Avaliações agendadas', estado: local.tabAval, porPagina: 10, selo: true, unidade: 'avaliações', linhas: avals, vazio: { icone: 'grading', titulo: 'Nenhuma avaliação agendada' }, colunas: [
        { chave: 'data', rotulo: 'Data', valor: function (a) { return a.data; }, render: function (a) { return h('span', { class: 'mono' }, D.fmtDiaSemanaCurto(a.data) + ' ' + D.fmtCurta(a.data)); } },
        { chave: 'turma', rotulo: 'Turma', valor: function (a) { return a.turma ? a.turma.nome : ''; }, render: function (a) { return a.turma ? h('a', { class: 'tbl-link', href: '#/gestao/turmas/' + a.turma.id }, a.turma.nome) : '—'; } },
        { chave: 'disciplina', rotulo: 'Componente', valor: function (a) { return a.disciplina ? a.disciplina.nome : ''; }, render: function (a) { return a.disciplina ? a.disciplina.nome : '—'; } },
        { chave: 'periodo', rotulo: 'Bimestre', valor: function (a) { return a.periodo ? a.periodo.ordem : 0; }, render: function (a) { return a.periodo ? a.periodo.nome : '—'; } },
        { chave: 'fam', rotulo: 'Resultado à família', valor: function (a) { return a.publicada_familia ? 1 : 0; }, render: function (a) { return a.publicada_familia ? ui.pill('Publicado', { tom: 'ok', icone: 'check_circle', sm: true }) : ui.pill('Após correção', { icone: 'schedule', sm: true }); } }
      ] });
      if (amostra) {
        var am = q.amostraNominal(escola.id);
        return h('section', { class: 'view view-gestao-pedagogico' }, cabecalho, cPeriodos, agregados, G.calloutAmostra(escola.id),
          P.card('Diários por turma', tabelaDiarios.el, { icone: 'fact_check', familia: 'c-pedag', sub: 'Turma de amostra · ' + am.turmas.length + ' de ' + T.numero(am.deTurmas) + ' turmas da unidade', semPadding: true }),
          h('div', { class: 'grade-2 grade-2-larga' },
            P.card('Avaliações agendadas', tabelaAval.el, { icone: 'grading', familia: 'c-pedag', sub: 'Avaliações oficiais da turma de amostra; o resultado vai à família depois da correção', semPadding: true }),
            P.card(null, cal.el, { classe: 'card-cal' })),
          academy, h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
      }
      return h('section', { class: 'view view-gestao-pedagogico' }, cabecalho,
        h('div', { class: 'ind-band' },
          G.stat('fact_check', 'c-pedag', 'Diários pendentes hoje', T.numero(ind.pendencias.diarios || 0), pendHoje.length ? pendHoje.map(function (t) { return t.nome; }).join(' · ') : 'Todos os diários de hoje salvos', { warn: !!(ind.pendencias.diarios) }),
          G.stat('task_alt', 'c-pedag', 'Diários em dia', T.percentual(ind.diarios_em_dia_pct), 'Indicador da unidade no bimestre'),
          G.stat('percent', 'c-aluno', 'Frequência no bimestre', T.percentual(ind.frequencia_periodo), 'Mínimo de referência de 75% (a validar)'),
          G.stat('grading', 'c-pedag', 'Avaliações agendadas', T.numero(avals.length), 'De hoje até o fim do ano letivo')),
        cPeriodos,
        P.card('Diários por turma', h('div', { class: 'stack' }, filtros.el, tabelaDiarios.el), { icone: 'fact_check', familia: 'c-pedag', sub: comRegistro.length + ' de ' + turmas.length + ' turmas com aulas registradas no bimestre' }),
        h('div', { class: 'grade-2 grade-2-larga' },
          P.card('Avaliações agendadas', tabelaAval.el, { icone: 'grading', familia: 'c-pedag', sub: 'Avaliações oficiais da grade; o resultado vai à família depois da correção', semPadding: true }),
          P.card(null, cal.el, { classe: 'card-cal' })),
        academy,
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    },
    acoes: { usarHorizonte: G.usarHorizonte }
  };
})(window.BFCO);
