/* js/views/gestao/documentos.js — G11 Documentos (#/gestao/documentos; PLANO §3.4, §6 E9a; CTX §6.3, §10): central da
   secretaria escolar em três abas: solicitações de documentos (ciclo recebida → em análise → pronta), justificativas de
   ausência e autorizações de eventos. Mudar a situação é simulado: nenhum documento é emitido e nada é enviado.
   O motivo de uma justificativa é registro restrito; aceitar não mexe na frequência (o diário continua com o professor). */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, db = BFCO.db;
  var P = BFCO.views.comum.partes, G = BFCO.views.gestao.comum, O = BFCO.views.comum.oper;
  var ABAS = [{ chave: 'documentos', rotulo: 'Solicitações', icone: 'description' }, { chave: 'justificativas', rotulo: 'Justificativas', icone: 'event_busy' }, { chave: 'autorizacoes', rotulo: 'Autorizações', icone: 'task_alt' }];
  var SIT_SOL = ['recebida', 'em_analise', 'pendente_documento', 'pronta'], SIT_JUS = ['enviada', 'em_analise', 'aceita'];
  var PASSO = { recebida: 1, em_analise: 2, pendente_documento: 2, pronta: 3 };

  // E10: a família é avisada quando a secretaria escolar muda a situação (o sino dela abre a tela do registro)
  function notificarFamilia(respId, tipo, titulo, tabela, id) {
    if (!respId) { return; }
    db.insert('notificacoes', { destinatario_tipo: 'responsavel', destinatario_id: respId, tipo: tipo, titulo: titulo, ref_tabela: tabela, ref_id: id, criada_em: P.agora(), lida: false });
  }
  function avisar(dominio, v) { ui.toast(T.toasts.situacaoAtualizada + ': ' + T.situacao(dominio, v).rotulo.toLowerCase() + '. Nenhum documento foi emitido.', { icone: 'description' }); }

  function abaDocumentos(escola, local) {
    local.filtroSol = local.filtroSol || 'todas'; local.tabSol = local.tabSol || {};
    var todas = q.solicitacoesDaEscola(escola.id);
    function filtrar() { return todas.filter(function (s) { return local.filtroSol === 'todas' || (local.filtroSol === 'abertas' ? s.situacao !== 'pronta' : s.situacao === local.filtroSol); }); }
    function resumo(l) { return G.plural(l.length, 'solicitação', 'solicitações'); }
    var lista = filtrar();
    var tabela = ui.tabela({ caption: 'Solicitações de documentos · ' + escola.nome_curto, estado: local.tabSol, porPagina: 10, selo: true, unidade: 'solicitações', linhas: lista, idLinha: function (s) { return s.id; },
      vazio: { icone: 'description', titulo: 'Nenhuma solicitação neste filtro', texto: 'As famílias pedem documentos pelo aplicativo; os pedidos aparecem aqui.' },
      colunas: [
        { chave: 'tipo', rotulo: 'Documento', valor: function (s) { return T.rotulo('tipoDocumento', s.tipo); }, render: function (s) { return h('div', { class: 'td-pessoa' }, ui.cti('description', 'c-equipe', { tam: 'sm' }), h('div', { style: { minWidth: '0' } }, h('span', { class: 'tbl-link' }, T.rotulo('tipoDocumento', s.tipo)), h('div', { class: 'td-sec' }, 'aberta em ' + D.fmtCurta(s.aberta_em)))); } },
        { chave: 'estudante', rotulo: 'Estudante', valor: function (s) { return s.estudante ? s.estudante.nome : ''; }, render: function (s) { return s.estudante ? h('a', { class: 'tbl-link', href: '#/gestao/alunos/' + s.estudante.id + '?aba=matricula' }, s.estudante.nome) : '—'; } },
        { chave: 'resp', rotulo: 'Solicitante', valor: function (s) { return s.responsavel ? s.responsavel.nome : ''; }, render: function (s) { return s.responsavel ? s.responsavel.nome : '—'; } },
        { chave: 'andamento', rotulo: 'Andamento', ordenavel: false, render: function (s) { return ui.trilho({ total: 3, feitas: PASSO[s.situacao] || 0, rotulo: 'Andamento da solicitação', unidade: 'passos', compacto: true }); } },
        { chave: 'situacao', rotulo: 'Situação', valor: function (s) { return SIT_SOL.indexOf(s.situacao); }, render: function (s) { return ui.selo('solicitacao', s.situacao, { sm: true }); } },
        { chave: 'acoes', rotulo: 'Ações', sr: true, classeTd: 'td-acoes', render: function (s) {
          return O.btnSituacao({ id: 'sol-sit-' + s.id, dominio: 'solicitacao', valores: SIT_SOL, atual: s.situacao, alvo: T.rotulo('tipoDocumento', s.tipo) + (s.estudante ? ' de ' + s.estudante.nome : ''), aoEscolher: function (v) { db.lote(function () { db.update('solicitacoes_documentos', s.id, { situacao: v, atualizada_em: P.agora() }); notificarFamilia(s.responsavel_id, 'documento', T.rotulo('tipoDocumento', s.tipo) + (s.estudante ? ' de ' + s.estudante.nome : '') + ': situação alterada para "' + T.situacao('solicitacao', v).rotulo + '" na demonstração', 'solicitacoes_documentos', s.id); }); avisar('solicitacao', v); } });
        } }
      ] });
    var filtros = ui.filtros({ chips: [{ chave: 'todas', rotulo: 'Todas', contagem: todas.length }, { chave: 'abertas', rotulo: 'Em aberto', icone: 'schedule', contagem: todas.filter(function (s) { return s.situacao !== 'pronta'; }).length }, { chave: 'pendente_documento', rotulo: 'Pendentes de documento', icone: 'pending', contagem: todas.filter(function (s) { return s.situacao === 'pendente_documento'; }).length }, { chave: 'pronta', rotulo: 'Prontas', icone: 'check_circle', contagem: todas.filter(function (s) { return s.situacao === 'pronta'; }).length }],
      ativo: local.filtroSol, rotuloChips: 'Filtrar solicitações', resumo: resumo(lista), aoEscolher: function (c) { local.filtroSol = c; var l = filtrar(); tabela.atualizar(l); filtros.resumo(resumo(l)); } });
    return h('div', { class: 'stack' }, filtros.el, tabela.el,
      G.callout(null, 'info', 'Ciclo da solicitação', 'Recebida → Em análise → Pronta. "Pendente de documento" indica que a família precisa entregar algo. Na demonstração, mudar a situação não emite declaração, histórico nem transferência.'));
  }
  function abaJustificativas(escola, local) {
    local.tabJus = local.tabJus || {};
    var lista = q.justificativasDaEscola(escola.id);
    var tabela = ui.tabela({ caption: 'Justificativas de ausência · ' + escola.nome_curto, estado: local.tabJus, porPagina: 10, selo: true, unidade: 'justificativas', linhas: lista, idLinha: function (j) { return j.id; },
      vazio: { icone: 'event_busy', titulo: 'Nenhuma justificativa', texto: 'Quando uma família justificar uma ausência pelo aplicativo, o registro aparece aqui.' },
      colunas: [
        { chave: 'estudante', rotulo: 'Estudante', valor: function (j) { return j.estudante.nome; }, render: function (j) { return G.pessoaEstudante(j.estudante); } },
        { chave: 'turma', rotulo: 'Turma', valor: function (j) { return j.estudante.turma ? j.estudante.turma.nome : ''; }, render: function (j) { return j.estudante.turma ? j.estudante.turma.nome : '—'; } },
        { chave: 'data', rotulo: 'Ausência em', valor: function (j) { return j.data; }, render: function (j) { return h('span', { class: 'mono' }, D.fmtCurta(j.data)); } },
        { chave: 'resp', rotulo: 'Enviada por', valor: function (j) { return j.responsavel ? j.responsavel.nome : ''; }, render: function (j) { return j.responsavel ? j.responsavel.nome : '—'; } },
        { chave: 'motivo', rotulo: 'Motivo', ordenavel: false, classeTd: 'td-texto', render: function (j) { return h('span', { class: 'td-sec' }, j.motivo); } },
        { chave: 'situacao', rotulo: 'Situação', valor: function (j) { return SIT_JUS.indexOf(j.situacao); }, render: function (j) { return ui.selo('justificativa', j.situacao, { sm: true }); } },
        { chave: 'acoes', rotulo: 'Ações', sr: true, classeTd: 'td-acoes', render: function (j) {
          return O.btnSituacao({ id: 'jus-sit-' + j.id, dominio: 'justificativa', valores: SIT_JUS, atual: j.situacao, alvo: 'justificativa de ' + j.estudante.nome, aoEscolher: function (v) { db.lote(function () { db.update('justificativas', j.id, { situacao: v }); notificarFamilia(j.responsavel_id, 'documento', 'Justificativa de ausência de ' + j.estudante.nome + ' (' + D.fmtCurta(j.data) + '): situação alterada para "' + T.situacao('justificativa', v).rotulo + '" na demonstração', 'justificativas', j.id); }); ui.toast(T.toasts.situacaoAtualizada + ': ' + T.situacao('justificativa', v).rotulo.toLowerCase() + '. A frequência não foi alterada.', { icone: 'event_busy' }); } });
        } }
      ] });
    return h('div', { class: 'stack' }, tabela.el,
      G.calloutRestrito('O motivo detalhado e eventuais anexos não aparecem na demonstração. Aceitar uma justificativa registra a decisão da secretaria escolar; o lançamento "ausência justificada" no diário continua sendo feito pelo professor.'));
  }
  function abaAutorizacoes(escola, local) {
    local.tabAut = local.tabAut || {};
    var lista = q.autorizacoesDaEscola(escola.id);
    var tabela = ui.tabela({ caption: 'Autorizações de eventos · ' + escola.nome_curto, estado: local.tabAut, porPagina: 10, selo: true, unidade: 'autorizações', linhas: lista, idLinha: function (a) { return a.id; },
      vazio: { icone: 'task_alt', titulo: 'Nenhuma autorização pedida', texto: 'Eventos que exigem autorização da família aparecem aqui.' },
      colunas: [
        { chave: 'evento', rotulo: 'Evento', valor: function (a) { return a.evento ? a.evento.titulo : ''; }, render: function (a) { return h('div', { class: 'td-pessoa' }, ui.cti('event', 'c-com', { tam: 'sm' }), h('div', { style: { minWidth: '0' } }, h('span', { class: 'tbl-link' }, a.evento ? a.evento.titulo : 'Evento'), a.evento ? h('div', { class: 'td-sec mono' }, D.fmtCurta(a.evento.inicio)) : null)); } },
        { chave: 'estudante', rotulo: 'Estudante', valor: function (a) { return a.estudante.nome; }, render: function (a) { return G.pessoaEstudante(a.estudante); } },
        { chave: 'resp', rotulo: 'Responsável', valor: function (a) { return a.responsavel ? a.responsavel.nome : ''; }, render: function (a) { return a.responsavel ? a.responsavel.nome : '—'; } },
        { chave: 'respondida_em', rotulo: 'Resposta', valor: function (a) { return a.respondida_em || ''; }, render: function (a) { return a.respondida_em ? h('span', { class: 'mono' }, D.fmtDataHora(a.respondida_em)) : h('span', { class: 'td-sec' }, 'sem resposta'); } },
        { chave: 'situacao', rotulo: 'Situação', valor: function (a) { return a.situacao; }, render: function (a) { return ui.selo('autorizacao', a.situacao, { sm: true }); } },
        { chave: 'acoes', rotulo: 'Ações', sr: true, classeTd: 'td-acoes', render: function (a) {
          return a.situacao === 'pendente' ? h('button', { type: 'button', class: 'btn-secondary btn-sm', 'aria-label': 'Lembrar ' + (a.responsavel ? a.responsavel.nome : 'a família') + ' da autorização de ' + a.estudante.nome, onclick: function () { notificarFamilia(a.responsavel_id, 'evento', 'Lembrete da escola: autorização pendente de ' + a.estudante.nome + (a.evento ? ' para ' + a.evento.titulo : '') + ' (registrado na demonstração)', 'autorizacoes', a.id); ui.toast(T.toasts.lembreteSimulado, { icone: 'notifications' }); } }, ui.icone('notifications'), 'Lembrar') : null;
        } }
      ] });
    return h('div', { class: 'stack' }, tabela.el,
      G.callout(null, 'info', 'Quem autoriza é a família', 'A resposta é dada pelo responsável no aplicativo. A escola acompanha e lembra quem ainda não respondeu; não responde no lugar da família.'));
  }

  BFCO.views.gestao.documentos = {
    titulo: function () { return 'Documentos'; },
    tabelas: ['solicitacoes_documentos', 'justificativas', 'autorizacoes'],
    render: function (ctx) {
      var local = ctx.local, escola = G.escolaAtual(ctx), nominal = G.temRegistros(escola.id);
      if (ctx.query.aba && ABAS.some(function (a) { return a.chave === ctx.query.aba; }) && local.queryAba !== ctx.query.aba) { local.aba = ctx.query.aba; local.queryAba = ctx.query.aba; }
      local.aba = local.aba || 'documentos';
      var cabecalho = P.cabecalho({ eyebrow: G.eyebrow(ctx), titulo: 'Documentos', sub: 'Central da secretaria escolar: solicitações de documentos, justificativas de ausência e autorizações de eventos.' });
      if (!nominal) {
        var ind = q.indicadoresEscola(escola.id), pend = ind && ind.pendencias ? ind.pendencias : {};
        return h('section', { class: 'view view-gestao-documentos' }, cabecalho,
          O.faixa([
            G.stat('description', 'c-equipe', 'Documentos pendentes', T.numero(pend.documentos || 0), 'indicador agregado da unidade'),
            G.stat('event_busy', 'c-equipe', 'Justificativas a analisar', T.numero(pend.justificativas || 0), 'indicador agregado da unidade')
          ]),
          G.hintNominal({ complemento: 'de documentos', escolaId: escola.id }), h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
      }
      var sols = q.solicitacoesDaEscola(escola.id), jus = q.justificativasDaEscola(escola.id), aut = q.autorizacoesDaEscola(escola.id);
      var abertas = sols.filter(function (s) { return s.situacao !== 'pronta'; }).length, analisar = jus.filter(function (j) { return j.situacao !== 'aceita'; }).length, pendentes = aut.filter(function (a) { return a.situacao === 'pendente'; }).length;
      var abas = ui.abas({ abas: [Object.assign({ contagem: abertas || null }, ABAS[0]), Object.assign({ contagem: analisar || null }, ABAS[1]), Object.assign({ contagem: pendentes || null }, ABAS[2])], ativa: local.aba, rotulo: 'Seções de documentos', aoTrocar: function (c) { local.aba = c; }, conteudo: function (c) {
        if (c === 'justificativas') { return abaJustificativas(escola, local); }
        if (c === 'autorizacoes') { return abaAutorizacoes(escola, local); }
        return abaDocumentos(escola, local);
      } });
      return h('section', { class: 'view view-gestao-documentos' }, cabecalho,
        O.faixa([
          G.stat('description', 'c-equipe', 'Solicitações em aberto', abertas, 'de ' + sols.length + ' recebidas', { warn: sols.some(function (s) { return s.situacao === 'pendente_documento'; }) }),
          G.stat('event_busy', 'c-equipe', 'Justificativas a analisar', analisar, 'de ' + jus.length + ' enviadas'),
          G.stat('task_alt', 'c-com', 'Autorizações sem resposta', pendentes, 'de ' + aut.length + ' pedidas')
        ]),
        G.calloutAmostra(escola.id), abas.el, h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    },
    acoes: { usarHorizonte: G.usarHorizonte }
  };
})(window.BFCO);
