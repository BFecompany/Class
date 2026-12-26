/* js/core/ns.js — namespace global do protótipo (PLANO §1.3).
   Scripts clássicos, sem ES modules: cada arquivo só REGISTRA coisas aqui; quem executa é o app.js.
   Carregar primeiro, antes de qualquer outro script. */
(function (win) {
  'use strict';
  var BFCO = win.BFCO || {};
  BFCO.versao = BFCO.versao || '0.1.0-e0';
  BFCO.core = BFCO.core || {};                 // escape, dom, datas, aleatorio, bus, textos, store, router
  BFCO.db = BFCO.db || {};                     // tabelas em memória e motor (E1)
  BFCO.q = BFCO.q || {};                       // consultas nomeadas (E1)
  BFCO.ui = BFCO.ui || {};                     // componentes (E2)
  BFCO.shell = BFCO.shell || {};               // faixa de demonstração, sidebar, mobile (E1/E2)
  BFCO.views = BFCO.views || { secretaria: {}, gestao: {}, professor: {}, familia: {}, estudante: {}, academy: {}, comum: {} };
  BFCO.apresentacao = BFCO.apresentacao || {}; // 14 passos (E8; E11b)
  BFCO.textos = BFCO.textos || {};             // rótulos e avisos fixos (E1)
  win.BFCO = BFCO;
})(window);
