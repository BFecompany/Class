/* js/shell/aparelho.js — palco com mockup de aparelho (PLANO §1.13, §1.17): no desktop (≥ 600px), Família, Estudante e
   Academy aparecem num celular de 390×844 (moldura navy, barra de status decorativa, tela interna rola sozinha), com um
   painel ao lado "O que esta tela mostra", a alternância Celular / Web e atalhos. Abaixo de 600px não há moldura
   (mobile.js monta direto na viewport). A alternância grava store.layoutMobile; o roteador recarrega a rota. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, nav = BFCO.shell.nav;
  var raiz = null, tela = null;

  function segLayout() {
    return ui.seg({ rotulo: 'Como ver esta tela', valor: BFCO.store.get('layoutMobile'), opcoes: [{ valor: 'celular', rotulo: 'Celular', icone: 'smartphone' }, { valor: 'web', rotulo: 'Web', icone: 'computer' }], aoTrocar: function (v) { BFCO.store.set('layoutMobile', v); } }).el;
  }
  function statusBar() {
    return h('div', { class: 'device-status', 'aria-hidden': 'true' },
      h('span', null, '09:41'),
      h('span', { class: 'device-status-icones' }, ui.icone('signal_cellular_alt'), ui.icone('wifi'), ui.icone('battery_full')));
  }
  function painel(args) {
    var def = args.def, view = args.view || {};
    var info = def.perfil ? T.perfis[def.perfil] : null, ud = BFCO.q.usuarioDemoAtual();
    var chave = def.area === 'academy' ? 'academy' : def.perfil;
    var ativo = nav.itemAtivo(chave, def);
    var atalhos = nav.itens(chave).filter(function (it) { return it.aba !== 'mais'; }).map(function (it) {
      var on = ativo && ativo.chave === it.chave;
      return h('a', { class: 'filter-chip' + (on ? ' active' : ''), href: it.rota, 'aria-current': on ? 'page' : null }, ui.icone(it.icone), it.rotulo);
    });
    var descricao = typeof view.descricao === 'function' ? view.descricao(args.ctx) : (view.descricao || (info ? info.descricao : ''));
    return h('aside', { class: 'palco-painel', 'aria-label': 'Sobre esta tela' },
      h('div', { class: 'card' },
        h('div', { class: 'card-hd' }, ui.cti(def.area === 'academy' ? 'auto_stories' : (info ? info.icone : 'smartphone'), def.area === 'academy' ? 'c-pedag' : (info ? info.familia : 'c-aluno')),
          h('div', null, h('h2', { class: 'card-title' }, 'O que esta tela mostra'), h('div', { class: 'card-sub' }, (def.area === 'academy' ? T.academy + ' · ' : '') + (info ? info.nome : '') + (ud ? ' · ' + ud.rotulo : '')))),
        h('div', { class: 'card-bd' },
          h('p', null, h('strong', null, args.titulo || def.titulo || ''), descricao ? '. ' + descricao : ''),
          h('div', { class: 'stack', style: { gap: '6px' } }, h('span', { class: 'legenda' }, 'Como ver'), segLayout()),
          h('div', { class: 'stack', style: { gap: '6px' } }, h('span', { class: 'legenda' }, 'Telas deste perfil'), h('div', { class: 'palco-atalhos' }, atalhos)),
          def.area === 'academy' ? h('div', { class: 'callout info' }, ui.icone('info'), h('div', null, h('span', { class: 'callout-k' }, T.avisos.formacao), h('p', null, T.avisos.academySeparada))) : null,
          h('p', { class: 'small txt-3' }, 'Mockup de 390×844. Em telas menores que 600px a mesma interface ocupa a janela, sem moldura. ' + T.avisos.demo + '.'))));
  }
  function montar(args) {
    var app = document.getElementById('app');
    if (!app) { return; }
    var shell = BFCO.shell.mobile.construir(args);
    raiz = h('div', { class: 'shell-palco', 'data-layout': 'mobile', 'data-area': args.def.area || 'class' },
      h('div', { class: 'palco' },
        h('div', { class: 'palco-aparelho' },
          h('div', { class: 'device', role: 'group', 'aria-label': 'Celular de demonstração' },
            (tela = h('div', { class: 'device-screen' }, statusBar(), shell)))),
        painel(args)));
    BFCO.dom.limpar(app).appendChild(raiz);
    app.removeAttribute('aria-busy');
  }

  BFCO.shell.aparelho = { montar: montar, segLayout: segLayout };
})(window.BFCO);
