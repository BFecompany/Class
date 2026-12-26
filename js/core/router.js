/* js/core/router.js — rotas por hash (PLANO §1.8, §1.9).
   Hash: #/<perfil>/<tela>[/<id>][?chave=valor]. Registro: router.add('/familia/agenda/:id', def).
   def = { perfil, layout, view, janela, pai, nav, titulo }. view = { titulo(ctx), tabelas, render(ctx), acoes }.
   Ao trocar de rota: fecha camadas, emite 'rota:mudou', rola ao topo, foca o <h1> (tabindex="-1") e
   atualiza document.title ("Diário de classe · BF&CO. Class"). Rota de outro perfil troca o perfil no store.
   Rota desconhecida → #/nao-encontrada. #/ → #/apresentacao/1. Hash sem "#/" é âncora de página e é ignorado. */
(function (BFCO) {
  'use strict';
  var rotas = [];
  var locais = {};            // estado efêmero por caminho de rota (ctx.local)
  var atual = null;           // { def, params, query, caminho, hash, ctx, view, no }
  var janelaAtual = null;     // { def, ctx, view, no }
  var iniciado = false;
  var ultimaDesconhecida = '';
  var ROTA_INICIAL = '#/apresentacao/1';
  var ROTA_NAO_ENCONTRADA = '#/nao-encontrada';

  /* ---------- registro e resolução ---------- */
  function compilar(padrao) {
    var segs = padrao.replace(/^\/+|\/+$/g, '').split('/').filter(Boolean);
    return segs.map(function (s) { return s.charAt(0) === ':' ? { param: s.slice(1) } : { lit: s }; });
  }
  function add(padrao, def) {
    var d = Object.assign({}, def, { padrao: padrao, segs: compilar(padrao) });
    rotas.push(d);
    return d;
  }
  function lerHash(hash) {
    var s = String(hash || '');
    if (s.charAt(0) === '#') { s = s.slice(1); }
    var q = {}, caminho = s, i = s.indexOf('?');
    if (i >= 0) {
      caminho = s.slice(0, i);
      s.slice(i + 1).split('&').forEach(function (par) {
        if (!par) { return; }
        var kv = par.split('='), k = decodeURIComponent(kv[0] || ''), v = decodeURIComponent((kv[1] || '').replace(/\+/g, ' '));
        if (k) { q[k] = v; }
      });
    }
    caminho = '/' + caminho.replace(/^\/+|\/+$/g, '');
    return { caminho: caminho, query: q };
  }
  function casar(def, caminho) {
    var segs = caminho.replace(/^\/+|\/+$/g, '').split('/').filter(Boolean);
    if (segs.length !== def.segs.length) { return null; }
    var params = {};
    for (var i = 0; i < segs.length; i++) {
      var p = def.segs[i];
      if (p.lit !== undefined) { if (p.lit !== segs[i]) { return null; } }
      else { params[p.param] = decodeURIComponent(segs[i]); }
    }
    return params;
  }
  function resolver(hash) {
    var lido = lerHash(hash);
    for (var i = 0; i < rotas.length; i++) {
      var params = casar(rotas[i], lido.caminho);
      if (params) { return { def: rotas[i], params: params, query: lido.query, caminho: lido.caminho }; }
    }
    return null;
  }
  function montarHash(caminho, query) {
    var pares = Object.keys(query || {}).filter(function (k) { return query[k] !== undefined && query[k] !== null && query[k] !== ''; })
      .map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(query[k]); });
    return '#' + caminho + (pares.length ? '?' + pares.join('&') : '');
  }

  /* ---------- navegação ---------- */
  function ir(hash) {
    var alvo = normalizar(hash);
    if (location.hash === alvo) { navegar(alvo); return; }
    location.hash = alvo;
  }
  function substituir(hash) {
    var alvo = normalizar(hash);
    var url = location.pathname + location.search + alvo;
    try { history.replaceState(null, '', url); } catch (e) { location.replace(url); return; }
    navegar(alvo);
  }
  function normalizar(hash) {
    var s = String(hash || '');
    if (s.charAt(0) !== '#') { s = '#' + (s.charAt(0) === '/' ? '' : '/') + s; }
    return s;
  }
  function voltar() { history.back(); }

  function aoMudarHash() {
    var hash = location.hash || '';
    if (hash && hash.indexOf('#/') !== 0) { return; } // âncora de página (#secao): não é rota
    navegar(hash);
  }

  function navegar(hash) {
    if (!hash || hash === '#' || hash === '#/') { substituir(ROTA_INICIAL); return; }
    var r = resolver(hash);
    if (!r) {
      ultimaDesconhecida = hash;
      if (hash !== ROTA_NAO_ENCONTRADA) { substituir(ROTA_NAO_ENCONTRADA); return; }
      return; // a rota #/nao-encontrada precisa estar registrada pelo app
    }
    if (r.def.somenteDev && !BFCO.dev) {
      ultimaDesconhecida = hash;
      substituir(ROTA_NAO_ENCONTRADA);
      return;
    }
    // Rota de perfil diferente do atual troca o perfil (atalhos da apresentação)
    var perfil = r.def.perfil || null;
    if (perfil && BFCO.store.get('perfil') !== perfil) { BFCO.store.set('perfil', perfil); }
    aplicarQueryNoStore(r);

    if (BFCO.ui && BFCO.ui.camadas) { BFCO.ui.camadas.fecharTodas('rota'); }
    janelaAtual = null;

    var paginaDef = r.def, paginaParams = r.params;
    if (r.def.janela && r.def.pai) {
      var pai = resolver(preencherPai(r.def.pai, r.params));
      if (pai) { paginaDef = pai.def; paginaParams = Object.assign({}, pai.params, r.params); }
    }
    atual = { def: paginaDef, params: paginaParams, query: r.query, caminho: r.caminho, hash: hash, rotaDef: r.def, rotaParams: r.params };
    renderizarPagina();

    if (r.def.janela && r.def.pai) { abrirJanela(r); }
    else { focarTitulo(); }

    BFCO.bus.emit('rota:mudou', { hash: hash, caminho: r.caminho, def: r.def, params: r.params, query: r.query });
  }
  function preencherPai(pai, params) {
    return pai.replace(/:([A-Za-z_]+)/g, function (m, k) { return params[k] !== undefined ? params[k] : m; });
  }
  // ?turma=hz-5a, ?escola=cm, ?estudante=est-em-01 ajustam o contexto do store (recurso do produto)
  function aplicarQueryNoStore(r) {
    var q = r.query, st = BFCO.store;
    try {
      if (q.turma && BFCO.db.get('turmas', q.turma)) { st.set('turmaId', q.turma); }
      if (q.escola && BFCO.db.get('escolas', q.escola)) { st.set('escolaId', q.escola); }
      // ?responsavel=resp-002 escolhe a persona da Família (só entre as personas da demonstração; E11a)
      if (q.responsavel && r.def.perfil === 'familia' && BFCO.db.um('usuarios_demo', { perfil: 'familia', ref_id: q.responsavel })) { st.set('personaFamilia', q.responsavel); }
      if (q.estudante && BFCO.db.get('estudantes', q.estudante)) {
        // Família: só troca para estudante com vínculo autorizado; se for de outra persona da demonstração, troca a persona junto
        if (r.def.perfil === 'familia') {
          if (!BFCO.q.vinculoAutorizado(st.get('personaFamilia'), q.estudante)) {
            var outra = BFCO.db.select('usuarios_demo', { perfil: 'familia' }).filter(function (u) { return BFCO.q.vinculoAutorizado(u.ref_id, q.estudante); })[0];
            if (outra) { st.set('personaFamilia', outra.ref_id); }
          }
          if (BFCO.q.vinculoAutorizado(st.get('personaFamilia'), q.estudante)) { st.set('estudanteFamiliaId', q.estudante); }
        }
        if (r.def.perfil === 'estudante') { st.set('personaEstudante', q.estudante); }
      }
    } catch (e) { /* valor fora do domínio: ignora */ }
  }

  /* ---------- montagem ---------- */
  function criarCtx(def, params, query) {
    var chave = def.padrao;
    locais[chave] = locais[chave] || {};
    return {
      params: params || {}, query: query || {}, store: BFCO.store, local: locais[chave],
      layout: def.layout || 'desktop', perfil: def.perfil || null, def: def, dev: !!BFCO.dev, hash: location.hash
    };
  }
  function viewDe(def) {
    var v = typeof def.view === 'function' && !def.view.render ? def.view(def) : def.view;
    if (v && typeof v.render === 'function') { return v; }
    if (BFCO.views && BFCO.views.comum && BFCO.views.comum.provisoria) { return BFCO.views.comum.provisoria(def); }
    return { titulo: function () { return 'Tela'; }, render: function () { return BFCO.h('section', { class: 'view' }, BFCO.h('h1', { class: 'view-titulo', tabindex: '-1' }, 'Tela sem view')); } };
  }
  function tituloDe(view, ctx, def) {
    try { if (typeof view.titulo === 'function') { return view.titulo(ctx) || def.titulo || ''; } } catch (e) { /* segue */ }
    return view.titulo || def.titulo || '';
  }
  // No white label o título da aba leva o nome da rede (PLANO §1.15)
  function tituloBase() { var m = BFCO.db && BFCO.db.get('marcas', BFCO.store.get('marca')); return m ? m.nome_produto : BFCO.textos.tituloBase; }
  function renderizarPagina() {
    if (!atual) { return; }
    var def = atual.def;
    var view = viewDe(def);
    var ctx = criarCtx(def, atual.params, atual.query);
    var no;
    try { no = view.render(ctx); }
    catch (e) {
      if (window.console) { console.error('[BFCO.router] erro ao renderizar ' + def.padrao, e); }
      no = BFCO.h('section', { class: 'view' },
        BFCO.h('h1', { class: 'view-titulo', tabindex: '-1' }, 'Não foi possível montar esta tela'),
        BFCO.h('div', { class: 'callout danger' }, BFCO.h('span', { class: 'mat', 'aria-hidden': 'true' }, 'error'),
          BFCO.h('div', null, BFCO.h('span', { class: 'callout-k' }, 'Erro na demonstração'), BFCO.h('p', null, String(e && e.message || e)))));
    }
    var titulo = tituloDe(view, ctx, def);
    atual.view = view; atual.ctx = ctx; atual.no = no; atual.titulo = titulo;
    document.title = (titulo ? titulo + ' · ' : '') + tituloBase();
    if (BFCO.shell && typeof BFCO.shell.montar === 'function') { BFCO.shell.montar({ def: def, ctx: ctx, no: no, titulo: titulo, view: view }); }
    else {
      var app = document.getElementById('app');
      if (app) { BFCO.dom.limpar(app).appendChild(no); }
    }
  }
  function abrirJanela(r) {
    var def = r.def;
    var view = viewDe(def);
    var ctx = criarCtx(def, r.params, r.query);
    var no = view.render(ctx);
    var titulo = tituloDe(view, ctx, def);
    janelaAtual = { def: def, ctx: ctx, view: view, no: no, titulo: titulo };
    document.title = (titulo ? titulo + ' · ' : '') + tituloBase();
    var celular = (def.layout === 'mobile') && BFCO.shell && typeof BFCO.shell.emCelular === 'function' && BFCO.shell.emCelular();
    if (celular && BFCO.shell && typeof BFCO.shell.montarPaginaCheia === 'function') {
      // layout celular: página cheia com "Voltar" (PLANO §1.8)
      // href precisa do "#": sem ele, safeHref recusa a rota e o "Voltar" cairia em "#/" (bug corrigido na E3)
      janelaAtual.voltar = '#' + preencherPai(def.pai, r.params);
      BFCO.shell.montarPaginaCheia({ def: def, ctx: ctx, no: no, titulo: titulo, voltar: janelaAtual.voltar });
      focarTitulo();
      return;
    }
    if (BFCO.ui && BFCO.ui.janela) {
      BFCO.ui.janela.abrir({
        titulo: titulo, subtitulo: def.subtitulo || '', icone: def.icone || null, familia: def.familia || null,
        largura: def.largura || 560, corpo: no, origem: 'rota',
        aoFechar: function (motivo) {
          janelaAtual = null;
          if (motivo !== 'rota') { ir(preencherPai(def.pai, r.params)); }
        }
      });
    } else {
      // sem componente de janela ainda: mostra como página
      if (BFCO.shell && typeof BFCO.shell.montar === 'function') { BFCO.shell.montar({ def: def, ctx: ctx, no: no, titulo: titulo, view: view }); }
      focarTitulo();
    }
  }
  function focarTitulo() {
    try { window.scrollTo({ top: 0, left: 0, behavior: 'auto' }); } catch (e) { window.scrollTo(0, 0); }
    var raiz = document.getElementById('app');
    var h1 = raiz ? raiz.querySelector('h1') : null;
    if (h1) { BFCO.dom.focoSeguro(h1); }
  }
  function recarregar() {
    if (!atual) { return; }
    var h = location.hash || atual.hash;
    navegar(h);
  }
  // Re-render só da página (sem mexer em janela, foco ou histórico) — usado por db:mudou e store:mudou
  function atualizar() {
    if (!atual) { return; }
    var focoId = document.activeElement && document.activeElement.id;
    if (janelaAtual && janelaAtual.voltar) {
      // rota-janela em página cheia (celular): redesenha a própria página, não a rota-pai por cima dela (correção E6)
      var rolagem = document.querySelector('.mshell-scroll'), topo = rolagem ? rolagem.scrollTop : 0, topoJanela = window.scrollY;
      var noNovo = janelaAtual.view.render(janelaAtual.ctx);
      janelaAtual.no = noNovo; janelaAtual.titulo = tituloDe(janelaAtual.view, janelaAtual.ctx, janelaAtual.def);
      BFCO.shell.montarPaginaCheia({ def: janelaAtual.def, ctx: janelaAtual.ctx, no: noNovo, titulo: janelaAtual.titulo, voltar: janelaAtual.voltar });
      rolagem = document.querySelector('.mshell-scroll'); if (rolagem) { rolagem.scrollTop = topo; }
      try { window.scrollTo(0, topoJanela); } catch (e) { /* segue */ }
      if (focoId) { var alvo = document.getElementById(focoId); if (alvo) { BFCO.dom.focoSeguro(alvo); } }
      return;
    }
    renderizarPagina();
    if (focoId) { var el = document.getElementById(focoId); if (el) { BFCO.dom.focoSeguro(el); } }
    if (janelaAtual && janelaAtual.view && janelaAtual.view.tabelas) {
      // janela aberta por rota também se atualiza
      var novo = janelaAtual.view.render(janelaAtual.ctx);
      if (janelaAtual.no && janelaAtual.no.parentNode) { janelaAtual.no.parentNode.replaceChild(novo, janelaAtual.no); }
      janelaAtual.no = novo;
    }
  }

  /* ---------- ações por delegação (data-acao) ---------- */
  function despacharAcao(ev) {
    var el = ev.target && ev.target.closest ? ev.target.closest('[data-acao]') : null;
    if (!el) { return; }
    var nome = el.getAttribute('data-acao');
    var alvo = null;
    if (janelaAtual && janelaAtual.no && janelaAtual.no.contains(el)) { alvo = janelaAtual; }
    else if (atual && atual.no && atual.no.contains(el)) { alvo = atual; }
    if (!alvo || !alvo.view || !alvo.view.acoes || typeof alvo.view.acoes[nome] !== 'function') { return; }
    if (el.tagName === 'A' && el.getAttribute('href') && el.getAttribute('href') !== '#') { /* link com ação: deixa o hash seguir, mas executa */ }
    else { ev.preventDefault(); }
    try { alvo.view.acoes[nome](ev, el, alvo.ctx); }
    catch (e) { if (window.console) { console.error('[BFCO.router] erro na ação "' + nome + '":', e); } }
  }

  /* ---------- início ---------- */
  function start() {
    if (iniciado) { return; }
    iniciado = true;
    window.addEventListener('hashchange', aoMudarHash);
    document.addEventListener('click', despacharAcao);
    document.addEventListener('submit', function (ev) {
      var f = ev.target;
      if (f && f.getAttribute && f.getAttribute('data-acao')) { despacharAcao(ev); }
    });
    BFCO.bus.on('db:mudou', function (info) {
      var tabelas = (atual && atual.view && atual.view.tabelas) || [];
      var tabJan = (janelaAtual && janelaAtual.view && janelaAtual.view.tabelas) || [];
      if (tabelas.indexOf(info.tabela) >= 0 || tabJan.indexOf(info.tabela) >= 0 || tabelas.indexOf('*') >= 0) { atualizar(); }
    });
    BFCO.bus.on('store:mudou', function (info) {
      if (info.chave === 'sidebarFixada') { return; }
      if (info.chave === 'perfil') { return; } // a troca de perfil sempre vem acompanhada de navegação
      if (info.chave === 'passoApresentacao') { return; } // só registra para onde o "Voltar à apresentação" leva
      if (info.chave === 'layoutMobile') { recarregar(); return; } // troca de shell: janela ↔ página cheia, mockup ↔ web
      atualizar();
    });
    BFCO.bus.on('demo:reiniciada', function () { locais = {}; recarregar(); }); // estado efêmero das telas também volta ao início
    var hash = location.hash || '';
    if (hash && hash.indexOf('#/') !== 0) { hash = ''; }
    navegar(hash);
  }

  BFCO.router = {
    add: add, start: start, ir: ir, substituir: substituir, voltar: voltar, recarregar: recarregar, atualizar: atualizar,
    resolver: resolver, lerHash: lerHash, montarHash: montarHash,
    atual: function () { return atual; }, janela: function () { return janelaAtual; },
    rotas: function () { return rotas.slice(); },
    ultimaDesconhecida: function () { return ultimaDesconhecida; },
    ROTA_INICIAL: ROTA_INICIAL, ROTA_NAO_ENCONTRADA: ROTA_NAO_ENCONTRADA
  };
  BFCO.core.router = BFCO.router;
})(window.BFCO);
