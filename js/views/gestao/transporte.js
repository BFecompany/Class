/* js/views/gestao/transporte.js — G12 Transporte (#/gestao/transporte; PLANO §3.4, §6 E9a; CTX §6.5, §10): rotas, horários,
   pontos de referência em texto e número de estudantes atendidos (agregado). Janela "Novo aviso" (560px) grava em
   avisos_transporte para as famílias da rota. SEM mapa, SEM rastreamento e SEM localização individual de estudante
   (CLAUDE.md regra 6): a tela nunca lista quem usa a rota. Um .btn-primary por vista. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, db = BFCO.db;
  var P = BFCO.views.comum.partes, G = BFCO.views.gestao.comum, O = BFCO.views.comum.oper;
  var SITUACOES = ['normal', 'alterada', 'suspensa'];

  function publicarAviso(d) {
    var a;
    db.lote(function () {
      a = db.insert('avisos_transporte', { rota_id: d.rota_id, data: d.data, texto: d.texto, publicado_para: 'familias_da_rota' });
      if (d.marcarAlterada) { db.update('rotas', d.rota_id, { situacao: 'alterada' }); }
    });
    return a;
  }

  function abrirNovoAviso(abridor, ctx, rotaId) {
    var escola = G.escolaAtual(ctx), rotas = q.rotasDaEscola(escola.id), sujo = false, janela;
    function marcar() { sujo = true; }
    var cRota = ui.campo({ id: 'av-rota', rotulo: 'Rota', tipo: 'select', valor: rotaId || (rotas[0] && rotas[0].id), opcoes: rotas.map(function (r) { return { valor: r.id, rotulo: r.nome + ' · ' + T.rotulo('turno', r.turno) }; }), aoMudar: marcar });
    var cData = ui.campo({ id: 'av-data', rotulo: 'Vale a partir de', tipo: 'date', obrigatorio: true, valor: D.HOJE, attrs: { min: D.HOJE }, aoMudar: function () { marcar(); if (cData.valor() >= D.HOJE) { cData.erro(null); } } });
    var cTexto = ui.campo({ id: 'av-texto', rotulo: 'Aviso às famílias da rota', tipo: 'textarea', obrigatorio: true, placeholder: 'Ex.: Na quinta-feira a saída será 10 minutos mais cedo por causa de obra na via.', attrs: { maxlength: '280' }, dica: 'Fale da rota e do horário. Não cite estudantes nem endereços de famílias.', aoMudar: function () { marcar(); if (cTexto.valor().trim().length >= 10) { cTexto.erro(null); } } });
    var chk = h('input', { type: 'checkbox', id: 'av-alt', onchange: marcar });
    var alterada = h('div', { class: 'field' }, h('label', { class: 'check', for: 'av-alt' }, chk, 'Marcar a rota como alterada'), h('span', { class: 'field-hint' }, 'A situação da rota passa a "Alterada" até a escola voltá-la para "Normal".'));
    function validar() {
      var ok = true, primeiro = null;
      function falha(c, msg) { c.erro(msg); ok = false; primeiro = primeiro || c; }
      if (!cData.valor() || cData.valor() < D.HOJE) { falha(cData, 'Escolha uma data a partir de hoje (' + D.fmtCurta(D.HOJE) + ').'); } else { cData.erro(null); }
      if (cTexto.valor().trim().length < 10) { falha(cTexto, 'Escreva o aviso (pelo menos 10 letras).'); } else { cTexto.erro(null); }
      if (primeiro) { primeiro.focar(); }
      return ok;
    }
    function salvar() {
      if (!validar()) { return; }
      publicarAviso({ rota_id: cRota.valor(), data: cData.valor(), texto: cTexto.valor().trim(), marcarAlterada: chk.checked });
      sujo = false;
      janela.fechar('acao');
      ui.toast(T.toasts.avisoTransporte, { icone: 'directions_bus' });
      O.refoco('btn-novo-aviso');
    }
    var form = h('form', { class: 'stack', novalidate: true, onsubmit: function (ev) { ev.preventDefault(); salvar(); } },
      G.callout('info', 'directions_bus', 'Aviso por rota, nunca por estudante', 'O aviso fica registrado para as famílias da rota escolhida. Nenhuma mensagem, SMS ou e-mail sai desta demonstração.'),
      ui.campoLinha(cRota, cData), cTexto.el, alterada,
      h('button', { type: 'submit', class: 'sr-only', tabindex: '-1', 'aria-hidden': 'true' }, 'Registrar aviso'));
    janela = ui.janela.abrir({ titulo: 'Novo aviso de transporte', subtitulo: escola.nome_curto + ' · famílias da rota', icone: 'directions_bus', familia: 'c-oper', largura: 560, corpo: form, abridor: abridor, focoInicial: cRota.input, sujo: function () { return sujo; },
      rodape: [h('button', { type: 'button', class: 'btn-secondary', onclick: function () { janela.fechar('cancelar'); } }, 'Cancelar'), h('button', { type: 'button', class: 'btn-primary', onclick: salvar }, ui.icone('campaign'), 'Registrar aviso')] });
    return janela;
  }

  function cartaoRota(r, ctx) {
    var ultimo = r.avisos[0];
    return P.card(r.nome, h('div', { class: 'stack' },
      h('div', { class: 'row', style: { gap: '6px' } }, ui.selo('rota', r.situacao, { sm: true }), ui.pill(T.rotulo('turno', r.turno), { sm: true, icone: 'schedule' })),
      P.dl([['Saída', h('span', { class: 'mono' }, r.saida)], ['Chegada à escola', h('span', { class: 'mono' }, r.chegada)], ['Estudantes atendidos', h('span', null, h('span', { class: 'mono' }, T.numero(r.estudantes_atendidos)), h('span', { class: 'td-sec' }, ' · número agregado'))]]),
      h('div', { class: 'det-sec' }, h('h3', { class: 'legenda' }, 'Pontos de referência'),
        h('ol', { class: 'rota-pontos' }, r.pontos_referencia.map(function (p) { return h('li', null, p); }))),
      ultimo ? h('p', { class: 'small txt-2 rota-aviso' }, ui.icone('campaign'), h('span', null, h('span', { class: 'mono' }, D.fmtCurta(ultimo.data)), ' · ' + ultimo.texto)) : h('p', { class: 'small txt-3' }, 'Sem avisos registrados para esta rota.')),
      { icone: 'directions_bus', familia: 'c-oper', classe: 'card-rota',
        rodape: h('div', { class: 'det-acoes' },
          h('button', { type: 'button', class: 'btn-secondary btn-sm', id: 'rota-aviso-' + r.id, 'aria-haspopup': 'dialog', 'aria-label': 'Novo aviso para ' + r.nome, onclick: function (ev) { abrirNovoAviso(ev.currentTarget, ctx, r.id); } }, ui.icone('campaign'), 'Avisar famílias'),
          O.btnSituacao({ id: 'rota-sit-' + r.id, dominio: 'rota', valores: SITUACOES, atual: r.situacao, alvo: r.nome, aoEscolher: function (v) { db.update('rotas', r.id, { situacao: v }); ui.toast(T.toasts.situacaoAtualizada + ': ' + T.situacao('rota', v).rotulo.toLowerCase(), { icone: 'directions_bus' }); } })) });
  }

  BFCO.views.gestao.transporte = {
    titulo: function () { return 'Transporte'; },
    tabelas: ['rotas', 'avisos_transporte'],
    render: function (ctx) {
      var local = ctx.local, escola = G.escolaAtual(ctx), nominal = G.temNominal(escola.id);
      local.tab = local.tab || {};
      var cabecalho = P.cabecalho({ eyebrow: G.eyebrow(ctx), titulo: 'Transporte escolar', sub: 'Rotas, horários, pontos de referência e avisos às famílias. Informação por rota, em texto.',
        direita: nominal ? h('button', { type: 'button', class: 'btn-primary', id: 'btn-novo-aviso', 'data-acao': 'novoAviso', 'aria-haspopup': 'dialog' }, ui.icone('campaign'), 'Novo aviso') : null });
      if (!nominal) {
        return h('section', { class: 'view view-gestao-transporte' }, cabecalho, G.hintNominal({ complemento: 'e não lista rotas nem avisos de transporte' }), h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
      }
      var rotas = q.rotasDaEscola(escola.id), avisos = q.avisosTransporteDaEscola(escola.id);
      var atendidos = rotas.reduce(function (s, r) { return s + r.estudantes_atendidos; }, 0), fora = rotas.filter(function (r) { return r.situacao !== 'normal'; }).length;
      var tabela = ui.tabela({ caption: 'Avisos de transporte · ' + escola.nome_curto, estado: local.tab, porPagina: 8, selo: true, unidade: 'avisos', linhas: avisos, idLinha: function (a) { return a.id; },
        vazio: { icone: 'campaign', titulo: 'Nenhum aviso registrado', texto: 'Use "Novo aviso" para informar as famílias de uma rota.' },
        colunas: [
          { chave: 'data', rotulo: 'Data', valor: function (a) { return a.data; }, render: function (a) { return h('span', { class: 'mono' }, D.fmtCurta(a.data)); } },
          { chave: 'rota', rotulo: 'Rota', valor: function (a) { return a.rota.nome; }, render: function (a) { return h('span', { class: 'tbl-link' }, a.rota.nome); } },
          { chave: 'texto', rotulo: 'Aviso', ordenavel: false, classeTd: 'td-texto', render: function (a) { return a.texto; } },
          { chave: 'publico', rotulo: 'Para', ordenavel: false, render: function () { return ui.pill('Famílias da rota', { sm: true, icone: 'family_restroom' }); } }
        ] });
      return h('section', { class: 'view view-gestao-transporte' }, cabecalho,
        G.callout('info', 'location_off', 'Sem mapa e sem localização', 'Esta tela mostra rotas, horários e pontos de referência em texto. Não há mapa, rastreamento de veículo nem localização individual de estudante, e a lista de quem usa cada rota não aparece aqui.'),
        O.faixa([
          G.stat('directions_bus', 'c-oper', 'Rotas da unidade', rotas.length, T.listaTurnos(rotas.map(function (r) { return r.turno; }).filter(function (t, i, a) { return a.indexOf(t) === i; }))),
          G.stat('groups', 'c-aluno', 'Estudantes atendidos', T.numero(atendidos), 'soma das rotas · número agregado'),
          G.stat('warning', 'c-oper', 'Rotas fora do normal', fora, fora ? 'alteradas ou suspensas' : 'todas no horário previsto', { warn: fora > 0 }),
          G.stat('campaign', 'c-com', 'Avisos registrados', avisos.length, 'às famílias das rotas')
        ]),
        rotas.length ? h('div', { class: 'rotas-grid' }, rotas.map(function (r) { return cartaoRota(r, ctx); })) : P.vazio({ icone: 'directions_bus', titulo: 'Nenhuma rota cadastrada' }),
        P.card('Avisos às famílias', tabela.el, { icone: 'campaign', familia: 'c-com', sub: 'Registrados na demonstração por rota · nada é enviado', semPadding: true, classe: 'card-tabela' }),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    },
    acoes: {
      novoAviso: function (ev, el, ctx) { abrirNovoAviso(el, ctx); },
      usarHorizonte: G.usarHorizonte
    }
  };
})(window.BFCO);
