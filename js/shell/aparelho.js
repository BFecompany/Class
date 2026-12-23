/* js/shell/aparelho.js — palco com mockup de aparelho (PLANO §1.13, §1.17): no desktop (≥ 600px), Família, Estudante e
   Academy aparecem num celular de tela 390×844 (corpo 432×887 com aro, borda preta, ilha, botões laterais, indicador de
   home e sombra no chão, tudo decorativo e aria-hidden; a tela interna rola sozinha, sem barra visível). Quando o
   aparelho não cabe na altura, ele inteiro é reduzido por igual (escala 0,7–1; abaixo disso a página rola). Há um
   painel ao lado "O que esta tela mostra", a alternância Celular / Web e atalhos. Abaixo de 600px não há moldura
   (mobile.js monta direto na viewport). A alternância grava store.layoutMobile; o roteador recarrega a rota. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, nav = BFCO.shell.nav;
  var raiz = null, caixa = null, observador = null;
  var ESCALA_MIN = 0.7;

  // Escala pela altura disponível: do topo da caixa (na página, sem rolagem) até o fim da janela, menos o respiro
  // inferior do palco; assim, cabendo, a página não rola por causa do aparelho.
  function px(nome) { return parseFloat(getComputedStyle(caixa).getPropertyValue(nome)) || 0; }
  function atualizarEscala() {
    if (!caixa || !caixa.isConnected) { return; }
    var altura = caixa.firstChild.offsetHeight + px('--device-chao');   // corpo em tamanho real + sombra no chão
    var topo = caixa.getBoundingClientRect().top + window.scrollY;
    var palco = caixa.closest('.palco'), respiro = palco ? parseFloat(getComputedStyle(palco).paddingBottom) || 0 : 0;
    var disponivel = window.innerHeight - topo - respiro;
    var e = Math.max(ESCALA_MIN, Math.min(1, disponivel / altura));
    e = Math.round(e * 1000) / 1000;
    if (caixa.style.getPropertyValue('--device-escala') !== String(e)) { caixa.style.setProperty('--device-escala', String(e)); }
  }
  window.addEventListener('resize', atualizarEscala);
  function observar(alvo) {
    if (observador) { observador.disconnect(); observador = null; }
    if (window.ResizeObserver) { observador = new ResizeObserver(atualizarEscala); observador.observe(alvo); }
  }
  function decoracao(classe) { return h('span', { class: classe, 'aria-hidden': 'true' }); }

  function segLayout() {
    return ui.seg({ rotulo: 'Como ver esta tela', valor: BFCO.store.get('layoutMobile'), opcoes: [{ valor: 'celular', rotulo: 'Celular', icone: 'smartphone' }, { valor: 'web', rotulo: 'Web', icone: 'computer' }], aoTrocar: function (v) { BFCO.store.set('layoutMobile', v); } }).el;
  }
  function statusBar() {
    return h('div', { class: 'device-status', 'aria-hidden': 'true' },
      h('span', { class: 'device-status-hora' }, '9:41'),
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
          h('p', { class: 'small txt-3' }, 'Mockup de 390×844. Em telas menores que 600px a mesma interface ocupa a janela, sem moldura. ' + T.avisos.demo + '.' + (BFCO.shell.marca.eRede(def.area) ? ' ' + T.avisos.tecnologia + '.' : '')))));
  }
  // Moldura do celular em volta de um shell mobile. A mesma do palco serve às prévias da apresentação (E8), que só
  // definem --device-escala; nada aqui depende da marca em uso (no white label só o conteúdo da tela troca de tema).
  function moldura(shell) {
    return h('div', { class: 'device-escala' },
      h('div', { class: 'device', role: 'group', 'aria-label': 'Celular de demonstração' },
        decoracao('device-btn esq acao'), decoracao('device-btn esq vol-mais'), decoracao('device-btn esq vol-menos'), decoracao('device-btn dir power'),
        h('div', { class: 'device-bezel' },
          h('div', { class: 'device-screen' }, decoracao('device-ilha'), statusBar(), shell, decoracao('device-home')))));
  }
  function montar(args) {
    var app = document.getElementById('app');
    if (!app) { return; }
    var shell = BFCO.shell.mobile.construir(args);
    var rolagem = shell.querySelector('.mshell-scroll');
    if (rolagem) { rolagem.setAttribute('tabindex', '0'); rolagem.setAttribute('role', 'region'); rolagem.setAttribute('aria-label', 'Conteúdo da tela do celular'); }
    raiz = h('div', { class: 'shell-palco', 'data-layout': 'mobile', 'data-area': args.def.area || 'class' },
      h('div', { class: 'palco' },
        h('div', { class: 'palco-aparelho' },
          (caixa = moldura(shell))),
        painel(args)));
    BFCO.dom.limpar(app).appendChild(raiz);
    app.removeAttribute('aria-busy');
    atualizarEscala();
    observar(raiz.firstChild);
  }

  BFCO.shell.aparelho = { montar: montar, moldura: moldura, segLayout: segLayout };
})(window.BFCO);
