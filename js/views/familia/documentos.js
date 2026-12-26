/* js/views/familia/documentos.js — F11 "Documentos e justificativas" (#/familia/documentos; PLANO §3.6, §6 E9b; CTX §8):
   a família pede um documento e justifica uma ausência do estudante selecionado. Cada envio grava nas mesmas tabelas que a
   Gestão lê em #/gestao/documentos (`solicitacoes_documentos`, `justificativas`) e avisa a secretaria escolar; a situação
   que a Gestão muda lá aparece de volta aqui. Aceitar uma justificativa NÃO altera a frequência: o diário continua com o
   professor. O motivo é escolhido numa lista genérica (sem texto livre, sem dado de saúde detalhado, sem anexo).
   Formulários em janela centralizada (560px); um .btn-primary por aba. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, db = BFCO.db;
  var P = BFCO.views.comum.partes, O = BFCO.views.comum.oper;
  var ABAS = ['documentos', 'justificativas'];
  var TIPOS = ['declaracao_matricula', 'declaracao_frequencia', 'historico', 'transferencia'];
  var MOTIVOS = ['saude', 'familiar', 'transporte', 'outro'];
  var PASSO = { recebida: 1, em_analise: 2, pendente_documento: 2, pronta: 3 };

  function responsavelAtual() { var ud = q.usuarioDemoAtual(); return ud ? ud.ref_id : 'resp-001'; }
  function escolaDe(estId) { var t = q.turmaDoEstudante(estId); return t ? t.escola_id : null; }
  function avisarSecretaria(escolaId, titulo, tabela, id) {
    var agora = P.agora();
    q.destinatariosSecretaria(escolaId).forEach(function (profId) {
      db.insert('notificacoes', { destinatario_tipo: 'profissional', destinatario_id: profId, tipo: 'documento', titulo: titulo, ref_tabela: tabela, ref_id: id, criada_em: agora, lida: false });
    });
  }

  /* ---------- escrita ---------- */
  function solicitarDocumento(d) {
    var s, agora = P.agora(), est = q.estudante(d.estudante_id);
    db.lote(function () {
      s = db.insert('solicitacoes_documentos', { escola_id: d.escola_id, estudante_id: d.estudante_id, responsavel_id: d.responsavel_id, tipo: d.tipo, situacao: 'recebida', aberta_em: agora, atualizada_em: agora });
      avisarSecretaria(d.escola_id, 'Nova solicitação: ' + T.rotulo('tipoDocumento', d.tipo) + ' · ' + (est ? est.nome : ''), 'solicitacoes_documentos', s.id);
    });
    return s;
  }
  function justificarAusencia(d) {
    var j, est = q.estudante(d.estudante_id);
    db.lote(function () {
      j = db.insert('justificativas', { estudante_id: d.estudante_id, responsavel_id: d.responsavel_id, data: d.data, motivo: T.rotulo('motivoJustificativa', d.motivo) + ' (informado pela família)', situacao: 'enviada' });
      avisarSecretaria(d.escola_id, 'Nova justificativa de ausência: ' + (est ? est.nome : '') + ' · ' + D.fmtCurta(d.data), 'justificativas', j.id);
    });
    return j;
  }

  /* ---------- janelas ---------- */
  function abrirSolicitacao(abridor, respId, est) {
    var sujo = false, janela;
    var cTipo = ui.campo({ id: 'sd-tipo', rotulo: 'Documento', tipo: 'select', valor: TIPOS[0], obrigatorio: true, opcoes: TIPOS.map(function (t) { return { valor: t, rotulo: T.rotulo('tipoDocumento', t) }; }), dica: 'A secretaria escolar recebe o pedido e informa quando estiver pronto.', aoMudar: function () { sujo = true; } });
    function salvar() {
      solicitarDocumento({ escola_id: escolaDe(est.id), estudante_id: est.id, responsavel_id: respId, tipo: cTipo.valor() });
      sujo = false;
      janela.fechar('acao');
      ui.toast(T.toasts.solicitacaoRegistrada, { icone: 'description' });
      O.refoco('btn-solicitar-doc');
    }
    var form = h('form', { class: 'stack', novalidate: true, onsubmit: function (ev) { ev.preventDefault(); salvar(); } },
      P.dl([['Estudante', est.nome]]), cTipo.el,
      h('div', { class: 'callout info' }, ui.icone('info'), h('div', null, h('span', { class: 'callout-k' }, 'Pedido simulado'), h('p', null, 'O pedido fica registrado na demonstração e aparece para a gestão da escola. Nenhum documento é emitido.'))),
      h('button', { type: 'submit', class: 'sr-only', tabindex: '-1', 'aria-hidden': 'true' }, 'Enviar pedido'));
    janela = ui.janela.abrir({ titulo: 'Solicitar documento', subtitulo: 'Para a secretaria escolar', icone: 'description', familia: 'c-equipe', largura: 560, corpo: form, abridor: abridor, focoInicial: cTipo.input, sujo: function () { return sujo; },
      rodape: [h('button', { type: 'button', class: 'btn-secondary', onclick: function () { janela.fechar('cancelar'); } }, 'Cancelar'), h('button', { type: 'button', class: 'btn-primary', onclick: salvar }, ui.icone('send'), 'Enviar pedido')] });
    return janela;
  }
  function abrirJustificativa(abridor, respId, est) {
    var sujo = false, janela;
    function marcar() { sujo = true; }
    var ja = {};
    q.justificativasDaFamilia(respId, est.id).forEach(function (j) { ja[j.data] = true; });
    var atual = D.periodoAtual();
    var faltas = (atual ? q.ausenciasEstudante(est.id, atual.id) : []).filter(function (a) { return a.situacao === 'ausente' && !ja[a.data]; });
    var cData = ui.campo({ id: 'ja-data', rotulo: 'Dia da ausência', tipo: 'date', obrigatorio: true, valor: faltas[0] ? faltas[0].data : D.HOJE, attrs: { max: D.HOJE },
      dica: faltas.length ? 'Última falta sem justificativa no diário: ' + D.fmtCurta(faltas[0].data) + '.' : 'Hoje na demonstração é ' + D.fmtCurta(D.HOJE) + '.', aoMudar: function () { marcar(); cData.erro(null); } });
    var cMotivo = ui.campo({ id: 'ja-motivo', rotulo: 'Motivo', tipo: 'select', valor: MOTIVOS[0], obrigatorio: true, opcoes: MOTIVOS.map(function (m) { return { valor: m, rotulo: T.rotulo('motivoJustificativa', m) }; }), dica: 'Escolha o motivo geral. Detalhes e comprovantes são tratados com a secretaria, em registro restrito.', aoMudar: marcar });
    function salvar() {
      var data = cData.valor();
      if (!data) { cData.erro('Informe o dia da ausência.'); cData.focar(); return; }
      if (data > D.HOJE) { cData.erro('Escolha hoje (' + D.fmtCurta(D.HOJE) + ') ou um dia anterior.'); cData.focar(); return; }
      if (ja[data]) { cData.erro('Já existe uma justificativa enviada para ' + D.fmtCurta(data) + '.'); cData.focar(); return; }
      justificarAusencia({ escola_id: escolaDe(est.id), estudante_id: est.id, responsavel_id: respId, data: data, motivo: cMotivo.valor() });
      sujo = false;
      janela.fechar('acao');
      ui.toast(T.toasts.justificativaRegistrada, { icone: 'event_busy' });
      O.refoco('btn-justificar');
    }
    var form = h('form', { class: 'stack', novalidate: true, onsubmit: function (ev) { ev.preventDefault(); salvar(); } },
      P.dl([['Estudante', est.nome]]), ui.campoLinha(cData, cMotivo),
      h('div', { class: 'callout info' }, ui.icone('info'), h('div', null, h('span', { class: 'callout-k' }, 'A frequência não muda aqui'), h('p', null, 'A secretaria escolar analisa a justificativa. O lançamento no diário de classe continua sendo feito pelo(a) professor(a).'))),
      h('button', { type: 'submit', class: 'sr-only', tabindex: '-1', 'aria-hidden': 'true' }, 'Enviar justificativa'));
    janela = ui.janela.abrir({ titulo: 'Justificar ausência', subtitulo: 'Para a secretaria escolar', icone: 'event_busy', familia: 'c-equipe', largura: 560, corpo: form, abridor: abridor, focoInicial: cData.input, sujo: function () { return sujo; },
      rodape: [h('button', { type: 'button', class: 'btn-secondary', onclick: function () { janela.fechar('cancelar'); } }, 'Cancelar'), h('button', { type: 'button', class: 'btn-primary', onclick: salvar }, ui.icone('send'), 'Enviar justificativa')] });
    return janela;
  }

  /* ---------- abas ---------- */
  function item(icone, titulo, meta, selos, extra) {
    return h('li', { class: 'env-item' }, ui.cti(icone, 'c-equipe', { tam: 'sm' }),
      h('div', { class: 'env-corpo' }, h('span', { class: 'env-titulo' }, titulo), h('span', { class: 'env-meta' }, meta), extra || null),
      h('span', { class: 'env-selos' }, selos));
  }
  function abaDocumentos(respId, est, podeEnviar) {
    var lista = q.solicitacoesDaFamilia(respId, est.id);
    return h('div', { class: 'stack' },
      h('div', { class: 'det-acoes' }, h('button', { type: 'button', class: 'btn-primary', id: 'btn-solicitar-doc', 'aria-haspopup': 'dialog', disabled: !podeEnviar, onclick: function (ev) { abrirSolicitacao(ev.currentTarget, respId, est); } }, ui.icone('add'), 'Solicitar documento')),
      lista.length ? h('ul', { class: 'env-lista', 'aria-label': 'Solicitações de documentos de ' + est.nome }, lista.map(function (s) {
        var mudou = D.soData(s.atualizada_em) !== D.soData(s.aberta_em) || s.atualizada_em !== s.aberta_em;
        return item('description', T.rotulo('tipoDocumento', s.tipo), 'Pedido em ' + D.fmtCurta(s.aberta_em) + (mudou ? ' · atualizado em ' + D.fmtCurta(s.atualizada_em) : ''),
          ui.selo('solicitacao', s.situacao, { sm: true }),
          h('span', { class: 'env-andamento' }, ui.trilho({ total: 3, feitas: PASSO[s.situacao] || 0, rotulo: 'Andamento do pedido', unidade: 'passos', compacto: true }),
            s.situacao === 'pendente_documento' ? h('span', { class: 'small txt-warn' }, 'A escola precisa de um documento seu. Procure a secretaria.') : (s.situacao === 'pronta' ? h('span', { class: 'small txt-2' }, 'Pronta para retirada na secretaria (simulado).') : null)));
      })) : P.vazio({ icone: 'description', titulo: 'Nenhum documento pedido', texto: 'Use "Solicitar documento" para pedir uma declaração, o histórico ou a transferência de ' + est.nome + '.' }),
      h('p', { class: 'small txt-3' }, 'Andamento: Recebida → Em análise → Pronta. A situação é atualizada pela secretaria escolar.'));
  }
  function abaJustificativas(respId, est, podeEnviar) {
    var lista = q.justificativasDaFamilia(respId, est.id);
    return h('div', { class: 'stack' },
      h('div', { class: 'det-acoes' }, h('button', { type: 'button', class: 'btn-primary', id: 'btn-justificar', 'aria-haspopup': 'dialog', disabled: !podeEnviar, onclick: function (ev) { abrirJustificativa(ev.currentTarget, respId, est); } }, ui.icone('add'), 'Justificar ausência')),
      lista.length ? h('ul', { class: 'env-lista', 'aria-label': 'Justificativas de ausência de ' + est.nome }, lista.map(function (j) {
        return item('event_busy', 'Ausência em ' + D.fmtCurta(j.data), j.motivo, ui.selo('justificativa', j.situacao, { sm: true }));
      })) : P.vazio({ icone: 'event_busy', titulo: 'Nenhuma justificativa enviada', texto: 'Use "Justificar ausência" quando ' + est.nome + ' faltar à aula.' }),
      h('div', { class: 'callout' }, ui.icone('lock'), h('div', null, h('span', { class: 'callout-k' }, 'Justificar não muda a frequência'),
        h('p', null, 'A secretaria escolar analisa e registra a decisão. A frequência do boletim só muda quando o(a) professor(a) lança no diário de classe.'))));
  }

  BFCO.views.familia.documentos = {
    titulo: function () { return 'Documentos e justificativas'; },
    descricao: 'Pedidos de documentos e justificativas de ausência do estudante selecionado. O envio aparece para a Gestão da escola em Documentos, e a situação definida lá volta para esta tela.',
    tabelas: ['solicitacoes_documentos', 'justificativas'],
    render: function (ctx) {
      var local = ctx.local, respId = responsavelAtual(), estId = ctx.store.get('estudanteFamiliaId'), est = q.estudante(estId);
      if (!est || !q.vinculoAutorizado(respId, estId)) {
        return h('section', { class: 'view' }, P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def), titulo: 'Documentos e justificativas' }), P.vazio({ icone: 'family_restroom', titulo: 'Nenhum estudante vinculado', texto: 'Escolha um estudante no topo da tela.' }));
      }
      if (ctx.query.aba && ABAS.indexOf(ctx.query.aba) >= 0 && local.queryAba !== ctx.query.aba) { local.aba = ctx.query.aba; local.queryAba = ctx.query.aba; }
      local.aba = local.aba || 'documentos';
      var tb = q.turmaDoEstudante(estId), turma = tb ? q.turma(tb.id) : null, podeEnviar = !!turma;
      var sols = q.solicitacoesDaFamilia(respId, estId), jus = q.justificativasDaFamilia(respId, estId);
      var abas = ui.abas({ id: 'fam-doc', rotulo: 'Documentos e justificativas', ativa: local.aba, aoTrocar: function (c) { local.aba = c; },
        abas: [{ chave: 'documentos', rotulo: 'Documentos', icone: 'description', contagem: sols.filter(function (s) { return s.situacao !== 'pronta'; }).length || null }, { chave: 'justificativas', rotulo: 'Justificativas', icone: 'event_busy', contagem: jus.filter(function (j) { return j.situacao !== 'aceita'; }).length || null }],
        conteudo: function (c) { return c === 'justificativas' ? abaJustificativas(respId, est, podeEnviar) : abaDocumentos(respId, est, podeEnviar); } });
      return h('section', { class: 'view view-fam-documentos' },
        P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def, est.nome + (turma ? ' · ' + turma.escola.nome_curto : '')), titulo: 'Documentos e justificativas', sub: 'Peça documentos e justifique ausências. A secretaria escolar recebe e atualiza a situação.' }),
        abas.el,
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios + ' · nada é enviado fora da demonstração'));
    }
  };
  BFCO.views.familia.solicitarDocumento = solicitarDocumento;
  BFCO.views.familia.justificarAusencia = justificarAusencia;
})(window.BFCO);
