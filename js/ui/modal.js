/* js/ui/modal.js — pilha de camadas (BFCO.ui.camadas), modal pequeno (BFCO.ui.modal.confirmar) e janela centralizada
   mínima (BFCO.ui.janela.abrir). PLANO §1.10; DS §5.24, §10.4. Completado na E2.
   Regras: nada abre pela direita; Esc fecha a camada do topo e devolve o foco a quem abriu; Tab circula dentro de
   janela e modal; o que está sob janela/modal recebe inert; prefers-reduced-motion zera transições (CSS). */
(function (BFCO) {
  'use strict';
  var h = BFCO.h;
  var pilha = [];
  var seq = 0;
  var FOCAVEIS = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

  function raizCamadas() {
    var el = document.getElementById('camadas');
    if (!el) { el = h('div', { id: 'camadas' }); document.body.appendChild(el); }
    return el;
  }
  function focaveis(el) { return Array.prototype.slice.call(el.querySelectorAll(FOCAVEIS)).filter(function (e) { return e.offsetParent !== null || e === document.activeElement; }); }
  function atualizarInert() {
    var comVeu = pilha.some(function (c) { return c.opts.veu; });
    ['app', 'faixa-demo'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) { return; }
      if (comVeu) { el.setAttribute('inert', ''); el.setAttribute('aria-hidden', 'true'); } else { el.removeAttribute('inert'); el.removeAttribute('aria-hidden'); }
    });
    // camadas abaixo da do topo com véu também ficam inertes
    pilha.forEach(function (c, i) {
      var inerte = pilha.slice(i + 1).some(function (d) { return d.opts.veu; });
      if (inerte) { c.el.setAttribute('inert', ''); } else { c.el.removeAttribute('inert'); }
    });
  }

  /* opts: { conteudo (nó), veu (bool), tipo ('modal'|'janela'|'popover'), aoFechar(motivo), focoInicial (nó|seletor),
             abridor (nó que recebe o foco de volta; padrão: document.activeElement), devolverFoco (padrão true) } */
  function abrir(opts) {
    var id = ++seq;
    var abridor = opts.abridor || document.activeElement;
    var wrapper = opts.veu
      ? h('div', { class: 'camada', 'data-camada': String(id) }, opts.conteudo)
      : h('div', { class: 'camada-livre', 'data-camada': String(id) }, opts.conteudo);
    var veu = opts.veu ? h('div', { class: 'veil', 'data-veu': String(id) }) : null;
    var raiz = raizCamadas();
    if (veu) { raiz.appendChild(veu); }
    raiz.appendChild(wrapper);
    var cam = { id: id, el: wrapper, veu: veu, opts: opts, abridor: abridor };
    pilha.push(cam);
    atualizarInert();
    // clique no véu/fora do conteúdo fecha (modal e janela): só quando o alvo é o próprio wrapper
    if (opts.veu) {
      wrapper.addEventListener('mousedown', function (ev) { if (ev.target === wrapper && opts.fecharForaOk !== false) { fechar(id, 'fora'); } });
    }
    // armadilha de foco
    wrapper.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Tab' || !opts.veu) { return; }
      var f = focaveis(wrapper);
      if (!f.length) { ev.preventDefault(); return; }
      var primeiro = f[0], ultimo = f[f.length - 1];
      if (ev.shiftKey && document.activeElement === primeiro) { ev.preventDefault(); ultimo.focus(); }
      else if (!ev.shiftKey && document.activeElement === ultimo) { ev.preventDefault(); primeiro.focus(); }
    });
    // foco inicial
    var alvo = null;
    if (typeof opts.focoInicial === 'string') { alvo = wrapper.querySelector(opts.focoInicial); }
    else if (opts.focoInicial && opts.focoInicial.focus) { alvo = opts.focoInicial; }
    if (!alvo) { var f = focaveis(wrapper); alvo = f.length ? f[0] : wrapper.firstElementChild; }
    if (alvo) { BFCO.dom.focoSeguro(alvo); }
    return id;
  }
  function fechar(id, motivo) {
    var i = -1;
    for (var k = 0; k < pilha.length; k++) { if (pilha[k].id === id) { i = k; break; } }
    if (i < 0) { return false; }
    var cam = pilha.splice(i, 1)[0];
    if (cam.el.parentNode) { cam.el.parentNode.removeChild(cam.el); }
    if (cam.veu && cam.veu.parentNode) { cam.veu.parentNode.removeChild(cam.veu); }
    atualizarInert();
    if (cam.opts.aoFechar) { try { cam.opts.aoFechar(motivo || 'fechar'); } catch (e) { if (window.console) { console.error(e); } } }
    // devolve o foco a quem abriu (se ainda estiver na página)
    if (motivo !== 'rota' && cam.abridor && document.body.contains(cam.abridor) && cam.opts.devolverFoco !== false) { BFCO.dom.focoSeguro(cam.abridor); }
    return true;
  }
  function topo() { return pilha.length ? pilha[pilha.length - 1] : null; }
  function fecharTopo(motivo) { var t = topo(); return t ? fechar(t.id, motivo) : false; }
  function fecharTodas(motivo) { while (pilha.length) { fechar(pilha[pilha.length - 1].id, motivo); } }
  function fecharTipo(tipo, motivo) { pilha.filter(function (c) { return c.opts.tipo === tipo; }).forEach(function (c) { fechar(c.id, motivo); }); }

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && pilha.length) { ev.preventDefault(); fecharTopo('esc'); }
  });

  BFCO.ui.camadas = { abrir: abrir, fechar: fechar, fecharTopo: fecharTopo, fecharTodas: fecharTodas, fecharTipo: fecharTipo, topo: topo, quantidade: function () { return pilha.length; } };

  /* ---------- Modal pequeno (.modal-card): confirmar ---------- */
  function confirmar(opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      var idTitulo = 'modal-t-' + (++seq), idTexto = 'modal-d-' + seq;
      var resolvido = false, camId;
      function terminar(valor, motivo) {
        if (resolvido) { return; }
        resolvido = true;
        BFCO.ui.camadas.fechar(camId, motivo || (valor ? 'confirmar' : 'cancelar'));
        resolve(valor);
      }
      var btnCancelar = h('button', { type: 'button', class: 'btn-secondary', onclick: function () { terminar(false); } }, opts.cancelar || 'Cancelar');
      var btnConfirmar = h('button', { type: 'button', class: opts.perigo ? 'btn-danger' : 'btn-primary', onclick: function () { terminar(true); } },
        opts.icone ? h('span', { class: 'mat', 'aria-hidden': 'true' }, opts.icone) : null, opts.confirmar || 'Confirmar');
      var card = h('div', { class: 'modal-card', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': idTitulo, 'aria-describedby': idTexto },
        h('div', { class: 'modal-hd' }, h('h2', { class: 'modal-title', id: idTitulo }, opts.titulo || 'Confirmar')),
        h('div', { class: 'modal-bd', id: idTexto }, typeof opts.texto === 'string' ? h('p', null, opts.texto) : opts.texto),
        h('div', { class: 'modal-ft' }, btnCancelar, btnConfirmar));
      camId = BFCO.ui.camadas.abrir({ conteudo: card, veu: true, tipo: 'modal', focoInicial: opts.focoNoCancelar === false ? btnConfirmar : btnCancelar, abridor: opts.abridor || null,
        aoFechar: function (motivo) { if (!resolvido) { resolvido = true; resolve(false); } } });
    });
  }
  BFCO.ui.modal = { confirmar: confirmar };

  /* ---------- Janela centralizada (.win) mínima: formulários e detalhes (completa na E2) ---------- */
  function abrirJanela(opts) {
    opts = opts || {};
    var idTitulo = 'win-t-' + (++seq);
    var largura = opts.largura === 880 ? 'w-880' : (opts.largura === 720 ? 'w-720' : '');
    var camId;
    var btnFechar = h('button', { type: 'button', class: 'btn-icon', 'aria-label': 'Fechar', onclick: function () { BFCO.ui.camadas.fechar(camId, 'fechar'); } }, h('span', { class: 'mat', 'aria-hidden': 'true' }, 'close'));
    var cabecalho = h('div', { class: 'win-hd' },
      opts.icone ? h('span', { class: 'cti ' + (opts.familia || '') }, h('span', { class: 'mat', 'aria-hidden': 'true' }, opts.icone)) : null,
      h('div', null, h('h2', { class: 'win-title', id: idTitulo }, opts.titulo || ''), opts.subtitulo ? h('div', { class: 'win-sub' }, opts.subtitulo) : null),
      btnFechar);
    var corpo = h('div', { class: 'win-bd' }, opts.corpo);
    var win = h('div', { class: 'win ' + largura, role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': idTitulo }, cabecalho, corpo, opts.rodape ? h('div', { class: 'win-ft' }, opts.rodape) : null);
    camId = BFCO.ui.camadas.abrir({ conteudo: win, veu: true, tipo: 'janela', focoInicial: opts.focoInicial || btnFechar, abridor: opts.abridor || null, aoFechar: opts.aoFechar, fecharForaOk: opts.fecharForaOk });
    return { id: camId, el: win, fechar: function (motivo) { BFCO.ui.camadas.fechar(camId, motivo || 'fechar'); } };
  }
  BFCO.ui.janela = { abrir: abrirJanela };
})(window.BFCO);
