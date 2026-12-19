/* js/ui/toast.js — toast navy (DS §10.4): confirmação honesta de toda ação simulada (PLANO §1.10).
   BFCO.ui.toast(texto, { acao: { rotulo, href | aoClicar }, icone, duracao }). Um toast por vez; role="status". */
(function (BFCO) {
  'use strict';
  var h = BFCO.h;
  var atual = null, temporizador = null;

  function raiz() {
    var el = document.getElementById('toasts');
    if (!el) { el = h('div', { id: 'toasts' }); document.body.appendChild(el); }
    return el;
  }
  function fechar() {
    if (temporizador) { clearTimeout(temporizador); temporizador = null; }
    if (atual && atual.parentNode) { atual.parentNode.removeChild(atual); }
    atual = null;
  }
  function toast(texto, opts) {
    opts = opts || {};
    fechar();
    var acao = null;
    if (opts.acao) {
      if (opts.acao.href) {
        acao = h('a', { class: 'toast-acao', href: opts.acao.href, onclick: function () { fechar(); } }, opts.acao.rotulo);
      } else {
        acao = h('button', { type: 'button', class: 'toast-acao', onclick: function (ev) { fechar(); if (opts.acao.aoClicar) { opts.acao.aoClicar(ev); } } }, opts.acao.rotulo);
      }
    }
    var el = h('div', { class: 'toast', role: 'status', 'aria-live': 'polite' },
      h('span', { class: 'mat', 'aria-hidden': 'true' }, opts.icone || 'check_circle'),
      h('span', { class: 'toast-txt' }, texto),
      acao,
      h('button', { type: 'button', class: 'toast-fechar', 'aria-label': 'Fechar aviso', onclick: fechar }, h('span', { class: 'mat', 'aria-hidden': 'true' }, 'close')));
    raiz().appendChild(el);
    atual = el;
    var duracao = opts.duracao || (opts.acao ? 9000 : 5000);
    if (duracao > 0) { temporizador = setTimeout(fechar, duracao); }
    return el;
  }
  toast.fechar = fechar;
  BFCO.ui.toast = toast;
})(window.BFCO);
