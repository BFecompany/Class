/* js/ui/trilho.js — andamento (.trk, barra de segmentos) e proporção (.prop, escala de navy) (DS §10.3; PLANO §2.3).
   BFCO.ui.trilho({ total, feitas, rotulo, unidade: 'etapas', compacto }) → role="img" com aria-label "2 de 6 etapas".
   BFCO.ui.proporcao({ valor, total | pct, rotulo, warn, lg }) → barra de proporção com o número escrito. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, T = BFCO.textos;

  function trilho(opts) {
    opts = opts || {};
    var total = Math.max(0, opts.total | 0), feitas = Math.min(total, Math.max(0, opts.feitas | 0));
    var seg = [];
    for (var i = 0; i < total; i++) { seg.push(h('span', { class: 'trk-b' + (i < feitas ? ' on' : '') })); }
    var unidade = opts.unidade || 'etapas';
    var rotulo = opts.rotulo ? opts.rotulo + ': ' : '';
    return h('span', { class: 'trk' + (opts.compacto ? ' trk-compacto' : '') + (opts.classe ? ' ' + opts.classe : ''), role: 'img', 'aria-label': rotulo + feitas + ' de ' + total + ' ' + unidade },
      seg, opts.semTexto ? null : h('span', { class: 'trk-l', 'aria-hidden': 'true' }, h('b', null, String(feitas)), ' de ' + total));
  }
  function proporcao(opts) {
    opts = opts || {};
    var pct = opts.pct !== undefined ? opts.pct : (opts.total ? 100 * (opts.valor || 0) / opts.total : 0);
    pct = Math.max(0, Math.min(100, pct));
    var texto = opts.texto || (opts.pct !== undefined ? T.percentual(pct) : T.numero(opts.valor) + ' de ' + T.numero(opts.total));
    var barra = h('div', { class: 'prop' + (opts.lg ? ' lg' : ''), role: 'img', 'aria-label': (opts.rotulo ? opts.rotulo + ': ' : '') + texto },
      h('div', { class: 'prop-fill' + (opts.warn ? ' warn' : ''), style: { width: pct.toFixed(1) + '%' } }));
    if (opts.semLegenda) { return barra; }
    return h('div', { class: 'stack', style: { gap: '6px' } },
      h('span', { class: 'legenda', style: { display: 'flex', justifyContent: 'space-between', gap: '12px' } }, h('span', null, opts.rotulo || ''), h('span', { class: 'mono' }, texto)),
      barra);
  }

  BFCO.ui.trilho = trilho;
  BFCO.ui.proporcao = proporcao;
})(window.BFCO);
