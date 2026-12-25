/* js/views/secretaria/relatorios.js — S11 Relatórios (#/secretaria/relatorios; PLANO §3.3, §6 E9a; CTX §5.2, §10):
   modelos de relatório da rede. "Gerar prévia" abre uma janela (880px) com a tabela montada dos dados fictícios e avisa:
   "Relatório simulado: nenhum documento oficial foi gerado". "Exportar" também é simulado: nenhum arquivo, PDF ou
   planilha sai da demonstração. Unidades em ordem alfabética; o modelo da Academy fica separado dos escolares. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q;
  var P = BFCO.views.comum.partes, G = BFCO.views.gestao.comum, S = BFCO.views.secretaria.comum, O = BFCO.views.comum.oper;

  function mono(v) { return h('span', { class: 'mono' }, v); }
  function col(chave, rotulo, num, render) { return { chave: chave, rotulo: rotulo, num: !!num, ordenavel: false, render: render }; }
  function colEscola() { return col('escola', 'Unidade', false, function (l) { return l.escola.nome_curto; }); }

  var MODELOS = [
    { id: 'frequencia', icone: 'fact_check', familia: 'c-pedag', titulo: 'Frequência por unidade', descricao: 'Frequência do período e diários em dia, por unidade, com a média ponderada da rede.',
      previa: function () {
        var t = q.totaisRede();
        return { linhas: q.escolasRede().filter(function (e) { return e.ind; }).map(function (e) { return { escola: e }; }),
          colunas: [colEscola(), col('est', 'Estudantes', true, function (l) { return mono(T.numero(l.escola.ind.estudantes)); }), col('freq', 'Frequência do período', true, function (l) { return mono(T.percentual(l.escola.ind.frequencia_periodo)); }), col('diar', 'Diários em dia', true, function (l) { return mono(T.percentual(l.escola.ind.diarios_em_dia_pct)); })],
          nota: 'Média ponderada da rede: ' + T.percentual(t.frequenciaPonderada) + '. Sinal para análise com a equipe, não classificação.' };
      } },
    { id: 'ocupacao', icone: 'meeting_room', familia: 'c-oper', titulo: 'Matrículas e ocupação', descricao: 'Estudantes, capacidade e ocupação de cada unidade.',
      previa: function () {
        return { linhas: q.escolasRede().filter(function (e) { return e.ind; }).map(function (e) { return { escola: e }; }),
          colunas: [colEscola(), col('est', 'Estudantes', true, function (l) { return mono(T.numero(l.escola.ind.estudantes)); }), col('cap', 'Capacidade', true, function (l) { return mono(T.numero(l.escola.ind.capacidade)); }), col('ocup', 'Ocupação', true, function (l) { return mono(T.percentual(l.escola.ind.ocupacaoPct)); }), col('tur', 'Turmas', true, function (l) { return mono(T.numero(l.escola.ind.turmas)); })],
          nota: 'Capacidade informada pela rede; ocupação = estudantes ÷ capacidade.' };
      } },
    { id: 'movimentacoes', icone: 'swap_horiz', familia: 'c-rede', titulo: 'Movimentações de matrícula', descricao: 'Matrículas novas, transferências e remanejamentos do período, sem identificar estudantes.',
      previa: function () {
        return { linhas: q.movimentacoesResumo().lista,
          colunas: [col('tipo', 'Tipo', false, function (m) { return T.rotulo('tipoMovimentacao', m.tipo); }), col('origem', 'Origem', false, function (m) { return m.origem ? m.origem.nome_curto : 'nova matrícula'; }), col('destino', 'Destino', false, function (m) { return m.destino ? m.destino.nome_curto : '—'; }), col('data', 'Data', false, function (m) { return mono(D.fmtCurta(m.data)); }), col('sit', 'Situação', false, function (m) { return ui.selo('movimentacao', m.situacao, { sm: true }); })],
          nota: 'Registros agregados: o nome do estudante fica com a secretaria escolar da unidade.' };
      } },
    { id: 'equipe', icone: 'badge', familia: 'c-equipe', titulo: 'Equipe por unidade', descricao: 'Professores, turmas e relação estudantes por professor.',
      previa: function () {
        return { linhas: q.equipeRede(),
          colunas: [colEscola(), col('prof', 'Professores', true, function (l) { return mono(T.numero(l.professores)); }), col('tur', 'Turmas', true, function (l) { return mono(T.numero(l.turmas)); }), col('epp', 'Estudantes por professor', true, function (l) { return mono(l.estudantesPorProfessor === null ? '—' : T.numero(l.estudantesPorProfessor)); })],
          nota: 'Informação para planejar lotação. Não avalia profissionais.' };
      } },
    { id: 'servicos', icone: 'build', familia: 'c-oper', titulo: 'Serviços e manutenção', descricao: 'Cardápios publicados, rotas e chamados por unidade com registro operacional.',
      previa: function () {
        return { linhas: q.servicosRede(),
          colunas: [colEscola(), col('card', 'Cardápios publicados', true, function (l) { return l.cardapios ? mono(l.cardapiosPublicados + ' de ' + l.cardapios) : 'sem registro'; }), col('rotas', 'Rotas', true, function (l) { return l.rotas ? mono(String(l.rotas)) : 'sem registro'; }), col('cham', 'Chamados em aberto', true, function (l) { return l.chamados ? mono(String(l.chamadosAbertos)) : 'sem registro'; })],
          nota: 'Sem mapa e sem localização de transporte. "Sem registro" = unidade não detalhada na demonstração.' };
      } },
    { id: 'academy', icone: 'workspace_premium', familia: 'c-pedag', titulo: 'BF&CO. Academy na rede', descricao: 'Participação na formação complementar. Relatório à parte: não entra nos relatórios escolares.', academy: true,
      previa: function () {
        var d = q.academyRede({}), escolas = q.escolas();
        return { linhas: escolas.map(function (e) { var r = d.porEscola.filter(function (x) { return x.chave === e.id; })[0]; return r ? Object.assign({ escola: e }, r) : null; }).filter(Boolean),
          colunas: [colEscola(), col('ativos', 'Estudantes ativos', true, function (l) { return mono(T.numero(l.estudantes_ativos)); }), col('conc', 'Conclusões', true, function (l) { return mono(T.numero(l.conclusoes)); }), col('horas', 'Horas', true, function (l) { return mono(T.numero(l.horas) + ' h'); })],
          nota: T.avisos.academySeparada + ' As três medidas não se somam.' };
      } }
  ];

  function abrirPrevia(m, abridor) {
    var janela, p = m.previa(), rede = q.rede();
    var tabela = ui.tabela({ caption: 'Prévia simulada: ' + m.titulo, estado: {}, porPagina: 10, linhas: p.linhas, colunas: p.colunas, unidade: 'linhas', vazio: { icone: 'description', titulo: 'Sem linhas para este modelo', texto: 'Não há registros fictícios para montar a prévia.' } });
    var corpo = h('div', { class: 'det rel-previa' },
      G.callout('warn', 'warning', 'Prévia simulada', T.toasts.relatorioSimulado + '. A tabela usa os dados fictícios da demonstração e serve só para mostrar o formato.'),
      h('div', { class: 'rel-cab' }, h('div', null, h('p', { class: 'rel-titulo' }, m.titulo), h('p', { class: 'small txt-3' }, (rede ? rede.nome : 'Rede') + ' · período ilustrativo · gerado na demonstração em ' + D.fmtCurta(D.HOJE))), ui.pill('Simulado · sem validade', { sm: true, tom: 'warn', icone: 'science' })),
      tabela.el,
      p.nota ? h('p', { class: 'small txt-3' }, p.nota) : null);
    janela = ui.janela.abrir({ titulo: 'Prévia do relatório', subtitulo: m.titulo, icone: m.icone, familia: m.familia, largura: 880, corpo: corpo, abridor: abridor, aoFechar: function () { O.refoco('rel-gerar-' + m.id); },
      rodape: [h('button', { type: 'button', class: 'btn-secondary', onclick: function () { janela.fechar('fechar'); } }, 'Fechar'),
        h('button', { type: 'button', class: 'btn-primary', onclick: function () { ui.toast(T.toasts.exportacaoSimulada, { icone: 'download' }); } }, ui.icone('download'), 'Exportar (simulado)')] });
    ui.toast(T.toasts.relatorioSimulado, { icone: 'description' });
    return janela;
  }

  BFCO.views.secretaria.relatorios = {
    titulo: function () { return 'Relatórios'; },
    tabelas: [],
    render: function (ctx) {
      function cartao(m) {
        return h('article', { class: 'card rel-modelo', 'aria-label': 'Modelo: ' + m.titulo },
          h('div', { class: 'rel-modelo-hd' }, ui.cti(m.icone, m.familia), h('div', { style: { minWidth: '0' } }, h('h2', { class: 'card-title' }, m.titulo), m.academy ? ui.seloFormacao({ sm: true }) : null)),
          h('p', { class: 'small txt-2 rel-modelo-desc' }, m.descricao),
          h('div', { class: 'det-acoes' }, h('button', { type: 'button', class: 'btn-secondary btn-sm', id: 'rel-gerar-' + m.id, 'aria-haspopup': 'dialog', 'aria-label': 'Gerar prévia simulada de ' + m.titulo, onclick: function (ev) { abrirPrevia(m, ev.currentTarget); } }, ui.icone('visibility'), 'Gerar prévia'), ui.pill('Simulado', { sm: true, icone: 'science' })));
      }
      return h('section', { class: 'view view-secretaria-relatorios' },
        P.cabecalho({ eyebrow: S.eyebrow(ctx), titulo: 'Relatórios', sub: 'Modelos de relatório da rede. Na demonstração, cada modelo abre uma prévia com dados fictícios.' }),
        G.callout('warn', 'warning', 'Relatórios e exportações simulados', 'Nenhum documento oficial é gerado: não há PDF, planilha, assinatura nem envio. A prévia mostra o formato com os dados fictícios desta demonstração.'),
        h('div', { class: 'rel-grid' }, MODELOS.filter(function (m) { return !m.academy; }).map(cartao)),
        h('div', { class: 'det-sec' }, h('h2', { class: 'det-h' }, 'Formação complementar'), h('p', { class: 'small txt-3' }, 'Fica em um modelo separado: a Academy não altera nem compõe os relatórios escolares.'),
          h('div', { class: 'rel-grid' }, MODELOS.filter(function (m) { return m.academy; }).map(cartao))),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    },
    acoes: {}
  };
})(window.BFCO);
