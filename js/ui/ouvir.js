/* js/ui/ouvir.js — "Ouvir em voz alta", quadro de Libras e texto em linguagem simples (PLANO §1.18; CTX §22.2; E11a).
   Ouvir: window.speechSynthesis, só com voz instalada no aparelho (voice.localService === true) e em português
   (lang começando por "pt"; pt-BR primeiro). Nada vai para a internet: voz de rede nunca é usada. Sem voz local em
   português, aviso honesto "Este aparelho não tem voz em português instalada". Para ao trocar de rota e ao reiniciar.
   BFCO.ui.ouvir.botao(texto | função, { chave, rotulo, classe }) → botão .ouvir "Ouvir" / "Parar" (aria-pressed)
   BFCO.ui.ouvir.falar(texto, { chave, aoTerminar, silencioso }) → Promise<boolean> (false: sem voz; silencioso = quem chamou avisa) · parar() · vozLocal() · suportado()
   BFCO.ui.librasQuadro() → .libras-quadro ilustrativo (sem vídeo, sem VLibras, sem recurso externo)
   BFCO.ui.textoSimples(completo, simples, { classe }) → versão simples primeiro + "Ver texto completo" (details) */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui;
  var SEM_VOZ = 'Este aparelho não tem voz em português instalada. Nada foi enviado à internet.';
  var SEM_RECURSO = 'Este navegador não lê em voz alta. Nada foi enviado à internet.';
  var atual = null;            // { chave, token }
  var contador = 0;

  function sintese() { return window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function' ? window.speechSynthesis : null; }
  function suportado() { return !!sintese(); }
  function escolher(vozes) {
    var pt = (vozes || []).filter(function (v) { return v && v.localService === true && /^pt/i.test(String(v.lang || '')); });
    var br = pt.filter(function (v) { return /^pt[-_]br/i.test(v.lang); });
    return br[0] || pt[0] || null;
  }
  function vozLocal() { var s = sintese(); return s ? escolher(s.getVoices()) : null; }
  // Alguns navegadores só entregam a lista de vozes depois de 'voiceschanged': espera um pouco antes de dizer que não há
  function esperarVoz() {
    var s = sintese();
    return new Promise(function (resolver) {
      if (!s) { resolver(null); return; }
      var lista = s.getVoices() || [], v = escolher(lista);
      // lista já carregada e sem voz local em português: não há o que esperar
      if (v || lista.length || typeof s.addEventListener !== 'function') { resolver(v); return; }
      var feito = false;
      function fim() { if (feito) { return; } feito = true; s.removeEventListener('voiceschanged', fim); resolver(escolher(s.getVoices())); }
      s.addEventListener('voiceschanged', fim);
      setTimeout(fim, 700);
    });
  }

  function pintar(btn, falando) {
    btn.setAttribute('aria-pressed', falando ? 'true' : 'false');
    btn.classList.toggle('is-falando', !!falando);
    var ic = btn.querySelector('.mat'), tx = btn.querySelector('.ouvir-txt');
    if (ic) { ic.textContent = falando ? 'stop_circle' : 'volume_up'; }
    if (tx) { tx.textContent = falando ? 'Parar' : (btn.getAttribute('data-rotulo') || 'Ouvir'); }
  }
  function pintarTodos() {
    Array.prototype.forEach.call(document.querySelectorAll('.ouvir[data-ouvir]'), function (b) { pintar(b, !!atual && atual.chave === b.getAttribute('data-ouvir')); });
  }
  function parar() {
    var s = sintese();
    atual = null;
    if (s) { try { s.cancel(); } catch (e) { /* segue */ } }
    pintarTodos();
  }
  function falar(texto, opts) {
    opts = opts || {};
    var s = sintese();
    texto = String(texto || '').replace(/\s+/g, ' ').trim();
    if (!s) { if (!opts.silencioso) { ui.toast(SEM_RECURSO, { icone: 'volume_off' }); } return Promise.resolve(false); }
    if (!texto) { return Promise.resolve(false); }
    parar();
    var token = ++contador, chave = opts.chave || 'ouvir-' + token;
    atual = { chave: chave, token: token };
    pintarTodos();
    return esperarVoz().then(function (voz) {
      if (!atual || atual.token !== token) { return false; }       // parou ou trocou enquanto esperava
      if (!voz) { atual = null; pintarTodos(); if (!opts.silencioso) { ui.toast(SEM_VOZ, { icone: 'volume_off' }); } return false; }
      var u = new window.SpeechSynthesisUtterance(texto);
      u.voice = voz; u.lang = voz.lang || 'pt-BR'; u.rate = 0.95;
      function fim() { if (atual && atual.token === token) { atual = null; pintarTodos(); if (opts.aoTerminar) { opts.aoTerminar(); } } }
      u.onend = fim; u.onerror = fim;
      try { s.speak(u); } catch (e) { fim(); return false; }
      return true;
    });
  }
  function botao(texto, opts) {
    opts = opts || {};
    var chave = opts.chave || 'ouvir-b' + (++contador);
    var falando = !!atual && atual.chave === chave;
    var btn = h('button', { type: 'button', class: 'ouvir' + (opts.classe ? ' ' + opts.classe : ''), id: opts.id || null, 'data-ouvir': chave, 'data-rotulo': opts.rotulo || 'Ouvir', 'aria-pressed': 'false',
      onclick: function () {
        if (atual && atual.chave === chave) { parar(); return; }
        falar(typeof texto === 'function' ? texto() : texto, { chave: chave });
      } }, ui.icone('volume_up'), h('span', { class: 'ouvir-txt' }, opts.rotulo || 'Ouvir'));
    if (falando) { pintar(btn, true); }
    return btn;
  }

  function librasQuadro() {
    return h('figure', { class: 'libras-quadro' },
      h('div', { class: 'libras-tela on-navy', role: 'img', 'aria-label': 'Quadro ilustrativo do vídeo em Libras' }, ui.icone('sign_language'), h('span', { class: 'libras-rotulo' }, 'Libras')),
      h('figcaption', { class: 'libras-legenda' }, 'Vídeo em Libras produzido por intérprete — ilustrativo na demonstração'));
  }
  function textoSimples(completo, simples, opts) {
    opts = opts || {};
    if (!simples) { return h('p', { class: opts.classe || null }, completo); }
    return h('div', { class: 'txt-simples' },
      h('span', { class: 'txt-simples-k' }, ui.icone('short_text'), 'Linguagem simples'),
      h('p', { class: 'txt-simples-p' }, simples),
      h('details', { class: 'txt-completo' }, h('summary', null, 'Ver texto completo'), h('p', { class: opts.classe || null }, completo)));
  }

  BFCO.bus.on('rota:mudou', parar);
  BFCO.bus.on('demo:reiniciada', parar);

  ui.ouvir = { botao: botao, falar: falar, parar: parar, vozLocal: vozLocal, suportado: suportado, falando: function () { return atual ? atual.chave : null; }, SEM_VOZ: SEM_VOZ };
  ui.librasQuadro = librasQuadro;
  ui.textoSimples = textoSimples;
})(window.BFCO);
