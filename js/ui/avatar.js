/* js/ui/avatar.js — avatar redondo com iniciais (.mono-av, DS §10.4): sem foto, sem cor por pessoa.
   BFCO.ui.avatar('E1', { tam: 'sm'|'md'|'lg', navy, nome }) — com nome vira role="img"; sem nome é decorativo. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h;

  function iniciais(nome) {
    var partes = String(nome || '').trim().split(/\s+/).filter(Boolean);
    if (!partes.length) { return '?'; }
    var ult = partes[partes.length - 1];
    if (partes.length === 1) { return partes[0].slice(0, 2).toUpperCase(); }
    // "Estudante 01" → "E1"; "Responsável 02" → "R2"; "Professor(a) 01" → "P1"
    if (/^\d+$/.test(ult)) { return (partes[0].charAt(0) + String(parseInt(ult, 10))).toUpperCase(); }
    return (partes[0].charAt(0) + ult.charAt(0)).toUpperCase();
  }
  function avatar(texto, opts) {
    opts = opts || {};
    var attrs = { class: 'mono-av' + (opts.tam ? ' ' + opts.tam : '') + (opts.navy ? ' on-navy' : '') + (opts.classe ? ' ' + opts.classe : '') };
    if (opts.nome) { attrs.role = 'img'; attrs['aria-label'] = opts.nome; } else { attrs['aria-hidden'] = 'true'; }
    return h('span', attrs, texto);
  }

  BFCO.ui.avatar = avatar;
  BFCO.ui.iniciais = iniciais;
})(window.BFCO);
