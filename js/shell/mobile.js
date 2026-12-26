/* js/shell/mobile.js — shell mobile (PLANO §1.13, §1.17; CTX §8, §14.6): topo institucional (marca da instituição,
   seletor de estudante na Família, sino) + conteúdo + barra inferior Início · Agenda · Mensagens · Mais.
   Mesmo DOM na viewport estreita (< 600px, sem moldura) e dentro do mockup de aparelho (aparelho.js).
   Sub-shell da Academy: marca "BF&CO. Academy", selo "Formação complementar", abas próprias (nav.js). Alvos ≥ 44px.
   BFCO.shell.mobile.construir(args) → nó .mshell · montarViewport(args). */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, nav = BFCO.shell.nav;
  var raiz = null;

  function instituicao(def) {
    var s = BFCO.store, q = BFCO.q;
    if (def.area === 'academy') {
      return h('a', { class: 'mtop-marca', href: nav.rotaInicial('academy'), 'aria-label': 'BF&CO. Academy, início' },
        BFCO.shell.marca.simbolo('academy'),
        h('span', { class: 'mtop-inst' }, 'BF&CO. Academy', h('span', { class: 'mtop-inst-sub' }, T.avisos.formacao)));
    }
    var estId = def.perfil === 'familia' ? s.get('estudanteFamiliaId') : s.get('personaEstudante');
    var tb = q.turmaDoEstudante(estId), t = tb ? q.turma(tb.id) : null;
    var nome = t ? t.escola.nome_curto : (BFCO.db.select('rede')[0] || {}).nome;
    var marca = BFCO.db.get('marcas', s.get('marca'));
    return h('a', { class: 'mtop-marca', href: nav.rotaInicial(def.perfil), 'aria-label': (nome || '') + ', início' },
      BFCO.shell.marca.simbolo(def.area),
      h('span', { class: 'mtop-inst' }, nome || '', h('span', { class: 'mtop-inst-sub' }, marca ? marca.nome_produto : T.produto)));
  }
  function seletorEstudante(def) {
    if (def.perfil !== 'familia') { return null; }
    var s = BFCO.store, q = BFCO.q, ud = q.usuarioDemoAtual();
    var estId = s.get('estudanteFamiliaId'), est = q.estudante(estId), lista = ud ? q.estudantesDaFamilia(ud.ref_id) : [];
    if (!est) { return null; }
    return h('button', { type: 'button', class: 'est-switch', 'aria-haspopup': 'menu', 'aria-expanded': 'false', 'aria-label': 'Estudante selecionado: ' + est.nome + '. Trocar estudante', onclick: function (ev) {
      ui.popover.abrir(ev.currentTarget, { titulo: 'Estudantes vinculados', alinhar: 'direita', classe: 'est-switch-pop', itens: lista.map(function (x) {
        return { rotulo: x.nome, descricao: (x.turma ? x.turma.nome + ' · ' : '') + (x.escola ? x.escola.nome_curto : ''), avatar: ui.iniciais(x.nome), ativo: x.id === estId, aoClicar: function () { s.set('estudanteFamiliaId', x.id); } };
      }) });
    } }, ui.avatar(ui.iniciais(est.nome), { tam: 'sm' }), h('span', { class: 'est-switch-nome' }, est.nome), ui.icone('expand_more'));
  }
  function topo(args) {
    var def = args.def;
    if (args.voltar) {
      return h('header', { class: 'mtop mtop-pagina' },
        h('a', { class: 'btn-icon lg', href: args.voltar, 'aria-label': 'Voltar' }, ui.icone('arrow_back')),
        // E10: em página de detalhe o título da barra é o h1 da tela, a menos que a própria view já traga um
        h(args.no && args.no.querySelector && args.no.querySelector('h1') ? 'p' : 'h1', { class: 'mtop-titulo' }, args.titulo || def.titulo || ''),
        h('div', { class: 'mtop-acoes' }, def.area === 'academy' ? ui.seloFormacao({ sm: true }) : null, BFCO.a11y ? BFCO.a11y.botao(def) : null));
    }
    return h('header', { class: 'mtop' },
      instituicao(def),
      h('div', { class: 'mtop-acoes' }, seletorEstudante(def), BFCO.a11y ? BFCO.a11y.botao(def) : null, BFCO.shell.sino.botao()));
  }
  function barra(def) {
    var chave = def.area === 'academy' ? 'academy' : def.perfil;
    var abas = nav.abas(chave);
    if (!abas.length) { return null; }
    var ativo = nav.itemAtivo(chave, def);
    var chaveAtiva = ativo ? (ativo.aba ? ativo.chave : 'mais') : null;
    return h('nav', { class: 'mnav', 'aria-label': 'Navegação principal' }, abas.map(function (it) {
      var on = it.chave === chaveAtiva;
      return h('a', { class: 'mnav-item' + (on ? ' active' : ''), href: it.rota, 'aria-current': on ? 'page' : null },
        ui.icone(it.icone, { cheio: on }), h('span', { class: 'mnav-rotulo' }, it.rotulo));
    }));
  }
  function construir(args) {
    var def = args.def;
    var shell = h('div', { class: 'mshell', 'data-layout': 'mobile', 'data-area': def.area || 'class' },
      topo(args),
      h('div', { class: 'mshell-scroll' }, h('main', { id: 'conteudo', class: 'view-root', 'data-layout': 'mobile', tabindex: '-1' }, args.no),
        // E10: no white label, crédito discreto de tecnologia; só aparece sem a moldura (no mockup ele fica no painel ao lado)
        BFCO.shell.marca.eRede(def.area) ? h('p', { class: 'mshell-tec' }, T.avisos.tecnologia) : null),
      barra(def));
    return shell;
  }
  function montarViewport(args) {
    var app = document.getElementById('app');
    if (!app) { return; }
    raiz = h('div', { class: 'shell-mobile', 'data-layout': 'mobile', 'data-area': args.def.area || 'class' }, construir(args));
    BFCO.dom.limpar(app).appendChild(raiz);
    app.removeAttribute('aria-busy');
  }

  BFCO.shell.mobile = { construir: construir, montarViewport: montarViewport };
})(window.BFCO);
