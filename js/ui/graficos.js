/* js/ui/graficos.js — gráficos SVG na escala de navy (DS §5.19.4; PLANO §6 E2). Sem canvas, sem cor fora da escala.
   Todo gráfico: role="img" + aria-label com os números, legenda escrita embaixo (a cor nunca é o único portador).
   BFCO.ui.graficos.barrasH({ dados: [{ rotulo, valor }], formato(v), rotulo, max, referencia: { valor, rotulo } })
     referencia = linha tracejada em cada barra (ex.: média da rede), sem destacar item nenhum; vai na nota e deve ir no aria-label.
   BFCO.ui.graficos.colunas({ dados: [{ rotulo, valor, warn }], formato, rotulo, min, max, unidade, serieUnica })
   BFCO.ui.graficos.linha({ dados: [{ rotulo, valor }], formato, rotulo, min, max, unidade })
   BFCO.ui.graficos.proporcao(...) = ui.proporcao. Cores: var(--chart-1..6) por ordem de valor; série única = --brand-chart-color. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos;
  var NS = 'http://www.w3.org/2000/svg';

  function svg(tag, attrs, filhos) {
    var el = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { var v = attrs[k]; if (v !== null && v !== undefined && v !== false) { el.setAttribute(k, String(v)); } });
    (filhos || []).forEach(function (f) { if (f === null || f === undefined) { return; } if (typeof f === 'string') { el.appendChild(document.createTextNode(f)); } else { el.appendChild(f); } });
    return el;
  }
  function fmtPadrao(v) { return T.numero(v); }
  function passo(i, n) { return n <= 6 ? i + 1 : Math.min(6, i + 1); }
  function legenda(dados, formato, classes) {
    return h('ul', { class: 'chart-leg' }, dados.map(function (d, i) {
      return h('li', null, h('span', { class: 'chart-sw ' + (classes ? classes[i] : 's' + passo(i, dados.length)), 'aria-hidden': 'true' }), d.rotulo + ' ', h('span', { class: 'v' }, formato(d.valor)));
    }));
  }
  // Junta valor formatado e unidade sem repetir a unidade quando o formato já a traz (ex.: T.percentual → "94,7%")
  function comUnidade(texto, unidade) { texto = String(texto); return unidade && texto.slice(-unidade.length) !== unidade ? texto + unidade : texto; }
  function descricao(titulo, dados, formato, unidade) {
    return (titulo ? titulo + '. ' : '') + dados.map(function (d) { return d.rotulo + ': ' + comUnidade(formato(d.valor), unidade); }).join('; ') + '.';
  }

  /* Barras horizontais: rótulo em HTML, barra em SVG, valor em mono. Ordem = a passada (alfabética quando são unidades: sem ranking). */
  function barrasH(opts) {
    opts = opts || {};
    var dados = opts.dados || [], formato = opts.formato || fmtPadrao;
    var max = opts.max || Math.max.apply(null, dados.map(function (d) { return d.valor; }).concat([1]));
    var ref = opts.referencia && typeof opts.referencia.valor === 'number' ? Math.max(0, Math.min(100, 100 * opts.referencia.valor / max)).toFixed(2) : null;
    var linhas = dados.map(function (d, i) {
      var pct = Math.max(0, Math.min(100, 100 * d.valor / max));
      return h('div', { class: 'chart-bar' },
        h('span', { class: 'chart-bar-l', title: d.rotulo }, d.rotulo),
        svg('svg', { viewBox: '0 0 100 12', preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false' }, [
          svg('rect', { class: 'chart-trilho', x: 0, y: 2, width: 100, height: 8, rx: 0 }),
          svg('rect', { class: 'chart-col ' + (opts.serieUnica ? '' : 's' + passo(i, dados.length)) + (d.warn ? ' warn' : ''), x: 0, y: 2, width: pct.toFixed(2), height: 8 }),
          ref !== null ? svg('line', { class: 'chart-ref', x1: ref, x2: ref, y1: 0, y2: 12, 'vector-effect': 'non-scaling-stroke' }) : null
        ]),
        h('span', { class: 'chart-bar-v' }, formato(d.valor)));
    });
    var el = h('div', { class: 'chart chart-h' + (opts.classe ? ' ' + opts.classe : '') },
      opts.titulo ? h('span', { class: 'chart-titulo' }, opts.titulo) : null,
      h('div', { class: 'chart-bars', role: 'img', 'aria-label': opts.rotulo || descricao(opts.titulo, dados, formato, opts.unidade) }, linhas),
      ref !== null ? h('span', { class: 'chart-nota chart-ref-leg' }, h('span', { class: 'chart-ref-sw', 'aria-hidden': 'true' }), (opts.referencia.rotulo || 'Referência') + ': ' + formato(opts.referencia.valor)) : null,
      opts.nota ? h('span', { class: 'chart-nota' }, opts.nota) : null);
    return el;
  }

  /* Colunas: eixo com 3 linhas de grade, rótulo embaixo, valor em cima. */
  function colunas(opts) {
    opts = opts || {};
    var dados = opts.dados || [], formato = opts.formato || fmtPadrao;
    var W = 360, H = 170, padL = 8, padR = 8, padT = 22, padB = 26;
    var vals = dados.map(function (d) { return d.valor; });
    var max = opts.max !== undefined ? opts.max : Math.max.apply(null, vals.concat([1]));
    var min = opts.min !== undefined ? opts.min : 0;
    if (max === min) { max = min + 1; }
    var n = dados.length || 1, larg = (W - padL - padR) / n, gw = Math.max(6, larg * 0.62);
    var filhos = [];
    [0, 0.5, 1].forEach(function (f) { var y = padT + (H - padT - padB) * (1 - f); filhos.push(svg('line', { class: f === 0 ? 'chart-axis' : 'chart-grid', x1: padL, x2: W - padR, y1: y.toFixed(1), y2: y.toFixed(1) })); });
    dados.forEach(function (d, i) {
      var v = Math.max(min, Math.min(max, d.valor));
      var alt = (H - padT - padB) * (v - min) / (max - min);
      var x = padL + larg * i + (larg - gw) / 2, y = H - padB - alt;
      filhos.push(svg('rect', { class: 'chart-col' + (opts.serieUnica === false ? ' s' + passo(i, n) : '') + (d.warn ? ' warn' : ''), x: x.toFixed(1), y: y.toFixed(1), width: gw.toFixed(1), height: Math.max(0, alt).toFixed(1), rx: 2 }));
      filhos.push(svg('text', { class: 'chart-val', x: (x + gw / 2).toFixed(1), y: (y - 5).toFixed(1), 'text-anchor': 'middle' }, [formato(d.valor)]));
      filhos.push(svg('text', { x: (x + gw / 2).toFixed(1), y: H - 8, 'text-anchor': 'middle' }, [d.rotulo]));
    });
    var el = h('div', { class: 'chart chart-colunas' + (opts.classe ? ' ' + opts.classe : '') },
      opts.titulo ? h('span', { class: 'chart-titulo' }, opts.titulo) : null,
      svg('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': opts.rotulo || descricao(opts.titulo, dados, formato, opts.unidade), focusable: 'false' }, filhos),
      opts.semLegenda ? null : h('span', { class: 'chart-nota' }, dados.map(function (d) { return d.rotulo + ' ' + comUnidade(formato(d.valor), opts.unidade); }).join(' · ')),
      opts.nota ? h('span', { class: 'chart-nota' }, opts.nota) : null);
    return el;
  }

  /* Linha: série contínua, pontos marcados, primeiro e último valores escritos. */
  function linha(opts) {
    opts = opts || {};
    var dados = opts.dados || [], formato = opts.formato || fmtPadrao;
    var n = dados.length, W = Math.max(360, 64 * n), H = 160, padL = 8, padR = 8, padT = 20, padB = 26; // viewBox cresce com os pontos para os rótulos do eixo não se tocarem
    var vals = dados.map(function (d) { return d.valor; });
    var max = opts.max !== undefined ? opts.max : Math.max.apply(null, vals.concat([1]));
    var min = opts.min !== undefined ? opts.min : Math.min.apply(null, vals.concat([0]));
    if (max === min) { max = min + 1; }
    var passoX = n > 1 ? (W - padL - padR) / (n - 1) : 0;
    var pontos = dados.map(function (d, i) {
      var v = Math.max(min, Math.min(max, d.valor));
      return { x: padL + passoX * i, y: padT + (H - padT - padB) * (1 - (v - min) / (max - min)), d: d };
    });
    var filhos = [];
    [0, 0.5, 1].forEach(function (f) { var y = padT + (H - padT - padB) * (1 - f); filhos.push(svg('line', { class: f === 0 ? 'chart-axis' : 'chart-grid', x1: padL, x2: W - padR, y1: y.toFixed(1), y2: y.toFixed(1) })); });
    if (pontos.length > 1) { filhos.push(svg('polyline', { class: 'chart-line', points: pontos.map(function (p) { return p.x.toFixed(1) + ',' + p.y.toFixed(1); }).join(' ') })); }
    pontos.forEach(function (p, i) {
      filhos.push(svg('circle', { class: 'chart-dot', cx: p.x.toFixed(1), cy: p.y.toFixed(1), r: 3 }));
      var anchor = i === 0 ? 'start' : (i === n - 1 ? 'end' : 'middle');
      filhos.push(svg('text', { x: p.x.toFixed(1), y: H - 8, 'text-anchor': anchor }, [p.d.rotulo]));
      if (i === 0 || i === n - 1 || p.d.destacar) { filhos.push(svg('text', { class: 'chart-val', x: p.x.toFixed(1), y: (p.y - 8).toFixed(1), 'text-anchor': anchor }, [formato(p.d.valor)])); }
    });
    var el = h('div', { class: 'chart chart-linha' + (opts.classe ? ' ' + opts.classe : '') },
      opts.titulo ? h('span', { class: 'chart-titulo' }, opts.titulo) : null,
      svg('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': opts.rotulo || descricao(opts.titulo, dados, formato, opts.unidade), focusable: 'false' }, filhos),
      opts.semLegenda ? null : h('span', { class: 'chart-nota' }, dados.map(function (d) { return d.rotulo + ' ' + comUnidade(formato(d.valor), opts.unidade); }).join(' · ')),
      opts.nota ? h('span', { class: 'chart-nota' }, opts.nota) : null);
    return el;
  }

  ui.graficos = { barrasH: barrasH, colunas: colunas, linha: linha, proporcao: ui.proporcao, legenda: legenda, svg: svg };
})(window.BFCO);
