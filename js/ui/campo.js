/* js/ui/campo.js — campo de formulário (.field + .input-field, DS §10.4, §11.3) com rótulo, dica e erro embaixo.
   var c = BFCO.ui.campo({ id, rotulo, tipo: 'text'|'date'|'select'|'textarea'|'number', valor, placeholder, dica, obrigatorio,
                           opcoes: [{ valor, rotulo }], attrs, aoMudar });  c.el (nó), c.input, c.erro(texto|null), c.valor() */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui;
  var seq = 0;

  function campo(opts) {
    opts = opts || {};
    var id = opts.id || ('campo-' + (++seq));
    var idErro = id + '-erro', idDica = id + '-dica';
    var attrs = Object.assign({ class: 'input-field', id: id, placeholder: opts.placeholder || null, required: !!opts.obrigatorio, disabled: !!opts.desabilitado }, opts.attrs || {});
    var input;
    if (opts.tipo === 'select') {
      input = h('select', attrs, (opts.opcoes || []).map(function (o) { return h('option', { value: o.valor, selected: o.valor === opts.valor }, o.rotulo); }));
    } else if (opts.tipo === 'textarea') {
      input = h('textarea', attrs); input.value = opts.valor || '';
    } else {
      input = h('input', Object.assign(attrs, { type: opts.tipo || 'text' })); if (opts.valor !== undefined && opts.valor !== null) { input.value = String(opts.valor); }
    }
    if (opts.aoMudar) { input.addEventListener(opts.tipo === 'select' ? 'change' : 'input', function (ev) { opts.aoMudar(input.value, ev); }); }
    var descr = [];
    if (opts.dica) { descr.push(idDica); }
    var erroEl = h('span', { class: 'field-error', id: idErro, hidden: true }, ui.icone('error'), h('span', { class: 'field-error-txt' }));
    var el = h('div', { class: 'field' + (opts.classe ? ' ' + opts.classe : '') },
      h('label', { class: 'field-label', for: id }, opts.rotulo, opts.obrigatorio ? h('span', { class: 'req', 'aria-hidden': 'true' }, '*') : null),
      opts.tipo === 'select' ? h('div', { class: 'select-wrap' }, input, ui.icone('expand_more')) : input,
      opts.dica ? h('span', { class: 'field-hint', id: idDica }, opts.dica) : null,
      erroEl);
    function erro(texto) {
      if (texto) {
        el.classList.add('is-invalid'); erroEl.hidden = false; erroEl.querySelector('.field-error-txt').textContent = texto;
        input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', descr.concat([idErro]).join(' '));
      } else {
        el.classList.remove('is-invalid'); erroEl.hidden = true; input.removeAttribute('aria-invalid');
        if (descr.length) { input.setAttribute('aria-describedby', descr.join(' ')); } else { input.removeAttribute('aria-describedby'); }
      }
    }
    erro(opts.erro || null);
    return { el: el, input: input, erro: erro, valor: function () { return input.value; }, focar: function () { input.focus(); } };
  }
  function linha() { return h('div', { class: 'field-row' }, Array.prototype.slice.call(arguments).map(function (c) { return c && c.el ? c.el : c; })); }

  ui.campo = campo;
  ui.campoLinha = linha;
})(window.BFCO);
