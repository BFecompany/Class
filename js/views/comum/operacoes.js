/* js/views/comum/operacoes.js — pedaços compartilhados pelas telas da E9a (PLANO §3.3, §3.4, §6 E9a): botão "Situação"
   com popover (texto + ícone, nunca só cor), devolução de foco por id estável depois que a página se redesenha, faixa de
   indicadores com a linha "Dados fictícios", linha de preferência com .tgl desabilitado e rótulo "Demonstração", selo
   "Módulo planejado" e lista de histórico. Tudo por BFCO.h (textContent); nenhum texto vira HTML. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, db = BFCO.db;

  // Botão que abre o menu de situações do domínio. O id estável deixa o roteador devolver o foco depois do redesenho.
  function btnSituacao(opts) {
    var btn = h('button', { type: 'button', class: 'btn-secondary btn-sm', id: opts.id || null, 'aria-haspopup': 'menu', 'aria-expanded': 'false', 'aria-label': 'Mudar situação de ' + opts.alvo, onclick: function (ev) {
      ev.stopPropagation();
      ui.popover.abrir(btn, { titulo: 'Mudar situação', alinhar: 'direita', itens: opts.valores.map(function (v) {
        var s = T.situacao(opts.dominio, v);
        return { rotulo: s.rotulo, icone: s.icone, ativo: v === opts.atual, aoClicar: function () { if (v !== opts.atual) { opts.aoEscolher(v); refoco(opts.id); } } };
      }) });
    } }, ui.icone('swap_horiz'), opts.rotulo || 'Situação');
    return btn;
  }
  // Depois de uma escrita a página é redesenhada: o botão que abriu a janela ou o menu é outro nó. Volta o foco pelo id.
  function refoco(id) {
    if (!id) { return; }
    setTimeout(function () {
      var ativo = document.activeElement;
      if (ativo && ativo !== document.body && document.body.contains(ativo) && ativo.id !== id) { return; }
      var el = document.getElementById(id);
      if (el) { BFCO.dom.focoSeguro(el); }
    }, 0);
  }
  function faixa(stats, nota) {
    return h('div', { class: 'band' }, h('div', { class: 'ind-band' }, stats), h('p', { class: 'legenda band-nota' }, T.avisos.dadosFicticios + (nota ? ' · ' + nota : '')));
  }
  function seloPlanejado() { return ui.pill(T.avisos.moduloPlanejado, { sm: true, icone: 'construction', classe: 'pill-planejado' }); }
  // Preferência ilustrativa: o estado aparece em texto (Ativado/Desativado) e o controle fica desabilitado
  function preferencia(id, rotulo, ligado, dica) {
    return h('div', { class: 'cfg-linha' },
      h('div', { class: 'cfg-txt' }, h('label', { class: 'cfg-rotulo', for: id }, rotulo), dica ? h('span', { class: 'field-hint' }, dica) : null),
      h('div', { class: 'cfg-ctl' }, ui.pill('Demonstração', { sm: true, icone: 'lock' }), h('span', { class: 'cfg-estado' }, ligado ? 'Ativado' : 'Desativado'),
        h('span', { class: 'tgl' }, h('input', { type: 'checkbox', id: id, checked: !!ligado, disabled: true }), h('span', { class: 'tgl-track' }), h('span', { class: 'tgl-thumb' }))));
  }
  function historico(itens, dominio) {
    if (!itens.length) { return h('p', { class: 'small txt-3' }, 'Sem registros no histórico.'); }
    return h('ol', { class: 'hist' }, itens.map(function (i) {
      return h('li', { class: 'hist-item' }, h('span', { class: 'mono hist-quando' }, D.fmtDataHora(i.em)), h('span', { class: 'hist-txt' }, i.texto), ui.selo(dominio, i.situacao, { sm: true }));
    }));
  }
  function nomeProf(id) { var p = id ? db.get('profissionais', id) : null; return p ? p.nome : '—'; }
  function prazo(iso, atrasado) {
    return h('span', null, h('span', { class: 'mono' + (atrasado ? ' txt-warn' : '') }, D.fmtCurta(iso)), atrasado ? h('span', { class: 'td-sec' }, ' · prazo vencido') : null);
  }

  BFCO.views.comum.oper = { btnSituacao: btnSituacao, refoco: refoco, faixa: faixa, seloPlanejado: seloPlanejado, preferencia: preferencia, historico: historico, nomeProf: nomeProf, prazo: prazo };
})(window.BFCO);
