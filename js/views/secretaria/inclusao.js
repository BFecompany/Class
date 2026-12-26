/* js/views/secretaria/inclusao.js — S13 "Educação inclusiva" (#/secretaria/inclusao; PLANO §3.10, §6 E11b; CTX §22.3, §22.5):
   a rede vê só agregados de `indicadores_inclusao_escola`: estudantes com plano de apoio e em AEE por unidade, tipos de
   apoio, salas de recursos, profissionais de apoio, intérpretes de Libras, transporte adaptado e acessibilidade física
   (tem / falta). Unidades sempre em ordem alfabética, sem classificação. Nenhum nome, nenhuma turma, nenhum motivo.
   O bloco da E. M. Horizonte é contado ao vivo a partir dos registros da unidade (planos, evolução, versões adaptadas,
   diário casa–escola): é onde os números mudam durante a demonstração. Tela só de leitura: nenhum .btn-primary. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, q = BFCO.q;
  var P = BFCO.views.comum.partes, G = BFCO.views.gestao.comum, S = BFCO.views.secretaria.comum;
  var CATEGORIAS = ['comunicacao', 'rotina', 'sensorial', 'leitura', 'visao', 'audicao', 'mobilidade', 'atencao', 'altas_habilidades'];
  var ITENS = ['rampa', 'banheiro_adaptado', 'piso_tatil', 'sinalizacao'];

  function num(v) { return h('span', { class: 'mono' }, T.numero(v)); }

  BFCO.views.secretaria.inclusao = {
    titulo: function () { return 'Educação inclusiva'; },
    tabelas: ['indicadores_inclusao_escola', 'peis', 'pei_registros', 'adaptacoes', 'diario_casa_escola', 'atendimentos_aee'],
    render: function (ctx) {
      var local = ctx.local, rede = q.inclusaoRede(), t = rede.totais;
      local.unidade = local.unidade || '';
      local.tabUn = local.tabUn || {}; local.tabAc = local.tabAc || {};

      var porUnidade = ui.tabela({ caption: 'Apoio por unidade, em ordem alfabética', estado: local.tabUn, porPagina: 10, linhas: rede.escolas, unidade: 'unidades', idLinha: function (l) { return l.escola_id; },
        vazio: { icone: 'school', titulo: 'Sem unidades' },
        colunas: [
          { chave: 'escola', rotulo: 'Unidade', ordenavel: false, render: function (l) { return S.linkEscola(l.escola); } },
          { chave: 'plano', rotulo: 'Com plano de apoio', num: true, ordenavel: false, render: function (l) { return h('span', null, num(l.estudantes_plano_apoio), h('span', { class: 'td-sec' }, ' · ' + T.percentual(l.pct) + ' das matrículas')); } },
          { chave: 'aee', rotulo: 'Em AEE', num: true, ordenavel: false, render: function (l) { return num(l.estudantes_aee); } },
          { chave: 'salas', rotulo: 'Salas de recursos', num: true, ordenavel: false, render: function (l) { return l.salas_recursos ? num(l.salas_recursos) : ui.pill('Sem sala', { sm: true, tom: 'warn', icone: 'warning' }); } },
          { chave: 'apoio', rotulo: 'Profissionais de apoio', num: true, ordenavel: false, render: function (l) { return num(l.profissionais_apoio); } },
          { chave: 'libras', rotulo: 'Intérpretes de Libras', num: true, ordenavel: false, render: function (l) { return num(l.interpretes_libras); } },
          { chave: 'transporte', rotulo: 'Vagas em transporte adaptado', num: true, ordenavel: false, render: function (l) { return num(l.vagas_transporte_adaptado); } }
        ] });

      var acessibilidade = ui.tabela({ caption: 'Acessibilidade física por unidade, em ordem alfabética', estado: local.tabAc, porPagina: 10, linhas: rede.escolas, unidade: 'unidades', idLinha: function (l) { return l.escola_id; },
        vazio: { icone: 'accessible', titulo: 'Sem unidades' },
        colunas: [{ chave: 'escola', rotulo: 'Unidade', ordenavel: false, render: function (l) { return S.linkEscola(l.escola); } }].concat(ITENS.map(function (k) {
          return { chave: k, rotulo: T.rotulo('itemAcessibilidade', k), ordenavel: false, render: function (l) { return ui.selo('acessibilidadeFisica', l.acessibilidade[k], { sm: true }); } };
        })) });

      // Tipos de apoio: ordem fixa por tipo (nunca por valor); um estudante pode ter mais de um tipo
      var corpoTipos = h('div', { id: 'inc-tipos', 'aria-live': 'polite' });
      function pintarTipos() {
        var linha = local.unidade ? rede.escolas.filter(function (l) { return l.escola_id === local.unidade; })[0] : null;
        var fonte = linha ? linha.por_tipo_apoio : rede.porTipo, onde = linha ? linha.escola.nome_curto : 'toda a rede';
        var dados = CATEGORIAS.map(function (c) { return { rotulo: T.rotulo('categoriaApoio', c), valor: fonte[c] || 0 }; });
        BFCO.dom.limpar(corpoTipos);
        corpoTipos.appendChild(ui.graficos.barrasH({ dados: dados, serieUnica: true, classe: 'chart-escolas',
          rotulo: 'Estudantes por tipo de apoio, ' + onde + ': ' + dados.map(function (d) { return d.rotulo + ' ' + T.numero(d.valor); }).join('; ') + '.',
          nota: 'Ordem fixa por tipo de apoio. Um estudante pode ter mais de um tipo: os números não se somam.' }));
      }
      pintarTipos();
      var selUnidade = ui.filtros({ selects: [{ chave: 'unidade', rotulo: 'Unidade', valor: local.unidade, opcoes: [{ valor: '', rotulo: 'Toda a rede' }].concat(rede.escolas.map(function (l) { return { valor: l.escola_id, rotulo: l.escola.nome_curto }; })), aoMudar: function (v) { local.unidade = v; pintarTipos(); } }] });

      var falta = ITENS.map(function (k) { return T.rotulo('itemAcessibilidade', k).toLowerCase() + ' em ' + rede.acessibilidade[k].falta + ' de ' + t.escolas; }).join('; ');
      var hz = q.inclusaoEscola('hz'), escHz = q.escola('hz');

      return h('section', { class: 'view view-secretaria-inclusao' },
        P.cabecalho({ eyebrow: S.eyebrow(ctx), titulo: 'Educação inclusiva', sub: 'Estrutura e apoios por unidade, para planejar salas, equipe e transporte. Só números agregados: nenhum estudante é identificado.' }),
        S.faixa([
          G.stat('diversity_3', 'c-aluno', 'Estudantes com plano de apoio', T.numero(t.comPlano), T.percentual(t.pct) + ' das ' + T.numero(t.estudantes) + ' matrículas'),
          G.stat('school', 'c-pedag', 'Em AEE', T.numero(t.emAee), 'atendimento no contraturno'),
          G.stat('meeting_room', 'c-rede', 'Salas de recursos', T.numero(t.salasRecursos), 'em ' + t.escolasComSala + ' de ' + t.escolas + ' unidades', { warn: t.escolasComSala < t.escolas }),
          G.stat('support', 'c-equipe', 'Profissionais de apoio', T.numero(t.profissionaisApoio), 'lotados nas unidades'),
          G.stat('sign_language', 'c-com', 'Intérpretes de Libras', T.numero(t.interpretes), 'na rede'),
          G.stat('accessible', 'c-oper', 'Transporte adaptado', T.numero(t.vagasTransporte), 'vagas nas rotas')
        ], { nota: 'um estudante pode estar em mais de um número; não se somam' }),
        P.card('Apoio por unidade', porUnidade.el, { icone: 'school', familia: 'c-rede', sub: 'Ordem alfabética · sem classificação de unidades', semPadding: true, classe: 'card-tabela' }),
        h('div', { class: 'grade-2 grade-2-larga' },
          P.card('Tipos de apoio', h('div', { class: 'stack' }, selUnidade.el, corpoTipos), { icone: 'diversity_3', familia: 'c-aluno', sub: 'O que a escola oferece, não o motivo' }),
          P.card('Acompanhamento na ' + (escHz ? escHz.nome_curto : 'E. M. Horizonte'), h('div', { class: 'stack' },
            P.dl([
              ['Planos de apoio (PEI)', h('span', null, num(hz.peis), h('span', { class: 'td-sec' }, ' · ' + hz.vigentes + ' vigentes, ' + hz.emElaboracao + ' em elaboração'))],
              ['Registros de evolução no bimestre', num(hz.registrosPeriodo)],
              ['Atividades com versão adaptada', num(hz.versoesAdaptadas)],
              ['Registros no diário casa–escola', num(hz.diario)]
            ]),
            h('p', { class: 'small txt-3' }, 'Contagem dos registros da unidade com dados detalhados na demonstração. A Secretaria vê quantos, nunca quem.')),
            { icone: 'insights', familia: 'c-pedag', sub: 'Atualiza com o uso da demonstração' })),
        P.card('Acessibilidade física', h('div', { class: 'stack' }, acessibilidade.el, h('p', { class: 'small txt-2 inc-falta' }, 'Unidades em que falta cada item: ' + falta + '.')),
          { icone: 'accessible', familia: 'c-oper', sub: 'Tem ou falta, por unidade · base para o plano de obras' }),
        G.callout('info', 'info', 'Leitura de contexto', 'Estes números servem para planejar estrutura e equipe. Não identificam estudantes, não dizem o motivo de cada apoio e não comparam unidades. Planos e registros individuais ficam só com a escola e a família.'),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    },
    acoes: {}
  };
})(window.BFCO);
