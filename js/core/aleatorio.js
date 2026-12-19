/* js/core/aleatorio.js — gerador pseudoaleatório determinístico (mulberry32) para os seeds (PLANO §5.4).
   Mesma semente → mesma sequência → mesmos dados em qualquer máquina. Semente da demonstração: 20260914. */
(function (BFCO) {
  'use strict';

  var SEMENTE = 20260914;

  function mulberry32(semente) {
    var a = semente >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function criar(semente) {
    var proximo = mulberry32(semente === undefined ? SEMENTE : semente);
    var g = {
      semente: semente === undefined ? SEMENTE : semente,
      proximo: proximo,                                               // [0, 1)
      inteiro: function (min, max) { return min + Math.floor(proximo() * (max - min + 1)); }, // inclusivo
      decimal: function (min, max, casas) {
        var v = min + proximo() * (max - min), f = Math.pow(10, casas === undefined ? 1 : casas);
        return Math.round(v * f) / f;
      },
      chance: function (p) { return proximo() < p; },
      escolher: function (lista) { return lista[Math.floor(proximo() * lista.length)]; },
      embaralhar: function (lista) {                                  // Fisher–Yates, devolve cópia
        var a = lista.slice();
        for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(proximo() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
        return a;
      },
      amostra: function (lista, n) { return g.embaralhar(lista).slice(0, n); }
    };
    return g;
  }

  BFCO.aleatorio = { SEMENTE: SEMENTE, mulberry32: mulberry32, criar: criar };
  BFCO.core.aleatorio = BFCO.aleatorio;
})(window.BFCO);
