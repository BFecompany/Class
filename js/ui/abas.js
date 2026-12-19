/* js/ui/abas.js — abas (.tabs/.tab, DS §10.4): role="tablist", tabindex itinerante, setas, Home/End; aria-controls quando há painel.
   var a = BFCO.ui.abas({ abas: [{ chave, rotulo, icone, contagem }], ativa, aoTrocar(chave), rotulo, conteudo(chave) → nó, id });
   a.el (nó com lista + painel), a.trocar(chave). Estado da aba ativa deve ficar em ctx.local, passado em `ativa`. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui;
  var seq = 0;

  function abas(opts) {
    opts = opts || {};
    var id = opts.id || ('abas-' + (++seq));
    var lista = opts.abas || [];
    var ativa = opts.ativa || (lista[0] && lista[0].chave);
    var botoes = [];
    var painel = opts.conteudo ? h('div', { class: 'tab-painel', role: 'tabpanel', id: id + '-painel', 'aria-labelledby': id + '-' + ativa, tabindex: '0' }) : null;

    function render() {
      botoes.forEach(function (b) {
        var sel = b.getAttribute('data-chave') === ativa;
        b.classList.toggle('active', sel);
        b.setAttribute('aria-selected', sel ? 'true' : 'false');
        b.setAttribute('tabindex', sel ? '0' : '-1');
      });
      if (painel) {
        painel.setAttribute('aria-labelledby', id + '-' + ativa);
        BFCO.dom.limpar(painel).appendChild(opts.conteudo(ativa) || h('span'));
      }
    }
    function trocar(chave, focar) {
      if (!lista.some(function (a) { return a.chave === chave; })) { return; }
      var mudou = chave !== ativa;
      ativa = chave;
      render();
      if (focar) { var b = botoes.filter(function (x) { return x.getAttribute('data-chave') === chave; })[0]; if (b) { b.focus(); } }
      if (mudou && opts.aoTrocar) { opts.aoTrocar(chave); }
    }
    lista.forEach(function (a) {
      var b = h('button', { type: 'button', class: 'tab', role: 'tab', id: id + '-' + a.chave, 'data-chave': a.chave, 'aria-controls': painel ? painel.id : null, onclick: function () { trocar(a.chave); } },
        a.icone ? ui.icone(a.icone) : null, a.rotulo, a.contagem !== undefined && a.contagem !== null ? h('span', { class: 'tab-count' }, String(a.contagem)) : null);
      botoes.push(b);
    });
    var tablist = h('div', { class: 'tabs', role: 'tablist', 'aria-label': opts.rotulo || 'Seções' }, botoes);
    tablist.addEventListener('keydown', function (ev) {
      var i = botoes.indexOf(document.activeElement);
      if (i < 0) { return; }
      var n = null;
      if (ev.key === 'ArrowRight') { n = (i + 1) % botoes.length; }
      else if (ev.key === 'ArrowLeft') { n = (i - 1 + botoes.length) % botoes.length; }
      else if (ev.key === 'Home') { n = 0; }
      else if (ev.key === 'End') { n = botoes.length - 1; }
      if (n === null) { return; }
      ev.preventDefault();
      trocar(botoes[n].getAttribute('data-chave'), true);
    });
    render();
    var el = painel ? h('div', { class: 'stack abas-bloco' }, tablist, painel) : tablist;
    return { el: el, trocar: trocar, ativa: function () { return ativa; } };
  }
  ui.abas = abas;
})(window.BFCO);
