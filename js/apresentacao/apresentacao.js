/* js/apresentacao/apresentacao.js — casca e motor da apresentação em 14 passos (PLANO §1.14, §3.2 C1, §6 E8; CTX §16).
   Rota #/apresentacao/:n (shell 'apresentacao' em nav.js; layout.js entrega a montagem a BFCO.apresentacao.montar).
   - Casca própria: topo (marca, selo "Demonstração · dados fictícios", n / total, tela cheia), palco e rodapé com
     Anterior / Próximo e os passos numerados (o total vem de PASSOS.length). Sem a faixa de demonstração (html.ap-ativa).
   - Teclado: ← / PageUp e → / PageDown trocam de passo, Home e End vão às pontas, F alterna a tela cheia.
     Ignorado com modificador, dentro de campo, com camada aberta ou quando o componente focado já tratou a tecla.
   - Prévias: a view REAL da rota (mesma função render, mesmos componentes, mesmo BFCO.db), montada dentro de uma
     moldura inerte e reduzida. BFCO.store.simular empresta o perfil e o contexto só durante a montagem, sem evento.
     Desktop: tela de 1280×800 com sidebar e topbar reais, reduzida por --ap-escala. Celular: o mesmo mockup do
     shell (aparelho.moldura, intocado), reduzido por --device-escala.
   - store.passoApresentacao guarda o passo: é para onde "Voltar à apresentação" (faixa de demonstração) retorna. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos;
  var A = BFCO.apresentacao = BFCO.apresentacao || {};
  var PASSOS = A.PASSOS || [];
  var TOTAL = PASSOS.length;
  var TELA = { largura: 1280, altura: 800 };          // tela virtual das prévias desktop
  var APARELHO = { largura: 432, altura: 922 };       // corpo do mockup + sombra do chão (tokens --device-*)
  var ligado = false, observador = null;

  function passoDe(ctx) {
    var n = parseInt(ctx && ctx.params ? ctx.params.n : 1, 10);
    if (!(n >= 1)) { n = 1; }
    return Math.min(n, TOTAL);
  }
  function rota(n) { return '#/apresentacao/' + n; }
  function ativa() { return document.documentElement.classList.contains('ap-ativa'); }

  /* ---------- peças usadas pelos passos (passos.js) ---------- */
  function ponto(icone, familia, texto) { return h('li', null, ui.cti(icone, familia, { tam: 'sm' }), h('span', null, texto)); }
  function coluna(o) {
    return h('div', { class: 'ap-txt' },
      h('p', { class: 'ap-eyebrow' }, ui.cti(o.icone, o.familia, { tam: 'sm' }), h('span', null, 'Passo ' + o.n + ' de ' + TOTAL + ' · ' + o.rotulo)),
      h('h1', { class: 'ap-titulo', tabindex: '-1' }, o.titulo),
      o.lead ? h('p', { class: 'ap-lead' }, o.lead) : null,
      o.pontos ? h('ul', { class: 'ap-pontos' }, o.pontos.map(function (p) { return ponto(p[0], p[1], p[2]); })) : null,
      o.extra || null,
      o.acoes ? h('div', { class: 'ap-acoes' }, o.acoes) : null,
      o.nota ? h('p', { class: 'ap-nota' }, o.nota) : null);
  }
  function verNaDemo(hash, rotulo) { return h('a', { class: 'btn-primary', href: hash }, rotulo || 'Ver na demonstração', ui.icone('arrow_forward')); }
  function atalho(rotulo, hash) { return h('a', { class: 'btn-secondary btn-sm', href: hash }, rotulo); }
  // White label ao vivo: a troca redesenha o passo (store:mudou → router.atualizar); o foco volta à opção escolhida
  function trocarMarca(v) {
    BFCO.store.set('marca', v);
    var b = document.querySelector('.ap-marca-seg .seg-btn.active');
    if (b) { b.focus(); }
  }

  /* ---------- prévias: a tela real, inerte e reduzida ---------- */
  function viewDe(def) {
    var v = typeof def.view === 'function' && !def.view.render ? def.view(def) : def.view;
    return v && typeof v.render === 'function' ? v : null;
  }
  function montarReal(hash, casca) {
    var r = BFCO.router.resolver(hash);
    if (!r) { throw new Error('rota desconhecida: ' + hash); }
    var def = r.def, qy = r.query, sim = { perfil: def.perfil || null };
    if (qy.turma) { sim.turmaId = qy.turma; }
    if (qy.escola) { sim.escolaId = qy.escola; }
    // E11b: a prévia pode pedir o Responsável 02 (?responsavel=resp-002&estudante=est-002), como a rota real faz
    if (qy.responsavel && def.perfil === 'familia' && BFCO.db.um('usuarios_demo', { perfil: 'familia', ref_id: qy.responsavel })) { sim.personaFamilia = qy.responsavel; }
    if (qy.estudante && def.perfil === 'familia') { sim.estudanteFamiliaId = qy.estudante; }
    if (qy.estudante && def.perfil === 'estudante') { sim.personaEstudante = qy.estudante; }
    return BFCO.store.simular(sim, function () {
      var view = viewDe(def);
      if (!view) { throw new Error('tela sem view: ' + hash); }
      var ctx = { params: r.params, query: qy, store: BFCO.store, local: {}, layout: def.layout || 'desktop', perfil: def.perfil || null, def: def, dev: false, hash: hash };
      var no = view.render(ctx);
      var titulo = (typeof view.titulo === 'function' ? view.titulo(ctx) : view.titulo) || def.titulo || '';
      return { no: casca({ def: def, ctx: ctx, no: no, titulo: titulo, view: view }), titulo: titulo };
    });
  }
  // Fora do fluxo de leitura e do teclado: sem id repetido na página, sem sino "vivo", inerte e oculta de leitores de tela
  function neutralizar(no) {
    Array.prototype.forEach.call(no.querySelectorAll('[id], [data-sino]'), function (el) {
      if (el.namespaceURI !== 'http://www.w3.org/2000/svg') { el.removeAttribute('id'); }
      el.removeAttribute('data-sino');
    });
    no.setAttribute('inert', '');
    no.setAttribute('aria-hidden', 'true');
    return no;
  }
  function cascaDesktop(aberta) {
    return function (args) {
      var def = args.def, partes = BFCO.shell.desktop.partes;
      var chave = def.area === 'academy' ? 'academy' : def.perfil;
      return h('div', { class: 'ap-tela', 'data-layout': 'desktop', 'data-area': def.area || 'comum' },
        h('aside', { class: 'sidebar on-navy ap-rail' + (aberta ? '' : ' collapsed') }, partes.sidebar(def, chave)),
        h('div', { class: 'ap-tela-main' }, partes.topbar(args, true), h('div', { class: 'view-root', 'data-layout': 'desktop' }, args.no)));
    };
  }
  function cascaCelular(args) { return BFCO.shell.aparelho.moldura(BFCO.shell.mobile.construir(args)); }
  function previa(hash, tipo, casca) {
    var res;
    try { res = montarReal(hash, casca); }
    catch (e) {
      if (window.console) { console.error('[BFCO.apresentacao] prévia de ' + hash, e); }
      return h('div', { class: 'hint-card ap-previa-falha' }, ui.icone('visibility_off'),
        h('p', null, 'Não foi possível montar a prévia desta tela.'), h('a', { class: 'lnk', href: hash }, 'Abrir a tela na demonstração', ui.icone('arrow_forward')));
    }
    return h('figure', { class: 'ap-previa ap-previa-' + tipo, 'data-previa': tipo },
      h('div', { class: 'ap-quadro' }, neutralizar(res.no),
        h('a', { class: 'ap-previa-link', href: hash, tabindex: '-1', 'aria-hidden': 'true' })),
      h('figcaption', { class: 'ap-previa-leg' }, ui.icone('visibility'),
        h('span', null, 'Prévia da tela real', res.titulo ? ' “' + res.titulo + '”' : '', ': mesmos componentes e mesmos dados fictícios da demonstração.')));
  }
  function previaDesktop(hash, opts) { return previa(hash, 'desktop', cascaDesktop(!!(opts && opts.aberta))); }
  function previaCelular(hash) { return previa(hash, 'celular', cascaCelular); }

  // Redução das prévias: desktop pela largura do quadro; celular pela altura livre do palco (e pela largura, no estreito)
  function ajustar() {
    var palco = document.querySelector('.ap-palco');
    if (!palco) { return; }
    Array.prototype.forEach.call(palco.querySelectorAll('.ap-previa-desktop .ap-quadro'), function (q) {
      var w = q.clientWidth;
      if (!w) { return; }
      var e = String(Math.round(10000 * w / TELA.largura) / 10000);
      if (q.style.getPropertyValue('--ap-escala') !== e) { q.style.setProperty('--ap-escala', e); }
    });
    Array.prototype.forEach.call(palco.querySelectorAll('.ap-previa-celular'), function (f) {
      var caixa = f.querySelector('.device-escala');
      if (!caixa) { return; }
      var livreH = palco.clientHeight - 150, livreW = f.clientWidth || APARELHO.largura;
      var e = Math.min(0.8, livreH / APARELHO.altura, livreW / APARELHO.largura);
      e = String(Math.round(1000 * Math.max(0.42, e)) / 1000);
      if (caixa.style.getPropertyValue('--device-escala') !== e) { caixa.style.setProperty('--device-escala', e); }
    });
  }

  /* ---------- tela cheia ---------- */
  function emTelaCheia() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
  function alternarTelaCheia() {
    var raiz = document.documentElement;
    try {
      if (emTelaCheia()) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
      var pedir = raiz.requestFullscreen || raiz.webkitRequestFullscreen;
      if (!pedir) { throw new Error('sem API de tela cheia'); }
      var p = pedir.call(raiz);
      if (p && typeof p.catch === 'function') { p.catch(avisarTelaCheia); }
    } catch (e) { avisarTelaCheia(); }
  }
  function avisarTelaCheia() { ui.toast('Este navegador não liberou a tela cheia. Use a tecla F11.', { icone: 'info' }); }
  function sincronizarTelaCheia() {
    var b = document.querySelector('.ap-tela-cheia');
    if (!b) { return; }
    var on = emTelaCheia(), rotulo = on ? 'Sair da tela cheia' : 'Ver em tela cheia';
    b.setAttribute('aria-label', rotulo + ' (tecla F)'); b.setAttribute('title', rotulo + ' (F)');
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    var ic = b.querySelector('.mat'); if (ic) { ic.textContent = on ? 'fullscreen_exit' : 'fullscreen'; }
  }

  /* ---------- teclado ---------- */
  function aoTeclar(ev) {
    if (!ativa() || ev.defaultPrevented || ev.altKey || ev.ctrlKey || ev.metaKey) { return; }
    var t = ev.target, tag = t && t.tagName ? t.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || (t && t.isContentEditable)) { return; }
    if (ui.camadas && ui.camadas.quantidade && ui.camadas.quantidade() > 0) { return; }
    var n = BFCO.store.get('passoApresentacao') || 1, alvo = null;
    if (ev.key === 'ArrowRight' || ev.key === 'PageDown') { alvo = Math.min(TOTAL, n + 1); }
    else if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') { alvo = Math.max(1, n - 1); }
    else if (ev.key === 'Home') { alvo = 1; }
    else if (ev.key === 'End') { alvo = TOTAL; }
    else if ((ev.key === 'f' || ev.key === 'F') && !ev.shiftKey) { ev.preventDefault(); alternarTelaCheia(); return; }
    if (alvo === null) { return; }
    ev.preventDefault();
    if (alvo !== n) { BFCO.router.ir(rota(alvo)); }
  }
  function ligar() {
    if (ligado) { return; }
    ligado = true;
    document.addEventListener('keydown', aoTeclar);
    document.addEventListener('fullscreenchange', sincronizarTelaCheia);
    document.addEventListener('webkitfullscreenchange', sincronizarTelaCheia);
    window.addEventListener('resize', function () { if (ativa()) { ajustar(); } });
  }

  /* ---------- casca ---------- */
  function topo(n, navy) {
    var marca = BFCO.shell.marca;
    return h('header', { class: 'ap-top' },
      navy ? null : marca.logo('class', { href: rota(1), rotulo: marca.nome('class') + ': início da apresentação' }),
      h('span', { class: 'ap-top-rotulo' }, 'Apresentação'),
      h('div', { class: 'ap-top-dir' },
        ui.seloDemo({ sm: true, classe: 'ap-selo-largo' }), ui.seloDemo({ sm: true, curto: true, classe: 'ap-selo-curto' }),
        h('span', { class: 'ap-conta mono', 'aria-label': 'Passo ' + n + ' de ' + TOTAL }, n + ' / ' + TOTAL),
        navy ? null : h('a', { class: 'btn-secondary btn-sm ap-explorar', href: '#/demo', 'aria-label': 'Explorar a plataforma' }, ui.icone('group'), h('span', { class: 'ap-so-largo' }, 'Explorar a plataforma')),
        h('button', { type: 'button', class: 'btn-icon lg ap-tela-cheia', 'aria-label': 'Ver em tela cheia (tecla F)', title: 'Ver em tela cheia (F)', 'aria-pressed': 'false', onclick: alternarTelaCheia }, ui.icone('fullscreen'))));
  }
  function botaoPasso(n, alvo, rotulo, icone, depois) {
    var filhos = depois ? [h('span', null, rotulo), ui.icone(icone)] : [ui.icone(icone), h('span', null, rotulo)];
    if (alvo < 1 || alvo > TOTAL) { return h('button', { type: 'button', class: 'btn-secondary ap-nav-btn', disabled: 'disabled' }, filhos); }
    return h('a', { class: 'btn-secondary ap-nav-btn', href: rota(alvo), 'aria-label': rotulo + ': passo ' + alvo + ', ' + PASSOS[alvo - 1].rotulo }, filhos);
  }
  function rodape(n) {
    return h('nav', { class: 'ap-nav', 'aria-label': 'Passos da apresentação' },
      botaoPasso(n, n - 1, 'Anterior', 'arrow_back', false),
      h('div', { class: 'ap-nav-meio' },
        h('ol', { class: 'ap-dots' }, PASSOS.map(function (p, i) {
          var cur = i + 1 === n;
          return h('li', null, h('a', { class: 'ap-dot' + (cur ? ' cur' : ''), href: rota(i + 1), title: p.rotulo, 'aria-label': 'Passo ' + (i + 1) + ': ' + p.rotulo, 'aria-current': cur ? 'step' : null }, String(i + 1)));
        })),
        h('p', { class: 'ap-pos' }, h('b', null, n + ' de ' + TOTAL), ' · ' + PASSOS[n - 1].rotulo),
        h('p', { class: 'ap-dica' }, 'Teclas ← e → trocam de passo · F alterna a tela cheia')),
      botaoPasso(n, n + 1, 'Próximo', 'arrow_forward', true));
  }
  function montar(args) {
    var app = document.getElementById('app');
    if (!app) { return; }
    var n = passoDe(args.ctx), navy = PASSOS[n - 1].tom === 'navy';
    if (BFCO.store.get('passoApresentacao') !== n) { BFCO.store.set('passoApresentacao', n); }
    var palco = h('main', { id: 'conteudo', class: 'ap-palco', tabindex: '-1' }, args.no);
    var raiz = h('div', { class: 'ap' + (navy ? ' is-navy on-navy' : ''), 'data-passo': String(n) }, topo(n, navy), palco, rodape(n));
    BFCO.dom.limpar(app).appendChild(raiz);
    app.removeAttribute('aria-busy');
    ligar();
    sincronizarTelaCheia();
    ajustar();
    if (observador) { observador.disconnect(); observador = null; }
    if (window.ResizeObserver) { observador = new ResizeObserver(ajustar); observador.observe(palco); }
  }

  /* ---------- view da rota ---------- */
  BFCO.views.comum = BFCO.views.comum || {};
  BFCO.views.comum.apresentacao = {
    titulo: function (ctx) { var n = passoDe(ctx); return PASSOS[n - 1].rotulo + ' · Apresentação ' + n + ' de ' + TOTAL; },
    tabelas: ['academy_progresso', 'academy_matriculas'],
    render: function (ctx) { var n = passoDe(ctx); return PASSOS[n - 1].render(A, n); }
  };

  A.TOTAL = TOTAL;
  A.montar = montar; A.coluna = coluna; A.ponto = ponto; A.verNaDemo = verNaDemo; A.atalho = atalho; A.trocarMarca = trocarMarca;
  A.previaDesktop = previaDesktop; A.previaCelular = previaCelular; A.ajustar = ajustar; A.alternarTelaCheia = alternarTelaCheia;
})(window.BFCO);
