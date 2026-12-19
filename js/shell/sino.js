/* js/shell/sino.js — sino de notificações compartilhado pelos shells desktop e mobile (DS §5.12, §5.24; CTX §14.5).
   O ponto vermelho é o único indicador de não lidas; a lista abre em .np-pop sob o sino, alinhada à direita, sem véu.
   Fecha com X, Esc, clique fora ou troca de rota e devolve o foco ao sino. Marcar como lida escreve em `notificacoes`
   (runtime; "Reiniciar demonstração" desfaz). BFCO.shell.sino.botao({ classe }) · abrir(btn) · atualizarTodos(). */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas;

  function dados() {
    var ud = BFCO.q.usuarioDemoAtual();
    return ud ? BFCO.q.notificacoes(ud.id) : { lista: [], naoLidas: 0 };
  }
  function rotuloBotao(n) { return n ? 'Notificações, ' + n + (n === 1 ? ' não lida' : ' não lidas') : 'Notificações, nenhuma não lida'; }

  function sincronizar(btn) {
    var n = dados().naoLidas;
    btn.setAttribute('aria-label', rotuloBotao(n));
    var dot = btn.querySelector('.tb-bell-dot');
    if (n && !dot) { btn.appendChild(h('span', { class: 'tb-bell-dot', 'aria-hidden': 'true' })); }
    if (!n && dot) { dot.parentNode.removeChild(dot); }
  }
  function botao(opts) {
    opts = opts || {};
    var btn = h('button', { type: 'button', class: 'tb-bell' + (opts.classe ? ' ' + opts.classe : ''), 'aria-haspopup': 'dialog', 'aria-expanded': 'false', 'data-sino': '1', onclick: function (ev) { abrir(ev.currentTarget); } }, ui.icone('notifications'));
    sincronizar(btn);
    return btn;
  }
  function atualizarTodos() { Array.prototype.forEach.call(document.querySelectorAll('[data-sino]'), sincronizar); }

  function quando(iso) {
    var d = D.soData(iso), hora = D.soHora(iso);
    if (d === D.HOJE) { return 'hoje' + (hora ? ', ' + hora : ''); }
    if (d === D.somarDias(D.HOJE, -1)) { return 'ontem' + (hora ? ', ' + hora : ''); }
    return D.fmtCurta(d) + (hora ? ', ' + hora : '');
  }

  function abrir(btn) {
    var painel = h('div', { class: 'np-pop', role: 'dialog', 'aria-label': 'Notificações' });
    var registro = null;
    function marcar(n) { if (!n.lida) { BFCO.db.update('notificacoes', n.id, { lida: true }); } }
    function marcarTodas() {
      var d = dados(), qtd = 0;
      d.lista.forEach(function (n) { if (!n.lida) { marcar(n); qtd++; } });
      if (qtd) { ui.toast(qtd + (qtd === 1 ? ' notificação marcada' : ' notificações marcadas') + ' como lida' + (qtd === 1 ? '' : 's') + ' na demonstração', { icone: 'notifications' }); }
      render();
    }
    function render() {
      var d = dados();
      var itens = d.lista.map(function (n) {
        var pt = ui.porTipo(n.tipo);
        return h('button', { type: 'button', class: 'np-item is-clicavel' + (n.lida ? '' : ' is-nova'), 'aria-label': (n.lida ? '' : 'Não lida: ') + n.titulo + ', ' + quando(n.criada_em) + '. Ativar para marcar como lida', onclick: function () { marcar(n); render(); } },
          ui.cti(pt.icone, pt.familia, { tam: 'sm' }),
          h('div', null, h('div', { class: 'np-txt' }, n.titulo), h('div', { class: 'np-meta' }, T.rotulo('tipoNotificacao', n.tipo) + ' · ' + quando(n.criada_em))));
      });
      BFCO.dom.limpar(painel);
      painel.appendChild(h('div', { class: 'np-hd' },
        h('h2', { class: 'np-title' }, 'Notificações'),
        d.naoLidas ? ui.pill(d.naoLidas + (d.naoLidas === 1 ? ' nova' : ' novas'), { tom: 'info', icone: 'notifications', sm: true }) : null,
        h('button', { type: 'button', class: 'btn-icon', 'aria-label': 'Fechar notificações', onclick: function () { if (registro) { registro.fechar('fechar'); } } }, ui.icone('close'))));
      painel.appendChild(itens.length ? h('div', { class: 'np-list' }, itens) : h('div', { class: 'np-vazio' }, 'Nenhuma notificação nesta demonstração.'));
      painel.appendChild(h('div', { class: 'np-ft' }, d.naoLidas
        ? h('button', { type: 'button', class: 'lnk', onclick: marcarTodas }, 'Marcar todas como lidas')
        : h('span', { class: 'small txt-3' }, 'Tudo lido · ' + T.avisos.demoCurto)));
    }
    render();
    registro = ui.popover.abrirPainel(btn, { conteudo: painel, rotulo: 'Notificações', alinhar: 'direita', focoInicial: painel.querySelector('.np-hd .btn-icon') });
    return registro;
  }

  BFCO.bus.on('db:mudou', function (info) { if (info && info.tabela === 'notificacoes') { atualizarTodos(); } });
  BFCO.bus.on('demo:reiniciada', atualizarTodos);

  BFCO.shell.sino = { botao: botao, abrir: abrir, atualizarTodos: atualizarTodos, dados: dados };
})(window.BFCO);
