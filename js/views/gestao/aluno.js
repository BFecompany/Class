/* js/views/gestao/aluno.js — G3 Detalhe do aluno (#/gestao/alunos/:id; PLANO §3.4, §6 E4): página com cabeçalho (avatar, código,
   turma, matrícula) e cinco abas: Resumo · Matrícula · Frequência · Registros acadêmicos · Responsáveis. Registros restritos
   (apoio, registros pedagógicos, restrição alimentar) aparecem só como existência + .callout, nunca o conteúdo; nenhum
   endereço, documento ou diagnóstico é inventado. Aba ativa em ctx.local.aba. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, P = BFCO.views.comum.partes, G = BFCO.views.gestao.comum, db = BFCO.db;
  var ABAS = [{ chave: 'resumo', rotulo: 'Resumo', icone: 'person' }, { chave: 'matricula', rotulo: 'Matrícula', icone: 'badge' }, { chave: 'frequencia', rotulo: 'Frequência', icone: 'fact_check' }, { chave: 'registros', rotulo: 'Registros acadêmicos', icone: 'grading' }, { chave: 'responsaveis', rotulo: 'Responsáveis', icone: 'family_restroom' }];

  function tabelaSimples(colunas, linhas, caption, vazio) {
    return ui.tabela({ colunas: colunas, linhas: linhas, caption: caption, porPagina: 12, vazio: vazio, estado: {} }).el;
  }

  function abaResumo(e, turma, freq, pend) {
    var nPend = pend.documentos.length + pend.justificativas.length + pend.autorizacoes.length + pend.entregasPendentes;
    return h('div', { class: 'grade-2' },
      P.card('Dados da matrícula', P.dl([['Código', h('span', { class: 'mono' }, e.codigo_matricula)], ['Turma', turma ? turma.nome + ' · ' + T.rotulo('turno', turma.turno) : '—'], ['Idade', e.data_nascimento ? D.idade(e.data_nascimento) + ' anos' : '—'], ['Série', turma && turma.serie ? turma.serie.nome : '—'], ['Escola', turma ? turma.escola.nome : '—'], ['Regência', turma && turma.regente ? turma.regente.nome : 'sem regente definido']]), { icone: 'badge', familia: 'c-aluno' }),
      P.card('Frequência · ' + (freq.periodo ? freq.periodo.nome : 'bimestre'), freq.semRegistros ? P.vazio({ icone: 'fact_check', titulo: 'Sem registros de frequência', texto: 'Na demonstração, só o 5º ano A e o 5º ano B têm frequência lançada no bimestre.' }) : h('div', { class: 'stack' },
        ui.proporcao({ pct: freq.pct, rotulo: 'Presença em ' + freq.total + ' aulas', warn: freq.pct < 75, lg: true }),
        h('div', { class: 'row' }, ui.pill(freq.presencas + ' presenças', { tom: 'ok', icone: 'check_circle', sm: true }), ui.pill(freq.ausencias + ' ausências', { tom: freq.ausencias ? 'warn' : '', icone: 'warning', sm: true }), ui.pill(freq.justificadas + ' justificadas', { icone: 'remove', sm: true }))), { icone: 'fact_check', familia: 'c-pedag' }),
      P.card('Pendências', nPend ? h('ul', { class: 'lista-pend' },
        pend.documentos.map(function (s) { return h('li', null, ui.cti('description', 'c-equipe', { tam: 'sm' }), h('span', null, T.rotulo('tipoDocumento', s.tipo), h('span', { class: 'td-sec' }, ' · aberta em ' + D.fmtCurta(s.aberta_em))), ui.selo('solicitacao', s.situacao, { sm: true })); }),
        pend.justificativas.map(function (j) { return h('li', null, ui.cti('event_busy', 'c-aluno', { tam: 'sm' }), h('span', null, 'Justificativa de ausência', h('span', { class: 'td-sec' }, ' · ' + D.fmtCurta(j.data))), ui.selo('justificativa', j.situacao, { sm: true })); }),
        pend.autorizacoes.map(function (a) { var ev = db.get('eventos', a.evento_id); return h('li', null, ui.cti('event', 'c-com', { tam: 'sm' }), h('span', null, 'Autorização: ' + (ev ? ev.titulo : 'evento')), ui.selo('autorizacao', a.situacao, { sm: true })); }),
        pend.entregasPendentes ? h('li', null, ui.cti('assignment', 'c-pedag', { tam: 'sm' }), h('span', null, G.plural(pend.entregasPendentes, 'atividade sem entrega', 'atividades sem entrega')), ui.selo('entrega', 'pendente', { sm: true })) : null) : P.vazio({ icone: 'task_alt', titulo: 'Nada pendente' }), { icone: 'pending_actions', familia: 'c-equipe' }),
      P.card('Acompanhamento', h('div', { class: 'stack' },
        e.necessita_apoio ? G.calloutRestrito('Há registro de apoio para este estudante. O teor é restrito à equipe autorizada e não aparece na demonstração.') : G.callout('ok', 'check_circle', 'Sem registro de apoio', 'Nenhum acompanhamento específico registrado para este estudante.'),
        db.count('restricoes_alimentares', { estudante_id: e.id }) ? G.callout('warn', 'lock', 'Restrição alimentar registrada', 'O detalhe é restrito à nutrição e à equipe autorizada; a cozinha recebe a orientação pelo canal interno.') : null), { icone: 'health_and_safety', familia: 'c-equipe' }));
  }
  function abaMatricula(e) {
    var mats = db.select('matriculas', { estudante_id: e.id }, { ordenar: '-data' }).map(function (m) { return Object.assign({}, m, { turma: q.turma(m.turma_id) }); });
    var sols = db.select('solicitacoes_documentos', { estudante_id: e.id }, { ordenar: '-aberta_em' });
    return h('div', { class: 'stack' },
      P.card('Matrículas', tabelaSimples([
        { chave: 'ano', rotulo: 'Ano letivo', render: function (m) { return m.ano_letivo_id === 'al-2026' ? '2026' : m.ano_letivo_id; } },
        { chave: 'turma', rotulo: 'Turma', render: function (m) { return m.turma ? m.turma.nome + ' · ' + T.rotulo('turno', m.turma.turno) : '—'; } },
        { chave: 'data', rotulo: 'Data', render: function (m) { return h('span', { class: 'mono' }, D.fmtCurta(m.data)); } },
        { chave: 'situacao', rotulo: 'Situação', render: function (m) { return ui.selo('matricula', m.situacao, { sm: true }); } }
      ], mats, 'Matrículas de ' + e.nome), { icone: 'badge', familia: 'c-aluno', sub: 'Código ' + e.codigo_matricula, semPadding: true }),
      P.card('Solicitações de documentos', sols.length ? tabelaSimples([
        { chave: 'tipo', rotulo: 'Documento', render: function (s) { return T.rotulo('tipoDocumento', s.tipo); } },
        { chave: 'aberta_em', rotulo: 'Aberta em', render: function (s) { return h('span', { class: 'mono' }, D.fmtCurta(s.aberta_em)); } },
        { chave: 'atualizada_em', rotulo: 'Atualizada', render: function (s) { return h('span', { class: 'mono' }, D.fmtCurta(s.atualizada_em)); } },
        { chave: 'situacao', rotulo: 'Situação', render: function (s) { return ui.selo('solicitacao', s.situacao, { sm: true }); } }
      ], sols, 'Solicitações de documentos') : P.vazio({ icone: 'description', titulo: 'Nenhuma solicitação', texto: 'A família não pediu declarações ou histórico pelo aplicativo.' }), { icone: 'description', familia: 'c-equipe', semPadding: !!sols.length }),
      G.callout(null, 'lock', 'Documentos pessoais não aparecem', 'Certidão, CPF, comprovante de endereço e laudos ficam fora da demonstração. No produto, o acesso segue a política da rede e deixa rastro.'));
  }
  function abaFrequencia(e, local) {
    local.periodo = local.periodo || (D.periodoAtual() ? D.periodoAtual().id : null);
    var periodos = db.select('periodos', null, { ordenar: 'ordem' });
    var freq = q.frequenciaEstudante(e.id, local.periodo), ausencias = q.ausenciasEstudante(e.id, local.periodo);
    var seg = ui.seg({ sm: true, rotulo: 'Bimestre', valor: local.periodo, opcoes: periodos.map(function (p) { return { valor: p.id, rotulo: p.nome }; }), aoTrocar: function (v) { local.periodo = v; BFCO.router.atualizar(); } });
    return h('div', { class: 'stack' },
      h('div', { class: 'row', style: { justifyContent: 'space-between' } }, seg.el, ui.pill('Mínimo de referência: 75% (a validar)', { icone: 'info', sm: true })),
      freq.semRegistros ? P.vazio({ icone: 'fact_check', titulo: 'Sem registros neste bimestre', texto: 'Na demonstração, só o 5º ano A e o 5º ano B têm frequência lançada, e apenas no 3º bimestre.' }) : h('div', { class: 'grade-2' },
        P.card('Presença no bimestre', h('div', { class: 'stack' }, ui.proporcao({ pct: freq.pct, rotulo: freq.presencas + ' de ' + freq.total + ' aulas', warn: freq.pct < 75, lg: true }),
          h('div', { class: 'row' }, ui.pill(freq.presencas + ' presenças', { tom: 'ok', icone: 'check_circle', sm: true }), ui.pill(freq.ausencias + ' ausências', { tom: freq.ausencias ? 'warn' : '', icone: 'warning', sm: true }), ui.pill(freq.justificadas + ' justificadas', { icone: 'remove', sm: true })),
          freq.pct < 75 ? G.callout('warn', 'warning', 'Abaixo do mínimo de referência', 'A coordenação e a família recebem o aviso pelos canais institucionais.') : null), { icone: 'fact_check', familia: 'c-pedag' }),
        P.card('Dias com ausência', ausencias.length ? tabelaSimples([
          { chave: 'data', rotulo: 'Data', render: function (a) { return h('span', { class: 'mono' }, D.fmtDiaSemanaCurto(a.data) + ' ' + D.fmtCurta(a.data)); } },
          { chave: 'aulas', rotulo: 'Aulas', num: true, render: function (a) { return String(a.aulas); } },
          { chave: 'situacao', rotulo: 'Situação', render: function (a) { return ui.selo('frequencia', a.situacao, { sm: true }); } },
          { chave: 'just', rotulo: 'Justificativa', render: function (a) { return a.justificativa ? ui.selo('justificativa', a.justificativa.situacao, { sm: true }) : h('span', { class: 'td-sec' }, 'não enviada'); } }
        ], ausencias, 'Dias com ausência') : P.vazio({ icone: 'check_circle', titulo: 'Nenhuma ausência no bimestre' }), { icone: 'event_busy', familia: 'c-aluno', semPadding: !!ausencias.length })));
  }
  function abaRegistros(e) {
    var b = q.boletim(e.id), atvs = q.atividadesEstudante(e.id), regs = db.select('registros_pedagogicos', { estudante_id: e.id }, { ordenar: '-data' });
    var colunas = [{ chave: 'disciplina', rotulo: 'Componente', render: function (d) { return d.disciplina.nome; } }].concat(b.periodos.map(function (p) { return { chave: p.id, rotulo: p.nome, num: true, ordenavel: false, render: function (d) { var v = d.porPeriodo[p.id]; return v === null || v === undefined ? h('span', { class: 'td-sec' }, '—') : h('span', { class: 'mono' }, T.numero(v)); } }; }));
    return h('div', { class: 'stack' },
      P.card('Boletim · avaliações publicadas à família', b.disciplinas.length ? tabelaSimples(colunas, b.disciplinas, 'Boletim de ' + e.nome) : P.vazio({ icone: 'grading', titulo: 'Sem notas publicadas', texto: 'Na demonstração, só o 5º ano A tem avaliações publicadas às famílias.' }), { icone: 'grading', familia: 'c-pedag', sub: 'Médias por bimestre dos componentes oficiais', semPadding: !!b.disciplinas.length }),
      P.card('Atividades e entregas', atvs.length ? tabelaSimples([
        { chave: 'titulo', rotulo: 'Atividade', render: function (a) { return h('span', null, a.titulo, h('span', { class: 'td-sec' }, ' · ' + (a.disciplina ? a.disciplina.nome : ''))); } },
        { chave: 'prazo', rotulo: 'Prazo', render: function (a) { return a.prazo ? h('span', { class: 'mono' }, D.fmtCurta(a.prazo)) : '—'; } },
        { chave: 'situacaoEntrega', rotulo: 'Entrega', render: function (a) { return ui.selo('entrega', a.situacaoEntrega, { sm: true }); } }
      ], atvs, 'Atividades de ' + e.nome) : P.vazio({ icone: 'assignment', titulo: 'Nenhuma atividade publicada para a turma' }), { icone: 'assignment', familia: 'c-pedag', semPadding: !!atvs.length }),
      P.card('Registros pedagógicos', h('div', { class: 'stack' }, G.calloutRestrito(), regs.length ? h('ul', { class: 'lista-pend' }, regs.map(function (r) { var a = db.get('profissionais', r.autor_id); return h('li', null, ui.cti('lock', 'c-equipe', { tam: 'sm' }), h('span', null, T.rotulo('tipoRegistro', r.tipo), h('span', { class: 'td-sec' }, ' · ' + (a ? a.nome : '') + ' · ' + D.fmtCurta(r.data))), ui.pill('Conteúdo restrito', { tom: 'nv', icone: 'lock', sm: true })); })) : h('p', { class: 'small txt-3' }, 'Nenhum registro pedagógico para este estudante.')), { icone: 'lock', familia: 'c-equipe', sub: G.plural(regs.length, 'registro', 'registros') + ' · só tipo, autor e data' }),
      G.callout('info', 'auto_stories', 'BF&CO. Academy', T.avisos.academySeparada));
  }
  function abaResponsaveis(e) {
    var resps = q.responsaveisDoEstudante(e.id);
    return h('div', { class: 'stack' },
      resps.length ? tabelaSimples([
        { chave: 'nome', rotulo: 'Responsável', render: function (r) { return h('div', { class: 'td-pessoa' }, ui.avatar(ui.iniciais(r.nome), { tam: 'sm' }), h('span', { class: 'tbl-link' }, r.nome)); } },
        { chave: 'parentesco', rotulo: 'Parentesco', render: function (r) { return T.rotulo('parentesco', r.vinculo.parentesco); } },
        { chave: 'autorizado', rotulo: 'Vínculo', render: function (r) { return r.vinculo.autorizado ? ui.pill('Autorizado', { tom: 'ok', icone: 'verified_user', sm: true }) : ui.pill('Sem autorização', { tom: 'warn', icone: 'block', sm: true }); } },
        { chave: 'canal', rotulo: 'Canal preferido', render: function (r) { return ui.pill(T.rotulo('canalPreferido', r.prefere_canal), { icone: r.prefere_canal === 'app' ? 'smartphone' : 'storefront', sm: true }); } },
        { chave: 'academy', rotulo: 'Vê Academy', render: function (r) { return r.vinculo.pode_ver_academy ? ui.pill('Sim', { icone: 'check', sm: true }) : ui.pill('Não', { icone: 'remove', sm: true }); } }
      ], resps, 'Responsáveis de ' + e.nome) : P.vazio({ icone: 'family_restroom', titulo: 'Nenhum responsável vinculado' }),
      G.callout(null, 'lock', 'Contatos não aparecem', 'Telefone, e-mail e endereço dos responsáveis ficam fora da demonstração. O contato com a família acontece pelos canais institucionais, com registro.'));
  }

  BFCO.views.gestao.aluno = {
    titulo: function (ctx) { var e = db.get('estudantes', ctx.params.id); return e ? e.nome : 'Estudante'; },
    tabelas: ['estudantes', 'matriculas', 'frequencias', 'aulas', 'notas', 'entregas', 'solicitacoes_documentos', 'justificativas', 'vinculos', 'responsaveis'],
    render: function (ctx) {
      var local = ctx.local, e = db.get('estudantes', ctx.params.id);
      if (!e) { return h('section', { class: 'view' }, G.voltar('#/gestao/alunos', 'Voltar para Alunos'), P.vazio({ icone: 'person_off', titulo: 'Estudante não encontrado', texto: 'O cadastro pode ter sido desfeito ao reiniciar a demonstração.', acao: { rotulo: 'Ver a lista de alunos', href: '#/gestao/alunos' } })); }
      var turmaBase = q.turmaDoEstudante(e.id), turma = turmaBase ? q.turma(turmaBase.id) : null, mat = q.matriculaAtiva(e.id);
      var freq = q.frequenciaEstudante(e.id), pend = q.pendenciasEstudante(e.id);
      if (local.id !== e.id) { local.id = e.id; local.aba = null; local.periodo = null; local.queryAba = null; }
      if (local.aba && !ABAS.some(function (a) { return a.chave === local.aba; })) { local.aba = null; }
      if (ctx.query.aba && ABAS.some(function (a) { return a.chave === ctx.query.aba; }) && local.queryAba !== ctx.query.aba) { local.aba = ctx.query.aba; local.queryAba = ctx.query.aba; }
      local.aba = local.aba || 'resumo';
      var abas = ui.abas({ abas: ABAS, ativa: local.aba, rotulo: 'Seções da ficha do estudante', aoTrocar: function (c) { local.aba = c; }, conteudo: function (c) {
        if (c === 'matricula') { return abaMatricula(e); }
        if (c === 'frequencia') { return abaFrequencia(e, local); }
        if (c === 'registros') { return abaRegistros(e); }
        if (c === 'responsaveis') { return abaResponsaveis(e); }
        return abaResumo(e, turma, freq, pend);
      } });
      return h('section', { class: 'view view-gestao-aluno' },
        G.voltar(turma ? '#/gestao/alunos?t=' + turma.id : '#/gestao/alunos', 'Voltar para Alunos'),
        h('div', { class: 'view-hd' },
          h('div', { class: 'det-topo aluno-topo' }, ui.avatar(ui.iniciais(e.nome), { tam: 'lg' }),
            h('div', { class: 'view-hd-txt' }, h('span', { class: 'sum-eyebrow' }, G.eyebrow(ctx, 'Ficha do estudante')), h('h1', { class: 'view-titulo', tabindex: '-1' }, e.nome),
              h('div', { class: 'row aluno-meta' }, h('span', { class: 'mono' }, e.codigo_matricula), turma ? h('a', { class: 'lnk', href: '#/gestao/turmas/' + turma.id }, turma.nome + ' · ' + T.rotulo('turno', turma.turno)) : h('span', { class: 'txt-3' }, 'sem turma ativa'), mat ? ui.selo('matricula', mat.situacao, { sm: true }) : null, e.cadastrado_na_demo ? ui.pill('Cadastrado na demonstração', { tom: 'info', icone: 'fiber_new', sm: true }) : null))),
          h('div', { class: 'view-hd-acoes' }, turma ? h('a', { class: 'btn-secondary btn-sm', href: '#/gestao/turmas/' + turma.id }, ui.icone('class'), 'Ver turma') : null, ui.seloDemo({ sm: true }))),
        abas.el,
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    }
  };
})(window.BFCO);
