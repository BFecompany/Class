/* js/core/escape.js — escapeHtml e safeHref (DS §11.1; PLANO §1.12).
   Todo dado que entra em HTML por texto passa por escapeHtml; todo href dinâmico passa por safeHref.
   Dado digitado pelo usuário deve, de preferência, entrar por textContent (BFCO.h). */
(function (BFCO) {
  'use strict';
  var MAPA = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;' };
  var RE = /[&<>"'`]/g;

  function escapeHtml(valor) {
    if (valor === null || valor === undefined) { return ''; }
    return String(valor).replace(RE, function (c) { return MAPA[c]; });
  }

  // Só rotas internas por hash são aceitas: "#/perfil/tela[/id][?chave=valor]". Qualquer outra coisa vira "#/".
  var ROTA = /^#\/[A-Za-z0-9_\-\/.?=&%:]*$/;
  function safeHref(valor) {
    var s = String(valor === null || valor === undefined ? '' : valor).trim();
    return ROTA.test(s) ? s : '#/';
  }

  BFCO.core.escapeHtml = escapeHtml;
  BFCO.core.safeHref = safeHref;
  BFCO.escapeHtml = escapeHtml; // atalho
})(window.BFCO);
