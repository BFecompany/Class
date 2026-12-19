/* js/ui/calendario.js — calendário semanal (seg–sex) e mensal (PLANO §6 E2). Reorganiza-se por container query (CSS .cal).
   var c = BFCO.ui.calendario({
     modo: 'semana'|'mes', data: 'AAAA-MM-DD' (referência), eventos: [{ id, inicio ('AAAA-MM-DDTHH:MM'), titulo, tipo, href, aoClicar }],
     estado: ctx.local.cal (objeto mutável: { modo, data }), aoMudar({ modo, data }), aoAbrirDia(dataIso), rotulo, semSeletor, semHoje });
   c.el. Feriados e recesso vêm de BFCO.datas. Eventos usam família/ícone por tipo (ui.porTipo). */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, D = BFCO.datas;

  function capitalizar(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function calendario(opts) {
    opts = opts || {};
    var estado = opts.estado || {};
    if (!estado.modo) { estado.modo = opts.modo || 'semana'; }
    if (!estado.data) { estado.data = opts.data || D.HOJE; }
    var eventos = (opts.eventos || []).slice().sort(function (a, b) { return a.inicio < b.inicio ? -1 : 1; });
    var raiz = h('div', { class: 'cal' + (opts.classe ? ' ' + opts.classe : ''), role: 'group', 'aria-label': opts.rotulo || 'Calendário' });

    function porDia() { var m = {}; eventos.forEach(function (e) { var d = D.soData(e.inicio); (m[d] = m[d] || []).push(e); }); return m; }
    function navegar(delta, focoSel) {
      var d = estado.data;
      if (estado.modo === 'semana') { d = D.somarDias(d, 7 * delta); }
      else { var dt = D.paraDate(D.inicioMes(d)); dt.setMonth(dt.getMonth() + delta); d = D.paraIso(dt); }
      estado.data = d; render(focoSel); if (opts.aoMudar) { opts.aoMudar({ modo: estado.modo, data: estado.data }); }
    }
    function trocarModo(m) { estado.modo = m; render(); if (opts.aoMudar) { opts.aoMudar({ modo: estado.modo, data: estado.data }); } }
    function irHoje() { estado.data = D.HOJE; render('.cal-hoje'); if (opts.aoMudar) { opts.aoMudar({ modo: estado.modo, data: estado.data }); } }

    function noEvento(e, compacto) {
      var pt = ui.porTipo(e.tipo);
      var hora = D.soHora(e.inicio);
      if (hora === '23:59' || hora === '00:00') { hora = ''; }
      var filhos = [ui.cti(pt.icone, pt.familia, { tam: 'sm' }), h('span', { class: 'cal-ev-txt' }, hora ? h('span', { class: 'cal-ev-hora' }, hora) : null, h('span', { class: 'cal-ev-titulo' }, e.titulo))];
      var attrs = { class: 'cal-ev', 'aria-label': (hora ? hora + ' · ' : '') + e.titulo };
      if (e.href) { return h('a', Object.assign(attrs, { href: e.href }), filhos); }
      if (e.aoClicar) { return h('button', Object.assign(attrs, { type: 'button', onclick: function (ev) { e.aoClicar(e, ev); } }), filhos); }
      return h('div', attrs, filhos);
    }

    function semana() {
      var dias = D.diasDaSemana(estado.data), mapa = porDia();
      var cols = dias.map(function (d) {
        var lista = mapa[d] || [], fer = D.feriado(d), hoje = d === D.HOJE;
        var corpo = lista.length ? lista.map(function (e) { return noEvento(e); }) : [h('span', { class: 'cal-vazio' }, fer ? '' : 'Sem compromissos')];
        return h('div', { class: 'cal-dia' + (hoje ? ' is-hoje' : '') + (fer || D.emRecesso(d) ? ' is-feriado' : ''), role: 'group', 'aria-label': D.fmtExtensa(d) + (hoje ? ' (hoje)' : '') + (fer ? ', feriado: ' + fer : '') },
          h('div', { class: 'cal-dia-hd' }, h('span', { class: 'cal-dia-num' + (hoje ? ' cal-hoje' : ''), tabindex: hoje ? '-1' : null }, String(parseInt(d.slice(8, 10), 10))), h('span', null, capitalizar(D.fmtDiaSemanaCurto(d))), hoje ? h('span', { class: 'sr-only' }, 'hoje') : null),
          h('div', { class: 'cal-dia-corpo' }, fer ? h('span', { class: 'cal-dia-nota' }, 'Feriado: ' + fer) : null, corpo));
      });
      return h('div', { class: 'cal-grade cal-sem' }, cols);
    }
    function mes() {
      var ini = D.inicioMes(estado.data), fim = D.fimMes(estado.data), mapa = porDia();
      var primeiro = D.inicioSemana(ini), ultimo = D.fimSemana(fim);
      var cels = [], d = primeiro;
      var hds = D.DIAS_CURTOS.slice(1).concat([D.DIAS_CURTOS[0]]).map(function (n) { return h('div', { class: 'cal-mes-hd', 'aria-hidden': 'true' }, capitalizar(n)); });
      while (d <= ultimo) {
        var lista = mapa[d] || [], fora = d < ini || d > fim, hoje = d === D.HOJE, fer = D.feriado(d), fds = D.fimDeSemana(d);
        var itens = lista.slice(0, 3).map(function (e) { var pt = ui.porTipo(e.tipo); return h('span', { class: 'cal-cel-ev ' + pt.familia }, h('span', { class: 'cal-pt', 'aria-hidden': 'true' }), h('span', { class: 'txt' }, e.titulo)); });
        if (lista.length > 3) { itens.push(h('span', { class: 'cal-cel-mais' }, '+' + (lista.length - 3))); }
        var rotulo = D.fmtExtensa(d) + (hoje ? ', hoje' : '') + (fer ? ', feriado: ' + fer : '') + ', ' + (lista.length ? lista.length + (lista.length === 1 ? ' compromisso' : ' compromissos') : 'sem compromissos');
        var attrs = { class: 'cal-cel' + (fora ? ' is-fora' : '') + (hoje ? ' is-hoje' : '') + (fds ? ' is-fds' : ''), 'aria-label': rotulo };
        var filhos = [h('span', { class: 'cal-cel-num' + (hoje ? ' cal-hoje' : ''), 'aria-hidden': 'true' }, String(parseInt(d.slice(8, 10), 10))), fer ? h('span', { class: 'cal-cel-fer', 'aria-hidden': 'true' }, fer) : null, itens];
        if (opts.aoAbrirDia && !fora) { (function (dia) { cels.push(h('button', Object.assign(attrs, { type: 'button', onclick: function () { opts.aoAbrirDia(dia); } }), filhos)); })(d); }
        else { cels.push(h('div', attrs, filhos)); }
        d = D.somarDias(d, 1);
      }
      return h('div', { class: 'cal-grade cal-mes', role: 'grid', 'aria-label': 'Dias de ' + D.fmtMes(D.mesChave(estado.data)) }, hds, cels);
    }
    function titulo() {
      if (estado.modo === 'semana') {
        var dias = D.diasDaSemana(estado.data), a = dias[0], b = dias[4];
        var mesA = D.MESES[D.paraDate(a).getMonth()], mesB = D.MESES[D.paraDate(b).getMonth()];
        return mesA === mesB ? parseInt(a.slice(8), 10) + ' a ' + parseInt(b.slice(8), 10) + ' de ' + mesA + ' de ' + a.slice(0, 4)
          : parseInt(a.slice(8), 10) + ' de ' + mesA + ' a ' + parseInt(b.slice(8), 10) + ' de ' + mesB + ' de ' + b.slice(0, 4);
      }
      return capitalizar(D.fmtMes(D.mesChave(estado.data)));
    }
    function render(focoSel) {
      var sel = opts.semSeletor ? null : ui.seg({ sm: true, rotulo: 'Modo do calendário', valor: estado.modo, opcoes: [{ valor: 'semana', rotulo: 'Semana' }, { valor: 'mes', rotulo: 'Mês' }], aoTrocar: trocarModo });
      var hd = h('div', { class: 'cal-hd' },
        h('div', { class: 'cal-nav' },
          h('button', { type: 'button', class: 'btn-icon', 'data-foco': 'ant', 'aria-label': estado.modo === 'semana' ? 'Semana anterior' : 'Mês anterior', onclick: function () { navegar(-1, '[data-foco="ant"]'); } }, ui.icone('chevron_left')),
          h('button', { type: 'button', class: 'btn-icon', 'data-foco': 'prox', 'aria-label': estado.modo === 'semana' ? 'Próxima semana' : 'Próximo mês', onclick: function () { navegar(1, '[data-foco="prox"]'); } }, ui.icone('chevron_right'))),
        h('h3', { class: 'cal-titulo', 'aria-live': 'polite' }, titulo()),
        opts.semHoje ? null : h('button', { type: 'button', class: 'btn-secondary btn-sm', onclick: irHoje }, 'Hoje'),
        sel ? sel.el : null);
      BFCO.dom.limpar(raiz);
      raiz.appendChild(hd);
      raiz.appendChild(estado.modo === 'semana' ? semana() : mes());
      if (focoSel) { var f = raiz.querySelector(focoSel); if (f) { BFCO.dom.focoSeguro(f); } }
    }
    render();
    return { el: raiz, estado: estado, atualizar: function (novos) { eventos = (novos || []).slice().sort(function (a, b) { return a.inicio < b.inicio ? -1 : 1; }); render(); } };
  }
  ui.calendario = calendario;
})(window.BFCO);
