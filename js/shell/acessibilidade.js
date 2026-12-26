/* js/shell/acessibilidade.js — acessibilidade pessoal de quem usa (PLANO §1.18; CTX §22.2; E11a).
   Cada persona tem uma linha em `preferencias_acessibilidade` com seis chaves: modo calmo, texto ampliado, alto
   contraste, linguagem simples, Libras e ouvir em voz alta. A linha só diz o que está ligado, nunca o porquê.
   A preferência da persona em uso vira atributos no <html> (data-a11y-calmo, data-a11y-texto="ampliado",
   data-a11y-contraste="alto", data-a11y-simples, data-a11y-libras); o CSS (css/acessibilidade.css) só redefine tokens.
   Fora dos perfis (apresentação, escolha de perfil, vitrine) nada é aplicado: a apresentação fica como foi desenhada.
   Painel: botão com ícone accessibility_new em todos os shells; popover no shell desktop, página cheia com "Voltar"
   no shell mobile (#/<perfil>/acessibilidade). Gravar é escrever na tabela: "Reiniciar demonstração" restaura.
   BFCO.a11y.pref(chave) · definir(chave, valor) · aplicar() · botao(def) · chaves(opts) · leitura(opts) · CHAVES */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, db = BFCO.db, q = BFCO.q;
  var CHAVES = [
    { chave: 'modo_calmo', rotulo: 'Modo calmo', icone: 'self_improvement', desc: 'Menos movimento, menos itens na tela e avisos agrupados.' },
    { chave: 'texto_ampliado', rotulo: 'Texto ampliado', icone: 'format_size', desc: 'Letras 25% maiores em todas as telas.' },
    { chave: 'alto_contraste', rotulo: 'Alto contraste', icone: 'contrast', desc: 'Cores mais fortes em textos, bordas e foco.' },
    { chave: 'linguagem_simples', rotulo: 'Linguagem simples', icone: 'short_text', desc: 'Avisos e atividades em frases curtas. O texto completo continua disponível.' },
    { chave: 'libras', rotulo: 'Libras', icone: 'sign_language', desc: 'Mostra o quadro do vídeo em Libras em avisos e atividades (ilustrativo).' },
    { chave: 'ouvir', rotulo: 'Ouvir em voz alta', icone: 'volume_up', desc: 'Botão "Ouvir" em avisos e atividades. Usa só a voz deste aparelho.' }
  ];
  var ATRIBUTOS = { modo_calmo: ['data-a11y-calmo', '1'], texto_ampliado: ['data-a11y-texto', 'ampliado'], alto_contraste: ['data-a11y-contraste', 'alto'], linguagem_simples: ['data-a11y-simples', '1'], libras: ['data-a11y-libras', '1'] };

  // Só as telas de perfil usam a preferência; a apresentação e as telas comuns ficam no padrão
  function ativo() {
    var a = BFCO.router && BFCO.router.atual ? BFCO.router.atual() : null;
    var def = a ? (a.rotaDef || a.def) : null;
    return !!def && !!def.perfil && def.shell !== 'apresentacao';
  }
  function pessoa() { return q.usuarioDemoAtual(); }
  function linha() { var ud = pessoa(); return ud ? q.preferenciasAcessibilidade(ud.ref_id) : null; }
  function pref(chave) { if (!ativo()) { return false; } var l = linha(); return !!l && l[chave] === true; }
  function definir(chave, valor) {
    var l = linha();
    if (!l || !ATRIBUTOS[chave] && chave !== 'ouvir') { return false; }
    var patch = {}; patch[chave] = !!valor;
    db.update('preferencias_acessibilidade', l.id, patch);
    return true;
  }
  function aplicar() {
    var raiz = document.documentElement, on = ativo(), l = on ? linha() : null;
    Object.keys(ATRIBUTOS).forEach(function (c) {
      var at = ATRIBUTOS[c];
      if (l && l[c] === true) { raiz.setAttribute(at[0], at[1]); } else { raiz.removeAttribute(at[0]); }
    });
    if (!(l && l.ouvir) && ui.ouvir && !rotaLeEmVoz()) { ui.ouvir.parar(); }
  }
  // Rotina e cartões leem em voz alta por função própria, com a chave "ouvir" ligada ou não
  function rotaLeEmVoz() { var a = BFCO.router.atual(); var def = a ? (a.rotaDef || a.def) : null; return !!def && ['rotina', 'comunicar', 'atividade', 'compromisso', 'planoApoio', 'apoios', 'pei'].indexOf(def.viewNome) >= 0; }

  /* ---------- chaves (popover, página cheia e F14 usam a mesma lista) ---------- */
  function estadoTxt(v) { return v ? 'Ligado' : 'Desligado'; }
  function chaveNo(c, l, prefixo) {
    var id = prefixo + c.chave, v = !!(l && l[c.chave]);
    var estado = h('span', { class: 'cfg-estado', 'aria-hidden': 'true' }, estadoTxt(v));
    var sr = h('span', { class: 'sr-only', id: id + '-estado' }, estadoTxt(v));
    var input = h('input', { type: 'checkbox', id: id, checked: v, disabled: !l, 'aria-describedby': id + '-desc ' + id + '-estado', onchange: function () {
      var novo = input.checked;
      estado.textContent = estadoTxt(novo); sr.textContent = estadoTxt(novo);
      definir(c.chave, novo);
    } });
    return h('label', { class: 'cfg-linha cfg-toque a11y-chave', for: id },
      ui.icone(c.icone, { classe: 'a11y-chave-ic' }),
      h('span', { class: 'cfg-txt' }, h('span', { class: 'cfg-rotulo' }, c.rotulo), h('span', { class: 'field-hint', id: id + '-desc' }, c.desc)),
      h('span', { class: 'cfg-ctl' }, estado, sr, h('span', { class: 'tgl' }, input, h('span', { class: 'tgl-track' }), h('span', { class: 'tgl-thumb' }))));
  }
  function chaves(opts) {
    opts = opts || {};
    var l = linha();
    return h('div', { class: 'cfg-lista a11y-chaves', role: 'group', 'aria-label': 'Preferências de acessibilidade' }, CHAVES.map(function (c) { return chaveNo(c, l, opts.prefixo || 'a11y-'); }));
  }
  function nota() {
    var ud = pessoa();
    return 'Vale para ' + (ud ? ud.rotulo : 'a persona em uso') + ', em todas as telas. Volta ao início ao reiniciar a demonstração.';
  }

  /* ---------- botão e painel ---------- */
  function rotaPagina(def) {
    if (def.area === 'academy') { return BFCO.store.get('perfil') === 'familia' ? '#/familia/acessibilidade' : '#/academy/acessibilidade'; }
    return '#/' + def.perfil + '/acessibilidade';
  }
  function abrirPainel(btn) {
    var registro = null;
    var painel = h('div', { class: 'np-pop a11y-pop', role: 'dialog', 'aria-label': 'Acessibilidade' },
      h('div', { class: 'np-hd' }, h('h2', { class: 'np-title' }, 'Acessibilidade'),
        h('button', { type: 'button', class: 'btn-icon', 'aria-label': 'Fechar acessibilidade', onclick: function () { if (registro) { registro.fechar('fechar'); } } }, ui.icone('close'))),
      h('div', { class: 'a11y-pop-bd' }, chaves({ prefixo: 'a11y-pop-' })),
      h('div', { class: 'np-ft' }, h('span', { class: 'small txt-3' }, nota())));
    registro = ui.popover.abrirPainel(btn, { conteudo: painel, rotulo: 'Acessibilidade', alinhar: 'direita', focoInicial: painel.querySelector('input'),
      // a tela é redesenhada a cada chave: o botão que abriu o painel pode ter sido trocado por outro igual
      aoFechar: function (motivo) {
        var novo = document.getElementById('btn-a11y');
        if (novo) { novo.setAttribute('aria-expanded', 'false'); if (novo !== btn && (motivo === 'esc' || motivo === 'fechar' || motivo === 'tab')) { BFCO.dom.focoSeguro(novo); } }
        painelAberto = null;
      } });
    painelAberto = registro;
    return registro;
  }
  var painelAberto = null;
  function botao(def, opts) {
    opts = opts || {};
    if (!def || !def.perfil) { return null; }
    var emPagina = (def.layout || 'desktop') === 'mobile' && BFCO.shell.emCelular();
    if (emPagina) {
      if (def.viewNome === 'acessibilidade') { return null; }
      return h('a', { class: 'tb-bell tb-a11y' + (opts.classe ? ' ' + opts.classe : ''), id: 'btn-a11y', href: rotaPagina(def), 'aria-label': 'Acessibilidade' }, ui.icone('accessibility_new'));
    }
    return h('button', { type: 'button', class: 'tb-bell tb-a11y' + (opts.classe ? ' ' + opts.classe : ''), id: 'btn-a11y', 'aria-haspopup': 'dialog', 'aria-expanded': painelAberto ? 'true' : 'false', 'aria-label': 'Acessibilidade',
      onclick: function (ev) { abrirPainel(ev.currentTarget); } }, ui.icone('accessibility_new'));
  }

  /* ---------- leitura de um texto da escola (comunicado ou atividade) conforme as preferências ----------
     leitura({ titulo, completo, simples, chave, classe }) → nós: texto (simples primeiro, se ligado e cadastrado),
     botão "Ouvir" (se ligado) e quadro de Libras (se ligado). Sem texto simples cadastrado, mostra o original, sem aviso. */
  function leitura(opts) {
    opts = opts || {};
    var usarSimples = pref('linguagem_simples') && !!opts.simples;
    var nos = [usarSimples ? ui.textoSimples(opts.completo, opts.simples, { classe: opts.classe }) : h('p', { class: opts.classe || null }, opts.completo)];
    var apoio = [];
    if (pref('ouvir')) { apoio.push(ui.ouvir.botao((opts.titulo ? opts.titulo + '. ' : '') + (usarSimples ? opts.simples : opts.completo), { chave: opts.chave })); }
    if (apoio.length) { nos.push(h('div', { class: 'leitura-apoio' }, apoio)); }
    if (pref('libras')) { nos.push(ui.librasQuadro()); }
    return nos;
  }

  // Texto curto de uma lista (sem "Ver texto completo"): a versão simples, quando ligada e cadastrada
  function texto(completo, simples) { return pref('linguagem_simples') && simples ? simples : completo; }

  BFCO.bus.on('db:mudou', function (info) {
    if (!info || info.tabela !== 'preferencias_acessibilidade') { return; }
    aplicar();
    if (BFCO.router && BFCO.router.atual()) { BFCO.router.atualizar(); }
  });
  BFCO.bus.on('store:mudou', function (info) { if (info && (info.chave === 'perfil' || info.chave === 'personaEstudante' || info.chave === 'personaFamilia')) { aplicar(); } });
  BFCO.bus.on('rota:mudou', aplicar);
  BFCO.bus.on('demo:reiniciada', aplicar);
  BFCO.bus.on('db:reiniciado', function () { if (BFCO.router && BFCO.router.atual && BFCO.router.atual()) { aplicar(); } });

  BFCO.a11y = { CHAVES: CHAVES, pessoa: pessoa, linha: linha, pref: pref, definir: definir, aplicar: aplicar, botao: botao, abrirPainel: abrirPainel, chaves: chaves, nota: nota, leitura: leitura, texto: texto, ativo: ativo };
})(window.BFCO);
