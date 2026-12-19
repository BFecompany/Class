/* js/core/bus.js — barramento de eventos (PLANO §1.7): on / off / emit.
   Eventos do protótipo: 'db:mudou', 'store:mudou', 'demo:reiniciada', 'rota:mudou'. */
(function (BFCO) {
  'use strict';
  var ouvintes = {};

  function on(evento, fn) {
    (ouvintes[evento] = ouvintes[evento] || []).push(fn);
    return function () { off(evento, fn); };
  }
  function off(evento, fn) {
    var lista = ouvintes[evento];
    if (!lista) { return; }
    var i = lista.indexOf(fn);
    if (i >= 0) { lista.splice(i, 1); }
  }
  function emit(evento, dados) {
    var lista = (ouvintes[evento] || []).slice();
    for (var i = 0; i < lista.length; i++) {
      try { lista[i](dados, evento); }
      catch (e) { if (window.console) { console.error('[BFCO.bus] erro em ouvinte de "' + evento + '":', e); } }
    }
  }
  function limpar() { ouvintes = {}; }

  BFCO.bus = { on: on, off: off, emit: emit, limpar: limpar };
  BFCO.core.bus = BFCO.bus;
})(window.BFCO);
