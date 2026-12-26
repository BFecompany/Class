/* js/views/secretaria/indicadores.js — S4 Indicadores (#/secretaria/indicadores; PLANO §3.3, §6 E5; CTX §5.1, §13.2, §13.3):
   filtros de período (seg: ano letivo até hoje · 1º/2º/3º bimestre) e de unidade (select: toda a rede ou uma escola), frase-
   resumo e faixa do recorte, evolução mensal da frequência (linha), frequência por escola (barras), estudantes por etapa e
   turno, registros de aula por mês (colunas), adesão das famílias e a leitura de contexto. Gráficos só na escala de navy,
   com role="img", aria-label com os números e legenda escrita. Trocar um filtro redesenha só o corpo (o foco fica no filtro).
   Frequência da rede: q.totaisRede() (via q.indicadoresRecorte); num bimestre, média dos meses com a mesma ponderação.
   ?unidade=:id pré-seleciona a escola (atalho do detalhe da unidade) sem mexer na unidade em uso da Gestão. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, P = BFCO.views.comum.partes, S = BFCO.views.secretaria.comum, db = BFCO.db;

  function fmtPct(v) { return T.percentual(v); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function mesesTexto(meses) { return meses.length ? (meses.length === 1 ? D.fmtMes(meses[0]) : D.fmtMesCurto(meses[0]).slice(0, 3) + '–' + D.fmtMesCurto(meses[meses.length - 1]).slice(0, 3) + '/' + meses[0].slice(0, 4)) : 'sem meses'; }

  // Corpo da tela para o recorte atual (frase, faixa e os seis gráficos)
  function corpo(local) {
    var escolaId = local.unidade === 'rede' ? null : local.unidade, periodoId = local.periodo === 'ano' ? null : local.periodo;
    var r = q.indicadoresRecorte({ escolaId: escolaId, periodoId: periodoId });
    var escola = r.escola, nomeRecorte = escola ? escola.nome_curto : 'toda a rede', periodoTexto = S.periodoRotulo(r.periodo);
    var epe = q.estudantesPorEtapaAgrupado(escolaId), serie = r.serie;

    var linha = serie.length ? ui.graficos.linha({
      dados: serie.map(function (m) { return { rotulo: D.fmtMesCurto(m.mes), valor: m.frequencia }; }), formato: fmtPct, min: 80, max: 100, unidade: '%',
      titulo: 'Frequência mensal · ' + nomeRecorte,
      rotulo: 'Frequência mensal de ' + nomeRecorte + ', ' + periodoTexto + ': ' + serie.map(function (m) { return D.fmtMesCurto(m.mes) + ' ' + fmtPct(m.frequencia); }).join('; ') + '. Eixo de 80% a 100%.',
      nota: 'Eixo de 80% a 100%. ' + (escolaId ? 'Média mensal da unidade.' : 'Média mensal ponderada pelos estudantes de cada unidade.')
    }) : P.vazio({ icone: 'show_chart', titulo: 'Sem meses no recorte' });
    var colunas = serie.length ? ui.graficos.colunas({
      dados: serie.map(function (m) { return { rotulo: D.fmtMesCurto(m.mes), valor: m.registros_aula }; }), formato: T.numero, serieUnica: true, titulo: 'Registros de aula por mês · ' + nomeRecorte,
      rotulo: 'Registros de aula por mês em ' + nomeRecorte + ', ' + periodoTexto + ': ' + serie.map(function (m) { return D.fmtMesCurto(m.mes) + ' ' + T.numero(m.registros_aula); }).join('; ') + '. Total de ' + T.numero(r.registros) + '.',
      nota: 'Total de ' + T.numero(r.registros) + ' registros no recorte. Fevereiro e julho têm menos dias letivos.'
    }) : P.vazio({ icone: 'menu_book', titulo: 'Sem registros no recorte' });
    var etapasDados = epe.porEtapa.map(function (x) { return { rotulo: x.etapa.nome.replace('Ensino Fundamental · ', 'EF '), valor: x.estudantes }; }).sort(function (a, b) { return b.valor - a.valor; });
    var turnosDados = epe.porTurno.map(function (x) { return { rotulo: T.rotulo('turno', x.turno), valor: x.estudantes }; }).sort(function (a, b) { return b.valor - a.valor; });
    var etapas = h('div', { class: 'stack' },
      ui.graficos.barrasH({ dados: etapasDados, formato: T.numero, titulo: 'Por etapa', rotulo: 'Estudantes por etapa em ' + nomeRecorte + ': ' + etapasDados.map(function (d) { return d.rotulo + ' ' + T.numero(d.valor); }).join('; ') + '. Total de ' + T.numero(epe.total) + '.' }),
      ui.graficos.barrasH({ dados: turnosDados, formato: T.numero, titulo: 'Por turno', rotulo: 'Estudantes por turno em ' + nomeRecorte + ': ' + turnosDados.map(function (d) { return d.rotulo + ' ' + T.numero(d.valor); }).join('; ') + '.' }),
      h('span', { class: 'chart-nota' }, 'Total de ' + T.numero(epe.total) + ' estudantes com matrícula ativa. A distribuição por etapa não muda com o período.'));
    var comparativo;
    if (escolaId) {
      var dadosComp = [{ rotulo: S.curto(escola), valor: r.frequencia }, { rotulo: 'Média da rede', valor: q.indicadoresRecorte({ periodoId: periodoId }).frequencia }];
      comparativo = ui.graficos.barrasH({ dados: dadosComp, max: 100, serieUnica: true, formato: fmtPct, titulo: 'Unidade e média da rede', rotulo: 'Frequência ' + periodoTexto + ': ' + dadosComp.map(function (d) { return d.rotulo + ' ' + fmtPct(d.valor); }).join('; ') + '. Escala de 0 a 100%.', nota: 'Escala de 0 a 100%. Comparação com a média ponderada da rede, sem classificação.' });
    } else {
      comparativo = S.graficoFrequenciaEscolas(periodoId, { periodoTexto: periodoTexto });
    }
    var adesao;
    if (escolaId) {
      adesao = ui.proporcao({ valor: r.contasAcessaram, total: r.contasVinculadas, lg: true, rotulo: 'Contas que acessaram no período', texto: T.numero(r.contasAcessaram) + ' de ' + T.numero(r.contasVinculadas) + ' · ' + fmtPct(r.adesaoPct) });
    } else {
      var dadosAdesao = q.escolasRede().filter(function (e) { return e.contas; }).map(function (e) { return { rotulo: S.curto(e), valor: e.contas.vinculadas ? Math.round(1000 * e.contas.acessaram_periodo / e.contas.vinculadas) / 10 : 0, contas: e.contas }; }).sort(function (a, b) { return a.rotulo.localeCompare(b.rotulo, 'pt-BR'); });
      adesao = h('div', { class: 'stack' },
        ui.proporcao({ valor: r.contasAcessaram, total: r.contasVinculadas, lg: true, rotulo: 'Rede · contas que acessaram no período', texto: T.numero(r.contasAcessaram) + ' de ' + T.numero(r.contasVinculadas) + ' · ' + fmtPct(r.adesaoPct) }),
        ui.graficos.barrasH({ dados: dadosAdesao, max: 100, serieUnica: true, formato: fmtPct, titulo: 'Por escola', referencia: { valor: r.adesaoPct, rotulo: 'Média da rede' }, rotulo: 'Contas de responsáveis que acessaram no período, por escola, em ordem alfabética: ' + dadosAdesao.map(function (d) { return d.rotulo + ' ' + fmtPct(d.valor) + ' (' + T.numero(d.contas.acessaram_periodo) + ' de ' + T.numero(d.contas.vinculadas) + ')'; }).join('; ') + '. Média da rede: ' + fmtPct(r.adesaoPct) + '.', nota: 'Escala de 0 a 100%. Unidades em ordem alfabética, sem classificação; a linha tracejada marca a média da rede. Adesão medida em contas, não em pessoas únicas; o período das contas é o bimestre atual, sem filtro.' }));
    }

    return {
      resumo: cap(nomeRecorte) + ' · ' + periodoTexto + ' · ' + mesesTexto(r.meses),
      nos: [
        h('p', { class: 'sum-sentence' }, escola ? h('strong', null, escola.nome_curto) : 'Toda a rede', ', ' + periodoTexto + ': frequência de ', h('strong', null, fmtPct(r.frequencia)), ', ' + T.numero(r.registros) + ' registros de aula e ' + fmtPct(r.adesaoPct) + ' das contas de responsáveis ativas.'),
        S.faixa([
          S.stat('fact_check', 'c-pedag', 'Frequência', fmtPct(r.frequencia), r.frequenciaCalculadaDe === 'rede' ? 'Ponderada por estudantes · calculada' : (r.frequenciaCalculadaDe === 'mensal' ? 'Média dos meses ' + mesesTexto(r.meses) : 'Média da unidade no período')),
          S.stat('person', 'c-aluno', 'Estudantes', T.numero(r.estudantes), (escolaId ? 'Ocupação de ' + fmtPct(r.ocupacaoPct) : S.plural(r.escolas, 'escola', 'escolas') + ' · ocupação de ' + fmtPct(r.ocupacaoPct))),
          S.stat('menu_book', 'c-pedag', 'Registros de aula', T.numero(r.registros), 'Meses ' + mesesTexto(r.meses) + ' · ' + S.plural(r.turmas, 'turma', 'turmas')),
          S.stat('family_restroom', 'c-aluno', 'Contas que acessaram', T.numero(r.contasAcessaram), fmtPct(r.adesaoPct) + ' de ' + T.numero(r.contasVinculadas) + ' vinculadas')
        ], { nota: periodoId ? 'cada mês conta no bimestre em que termina' : null }),
        h('div', { class: 'grade-2' },
          P.card('Evolução mensal da frequência', linha, { icone: 'show_chart', familia: 'c-pedag', sub: cap(nomeRecorte) + ' · ' + periodoTexto }),
          P.card(escolaId ? 'Frequência: unidade e rede' : 'Frequência por escola', comparativo, { icone: 'fact_check', familia: 'c-pedag', sub: periodoTexto + ' · unidades em ordem alfabética' })),
        h('div', { class: 'grade-2' },
          P.card('Estudantes por etapa e turno', etapas, { icone: 'person', familia: 'c-aluno', sub: cap(nomeRecorte) + ' · agregado de matrículas ativas' }),
          P.card('Registros de aula por mês', colunas, { icone: 'menu_book', familia: 'c-pedag', sub: 'Como está a atualização dos diários' })),
        h('div', { class: 'grade-2' },
          P.card('Adesão das famílias', adesao, { icone: 'family_restroom', familia: 'c-aluno', sub: 'As famílias conseguem acompanhar a rotina?' }),
          P.card('Leitura de contexto', h('div', { class: 'stack' },
            S.calloutSinal(),
            h('ul', { class: 'lista-perguntas' },
              h('li', null, h('b', null, 'Frequência: '), 'onde a escola precisa acompanhar ausências, com a equipe da unidade.'),
              h('li', null, h('b', null, 'Registros: '), 'como está a atualização dos diários e atividades.'),
              h('li', null, h('b', null, 'Ocupação: '), 'onde existe demanda por turmas, salas e espaços.'),
              h('li', null, h('b', null, 'Famílias: '), 'adesão medida em contas, não em pessoas únicas.')),
            h('p', { class: 'small txt-3' }, 'Benefícios pretendidos, a medir após eventual piloto. Nenhum resultado aqui é apresentado como comprovado.')), { icone: 'info', familia: 'c-rede', sub: 'Perguntas de gestão, não conclusões sobre pessoas' }))
      ]
    };
  }

  BFCO.views.secretaria.indicadores = {
    titulo: function () { return 'Indicadores'; },
    tabelas: ['indicadores_escola', 'indicadores_escola_mensal', 'estudantes_por_etapa', 'contas_responsaveis'],
    render: function (ctx) {
      var local = ctx.local;
      if (ctx.query.unidade && db.get('escolas', ctx.query.unidade) && local.queryUnidade !== ctx.query.unidade) { local.unidade = ctx.query.unidade; local.queryUnidade = ctx.query.unidade; }
      local.unidade = local.unidade && db.get('escolas', local.unidade) ? local.unidade : 'rede';
      local.periodo = local.periodo && db.get('periodos', local.periodo) ? local.periodo : 'ano';
      var periodos = db.select('periodos', function (p) { return p.situacao !== 'futuro'; }, { ordenar: 'ordem' });
      var conteudo = h('div', { class: 'view-corpo' });
      var filtros;
      // Trocar um filtro redesenha só o corpo: a barra de filtros (e o foco nela) fica como está
      function redesenhar() { var c = corpo(local); BFCO.dom.limpar(conteudo); c.nos.forEach(function (n) { conteudo.appendChild(n); }); if (filtros) { filtros.resumo(c.resumo); } return c; }
      var seg = ui.seg({ rotulo: 'Período', valor: local.periodo, sm: true, opcoes: [{ valor: 'ano', rotulo: 'Ano letivo' }].concat(periodos.map(function (p) { return { valor: p.id, rotulo: p.nome }; })), aoTrocar: function (v) { local.periodo = v; redesenhar(); } });
      var inicial = redesenhar();
      filtros = ui.filtros({ selects: [{ chave: 'unidade', rotulo: 'Unidade', valor: local.unidade, opcoes: [{ valor: 'rede', rotulo: 'Toda a rede' }].concat(q.escolas().map(function (e) { return { valor: e.id, rotulo: e.nome_curto }; })), aoMudar: function (v) { local.unidade = v; redesenhar(); } }], resumo: inicial.resumo });
      return h('section', { class: 'view view-sec-indicadores' },
        P.cabecalho({ eyebrow: S.eyebrow(ctx), titulo: 'Indicadores', sub: 'Frequência, registros de aula, distribuição de estudantes e adesão das famílias, por período e por unidade. Leitura de contexto para a gestão da rede, sem classificação de unidades e sem dado individual.' }),
        h('div', { class: 'sec-filtros', role: 'group', 'aria-label': 'Filtros de período e unidade' }, seg.el, filtros.el),
        conteudo,
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    }
  };
})(window.BFCO);
