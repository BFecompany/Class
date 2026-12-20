/* js/views/secretaria/visao-geral.js — S1 Visão geral da rede (#/secretaria; PLANO §3.3, §6 E5; CTX §5.1, §5.3, §13):
   frase-resumo e faixa de indicadores da rede (8 · 3.420 · 142 · 186 · 2.860 e a frequência ponderada calculada por
   BFCO.q.totaisRede()), barras de frequência por escola (escala de navy, legenda escrita), sinais para análise humana,
   tabela de unidades (clicar abre o detalhe em janela; "Visão da escola" vai ao dashboard da Gestão), movimentações de
   matrícula e planos de ação. Nenhum dado individual; nenhum .btn-primary: tela de leitura. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, P = BFCO.views.comum.partes, S = BFCO.views.secretaria.comum;

  function cardMovimentacoes(mov) {
    var tipos = ['matricula', 'transferencia', 'remanejamento'];
    var dados = tipos.filter(function (t) { return mov.porTipo[t]; }).map(function (t) { return { rotulo: T.rotulo('tipoMovimentacao', t), valor: mov.porTipo[t] }; })
      .sort(function (a, b) { return b.valor - a.valor; });
    var ultimas = mov.lista.slice(0, 4).map(function (m) {
      var detalhe = m.tipo === 'matricula' ? 'Nova matrícula · ' + (m.destino ? m.destino.nome_curto : '') : (m.origem ? m.origem.nome_curto : '') + ' → ' + (m.destino ? m.destino.nome_curto : '');
      return S.item('swap_horiz', 'c-rede', T.rotulo('tipoMovimentacao', m.tipo) + ' · ' + D.fmtCurta(m.data), detalhe, null, ui.selo('movimentacao', m.situacao, { sm: true }));
    });
    return P.card('Movimentações de matrícula', h('div', { class: 'stack' },
      dados.length ? ui.graficos.barrasH({ dados: dados, formato: T.numero, titulo: S.plural(mov.total, 'movimentação desde agosto', 'movimentações desde agosto'), rotulo: 'Movimentações de matrícula por tipo: ' + dados.map(function (d) { return d.rotulo + ' ' + d.valor; }).join('; ') + '. ' + mov.aRevisar + ' a revisar.' }) : P.vazio({ icone: 'swap_horiz', titulo: 'Sem movimentações' }),
      ui.graficos.legenda(dados, T.numero),
      h('div', { class: 'lista-simples' }, ultimas)),
      { icone: 'swap_horiz', familia: 'c-rede', sub: mov.aRevisar ? S.plural(mov.aRevisar, 'movimentação a revisar', 'movimentações a revisar') : 'Todas conferidas', rodape: h('a', { class: 'lnk', href: '#/secretaria/matriculas' }, 'Abrir matrículas e movimentações', ui.icone('arrow_forward')) });
  }
  function cardPlanos(planos) {
    var itens = planos.map(function (p) {
      return S.item('flag', 'c-rede', p.titulo, (p.escola ? p.escola.nome_curto : 'Rede') + ' · ' + (p.responsavel ? p.responsavel.nome : '') + ' · prazo ' + D.fmtCurta(p.prazo) + ' · ' + p.feitas + ' de ' + p.etapas.length + ' etapas', p.escola ? '#/secretaria/escolas/' + p.escola.id : '#/secretaria/planos', ui.selo('plano', p.situacao, { sm: true }));
    });
    var atencao = planos.filter(function (p) { return p.situacao === 'atencao'; }).length;
    return P.card('Planos de ação', itens.length ? h('div', { class: 'lista-simples' }, itens) : P.vazio({ icone: 'flag', titulo: 'Nenhum plano registrado' }),
      { icone: 'flag', familia: 'c-rede', sub: S.plural(planos.length, 'plano em acompanhamento', 'planos em acompanhamento') + (atencao ? ' · ' + S.plural(atencao, 'com atenção', 'com atenção') : ''), rodape: h('a', { class: 'lnk', href: '#/secretaria/planos' }, 'Abrir planos de ação', ui.icone('arrow_forward')) });
  }

  BFCO.views.secretaria.visaoGeral = {
    titulo: function () { return 'Visão geral da rede'; },
    tabelas: ['indicadores_escola', 'contas_responsaveis', 'movimentacoes', 'planos_acao', 'planos_acao_etapas', 'chamados', 'pendencias_escola', 'aulas', 'escolas'],
    render: function (ctx) {
      var local = ctx.local, rede = q.rede(), t = q.totaisRede(), periodo = D.periodoAtual(), escolas = q.escolasRede();
      var mov = q.movimentacoesResumo(), planos = q.planosAcao();
      local.tabela = local.tabela || {};
      var totalPend = escolas.reduce(function (s, e) { return s + e.pendenciasTotal; }, 0);

      var tabela = ui.tabela({ caption: 'Unidades da rede: estudantes, turmas, ocupação, frequência, diários em dia e pendências', estado: local.tabela, porPagina: 10, selo: true, unidade: 'unidades', linhas: escolas,
        idLinha: function (e) { return e.id; }, aoClicarLinha: function (e) { BFCO.router.ir('#/secretaria/escolas/' + e.id); },
        colunas: [
          { chave: 'nome', rotulo: 'Unidade', valor: function (e) { return e.nome_curto; }, render: function (e) { return h('div', { class: 'td-pessoa td-escola' }, ui.cti('school', 'c-rede', { tam: 'sm' }), h('div', { style: { minWidth: '0' } }, S.linkEscola(e), h('div', { class: 'td-sec' }, e.etapas_nomes.map(function (n) { return n.replace('Ensino Fundamental · ', 'EF '); }).join(' · ') + ' · ' + T.rotulo('zona', e.zona)))); } },
          { chave: 'turnos', rotulo: 'Turnos', valor: function (e) { return e.turnos.length; }, render: function (e) { return T.listaTurnos(e.turnos); } },
          { chave: 'estudantes', rotulo: 'Estudantes', num: true, valor: function (e) { return e.ind.estudantes; }, render: function (e) { return h('span', { class: 'mono' }, T.numero(e.ind.estudantes)); } },
          { chave: 'turmas', rotulo: 'Turmas', num: true, valor: function (e) { return e.ind.turmas; }, render: function (e) { return h('span', { class: 'mono' }, T.numero(e.ind.turmas)); } },
          { chave: 'ocupacao', rotulo: 'Ocupação', num: true, valor: function (e) { return e.ind.ocupacaoPct; }, render: function (e) { return S.propCelula(e.ind.estudantes, e.ind.capacidade, 'Ocupação de ' + e.nome_curto, T.percentual(e.ind.ocupacaoPct) + ' · ' + T.numero(e.ind.estudantes) + ' de ' + T.numero(e.ind.capacidade)); } },
          { chave: 'freq', rotulo: 'Frequência', num: true, valor: function (e) { return e.ind.frequencia_periodo; }, render: function (e) { return h('span', { class: 'mono' }, T.percentual(e.ind.frequencia_periodo)); } },
          { chave: 'diarios', rotulo: 'Diários em dia', num: true, valor: function (e) { return e.ind.diarios_em_dia_pct; }, render: function (e) { return h('span', { class: 'mono' }, T.percentual(e.ind.diarios_em_dia_pct)); } },
          { chave: 'pend', rotulo: 'Pendências', num: true, valor: function (e) { return e.pendenciasTotal; }, render: function (e) { return h('span', { class: 'mono' }, T.numero(e.pendenciasTotal)); } },
          { chave: 'acoes', rotulo: 'Ações', sr: true, classeTd: 'td-acoes', render: function (e) { return h('span', { class: 'td-acoes-grupo' }, h('a', { class: 'btn-secondary btn-sm', href: '#/secretaria/escolas/' + e.id, 'aria-label': 'Detalhe de ' + e.nome_curto }, 'Detalhe'), S.btnVisaoEscola(e, { sm: true, rotulo: 'Visão da escola' })); } }
        ] });

      return h('section', { class: 'view view-sec-inicio' },
        P.cabecalho({ eyebrow: S.eyebrow(ctx, D.fmtExtensa(D.HOJE)), titulo: 'Visão geral da rede', sub: 'Indicadores consolidados das unidades da ' + (rede ? rede.nome : 'rede') + ': matrículas, frequência, registros e demandas. Os números são os mesmos que cada escola vê no próprio dashboard.', direita: ui.pill('Ano letivo 2026 · ' + (periodo ? periodo.nome : ''), { icone: 'calendar_month', sm: true }) }),
        h('p', { class: 'sum-sentence' }, h('strong', null, T.numero(t.escolas) + ' escolas'), ' atendem ', h('strong', null, T.numero(t.estudantes) + ' estudantes'), ' em ' + T.numero(t.turmas) + ' turmas, com frequência ponderada de ', h('strong', null, T.percentual(t.frequenciaPonderada)), ' no período e ' + T.percentual(t.adesaoPct) + ' das contas de responsáveis ativas.'),
        S.faixa([
          S.stat('school', 'c-rede', 'Escolas', T.numero(t.escolas), T.listaTurnos(['manha', 'tarde', 'noite']) + ' · urbanas e rural', { href: '#/secretaria/escolas' }),
          S.stat('person', 'c-aluno', 'Estudantes', T.numero(t.estudantes), 'Matrícula ativa · ocupação de ' + T.percentual(100 * t.estudantes / t.capacidade) + ' de ' + T.numero(t.capacidade) + ' vagas', { href: '#/secretaria/escolas' }),
          S.stat('class', 'c-rede', 'Turmas', T.numero(t.turmas), 'Em todas as unidades e turnos'),
          S.stat('badge', 'c-equipe', 'Professores', T.numero(t.professores), 'Docentes lotados nas unidades', { href: '#/secretaria/equipe' }),
          S.stat('family_restroom', 'c-aluno', 'Contas de responsáveis', T.numero(t.contasVinculadas), T.numero(t.contasAcessaram) + ' acessaram no período (' + T.percentual(t.adesaoPct) + ')', { href: '#/secretaria/indicadores' }),
          S.stat('fact_check', 'c-pedag', 'Frequência da rede', T.percentual(t.frequenciaPonderada), 'Ponderada por estudantes · ' + (periodo ? periodo.nome : ''), { href: '#/secretaria/indicadores' })
        ], { nota: 'frequência da rede calculada, não escrita' }),
        h('div', { class: 'grade-2' },
          P.card('Frequência por escola', S.graficoFrequenciaEscolas(null, { periodoTexto: periodo ? 'no ' + periodo.nome : 'no período' }), { icone: 'fact_check', familia: 'c-pedag', sub: (periodo ? periodo.nome : 'Período') + ' · média de presença de cada unidade', rodape: h('a', { class: 'lnk', href: '#/secretaria/indicadores' }, 'Ver indicadores com filtros', ui.icone('arrow_forward')) }),
          P.card('Sinais para análise', S.listaSinais(null), { icone: 'info', familia: 'c-rede', sub: 'Leitura de contexto, sem classificação de unidades' })),
        P.card('Unidades da rede', tabela.el, { icone: 'school', familia: 'c-rede', sub: S.plural(escolas.length, 'unidade', 'unidades') + ' · ' + S.plural(totalPend, 'pendência administrativa agregada', 'pendências administrativas agregadas') + ' · clique na linha para o detalhe', classe: 'card-tabela' }),
        h('div', { class: 'grade-2' }, cardMovimentacoes(mov), cardPlanos(planos)),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    }
  };
})(window.BFCO);
