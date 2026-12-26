/* js/views/secretaria/comum.js — pedaços compartilhados pelas telas da Secretaria (E5; PLANO §3.3, §6 E5; CTX §5.3, §13.3):
   nome curto das unidades nos gráficos, faixa de indicadores sempre com a linha "Dados fictícios · período ilustrativo",
   item de lista com atalho, "sinais para análise humana" (referências internas ilustrativas; texto + número, nunca ranking
   nem "melhor/pior") e o atalho "Abrir visão da escola" (#/gestao?escola=:id). Reaproveita o cartão .ind-stat e o callout
   da Gestão: o mesmo número aparece com o mesmo desenho nos dois perfis. Só agregados: nenhum dado individual aqui. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, q = BFCO.q, P = BFCO.views.comum.partes, G = BFCO.views.gestao.comum, db = BFCO.db;
  BFCO.views.secretaria = BFCO.views.secretaria || {};

  // Referências internas da demonstração para destacar um sinal (a validar com a rede; não são metas, notas nem classificação)
  var REF = { frequencia: 92, ocupacao: 93, diariosEmDia: 88 };
  var SINAL_TEXTO = 'Indicadores agregados não identificam estudantes nem classificam unidades. Variações de frequência, ocupação e registros são sinais para análise com a equipe da unidade, não conclusões sobre pessoas nem decisões automáticas.';

  function curto(e) { return e ? String(e.nome_curto || e.nome || '').replace(/^E\. M\. /, '') : ''; }
  function eyebrow(ctx, extra) { var r = q.rede(); return P.eyebrowPerfil(ctx.def, [r ? r.nome : '', extra].filter(Boolean).join(' · ')); }
  function pct(v) { return v === null || v === undefined ? '—' : T.percentual(v); }
  function plural(n, um, varios) { return T.numero(n) + ' ' + T.plural(n, um, varios); }
  function periodoRotulo(periodo) { return periodo ? periodo.nome : 'ano letivo até hoje'; }

  // Faixa de indicadores + a linha obrigatória "Dados fictícios · período ilustrativo" (PLANO §6 E5)
  function faixa(stats, opts) {
    opts = opts || {};
    return h('div', { class: 'band' + (opts.classe ? ' ' + opts.classe : '') },
      h('div', { class: 'ind-band' }, stats),
      h('p', { class: 'legenda band-nota' }, T.avisos.dadosFicticios + (opts.nota ? ' · ' + opts.nota : '')));
  }
  function item(icone, familia, titulo, detalhe, href, selo) {
    var filhos = [ui.cti(icone, familia, { tam: 'sm' }),
      h('span', { class: 'ag-corpo' }, h('span', { class: 'ag-titulo' }, titulo), detalhe ? h('span', { class: 'ag-desc' }, detalhe) : null),
      selo ? h('span', { class: 'ag-selos' }, selo) : null];
    return href ? h('a', { class: 'ag-item ag-link', href: href }, filhos) : h('div', { class: 'ag-item' }, filhos);
  }
  function linkEscola(e, classe) { return h('a', { class: classe || 'tbl-link', href: '#/secretaria/escolas/' + e.id }, e.nome_curto); }
  // Atalho da unidade para o dashboard da Gestão (CTX §5.3: "a unidade selecionada leva diretamente à visão da escola")
  function btnVisaoEscola(e, opts) {
    opts = opts || {};
    return h('a', { class: (opts.primaria ? 'btn-primary' : 'btn-secondary') + (opts.sm ? ' btn-sm' : ''), href: '#/gestao?escola=' + e.id, 'data-escola': e.id, 'aria-label': opts.ariaLabel || ('Abrir visão da escola ' + e.nome_curto) }, ui.icone('open_in_new'), opts.rotulo || 'Abrir visão da escola');
  }
  // Célula de tabela: barra de proporção (role="img" com os números) + texto em mono embaixo
  function propCelula(valor, total, rotulo, texto) {
    return h('div', { class: 'prop-cel' }, ui.proporcao({ valor: valor, total: total, semLegenda: true, rotulo: rotulo, texto: texto }), h('span', { class: 'mono' }, texto));
  }
  function calloutSinal(texto) { return G.callout('info', 'info', 'Leitura de contexto', texto || SINAL_TEXTO); }

  // Sinais da rede (ou de uma unidade). Ordem fixa por tema (frequência, capacidade, registros, matrículas, serviços), não por valor.
  function sinais(escolaId) {
    var lista = [], escolas = q.escolasRede().filter(function (e) { return e.ind && (!escolaId || e.id === escolaId); });
    function nomes(arr, campo) { return arr.map(function (e) { return curto(e) + ' (' + T.percentual(e.ind[campo]) + ')'; }).join(', '); }
    function destino(arr, padrao) { return arr.length === 1 ? '#/secretaria/escolas/' + arr[0].id : padrao; }
    var freq = escolas.filter(function (e) { return e.ind.frequencia_periodo < REF.frequencia; });
    if (freq.length) { lista.push({ icone: 'fact_check', familia: 'c-pedag', titulo: 'Frequência do período abaixo de ' + REF.frequencia + '%: ' + nomes(freq, 'frequencia_periodo'), detalhe: 'Onde a escola precisa acompanhar ausências. Mínimo de referência da rede: 75% (a validar).', href: destino(freq, '#/secretaria/indicadores'), selo: ui.pill('Frequência', { sm: true, icone: 'fact_check' }) }); }
    var ocup = escolas.filter(function (e) { return e.ind.ocupacaoPct >= REF.ocupacao; });
    if (ocup.length) { lista.push({ icone: 'meeting_room', familia: 'c-oper', titulo: 'Ocupação igual ou acima de ' + REF.ocupacao + '% da capacidade: ' + nomes(ocup, 'ocupacaoPct'), detalhe: 'Onde existe demanda por turmas, salas e espaços no planejamento do próximo ano.', href: destino(ocup, '#/secretaria/escolas'), selo: ui.pill('Capacidade', { sm: true, icone: 'meeting_room' }) }); }
    var diar = escolas.filter(function (e) { return e.ind.diarios_em_dia_pct < REF.diariosEmDia; });
    if (diar.length) { lista.push({ icone: 'menu_book', familia: 'c-pedag', titulo: 'Diários em dia abaixo de ' + REF.diariosEmDia + '%: ' + nomes(diar, 'diarios_em_dia_pct'), detalhe: 'Como está a atualização dos registros de aula; apoio da coordenação aos professores.', href: destino(diar, '#/secretaria/indicadores'), selo: ui.pill('Registros', { sm: true, icone: 'menu_book' }) }); }
    var mov = q.movimentacoesResumo(escolaId);
    if (mov.aRevisar) { lista.push({ icone: 'swap_horiz', familia: 'c-rede', titulo: plural(mov.aRevisar, 'movimentação de matrícula a revisar', 'movimentações de matrícula a revisar'), detalhe: 'Transferências e remanejamentos aguardando conferência entre as unidades.', href: '#/secretaria/matriculas', selo: ui.selo('movimentacao', 'a_revisar', { sm: true }) }); }
    var bloq = q.chamadosResumo().bloqueados.filter(function (c) { return !escolaId || c.escola_id === escolaId; });
    if (bloq.length) { lista.push({ icone: 'build', familia: 'c-oper', titulo: plural(bloq.length, 'chamado de manutenção bloqueado', 'chamados de manutenção bloqueados') + ' · ' + bloq.map(function (c) { return curto(db.get('escolas', c.escola_id)); }).join(', '), detalhe: bloq[0].titulo + ' · aguardando material', href: '#/secretaria/servicos', selo: ui.selo('chamado', 'bloqueado', { sm: true }) }); }
    return lista;
  }
  function listaSinais(escolaId, opts) {
    opts = opts || {};
    var lista = sinais(escolaId);
    if (!lista.length) { return P.vazio({ icone: 'check_circle', titulo: 'Nenhum sinal no período', texto: 'Os indicadores agregados estão dentro das referências internas da demonstração.' }); }
    return h('div', { class: 'stack' },
      h('div', { class: 'lista-simples' }, lista.map(function (s) { return item(s.icone, s.familia, s.titulo, s.detalhe, opts.semLink ? null : s.href, s.selo); })),
      opts.semCallout ? null : calloutSinal());
  }
  // Barras de frequência por unidade: série única (navy), unidades em ordem alfabética fixa (sem ranking), linha tracejada
  // da média ponderada da rede como referência sem destacar unidade, escala 0–100% escrita na nota
  function graficoFrequenciaEscolas(periodoId, opts) {
    opts = opts || {};
    var dados = q.frequenciaPorEscola(periodoId).filter(function (r) { return r.frequencia !== null; })
      .map(function (r) { return { rotulo: curto(r.escola), valor: r.frequencia }; })
      .sort(function (a, b) { return a.rotulo.localeCompare(b.rotulo, 'pt-BR'); });
    if (!dados.length) { return P.vazio({ icone: 'bar_chart', titulo: 'Sem indicador no recorte' }); }
    var media = q.indicadoresRecorte({ periodoId: periodoId }).frequencia;
    return ui.graficos.barrasH({ dados: dados, max: 100, serieUnica: true, formato: function (v) { return T.percentual(v); }, unidade: '',
      titulo: opts.titulo || null, classe: 'chart-escolas',
      referencia: { valor: media, rotulo: 'Média ponderada da rede' },
      rotulo: 'Frequência por escola, ' + (opts.periodoTexto || 'no período') + ', em ordem alfabética: ' + dados.map(function (d) { return d.rotulo + ' ' + T.percentual(d.valor); }).join('; ') + '. Média ponderada da rede: ' + T.percentual(media) + '. Escala de 0 a 100%.',
      nota: opts.nota || 'Escala de 0 a 100%. Unidades em ordem alfabética, sem classificação; a linha tracejada marca a média ponderada da rede.' });
  }

  BFCO.views.secretaria.comum = { REF: REF, SINAL_TEXTO: SINAL_TEXTO, curto: curto, eyebrow: eyebrow, pct: pct, plural: plural, periodoRotulo: periodoRotulo, faixa: faixa, item: item, linkEscola: linkEscola, btnVisaoEscola: btnVisaoEscola, propCelula: propCelula, calloutSinal: calloutSinal, sinais: sinais, listaSinais: listaSinais, graficoFrequenciaEscolas: graficoFrequenciaEscolas, stat: G.stat, callout: G.callout };
})(window.BFCO);
