/* js/shell/desktop.js — shell desktop (DS §5.6.1; CTX §14.5): sidebar navy com três estados e alfinete + topbar 60px.
   Estados: trilho 80px (.collapsed, padrão em toda carga) · aberta por cima (.peek: hover 150ms, foco de teclado, toque;
   recolhe 300ms depois de sair, com Esc e ao navegar) · fixada (sem classe; .main perde .shifted; única preferência salva,
   BFCO.store.setSidebarFixada). O .main só muda de largura pelo alfinete. Abaixo de 600px a sidebar sai do fluxo e abre
   pela esquerda por um botão de menu na topbar (PLANO §1.13 [suposição]). Nada abre pela direita.
   Menus (conta, contexto) e o sino nascem fora do <aside> (ele recorta com overflow). BFCO.shell.desktop.montar(args). */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, nav = BFCO.shell.nav;
  var ABRIR_MS = 150, FECHAR_MS = 300;
  var st = { hover: false, peek: false, suprimido: false, tAbrir: null, tFechar: null, estreitoAberto: false, primeira: true, toque: false };
  var raiz = null, aside = null, main = null, scrim = null, docLigado = false;

  function fixada() { return BFCO.store.getSidebarFixada(); }
  function estreito() { return window.matchMedia('(max-width: 599px)').matches; }
  function focoVisivelDentro() {
    var a = document.activeElement;
    if (!aside || !a || !aside.contains(a)) { return false; }
    try { return a.matches(':focus-visible'); } catch (e) { return true; }
  }

  /* ---------- estado da sidebar ---------- */
  function aplicarEstado() {
    if (!aside || !main) { return; }
    if (st.primeira) {
      st.primeira = false;
      document.documentElement.classList.add('sb-no-anim');
      requestAnimationFrame(function () { requestAnimationFrame(function () { document.documentElement.classList.remove('sb-no-anim'); }); });
    }
    if (estreito()) {
      aside.classList.remove('collapsed', 'peek');
      aside.classList.toggle('aberta', st.estreitoAberto);
      main.classList.remove('shifted');
      var btnMenu = raiz.querySelector('.tb-menu');
      if (btnMenu) { btnMenu.setAttribute('aria-expanded', st.estreitoAberto ? 'true' : 'false'); }
      if (st.estreitoAberto && !scrim) { scrim = h('div', { class: 'sb-scrim', onclick: function () { recolher(); } }); raiz.appendChild(scrim); }
      if (!st.estreitoAberto && scrim) { scrim.parentNode.removeChild(scrim); scrim = null; }
      return;
    }
    if (scrim) { scrim.parentNode.removeChild(scrim); scrim = null; }
    aside.classList.remove('aberta');
    var pin = fixada(), peek = !pin && st.peek;
    aside.classList.toggle('collapsed', !pin && !peek);
    aside.classList.toggle('peek', peek);
    main.classList.toggle('shifted', !pin);
    sincronizarPin();
  }
  function sincronizarPin() {
    var pin = aside ? aside.querySelector('.sb-pin') : null;
    if (!pin) { return; }
    var f = fixada();
    pin.setAttribute('aria-pressed', f ? 'true' : 'false');
    pin.setAttribute('aria-label', f ? 'Desafixar menu' : 'Fixar menu aberto');
    pin.setAttribute('title', f ? 'Desafixar menu' : 'Fixar menu aberto');
    var ic = pin.querySelector('.mat,.matf');
    if (ic) { ic.className = f ? 'matf' : 'mat'; }
  }
  function setPeek(v) { if (st.peek === v) { return; } st.peek = v; aplicarEstado(); }
  function limparTimers() { clearTimeout(st.tAbrir); clearTimeout(st.tFechar); st.tAbrir = st.tFechar = null; }
  function agendarAbrir() {
    clearTimeout(st.tFechar);
    if (st.suprimido || fixada() || estreito()) { return; }
    clearTimeout(st.tAbrir);
    st.tAbrir = setTimeout(function () { setPeek(true); }, ABRIR_MS);
  }
  function agendarFechar() {
    clearTimeout(st.tAbrir);
    clearTimeout(st.tFechar);
    st.tFechar = setTimeout(function () { if (!focoVisivelDentro()) { setPeek(false); } }, FECHAR_MS);
  }
  // Recolhe o que estiver aberto por cima (navegação, Esc, toque fora). Se o ponteiro ainda está dentro, não reabre até sair.
  function recolher() {
    limparTimers();
    if (st.hover) { st.suprimido = true; }
    st.peek = false; st.estreitoAberto = false;
    aplicarEstado();
  }
  function alternarPin() {
    BFCO.store.setSidebarFixada(!fixada());
    // ao desafixar com o ponteiro ou o foco dentro, continua aberta por cima até sair
    st.peek = !fixada() && (st.hover || focoVisivelDentro());
    aplicarEstado();
  }
  function alternarEstreito(btn) { st.estreitoAberto = !st.estreitoAberto; aplicarEstado(); if (st.estreitoAberto) { var p = aside.querySelector('.nav-item'); if (p) { BFCO.dom.focoSeguro(p); } } else if (btn) { BFCO.dom.focoSeguro(btn); } }

  function ligarAside(el) {
    el.addEventListener('pointerenter', function (ev) { if (ev.pointerType === 'touch') { return; } st.hover = true; agendarAbrir(); });
    el.addEventListener('pointerleave', function (ev) { if (ev.pointerType === 'touch') { return; } st.hover = false; st.suprimido = false; agendarFechar(); });
    el.addEventListener('pointerdown', function (ev) { st.toque = ev.pointerType === 'touch'; });
    el.addEventListener('focusin', function () { if (focoVisivelDentro() && !fixada() && !estreito()) { clearTimeout(st.tFechar); setPeek(true); } });
    el.addEventListener('focusout', function () { setTimeout(function () { if (aside && !aside.contains(document.activeElement) && !st.hover) { setPeek(false); } }, 0); });
    // primeiro toque no trilho só abre (não aciona o item)
    el.addEventListener('click', function (ev) {
      if (st.toque && !fixada() && !estreito() && el.classList.contains('collapsed') && ev.target.closest('.nav-item,.sb-pin')) {
        ev.preventDefault(); ev.stopPropagation(); setPeek(true);
      }
    }, true);
    el.addEventListener('click', function (ev) {
      var pin = ev.target.closest('.sb-pin');
      if (pin) { alternarPin(); return; }
      if (ev.target.closest('.nav-item')) { recolher(); }
    });
  }
  function ligarDocumento() {
    if (docLigado) { return; }
    docLigado = true;
    document.addEventListener('pointerdown', function (ev) {
      if (!aside || aside.contains(ev.target)) { return; }
      if (st.peek && !st.hover) { recolher(); }
    }, true);
    document.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Escape' || !aside) { return; }
      if (BFCO.ui.camadas.quantidade()) { return; } // a camada do topo tem precedência
      if (st.peek || st.estreitoAberto) {
        var dentro = aside.contains(document.activeElement);
        recolher();
        if (dentro) { var alvo = raiz.querySelector('.tb-menu:not([style*="display: none"])') || raiz.querySelector('h1,.view-root'); if (estreito() && alvo) { BFCO.dom.focoSeguro(alvo); } }
      }
    });
    BFCO.bus.on('rota:mudou', function () { if (aside) { recolher(); } });
    BFCO.bus.on('store:mudou', function (info) { if (info && info.chave === 'sidebarFixada') { aplicarEstado(); } });
    window.matchMedia('(max-width: 599px)').addEventListener('change', function () { st.estreitoAberto = false; st.peek = false; aplicarEstado(); });
  }

  /* ---------- construção ---------- */
  function logo(area) {
    var academy = area === 'academy';
    // a marca segue o white label; a Academy é sempre BF&CO. Academy (PLANO §1.15)
    return BFCO.shell.marca.logo(area, { href: academy ? nav.rotaInicial('academy') : '#/apresentacao/1', rotulo: academy ? 'BF&CO. Academy, início' : BFCO.shell.marca.nome(area) + ', início da apresentação' });
  }
  function secoes(itens) {
    var grupos = [], mapa = {};
    itens.forEach(function (it) {
      var g = it.grupo || '';
      if (!mapa[g]) { mapa[g] = { nome: g, itens: [] }; grupos.push(mapa[g]); }
      mapa[g].itens.push(it);
    });
    return grupos;
  }
  function construirSidebar(def, chaveMenu) {
    var itens = nav.itens(chaveMenu).filter(function (it) { return it.aba !== 'mais'; });
    var ativo = nav.itemAtivo(chaveMenu, def);
    var ud = BFCO.q.usuarioDemoAtual();
    var info = def.perfil ? T.perfis[def.perfil] : null;
    var secs = secoes(itens).map(function (g) {
      return h('div', { class: 'sb-section' },
        g.nome ? h('div', { class: 'sb-section-label', 'aria-hidden': 'true' }, g.nome) : null,
        g.itens.map(function (it) {
          var eAtivo = ativo && ativo.chave === it.chave;
          return h('a', { class: 'nav-item' + (eAtivo ? ' active' : ''), href: it.rota, 'aria-label': it.rotulo, 'aria-current': eAtivo ? 'page' : null },
            ui.icone(it.icone), h('span', { class: 'label' }, it.rotulo), h('span', { class: 'nav-rail', 'aria-hidden': 'true' }, it.rail || it.rotulo));
        }));
    });
    return [
      h('div', { class: 'sb-logo' },
        logo(def.area),
        BFCO.shell.marca.monograma(def.area),
        h('button', { type: 'button', class: 'sb-pin', 'aria-controls': 'sidebar', 'aria-pressed': 'false', 'aria-label': 'Fixar menu aberto', title: 'Fixar menu aberto' }, ui.icone('push_pin'))),
      h('nav', { class: 'sb-nav', 'aria-label': 'Menu principal' }, secs),
      h('div', { class: 'sb-footer' },
        ud ? h('div', { class: 'sb-session' }, ui.avatar(ud.iniciais, { navy: true, nome: ud.rotulo }), h('div', { class: 'sb-session-meta' }, h('span', { class: 'sb-session-nome' }, ud.rotulo), h('span', { class: 'sb-session-perfil' }, (def.area === 'academy' ? T.academy + ' · ' : '') + (info ? info.nome : '')))) : null,
        BFCO.store.get('marca') === 'rede' ? h('div', { class: 'sb-tec' }, T.avisos.tecnologia) : null)
    ];
  }

  function contexto(def) {
    var perfil = def.perfil, s = BFCO.store, q = BFCO.q;
    if (!perfil) { return null; }
    var ud = q.usuarioDemoAtual();
    if (perfil === 'secretaria') { var rede = BFCO.db.select('rede')[0]; return rede ? h('span', { class: 'tb-ctx' }, rede.nome) : null; }
    if (perfil === 'gestao') { var e = q.escola(s.get('escolaId')); return e ? h('span', { class: 'tb-ctx' }, e.nome) : null; }
    if (perfil === 'professor') {
      var t = q.turma(s.get('turmaId')), turmas = ud ? q.turmasDoProfessor(ud.ref_id) : [];
      if (!t) { return null; }
      return h('button', { type: 'button', class: 'tb-ctx', 'aria-haspopup': 'menu', 'aria-expanded': 'false', 'aria-label': 'Turma em uso: ' + t.nome + ', ' + t.escola.nome_curto + '. Trocar turma', onclick: function (ev) {
        ui.popover.abrir(ev.currentTarget, { titulo: 'Turma em uso', alinhar: 'direita', itens: turmas.map(function (tt) { return { rotulo: tt.nome, descricao: tt.escola.nome_curto + ' · ' + tt.disciplinas.map(function (d) { return d.nome; }).join(', '), icone: 'class', ativo: tt.id === t.id, aoClicar: function () { s.set('turmaId', tt.id); } }; }) });
      } }, t.nome + ' · ' + t.escola.nome_curto, ui.icone('expand_more'));
    }
    if (perfil === 'familia') {
      var estId = s.get('estudanteFamiliaId'), lista = ud ? q.estudantesDaFamilia(ud.ref_id) : [], est = q.estudante(estId);
      if (!est) { return null; }
      return h('button', { type: 'button', class: 'tb-ctx', 'aria-haspopup': 'menu', 'aria-expanded': 'false', 'aria-label': 'Estudante selecionado: ' + est.nome + '. Trocar estudante', onclick: function (ev) {
        ui.popover.abrir(ev.currentTarget, { titulo: 'Estudante', alinhar: 'direita', itens: lista.map(function (x) { return { rotulo: x.nome, descricao: (x.turma ? x.turma.nome + ' · ' : '') + (x.escola ? x.escola.nome_curto : ''), avatar: ui.iniciais(x.nome), ativo: x.id === estId, aoClicar: function () { s.set('estudanteFamiliaId', x.id); } }; }) });
      } }, est.nome, ui.icone('expand_more'));
    }
    if (perfil === 'estudante') { var te = q.turmaDoEstudante(s.get('personaEstudante')); var tq = te ? q.turma(te.id) : null; return tq ? h('span', { class: 'tb-ctx' }, tq.nome + ' · ' + tq.escola.nome_curto) : null; }
    return null;
  }
  function menuConta(btn, def) {
    var ud = BFCO.q.usuarioDemoAtual(), info = def.perfil ? T.perfis[def.perfil] : null;
    var cab = h('div', { class: 'acct-hd' }, ui.avatar(ud ? ud.iniciais : '?', { tam: 'md' }), h('div', { style: { minWidth: '0' } }, h('div', { class: 'acct-nome' }, ud ? ud.rotulo : 'Visitante'), h('div', { class: 'acct-sub' }, 'Persona fictícia da demonstração')));
    var linhas = h('div', null,
      h('div', { class: 'acct-row' }, h('span', { class: 'acct-k' }, 'Perfil em uso'), h('span', { class: 'acct-v' }, info ? info.nome : '—')),
      def.area === 'academy' ? h('div', { class: 'acct-row' }, h('span', { class: 'acct-k' }, 'Área'), h('span', { class: 'acct-v' }, T.academy)) : null,
      h('div', { class: 'pop-sep', role: 'separator' }));
    var cabecalho = h('div', null, cab, linhas);
    ui.popover.abrir(btn, { rotulo: 'Menu da conta', alinhar: 'direita', cabecalho: cabecalho, itens: [
      { rotulo: 'Trocar de perfil', descricao: 'Só na demonstração', icone: 'group', href: '#/demo' },
      { rotulo: 'Voltar à apresentação', icone: 'slideshow', aoClicar: function () { BFCO.shell.faixa.irApresentacao(); } },
      { sep: true },
      { rotulo: 'Reiniciar demonstração', icone: 'restart_alt', perigo: true, aoClicar: function (ev) { BFCO.shell.faixa.reiniciar({ currentTarget: btn }); } }
    ] });
  }
  function segLayout() {
    return ui.seg({ sm: true, classe: 'tb-seg', rotulo: 'Como ver esta tela', valor: BFCO.store.get('layoutMobile'), opcoes: [{ valor: 'celular', rotulo: 'Celular', icone: 'smartphone' }, { valor: 'web', rotulo: 'Web', icone: 'computer' }], aoTrocar: function (v) { BFCO.store.set('layoutMobile', v); } }).el;
  }
  function construirTopbar(args, comSidebar) {
    var def = args.def, ud = BFCO.q.usuarioDemoAtual();
    var direita = h('div', { class: 'topbar-right' });
    if (def.perfil) {
      if (def.layout === 'mobile') { direita.appendChild(segLayout()); }
      if (def.area === 'academy') { direita.appendChild(ui.seloFormacao({ sm: true })); }
      var ctx = contexto(def);
      if (ctx) { direita.appendChild(ctx); direita.appendChild(h('span', { class: 'tb-div', 'aria-hidden': 'true' })); }
      var a11y = BFCO.a11y ? BFCO.a11y.botao(def) : null;
      if (a11y) { direita.appendChild(a11y); }
      direita.appendChild(BFCO.shell.sino.botao());
      direita.appendChild(h('button', { type: 'button', class: 'mono-av tb-mono', 'aria-haspopup': 'menu', 'aria-expanded': 'false', 'aria-label': 'Conta: ' + (ud ? ud.rotulo : 'visitante') + '. Abrir menu', onclick: function (ev) { menuConta(ev.currentTarget, def); } }, ud ? ud.iniciais : '?'));
    } else {
      direita.appendChild(h('nav', { class: 'tb-logo-links', 'aria-label': 'Navegação da demonstração' },
        h('a', { class: 'lnk tb-lnk', href: '#/apresentacao/' + (BFCO.store.get('passoApresentacao') || 1), title: 'Apresentação' }, ui.icone('slideshow'), h('span', { class: 'tb-lnk-txt' }, 'Apresentação')),
        h('a', { class: 'lnk tb-lnk', href: '#/demo', title: 'Explorar a plataforma' }, ui.icone('group'), h('span', { class: 'tb-lnk-txt' }, 'Explorar a plataforma'))));
    }
    return h('header', { class: 'topbar' },
      comSidebar ? h('button', { type: 'button', class: 'btn-icon lg tb-menu', 'aria-label': 'Abrir menu', 'aria-controls': 'sidebar', 'aria-expanded': 'false', onclick: function (ev) { alternarEstreito(ev.currentTarget); } }, ui.icone('menu')) : logo(def.area),
      h('p', { class: 'tb-title' }, args.titulo || def.titulo || ''),
      direita);
  }

  function montar(args) {
    var def = args.def, app = document.getElementById('app');
    if (!app) { return; }
    var chaveMenu = def.area === 'academy' ? 'academy' : def.perfil;
    var comSidebar = !!chaveMenu;
    var modo = 'desktop:' + (comSidebar ? 'menu' : 'livre');
    if (!raiz || !app.contains(raiz) || raiz.getAttribute('data-modo') !== modo) {
      raiz = h('div', { class: 'shell-desktop' + (comSidebar ? '' : ' sem-sidebar'), 'data-modo': modo, 'data-layout': 'desktop' });
      aside = comSidebar ? h('aside', { class: 'sidebar on-navy collapsed', id: 'sidebar', 'aria-label': 'Barra lateral' }) : null;
      main = h('div', { class: 'main shifted' });
      if (aside) { raiz.appendChild(aside); ligarAside(aside); }
      raiz.appendChild(main);
      BFCO.dom.limpar(app).appendChild(raiz);
      scrim = null; st.estreitoAberto = false;
    }
    raiz.setAttribute('data-area', def.area || 'comum');
    if (aside) { BFCO.dom.limpar(aside); construirSidebar(def, chaveMenu).forEach(function (n) { if (n) { aside.appendChild(n); } }); }
    BFCO.dom.limpar(main);
    main.appendChild(construirTopbar(args, comSidebar));
    main.appendChild(h('main', { id: 'conteudo', class: 'view-root', 'data-layout': 'desktop', tabindex: '-1' },
      args.voltar ? h('a', { class: 'lnk view-voltar', href: args.voltar }, ui.icone('arrow_back'), 'Voltar') : null, args.no));
    app.removeAttribute('aria-busy');
    ligarDocumento();
    aplicarEstado();
  }

  // partes: sidebar e topbar reais, reaproveitadas pelas prévias da apresentação (js/apresentacao/apresentacao.js)
  BFCO.shell.desktop = { montar: montar, recolher: recolher, partes: { sidebar: construirSidebar, topbar: construirTopbar }, estado: function () { return { peek: st.peek, fixada: fixada(), estreitoAberto: st.estreitoAberto }; } };
})(window.BFCO);
