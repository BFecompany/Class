/* js/core/dom.js — montagem segura de DOM (PLANO §1.9, §1.12).
   - BFCO.h(tag, attrs, ...filhos): cria nós; texto entra por createTextNode (nunca interpretado).
   - BFCO.html`...`: template marcado; TODA interpolação passa por escapeHtml, exceto o que o próprio
     html`` produziu (aninhamento). Devolve um Marcado; .toNode() vira DocumentFragment/Element.
   - BFCO.dom.limpar(el), BFCO.dom.focoSeguro(el).
   Este é o ÚNICO arquivo onde innerHTML pode aparecer (ferramentas/conferir.sh garante). */
(function (BFCO) {
  'use strict';
  var esc = BFCO.core.escapeHtml;
  var safeHref = BFCO.core.safeHref;

  /* ---------- html`` ---------- */
  function Marcado(texto) { this.html = texto; }
  Marcado.prototype.toString = function () { return this.html; };
  Marcado.prototype.toNode = function () { return paraNo(this.html); };

  function paraNo(textoHtml) {
    var t = document.createElement('template');
    t.innerHTML = textoHtml; // única ocorrência permitida no projeto: só recebe HTML já escapado pelo html``
    var frag = t.content;
    if (frag.childNodes.length === 1 && frag.firstChild.nodeType === 1) { return frag.firstChild; }
    return frag;
  }

  function interpolar(v) {
    if (v === null || v === undefined || v === false) { return ''; }
    if (v instanceof Marcado) { return v.html; }
    if (Array.isArray(v)) { return v.map(interpolar).join(''); }
    return esc(String(v));
  }

  function html(partes) {
    var saida = partes[0];
    for (var i = 1; i < arguments.length; i++) { saida += interpolar(arguments[i]) + partes[i]; }
    return new Marcado(saida);
  }
  // Para HTML escrito no próprio código (nunca para dado): marca a string como confiável.
  html.confiavel = function (texto) { return new Marcado(String(texto)); };

  /* ---------- h() ---------- */
  function eAttrs(x) {
    return x !== null && typeof x === 'object' && !(x instanceof Node) && !(x instanceof Marcado) && !Array.isArray(x);
  }

  function definirAttrs(el, attrs) {
    Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) { return; }
      if (k === 'class' || k === 'className') { el.className = String(v); return; }
      if (k === 'style' && typeof v === 'object') { Object.keys(v).forEach(function (p) { el.style[p] = v[p]; }); return; }
      if (k === 'dataset' && typeof v === 'object') { Object.keys(v).forEach(function (d) { el.dataset[d] = String(v[d]); }); return; }
      if (k.slice(0, 2) === 'on') {
        // só função; string em on* é ignorada de propósito (nada de handler inline)
        if (typeof v === 'function') { el.addEventListener(k.slice(2).toLowerCase(), v); }
        return;
      }
      if (k === 'href') { el.setAttribute('href', safeHref(v)); return; }
      if (k === 'text') { el.textContent = String(v); return; }
      if (v === true) { el.setAttribute(k, ''); return; }
      el.setAttribute(k, String(v));
    });
  }

  function anexar(el, filho) {
    if (filho === null || filho === undefined || filho === false || filho === true) { return; }
    if (Array.isArray(filho)) { filho.forEach(function (f) { anexar(el, f); }); return; }
    if (filho instanceof Node) { el.appendChild(filho); return; }
    if (filho instanceof Marcado) { el.appendChild(filho.toNode()); return; }
    el.appendChild(document.createTextNode(String(filho)));
  }

  function h(tag, attrs) {
    var el = document.createElement(tag);
    var inicio = 1;
    if (eAttrs(attrs)) { definirAttrs(el, attrs); inicio = 2; }
    for (var i = inicio; i < arguments.length; i++) { anexar(el, arguments[i]); }
    return el;
  }

  /* ---------- utilidades ---------- */
  function limpar(el) {
    while (el && el.firstChild) { el.removeChild(el.firstChild); }
    return el;
  }

  var FOCAVEL = /^(A|BUTTON|INPUT|SELECT|TEXTAREA|IFRAME)$/;
  function focoSeguro(el) {
    if (!el || typeof el.focus !== 'function') { return false; }
    try {
      if (!FOCAVEL.test(el.tagName) && !el.hasAttribute('tabindex')) { el.setAttribute('tabindex', '-1'); }
      el.focus({ preventScroll: true });
      return document.activeElement === el;
    } catch (e) { return false; }
  }

  BFCO.h = h;
  BFCO.html = html;
  BFCO.dom = { h: h, html: html, Marcado: Marcado, paraNo: paraNo, limpar: limpar, focoSeguro: focoSeguro, anexar: anexar };
})(window.BFCO);
