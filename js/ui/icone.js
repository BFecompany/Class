/* js/ui/icone.js — ícone Material Symbols por ligadura e quadrado de ícone (.cti) (DS §10.10; PLANO §2.4).
   BFCO.ui.icone('school') → <span class="mat" aria-hidden="true">school</span>
   BFCO.ui.cti('school', 'c-rede', { tam: 'sm'|'big', rotulo }) → quadrado da família; com rotulo vira role="img". */
(function (BFCO) {
  'use strict';
  var h = BFCO.h;

  function icone(nome, opts) {
    opts = opts || {};
    return h('span', { class: (opts.cheio ? 'matf' : 'mat') + (opts.classe ? ' ' + opts.classe : ''), 'aria-hidden': 'true' }, nome);
  }
  function cti(nome, familia, opts) {
    opts = opts || {};
    var attrs = { class: 'cti' + (opts.tam ? ' ' + opts.tam : '') + (familia ? ' ' + familia : '') + (opts.classe ? ' ' + opts.classe : '') };
    if (opts.rotulo) { attrs.role = 'img'; attrs['aria-label'] = opts.rotulo; } else { attrs['aria-hidden'] = 'true'; }
    return h('span', attrs, icone(nome));
  }
  function indIc(nome, familia) { return h('span', { class: 'ind-ic' + (familia ? ' ' + familia : ''), 'aria-hidden': 'true' }, icone(nome)); }

  // Família por tipo de notificação / evento (PLANO §2.1, §2.4): um significado, um ícone
  var FAMILIA_TIPO = {
    atividade: ['assignment', 'c-pedag'], entrega: ['assignment', 'c-pedag'], prova: ['grading', 'c-pedag'], frequencia: ['fact_check', 'c-pedag'],
    academy: ['auto_stories', 'c-pedag'], comunicado: ['campaign', 'c-com'], mensagem: ['chat', 'c-com'], evento: ['event', 'c-com'],
    reuniao: ['handshake', 'c-com'], atendimento: ['handshake', 'c-com'], conselho: ['class', 'c-rede'], feriado: ['calendar_month', 'c-rede'],
    documento: ['description', 'c-equipe'], merenda: ['restaurant', 'c-oper'], transporte: ['directions_bus', 'c-oper']
  };
  function porTipo(tipo) { var f = FAMILIA_TIPO[tipo] || ['info', 'c-equipe']; return { icone: f[0], familia: f[1] }; }

  BFCO.ui.icone = icone;
  BFCO.ui.cti = cti;
  BFCO.ui.indIc = indIc;
  BFCO.ui.porTipo = porTipo;
})(window.BFCO);
