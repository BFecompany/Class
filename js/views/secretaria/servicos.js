/* js/views/secretaria/servicos.js — S8 Serviços da rede (#/secretaria/servicos; PLANO §3.3, §6 E9a; CTX §5.2): merenda,
   transporte, manutenção e materiais agregados por unidade. Só contagens: nenhuma rota no mapa, nenhuma localização,
   nenhum estudante. Na demonstração, a E. M. Horizonte tem registro operacional completo e a E. M. Mirante só o cardápio; as demais aparecem "sem registro".
   Unidades em ordem alfabética (sem ranking). Só leitura. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, q = BFCO.q;
  var P = BFCO.views.comum.partes, G = BFCO.views.gestao.comum, S = BFCO.views.secretaria.comum;

  function soma(lista, campo) { return lista.reduce(function (s, l) { return s + l[campo]; }, 0); }
  function cel(principal, detalhe) { return h('div', null, h('span', { class: 'mono' }, principal), detalhe ? h('div', { class: 'td-sec' }, detalhe) : null); }
  function semRegistro() { return h('span', { class: 'td-sec' }, 'sem registro'); }
  function servico(icone, familia, titulo, valor, detalhe, nota) {
    return P.card(titulo, h('div', { class: 'stack' }, h('div', { class: 'srv-v' }, valor), h('p', { class: 'small txt-2' }, detalhe), nota ? h('p', { class: 'small txt-3' }, nota) : null), { icone: icone, familia: familia, classe: 'card-servico' });
  }

  BFCO.views.secretaria.servicos = {
    titulo: function () { return 'Serviços da rede'; },
    tabelas: ['cardapios', 'rotas', 'chamados', 'estoque_itens'],
    render: function (ctx) {
      var local = ctx.local;
      local.tab = local.tab || {};
      var linhas = q.servicosRede(), com = linhas.filter(function (l) { return l.temRegistro; });
      var bloqueados = q.chamadosResumo().bloqueados;
      var tabela = ui.tabela({ caption: 'Serviços por unidade', estado: local.tab, porPagina: 10, selo: true, linhas: linhas, unidade: 'unidades', vazio: { icone: 'school', titulo: 'Sem unidades' },
        colunas: [
          { chave: 'escola', rotulo: 'Unidade', ordenavel: false, render: function (l) { return S.linkEscola(l.escola); } },
          { chave: 'merenda', rotulo: 'Merenda', ordenavel: false, render: function (l) { return l.cardapios ? cel(l.cardapiosPublicados + ' de ' + l.cardapios, 'cardápios publicados') : semRegistro(); } },
          { chave: 'transporte', rotulo: 'Transporte', ordenavel: false, render: function (l) { return l.rotas ? cel(S.plural(l.rotas, 'rota', 'rotas'), l.rotasAlteradas ? S.plural(l.rotasAlteradas, 'fora do normal', 'fora do normal') : 'todas no horário previsto') : semRegistro(); } },
          { chave: 'manutencao', rotulo: 'Manutenção', ordenavel: false, render: function (l) { return l.chamados ? cel(l.chamadosAbertos + ' em aberto', l.chamadosBloqueados ? S.plural(l.chamadosBloqueados, 'bloqueado', 'bloqueados') : 'nenhum bloqueado') : semRegistro(); } },
          { chave: 'materiais', rotulo: 'Materiais', ordenavel: false, render: function (l) { return l.estoqueItens ? cel(S.plural(l.estoqueItens, 'item', 'itens'), l.estoqueAbaixo ? l.estoqueAbaixo + ' abaixo do mínimo' : 'todos acima do mínimo') : semRegistro(); } },
          { chave: 'acoes', rotulo: 'Ações', sr: true, classeTd: 'td-acoes', render: function (l) { return l.temRegistro ? S.btnVisaoEscola(l.escola, { sm: true }) : null; } }
        ] });
      return h('section', { class: 'view view-secretaria-servicos' },
        P.cabecalho({ eyebrow: S.eyebrow(ctx), titulo: 'Serviços da rede', sub: 'Merenda, transporte, manutenção e materiais das unidades, em números agregados. O detalhe e as ações ficam na visão de cada escola.' }),
        S.faixa([
          G.stat('school', 'c-rede', 'Unidades com registro', com.length, 'de ' + linhas.length + ' na demonstração'),
          G.stat('restaurant', 'c-oper', 'Cardápios publicados', soma(com, 'cardapiosPublicados'), 'de ' + soma(com, 'cardapios') + ' planejados'),
          G.stat('directions_bus', 'c-oper', 'Rotas de transporte', soma(com, 'rotas'), T.numero(soma(com, 'estudantesTransporte')) + ' estudantes atendidos (agregado)'),
          G.stat('build', 'c-oper', 'Chamados em aberto', soma(com, 'chamadosAbertos'), soma(com, 'chamadosBloqueados') ? S.plural(soma(com, 'chamadosBloqueados'), 'bloqueado', 'bloqueados') : 'nenhum bloqueado', { warn: soma(com, 'chamadosBloqueados') > 0 })
        ], { nota: 'período ilustrativo' }),
        h('div', { class: 'servicos-grid' },
          servico('restaurant', 'c-oper', 'Merenda', soma(com, 'cardapiosPublicados') + ' de ' + soma(com, 'cardapios'), 'cardápios publicados às famílias nas unidades com registro.', 'Restrições alimentares não aparecem na visão da rede.'),
          servico('directions_bus', 'c-oper', 'Transporte', S.plural(soma(com, 'rotas'), 'rota', 'rotas'), S.plural(soma(com, 'rotasAlteradas'), 'rota fora do normal', 'rotas fora do normal') + ' no momento.', 'Sem mapa e sem localização individual.'),
          servico('build', 'c-oper', 'Manutenção', soma(com, 'chamadosAbertos') + ' de ' + soma(com, 'chamados'), 'chamados ainda em aberto nas unidades com registro.', bloqueados.length ? 'Bloqueado: ' + bloqueados.map(function (c) { return c.titulo; }).join('; ') + '.' : null),
          servico('inventory_2', 'c-oper', 'Materiais', S.plural(soma(com, 'estoqueAbaixo'), 'item', 'itens'), 'abaixo do estoque mínimo, de ' + soma(com, 'estoqueItens') + ' acompanhados.', 'Estoque da merenda; outros materiais são módulo planejado.')),
        P.card('Por unidade', tabela.el, { icone: 'school', familia: 'c-rede', sub: 'Ordem alfabética · sem classificação de unidades', semPadding: true, classe: 'card-tabela' }),
        G.callout('info', 'info', 'Registro operacional parcial', 'Na demonstração, só a E. M. Horizonte tem cardápios, rotas, chamados e estoque cadastrados; a E. M. Mirante tem só o cardápio. "Sem registro" não significa serviço ausente: significa que a unidade não foi detalhada no conjunto de dados fictício.'),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    },
    acoes: {}
  };
})(window.BFCO);
