/* js/views/gestao/turma.js — G5 Detalhe da turma (#/gestao/turmas/:id; PLANO §3.4, §6 E4): cabeçalho com série, turno, sala,
   regência e ocupação; abas Lista de chamada · Grade de horários · Professores por disciplina · Diário. A grade é a oficial
   (horarios/turma_disciplinas); a Gestão consulta, não edita. O diário mostra hoje e os últimos dias letivos com a situação
   (salvo/pendente) e a presença do dia: salvar no Professor reflete aqui. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, P = BFCO.views.comum.partes, G = BFCO.views.gestao.comum, db = BFCO.db;
  var ABAS = [{ chave: 'chamada', rotulo: 'Lista de chamada', icone: 'person' }, { chave: 'grade', rotulo: 'Grade de horários', icone: 'calendar_view_week' }, { chave: 'professores', rotulo: 'Professores por disciplina', icone: 'badge' }, { chave: 'diario', rotulo: 'Diário', icone: 'fact_check' }];
  var DIAS = ['seg', 'ter', 'qua', 'qui', 'sex'];

  function abaChamada(t, local) {
    var periodo = D.periodoAtual(), freqs = q.frequenciaPorEstudante(periodo ? periodo.id : null);
    var est = q.estudantesDaTurma(t.id).map(function (e) { return Object.assign({}, e, { freq: freqs[e.id] || null, vinculo: db.um('vinculos', { estudante_id: e.id }) }); });
    local.tabela = local.tabela || {};
    return ui.tabela({ caption: 'Lista de chamada · ' + t.nome, estado: local.tabela, porPagina: 35, selo: true, unidade: 'estudantes', linhas: est, idLinha: function (e) { return e.id; }, aoClicarLinha: function (e) { BFCO.router.ir('#/gestao/alunos/' + e.id); },
      vazio: { icone: 'person', titulo: 'Nenhum estudante matriculado' },
      colunas: [
        { chave: 'n', rotulo: 'Nº', num: true, ordenavel: false, render: function (e) { return h('span', { class: 'mono td-sec' }, String(est.indexOf(e) + 1)); } },
        { chave: 'nome', rotulo: 'Estudante', render: function (e) { return G.pessoaEstudante(e); } },
        { chave: 'idade', rotulo: 'Idade', num: true, valor: function (e) { return e.data_nascimento ? D.idade(e.data_nascimento) : null; }, render: function (e) { return e.data_nascimento ? D.idade(e.data_nascimento) + ' anos' : '—'; } },
        { chave: 'freq', rotulo: 'Frequência no bimestre', num: true, valor: function (e) { return e.freq ? e.freq.pct : null; }, render: function (e) { return e.freq && e.freq.pct !== null ? h('span', { class: 'mono' + (e.freq.pct < 75 ? ' txt-warn' : '') }, T.percentual(e.freq.pct)) : h('span', { class: 'td-sec' }, 'sem registros'); } },
        { chave: 'resp', rotulo: 'Responsável', valor: function (e) { var r = e.vinculo ? db.get('responsaveis', e.vinculo.responsavel_id) : null; return r ? r.nome : ''; }, render: function (e) { var r = e.vinculo ? db.get('responsaveis', e.vinculo.responsavel_id) : null; return r ? r.nome : h('span', { class: 'td-sec' }, '—'); } },
        { chave: 'acoes', rotulo: 'Ações', sr: true, classeTd: 'td-acoes', render: function (e) { return h('a', { class: 'btn-secondary btn-sm', href: '#/gestao/alunos/' + e.id, 'aria-label': 'Abrir ficha de ' + e.nome }, 'Abrir'); } }
      ] }).el;
  }
  function abaGrade(t) {
    var g = q.gradeDaTurma(t.id);
    if (g.vazia) { return P.vazio({ icone: 'calendar_view_week', titulo: 'Grade de horários não detalhada', texto: 'Na demonstração, a grade por horário está carregada para o 5º ano A e o 5º ano B. Os componentes curriculares desta turma estão na aba "Professores por disciplina".' }); }
    var linhas = g.slots.map(function (s) {
      var cels = [h('th', { scope: 'row', class: 'grade-slot' }, h('span', { class: 'mono' }, s.inicio + '–' + s.fim), h('span', { class: 'td-sec' }, s.ordem + 'ª aula'))];
      for (var d = 1; d <= 5; d++) { var hr = g.dias[d] && g.dias[d][s.ordem]; cels.push(h('td', null, hr && hr.disciplina ? h('span', { class: 'grade-disc' }, hr.disciplina.nome) : h('span', { class: 'td-sec' }, '—'))); }
      return h('tr', null, cels);
    });
    return h('div', { class: 'tbl-wrap grade-wrap' }, h('table', { class: 'tbl tbl-grade' },
      h('caption', { class: 'sr-only' }, 'Grade de horários semanal da turma ' + t.nome),
      h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Horário'), DIAS.map(function (d, i) { return h('th', { scope: 'col', class: D.diaSemana(D.HOJE) === i + 1 ? 'is-hoje' : null }, d.charAt(0).toUpperCase() + d.slice(1) + (D.diaSemana(D.HOJE) === i + 1 ? ' · hoje' : '')); }))),
      h('tbody', null, linhas)),
      h('div', { class: 'tbl-ft' }, h('div', { class: 'tbl-legenda' }, h('span', null, 'Grade oficial definida pela rede e pela escola'), ui.seloDemo({ sm: true }))));
  }
  function abaProfessores(t) {
    var tds = q.disciplinasDaTurma(t.id);
    return tds.length ? ui.tabela({ caption: 'Componentes curriculares e professores · ' + t.nome, estado: {}, porPagina: 20, selo: true, unidade: 'componentes', linhas: tds, colunas: [
      { chave: 'disciplina', rotulo: 'Componente curricular', valor: function (td) { return td.disciplina.nome; }, render: function (td) { return h('div', { class: 'td-pessoa' }, ui.cti('menu_book', 'c-pedag', { tam: 'sm' }), h('span', { class: 'tbl-link' }, td.disciplina.nome)); } },
      { chave: 'area', rotulo: 'Área', valor: function (td) { return td.disciplina.area || ''; }, render: function (td) { return td.disciplina.area || '—'; } },
      { chave: 'aulas', rotulo: 'Aulas por semana', num: true, valor: function (td) { return td.aulas_semana; }, render: function (td) { return h('span', { class: 'mono' }, String(td.aulas_semana || '—')); } },
      { chave: 'prof', rotulo: 'Professor(a)', valor: function (td) { return td.profissional ? td.profissional.nome : ''; }, render: function (td) { return td.profissional ? h('span', null, td.profissional.nome, t.regente && t.regente.id === td.profissional.id ? h('span', { class: 'td-sec' }, ' · regência') : null) : h('span', { class: 'td-sec' }, 'a definir'); } },
      { chave: 'vinculo', rotulo: 'Vínculo', valor: function (td) { return td.profissional ? td.profissional.vinculo : ''; }, render: function (td) { return td.profissional ? ui.pill(T.rotulo('vinculo', td.profissional.vinculo), { sm: true, icone: 'badge' }) : '—'; } }
    ] }).el : P.vazio({ icone: 'menu_book', titulo: 'Componentes não detalhados', texto: 'Na demonstração, a atribuição por componente está carregada para as turmas da E. M. Horizonte.' });
  }
  function abaDiario(t) {
    var hoje = q.diarioDoDia(t.id, D.HOJE), dias = q.diariosDaTurma(t.id, 10), resumo = q.resumoDiarioTurma(t.id), amostra = G.temAmostra(t.escola_id);
    if (!dias.length) { return P.vazio({ icone: 'fact_check', titulo: 'Sem aulas registradas', texto: 'Na demonstração, o diário de classe está carregado para o 5º ano A e o 5º ano B.' }); }
    return h('div', { class: 'stack' },
      h('div', { class: 'ind-band' },
        G.stat('today', 'c-pedag', 'Hoje · ' + D.fmtCurta(D.HOJE), hoje.aulas.length ? (hoje.salvo ? 'Salvo' : 'Pendente') : (amostra ? 'Sem registro' : 'Sem aula'), hoje.aulas.length ? G.plural(hoje.aulas.length, 'aula registrada', 'aulas registradas') + (hoje.salvo ? '' : ' · aguardando o professor') : (amostra ? 'Na amostra, as aulas registradas vão até a última sexta-feira' : 'Nenhuma aula hoje'), { warn: hoje.pendente }),
        G.stat('fact_check', 'c-pedag', 'Diários em dia no bimestre', resumo.pct !== null ? T.percentual(resumo.pct) : '—', resumo.salvas + ' de ' + resumo.aulas + ' aulas salvas' + (resumo.periodo ? ' · ' + resumo.periodo.nome : '')),
        G.stat('percent', 'c-aluno', 'Frequência no bimestre', t.freq && t.freq.pct !== null ? T.percentual(t.freq.pct) : '—', t.freq && t.freq.total ? T.numero(t.freq.total) + ' registros' : 'sem registros')),
      hoje.pendente ? G.callout('warn', 'pending', 'Diário de hoje pendente', 'O professor marca a presença e salva no perfil Professor. Quando salvar, a situação muda aqui e no dashboard.') : null,
      P.card('Últimos dias letivos', ui.tabela({ caption: 'Diário por dia · ' + t.nome, estado: {}, porPagina: 10, selo: true, unidade: 'dias', linhas: dias, colunas: [
        { chave: 'data', rotulo: 'Dia', valor: function (d) { return d.data; }, render: function (d) { return h('span', { class: 'mono' }, D.fmtDiaSemanaCurto(d.data) + ' ' + D.fmtCurta(d.data) + (d.data === D.HOJE ? ' · hoje' : '')); } },
        { chave: 'aulas', rotulo: 'Aulas', ordenavel: false, render: function (d) { return h('span', { class: 'td-sec' }, d.aulas.map(function (a) { return a.disciplina ? a.disciplina.nome : ''; }).join(' · ')); } },
        { chave: 'situacao', rotulo: 'Diário', valor: function (d) { return d.situacao; }, render: function (d) { return ui.selo('diario', d.situacao, { sm: true }); } },
        { chave: 'pct', rotulo: 'Presença do dia', num: true, valor: function (d) { return d.pct; }, render: function (d) { return d.pct !== null ? h('span', { class: 'mono' }, T.percentual(d.pct)) : h('span', { class: 'td-sec' }, 'sem chamada'); } }
      ] }).el, { icone: 'fact_check', familia: 'c-pedag', sub: 'Do mais recente ao mais antigo', semPadding: true }));
  }

  BFCO.views.gestao.turma = {
    titulo: function (ctx) { var t = db.get('turmas', ctx.params.id); return t ? t.nome : 'Turma'; },
    tabelas: ['turmas', 'matriculas', 'aulas', 'frequencias', 'horarios', 'turma_disciplinas', 'estudantes'],
    render: function (ctx) {
      var local = ctx.local, t = q.turma(ctx.params.id);
      if (!t) { return h('section', { class: 'view' }, G.voltar('#/gestao/turmas', 'Voltar para Turmas'), P.vazio({ icone: 'class', titulo: 'Turma não encontrada', acao: { rotulo: 'Ver as turmas', href: '#/gestao/turmas' } })); }
      t.freq = q.frequenciaTurma(t.id);
      var diario = q.diarioDoDia(t.id, D.HOJE);
      if (local.id !== t.id) { local.id = t.id; local.aba = null; local.tabela = {}; local.queryAba = null; }
      if (local.aba && !ABAS.some(function (a) { return a.chave === local.aba; })) { local.aba = null; }
      if (ctx.query.aba && ABAS.some(function (a) { return a.chave === ctx.query.aba; }) && local.queryAba !== ctx.query.aba) { local.aba = ctx.query.aba; local.queryAba = ctx.query.aba; }
      local.aba = local.aba || 'chamada';
      var abas = ui.abas({ abas: ABAS, ativa: local.aba, rotulo: 'Seções da turma', aoTrocar: function (c) { local.aba = c; }, conteudo: function (c) {
        if (c === 'grade') { return abaGrade(t); }
        if (c === 'professores') { return abaProfessores(t); }
        if (c === 'diario') { return abaDiario(t); }
        return abaChamada(t, local);
      } });
      return h('section', { class: 'view view-gestao-turma' },
        G.voltar('#/gestao/turmas', 'Voltar para Turmas'),
        P.cabecalho({ eyebrow: G.eyebrow(ctx, 'Turma'), titulo: t.nome, sub: (t.serie ? t.serie.nome : '') + ' · ' + T.rotulo('turno', t.turno) + (t.sala ? ' · ' + t.sala.nome : '') + ' · ' + (t.regente ? 'Regência: ' + t.regente.nome : 'sem regente definido'),
          direita: [diario.aulas.length ? ui.selo('diario', diario.salvo ? 'salvo' : 'pendente', { sm: true }) : null, h('a', { class: 'btn-secondary btn-sm', href: '#/gestao/alunos?t=' + t.id }, ui.icone('person'), 'Alunos da turma'),
            // E11b: atalho para a área restrita. A turma em si não mostra quem tem plano de apoio (chamada, lista e diário ficam iguais).
            h('a', { class: 'btn-secondary btn-sm', href: '#/gestao/inclusao' }, ui.icone('diversity_3'), 'Inclusão')] }),
        h('div', { class: 'ind-band' },
          G.stat('person', 'c-aluno', 'Estudantes', String(t.estudantes), 'de ' + t.capacidade + ' vagas · ocupação de ' + Math.round(100 * t.estudantes / (t.capacidade || 1)) + '%'),
          G.stat('percent', 'c-pedag', 'Frequência no bimestre', t.freq.pct !== null ? T.percentual(t.freq.pct) : '—', t.freq.periodo ? t.freq.periodo.nome : ''),
          G.stat('menu_book', 'c-pedag', 'Componentes', String(db.count('turma_disciplinas', { turma_id: t.id })), 'Grade oficial da série'),
          G.stat('assignment', 'c-pedag', 'Atividades publicadas', String(db.count('atividades', { turma_id: t.id, situacao: 'publicada' })), 'Visíveis à família e ao estudante')),
        G.temAmostra(t.escola_id) ? G.calloutAmostra(t.escola_id) : null,
        abas.el,
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    }
  };
})(window.BFCO);
