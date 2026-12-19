/* js/ui/seg.js — controle segmentado (.seg, DS §10.4): role="radiogroup", setas trocam a opção, opção ativa branca.
   var s = BFCO.ui.seg({ opcoes: [{ valor, rotulo, icone, rotuloAcessivel }], valor, aoTrocar(valor), rotulo, sm, soIcone });
   s.el, s.definir(valor), s.valor(). Usado na chamada (Presente/Ausente/Justificada), em Celular/Web e em Semana/Mês. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui;

  function seg(opts) {
    opts = opts || {};
    var valor = opts.valor, botoes = [];
    function render() {
      botoes.forEach(function (b) {
        var on = b.getAttribute('data-valor') === String(valor);
        b.classList.toggle('active', on);
        b.setAttribute('aria-checked', on ? 'true' : 'false');
        b.setAttribute('tabindex', on ? '0' : '-1');
      });
      if (!botoes.some(function (b) { return b.getAttribute('tabindex') === '0'; }) && botoes[0]) { botoes[0].setAttribute('tabindex', '0'); }
    }
    function definir(v, focar, silencioso) {
      var mudou = v !== valor;
      valor = v; render();
      if (focar) { var b = botoes.filter(function (x) { return x.getAttribute('data-valor') === String(v); })[0]; if (b) { b.focus(); } }
      if (mudou && !silencioso && opts.aoTrocar) { opts.aoTrocar(v); }
    }
    (opts.opcoes || []).forEach(function (o) {
      var b = h('button', { type: 'button', class: 'seg-btn', role: 'radio', 'data-valor': String(o.valor), 'aria-label': o.rotuloAcessivel || (opts.soIcone ? o.rotulo : null), title: opts.soIcone ? o.rotulo : null, onclick: function () { definir(o.valor); } },
        o.icone ? ui.icone(o.icone) : null, opts.soIcone ? null : o.rotulo);
      botoes.push(b);
    });
    var el = h('div', { class: 'seg' + (opts.sm ? ' sm' : '') + (opts.classe ? ' ' + opts.classe : ''), role: 'radiogroup', 'aria-label': opts.rotulo || null }, botoes);
    el.addEventListener('keydown', function (ev) {
      var i = botoes.indexOf(document.activeElement);
      if (i < 0) { return; }
      var n = null;
      if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') { n = (i + 1) % botoes.length; }
      else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') { n = (i - 1 + botoes.length) % botoes.length; }
      else if (ev.key === 'Home') { n = 0; } else if (ev.key === 'End') { n = botoes.length - 1; }
      if (n === null) { return; }
      ev.preventDefault();
      var v = (opts.opcoes[n] || {}).valor;
      definir(v, true);
    });
    render();
    return { el: el, definir: definir, valor: function () { return valor; } };
  }
  ui.seg = seg;
})(window.BFCO);
