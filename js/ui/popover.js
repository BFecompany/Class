/* js/ui/popover.js — popover sob o botão que o abriu (DS §10.4, §5.24; PLANO §1.10). Sem véu, sem inert no conteúdo.
   Menu:   BFCO.ui.popover.abrir(ancora, { titulo, cabecalho (nó), itens: [{ rotulo, icone, descricao, aoClicar, href, ativo, perigo, desabilitado } | { sep: true } | { k: 'Título' }], alinhar: 'esquerda'|'direita', classe })
   Painel: BFCO.ui.popover.abrirPainel(ancora, { conteudo (nó), rotulo, alinhar, classe, focoInicial, aoFechar })  — ex.: .np-pop do sino, seletor de estudante
   Fecha com clique fora, Esc (pela pilha de camadas), troca de rota e redimensionamento; devolve o foco à âncora e mantém aria-expanded. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui;
  var abertos = [];

  function posicionar(pop, ancora, alinhar) {
    var r = ancora.getBoundingClientRect();
    var larg = pop.offsetWidth, alt = pop.offsetHeight;
    var vw = window.innerWidth, vh = window.innerHeight;
    var top = r.bottom + 6;
    if (top + alt > vh - 8) { top = Math.max(8, Math.min(r.top - alt - 6, vh - 8 - alt)); }
    var left = alinhar === 'direita' ? r.right - larg : r.left;
    if (left + larg > vw - 8) { left = vw - 8 - larg; }
    if (left < 8) { left = 8; }
    pop.style.top = Math.round(top) + 'px';
    pop.style.left = Math.round(left) + 'px';
  }

  function montar(ancora, el, opts, focoInicial) {
    fecharTodos('novo');
    var camId = null;
    function fechar(motivo) { if (camId !== null) { ui.camadas.fechar(camId, motivo || 'fechar'); } }
    ancora.setAttribute('aria-expanded', 'true');
    function aoCliqueFora(ev) { if (!el.contains(ev.target) && !ancora.contains(ev.target)) { fechar('fora'); } }
    function aoRedimensionar() { fechar('resize'); }
    var desligarRota = BFCO.bus.on('rota:mudou', function () { fechar('rota'); });
    var registro = { fechar: fechar, el: el, ancora: ancora };
    camId = ui.camadas.abrir({
      conteudo: el, veu: false, tipo: 'popover', focoInicial: focoInicial || el, abridor: ancora, devolverFoco: false,
      aoFechar: function (motivo) {
        if (document.body.contains(ancora)) { ancora.setAttribute('aria-expanded', 'false'); }
        // devolve o foco à âncora ao fechar por Esc, Tab ou fechamento explícito (não ao navegar, redimensionar nem clicar fora)
        if ((motivo === 'esc' || motivo === 'fechar' || motivo === 'tab') && document.body.contains(ancora)) { BFCO.dom.focoSeguro(ancora); }
        document.removeEventListener('mousedown', aoCliqueFora, true);
        document.removeEventListener('touchstart', aoCliqueFora, true);
        window.removeEventListener('resize', aoRedimensionar);
        desligarRota();
        var i = abertos.indexOf(registro); if (i >= 0) { abertos.splice(i, 1); }
        if (opts.aoFechar) { opts.aoFechar(motivo); }
      }
    });
    posicionar(el, ancora, opts.alinhar || 'esquerda');
    setTimeout(function () { document.addEventListener('mousedown', aoCliqueFora, true); document.addEventListener('touchstart', aoCliqueFora, true); }, 0);
    window.addEventListener('resize', aoRedimensionar);
    abertos.push(registro);
    return registro;
  }

  function abrir(ancora, opts) {
    opts = opts || {};
    var itensFoco = [];
    var lista = h('div', { class: 'pop pop-flutuante ' + (opts.classe || ''), role: 'menu', 'aria-label': opts.rotulo || opts.titulo || 'Menu' });
    if (opts.cabecalho) { lista.appendChild(opts.cabecalho); }
    if (opts.titulo) { lista.appendChild(h('div', { class: 'pop-k' }, opts.titulo)); }
    var registro = null;
    function fechar(m) { if (registro) { registro.fechar(m); } }
    (opts.itens || []).forEach(function (it) {
      if (it.sep) { lista.appendChild(h('div', { class: 'pop-sep', role: 'separator' })); return; }
      if (it.k) { lista.appendChild(h('div', { class: 'pop-k' }, it.k)); return; }
      var conteudo = [
        it.avatar ? ui.avatar(it.avatar, { tam: 'sm' }) : ui.icone(it.icone || (it.ativo ? 'check_circle' : 'remove')),
        h('span', { class: 'pop-txt' }, h('span', { class: 'pop-rotulo' }, it.rotulo), it.descricao ? h('span', { class: 'pop-desc' }, it.descricao) : null),
        it.ativo ? ui.icone('check', { classe: 'pop-check' }) : null
      ];
      var attrs = { class: 'pop-item' + (it.perigo ? ' is-danger' : '') + (it.ativo ? ' is-ativo' : ''), role: it.ativo !== undefined ? 'menuitemradio' : 'menuitem', tabindex: '-1' };
      if (it.ativo !== undefined) { attrs['aria-checked'] = it.ativo ? 'true' : 'false'; }
      var el;
      if (it.href) {
        el = h('a', Object.assign(attrs, { href: it.href, onclick: function () { fechar('acao'); } }), conteudo);
      } else {
        el = h('button', Object.assign(attrs, { type: 'button', disabled: !!it.desabilitado, onclick: function (ev) { fechar('acao'); if (it.aoClicar) { it.aoClicar(ev); } } }), conteudo);
      }
      itensFoco.push(el);
      lista.appendChild(el);
    });
    lista.addEventListener('keydown', function (ev) {
      var i = itensFoco.indexOf(document.activeElement);
      if (!itensFoco.length) { if (ev.key === 'Tab') { fechar('tab'); } return; }
      if (ev.key === 'ArrowDown') { ev.preventDefault(); (itensFoco[(i + 1) % itensFoco.length] || itensFoco[0]).focus(); }
      else if (ev.key === 'ArrowUp') { ev.preventDefault(); (itensFoco[(i - 1 + itensFoco.length) % itensFoco.length] || itensFoco[0]).focus(); }
      else if (ev.key === 'Home') { ev.preventDefault(); itensFoco[0].focus(); }
      else if (ev.key === 'End') { ev.preventDefault(); itensFoco[itensFoco.length - 1].focus(); }
      else if (ev.key === 'Tab') { fechar('tab'); }
    });
    registro = montar(ancora, lista, opts, itensFoco[0] || lista);
    return registro;
  }

  function abrirPainel(ancora, opts) {
    opts = opts || {};
    var no = opts.conteudo;
    no.classList.add('pop-flutuante');
    if (opts.classe) { opts.classe.split(' ').forEach(function (c) { if (c) { no.classList.add(c); } }); }
    if (!no.getAttribute('role')) { no.setAttribute('role', 'dialog'); }
    if (opts.rotulo && !no.getAttribute('aria-label') && !no.getAttribute('aria-labelledby')) { no.setAttribute('aria-label', opts.rotulo); }
    var registro = null;
    no.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Tab') { return; }
      // Tab que sai do painel fecha e devolve o foco à âncora (o painel não prende o foco: não é modal)
      var f = Array.prototype.slice.call(no.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])'));
      if (!f.length) { registro.fechar('tab'); return; }
      if (!ev.shiftKey && document.activeElement === f[f.length - 1]) { ev.preventDefault(); registro.fechar('tab'); }
      else if (ev.shiftKey && (document.activeElement === f[0] || document.activeElement === no)) { ev.preventDefault(); registro.fechar('tab'); }
    });
    registro = montar(ancora, no, opts, opts.focoInicial || null);
    return registro;
  }

  function fecharTodos(motivo) { abertos.slice().forEach(function (p) { p.fechar(motivo || 'fechar'); }); }

  ui.popover = { abrir: abrir, abrirPainel: abrirPainel, fecharTodos: fecharTodos, posicionar: posicionar, abertos: function () { return abertos.length; } };
})(window.BFCO);
