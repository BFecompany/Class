/* js/ui/filtros.js — barra de filtros (DS §10.4): busca com ícone, chips (ativo navy cheio, aria-pressed) e selects.
   var f = BFCO.ui.filtros({ busca: { valor, placeholder, rotulo, aoMudar(texto) }, chips: [{ chave, rotulo, icone }], ativo | ativos,
                              multiplo, aoEscolher(chave, ativos), selects: [{ chave, rotulo, valor, opcoes, aoMudar }], resumo });
   f.el, f.estado() → { busca, ativos }. Estado persistente vai em ctx.local pelo chamador. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui;
  var seq = 0;

  function normalizar(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function casa(texto, busca) { return normalizar(texto).indexOf(normalizar(busca)) >= 0; }

  function filtros(opts) {
    opts = opts || {};
    var id = 'filtros-' + (++seq);
    var ativos = opts.multiplo ? (opts.ativos || []).slice() : (opts.ativo ? [opts.ativo] : []);
    var textoBusca = (opts.busca && opts.busca.valor) || '';
    var chips = [];
    var filhos = [];
    if (opts.busca) {
      var input = h('input', { class: 'input-field', type: 'search', id: id + '-busca', value: textoBusca, placeholder: opts.busca.placeholder || 'Buscar', 'aria-label': opts.busca.rotulo || opts.busca.placeholder || 'Buscar', autocomplete: 'off' });
      var limpar = h('button', { type: 'button', class: 'btn-icon busca-limpar', 'aria-label': 'Limpar busca', hidden: !textoBusca, onclick: function () { input.value = ''; textoBusca = ''; limpar.hidden = true; input.focus(); if (opts.busca.aoMudar) { opts.busca.aoMudar(''); } } }, ui.icone('close'));
      input.addEventListener('input', function () { textoBusca = input.value; limpar.hidden = !textoBusca; if (opts.busca.aoMudar) { opts.busca.aoMudar(textoBusca); } });
      filhos.push(h('div', { class: 'busca' }, ui.icone('search'), input, limpar));
    }
    function renderChips() { chips.forEach(function (c) { var on = ativos.indexOf(c.getAttribute('data-chave')) >= 0; c.classList.toggle('active', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }
    if (opts.chips && opts.chips.length) {
      var barra = h('div', { class: 'filter-bar', role: 'group', 'aria-label': opts.rotuloChips || 'Filtros' });
      opts.chips.forEach(function (c) {
        var b = h('button', { type: 'button', class: 'filter-chip', 'data-chave': c.chave, 'aria-pressed': 'false', onclick: function () {
          if (opts.multiplo) { var i = ativos.indexOf(c.chave); if (i >= 0) { ativos.splice(i, 1); } else { ativos.push(c.chave); } }
          else { ativos = [c.chave]; }
          renderChips();
          if (opts.aoEscolher) { opts.aoEscolher(c.chave, ativos.slice()); }
        } }, c.icone ? ui.icone(c.icone) : null, c.rotulo, c.contagem !== undefined ? h('span', { class: 'tab-count' }, String(c.contagem)) : null);
        chips.push(b); barra.appendChild(b);
      });
      renderChips();
      filhos.push(barra);
    }
    (opts.selects || []).forEach(function (s) {
      var sel = h('select', { class: 'input-field', 'aria-label': s.rotulo, id: id + '-' + s.chave, onchange: function (ev) { if (s.aoMudar) { s.aoMudar(ev.target.value); } } },
        (s.opcoes || []).map(function (o) { return h('option', { value: o.valor, selected: o.valor === s.valor }, o.rotulo); }));
      filhos.push(h('div', { class: 'select-wrap' }, sel, ui.icone('expand_more')));
    });
    var resumo = opts.resumo ? h('span', { class: 'filtros-resumo', 'aria-live': 'polite' }, opts.resumo) : null;
    if (resumo) { filhos.push(resumo); }
    var el = h('div', { class: 'filtros' + (opts.classe ? ' ' + opts.classe : '') }, filhos);
    return { el: el, estado: function () { return { busca: textoBusca, ativos: ativos.slice() }; }, resumo: function (t) { if (resumo) { resumo.textContent = t; } } };
  }
  ui.filtros = filtros;
  ui.filtros.casa = casa;
  ui.filtros.normalizar = normalizar;
})(window.BFCO);
