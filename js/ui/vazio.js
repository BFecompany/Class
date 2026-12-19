/* js/ui/vazio.js — estado vazio (.hint-card, DS §10.4): ícone, título Tinos e uma frase que diz o que fazer.
   BFCO.ui.vazio({ icone, titulo, texto, acao: { rotulo, icone, href | aoClicar, primaria } }) */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui;

  function vazio(opts) {
    opts = opts || {};
    var acao = null;
    if (opts.acao) {
      var cls = opts.acao.primaria ? 'btn-primary' : 'btn-secondary';
      var filhos = [opts.acao.icone ? ui.icone(opts.acao.icone) : null, opts.acao.rotulo];
      acao = opts.acao.href ? h('a', { class: cls, href: opts.acao.href }, filhos) : h('button', { type: 'button', class: cls, onclick: opts.acao.aoClicar, 'data-acao': opts.acao.dataAcao || null }, filhos);
    }
    return h('div', { class: 'hint-card' + (opts.classe ? ' ' + opts.classe : ''), role: opts.role || null },
      ui.icone(opts.icone || 'inbox'),
      h('p', { class: 'hint-title' }, opts.titulo || 'Nada por aqui'),
      opts.texto ? h('p', null, opts.texto) : null,
      acao);
  }
  BFCO.ui.vazio = vazio;
})(window.BFCO);
