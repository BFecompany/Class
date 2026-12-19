/* js/ui/popover.js — menu/popover sob o botão que o abriu (DS §10.4; PLANO §1.10). Sem véu, sem inert no conteúdo.
   BFCO.ui.popover.abrir(ancora, { titulo, itens: [{ rotulo, icone, descricao, aoClicar, href, ativo, perigo, desabilitado } | { sep: true } | { k: 'Título' }], alinhar: 'esquerda'|'direita' })
   Fecha com clique fora, Esc (pela pilha de camadas), troca de rota, redimensionamento; devolve o foco à âncora e mantém aria-expanded. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h;
  var abertos = [];

  function posicionar(pop, ancora, alinhar) {
    var r = ancora.getBoundingClientRect();
    var larg = pop.offsetWidth, alt = pop.offsetHeight;
    var vw = window.innerWidth, vh = window.innerHeight;
    var top = r.bottom + 6;
    if (top + alt > vh - 8) { top = Math.max(8, r.top - alt - 6); }
    var left = alinhar === 'direita' ? r.right - larg : r.left;
    if (left + larg > vw - 8) { left = vw - 8 - larg; }
    if (left < 8) { left = 8; }
    pop.style.top = Math.round(top) + 'px';
    pop.style.left = Math.round(left) + 'px';
  }

  function abrir(ancora, opts) {
    opts = opts || {};
    fecharTodos('novo');
    var camId = null;
    var itensFoco = [];
    function fechar(motivo) { if (camId !== null) { BFCO.ui.camadas.fechar(camId, motivo || 'fechar'); } }

    var lista = h('div', { class: 'pop pop-flutuante ' + (opts.classe || ''), role: 'menu', 'aria-label': opts.rotulo || opts.titulo || 'Menu' });
    if (opts.titulo) { lista.appendChild(h('div', { class: 'pop-k' }, opts.titulo)); }
    (opts.itens || []).forEach(function (it) {
      if (it.sep) { lista.appendChild(h('div', { class: 'pop-sep', role: 'separator' })); return; }
      if (it.k) { lista.appendChild(h('div', { class: 'pop-k' }, it.k)); return; }
      var conteudo = [
        h('span', { class: 'mat', 'aria-hidden': 'true' }, it.icone || (it.ativo ? 'check_circle' : 'remove')),
        h('span', { class: 'pop-txt' }, h('span', { class: 'pop-rotulo' }, it.rotulo), it.descricao ? h('span', { class: 'pop-desc' }, it.descricao) : null),
        it.ativo ? h('span', { class: 'mat pop-check', 'aria-hidden': 'true' }, 'check') : null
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
    // setas para navegar
    lista.addEventListener('keydown', function (ev) {
      var i = itensFoco.indexOf(document.activeElement);
      if (ev.key === 'ArrowDown') { ev.preventDefault(); (itensFoco[(i + 1) % itensFoco.length] || itensFoco[0]).focus(); }
      else if (ev.key === 'ArrowUp') { ev.preventDefault(); (itensFoco[(i - 1 + itensFoco.length) % itensFoco.length] || itensFoco[0]).focus(); }
      else if (ev.key === 'Home') { ev.preventDefault(); itensFoco[0] && itensFoco[0].focus(); }
      else if (ev.key === 'End') { ev.preventDefault(); itensFoco[itensFoco.length - 1] && itensFoco[itensFoco.length - 1].focus(); }
      else if (ev.key === 'Tab') { fechar('tab'); }
    });

    ancora.setAttribute('aria-expanded', 'true');
    function aoCliqueFora(ev) { if (!lista.contains(ev.target) && !ancora.contains(ev.target)) { fechar('fora'); } }
    function aoRedimensionar() { fechar('resize'); }
    var desligarRota = BFCO.bus.on('rota:mudou', function () { fechar('rota'); });
    camId = BFCO.ui.camadas.abrir({
      conteudo: lista, veu: false, tipo: 'popover', focoInicial: itensFoco[0] || lista, abridor: ancora, devolverFoco: false,
      aoFechar: function (motivo) {
        ancora.setAttribute('aria-expanded', 'false');
        // devolve o foco à âncora ao fechar por Esc, Tab ou fechamento explícito (não ao navegar nem ao clicar fora)
        if ((motivo === 'esc' || motivo === 'fechar' || motivo === 'tab') && document.body.contains(ancora)) { BFCO.dom.focoSeguro(ancora); }
        document.removeEventListener('mousedown', aoCliqueFora, true);
        window.removeEventListener('resize', aoRedimensionar);
        desligarRota();
        var i = abertos.indexOf(registro); if (i >= 0) { abertos.splice(i, 1); }
      }
    });
    posicionar(lista, ancora, opts.alinhar || 'esquerda');
    setTimeout(function () { document.addEventListener('mousedown', aoCliqueFora, true); }, 0);
    window.addEventListener('resize', aoRedimensionar);
    var registro = { fechar: fechar, el: lista, ancora: ancora };
    abertos.push(registro);
    return registro;
  }
  function fecharTodos(motivo) { abertos.slice().forEach(function (p) { p.fechar(motivo || 'fechar'); }); }

  BFCO.ui.popover = { abrir: abrir, fecharTodos: fecharTodos, posicionar: posicionar };
})(window.BFCO);
