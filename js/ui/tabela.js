/* js/ui/tabela.js — tabela (.tbl, DS §10.4) com ordenação por botão no cabeçalho (aria-sort) e paginação no rodapé.
   var t = BFCO.ui.tabela({
     colunas: [{ chave, rotulo, num, ordenavel (padrão true), render(linha) → nó|texto, valor(linha) → p/ ordenar, classe, sr }],
     linhas, caption, estado: ctx.local.tabela (objeto mutável: { ordem: { chave, dir: 'asc'|'desc' }, pagina }),
     porPagina: 20, vazio: { icone, titulo, texto, acao }, selo: true, rodapeExtra (nó), aoClicarLinha(linha), hrefLinha(linha), idLinha(linha) });
   t.el, t.atualizar(linhasNovas). O componente re-renderiza a si mesmo ao ordenar/paginar e mantém o foco no controle usado.
   Sem ranking de estudantes: a ordem padrão é a passada pelo chamador (alfabética ou por data). */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos;
  var seq = 0;

  function comparar(a, b) {
    if (a === b) { return 0; }
    if (a === null || a === undefined || a === '') { return 1; }
    if (b === null || b === undefined || b === '') { return -1; }
    if (typeof a === 'number' && typeof b === 'number') { return a - b; }
    return String(a).localeCompare(String(b), 'pt-BR', { numeric: true, sensitivity: 'base' });
  }

  function tabela(opts) {
    opts = opts || {};
    var id = opts.id || ('tbl-' + (++seq));
    var estado = opts.estado || {};
    if (!estado.ordem) { estado.ordem = null; }
    if (!estado.pagina) { estado.pagina = 1; }
    var porPagina = opts.porPagina || 20;
    var linhas = (opts.linhas || []).slice();
    var wrap = h('div', { class: 'tbl-wrap' + (opts.classe ? ' ' + opts.classe : ''), id: id });

    function ordenadas() {
      if (!estado.ordem) { return linhas; }
      var col = null;
      opts.colunas.forEach(function (c) { if (c.chave === estado.ordem.chave) { col = c; } });
      if (!col) { return linhas; }
      var dir = estado.ordem.dir === 'desc' ? -1 : 1;
      var val = col.valor || function (l) { return l[col.chave]; };
      return linhas.slice().sort(function (a, b) { return dir * comparar(val(a), val(b)); });
    }
    function ordenarPor(col) {
      if (estado.ordem && estado.ordem.chave === col.chave) { estado.ordem = { chave: col.chave, dir: estado.ordem.dir === 'asc' ? 'desc' : 'asc' }; }
      else { estado.ordem = { chave: col.chave, dir: col.num ? 'desc' : 'asc' }; }
      estado.pagina = 1;
      render('th-' + col.chave);
    }
    function irPagina(p, focoId) { estado.pagina = p; render(focoId); }

    function render(focoId) {
      var total = linhas.length, paginas = Math.max(1, Math.ceil(total / porPagina));
      if (estado.pagina > paginas) { estado.pagina = paginas; }
      var ini = (estado.pagina - 1) * porPagina, fim = Math.min(total, ini + porPagina);
      var visiveis = ordenadas().slice(ini, fim);
      var ths = opts.colunas.map(function (c) {
        var ordenavel = c.ordenavel !== false && !c.sr;
        var ordenada = estado.ordem && estado.ordem.chave === c.chave;
        var attrs = { scope: 'col', class: (c.num ? 'th-num ' : '') + (c.classe || ''), 'aria-sort': ordenada ? (estado.ordem.dir === 'asc' ? 'ascending' : 'descending') : null };
        if (c.sr) { return h('th', attrs, h('span', { class: 'sr-only' }, c.rotulo)); }
        if (!ordenavel) { return h('th', attrs, c.rotulo); }
        var icone = ordenada ? (estado.ordem.dir === 'asc' ? 'arrow_upward' : 'arrow_downward') : 'unfold_more';
        var rotuloAcess = c.rotulo + (ordenada ? (estado.ordem.dir === 'asc' ? ', ordem crescente; ativar para decrescente' : ', ordem decrescente; ativar para crescente') : ', ativar para ordenar');
        return h('th', attrs, h('button', { type: 'button', class: 'th-sort', id: id + '-th-' + c.chave, 'data-foco': 'th-' + c.chave, 'aria-label': rotuloAcess, onclick: function () { ordenarPor(c); } }, c.rotulo, ui.icone(icone)));
      });
      var trs = visiveis.map(function (l) {
        var tds = opts.colunas.map(function (c) {
          var conteudo = c.render ? c.render(l) : (l[c.chave] === undefined || l[c.chave] === null ? '' : String(l[c.chave]));
          return h('td', { class: (c.num ? 'td-num ' : '') + (c.classeTd || '') }, conteudo);
        });
        var attrs = { 'data-id': opts.idLinha ? opts.idLinha(l) : null };
        if (opts.aoClicarLinha) { attrs.class = 'is-clicavel'; attrs.onclick = function (ev) { if (ev.target.closest('a,button,input,select,textarea')) { return; } opts.aoClicarLinha(l, ev); }; }
        return h('tr', attrs, tds);
      });
      var tabelaEl = h('table', { class: 'tbl' },
        opts.caption ? h('caption', { class: 'sr-only' }, opts.caption) : null,
        h('thead', null, h('tr', null, ths)),
        h('tbody', null, trs));
      var filhos = [];
      if (!total) {
        filhos.push(h('div', { style: { padding: '12px' } }, ui.vazio(Object.assign({ icone: 'inbox', titulo: 'Nenhum registro' }, opts.vazio || {}))));
      } else { filhos.push(tabelaEl); }
      // rodapé: contagem, selo opcional, paginação
      var info = total ? ((total > porPagina ? (ini + 1) + '–' + fim + ' de ' : '') + T.numero(total) + ' ' + (opts.unidade || (total === 1 ? 'registro' : 'registros'))) : '';
      var pag = null;
      if (paginas > 1) {
        pag = h('nav', { class: 'pag', 'aria-label': 'Paginação' },
          h('button', { type: 'button', class: 'btn-icon', 'aria-label': 'Primeira página', disabled: estado.pagina === 1, 'data-foco': 'pag-primeira', onclick: function () { irPagina(1, 'pag-primeira'); } }, ui.icone('first_page')),
          h('button', { type: 'button', class: 'btn-icon', 'aria-label': 'Página anterior', disabled: estado.pagina === 1, 'data-foco': 'pag-ant', onclick: function () { irPagina(estado.pagina - 1, 'pag-ant'); } }, ui.icone('chevron_left')),
          h('span', { class: 'pag-info', 'aria-live': 'polite' }, 'Página ' + estado.pagina + ' de ' + paginas),
          h('button', { type: 'button', class: 'btn-icon', 'aria-label': 'Próxima página', disabled: estado.pagina === paginas, 'data-foco': 'pag-prox', onclick: function () { irPagina(estado.pagina + 1, 'pag-prox'); } }, ui.icone('chevron_right')),
          h('button', { type: 'button', class: 'btn-icon', 'aria-label': 'Última página', disabled: estado.pagina === paginas, 'data-foco': 'pag-ultima', onclick: function () { irPagina(paginas, 'pag-ultima'); } }, ui.icone('last_page')));
      }
      if (total || opts.selo || opts.rodapeExtra) {
        filhos.push(h('div', { class: 'tbl-ft' },
          h('div', { class: 'tbl-legenda' }, h('span', null, info), opts.selo ? ui.seloDemo({ sm: true }) : null, opts.rodapeExtra || null),
          pag));
      }
      BFCO.dom.limpar(wrap);
      filhos.forEach(function (f) { wrap.appendChild(f); });
      if (focoId) {
        var alvo = wrap.querySelector('[data-foco="' + focoId + '"]');
        if (alvo && alvo.disabled) { alvo = wrap.querySelector('.pag-info'); if (alvo) { alvo.setAttribute('tabindex', '-1'); } }
        if (alvo) { BFCO.dom.focoSeguro(alvo); }
      }
    }
    render();
    return { el: wrap, atualizar: function (novas) { linhas = (novas || []).slice(); estado.pagina = 1; render(); }, estado: estado };
  }
  ui.tabela = tabela;
  ui.tabela.comparar = comparar;
})(window.BFCO);
