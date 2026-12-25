/* js/views/secretaria/configuracoes.js — S12 Configurações da rede (#/secretaria/configuracoes; PLANO §3.3, §6 E9a;
   CTX §5.2): identificação fictícia da rede, parâmetros (parametros_rede), perfis de acesso (perfis_acesso) e
   preferências. Só leitura: os .tgl ficam desabilitados, com o rótulo "Demonstração" e o estado escrito. Nada é salvo.
   O que depende de decisão da rede aparece como "a validar". */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, db = BFCO.db;
  var P = BFCO.views.comum.partes, G = BFCO.views.gestao.comum, S = BFCO.views.secretaria.comum, O = BFCO.views.comum.oper;
  var ROTULO_PARAM = { frequencia_minima: 'Frequência mínima de referência', ano_letivo: 'Ano letivo', bimestres: 'Períodos avaliativos', publicacao_cardapio: 'Publicação do cardápio', prazo_documentos: 'Prazo para documentos', canal_familias: 'Canais com as famílias' };
  var ESCOPO = { rede: ['Rede inteira', 'account_balance'], escola: ['Própria escola', 'school'], turmas: ['Próprias turmas', 'class'], vinculos: ['Estudantes vinculados', 'family_restroom'], proprio: ['Próprios dados', 'person'] };
  var ICONE_PERFIL = { 'pa-secretaria': 'account_balance', 'pa-gestao': 'school', 'pa-professor': 'menu_book', 'pa-familia': 'family_restroom', 'pa-estudante': 'person' };

  BFCO.views.secretaria.configuracoes = {
    titulo: function () { return 'Configurações da rede'; },
    tabelas: ['parametros_rede', 'perfis_acesso'],
    render: function (ctx) {
      var local = ctx.local;
      local.tab = local.tab || {};
      var rede = q.rede(), ano = rede ? db.get('anos_letivos', rede.ano_letivo_atual_id) : null, tot = q.totaisRede();
      var params = ui.tabela({ caption: 'Parâmetros da rede', estado: local.tab, porPagina: 10, linhas: db.select('parametros_rede'), unidade: 'parâmetros', vazio: { icone: 'tune', titulo: 'Sem parâmetros cadastrados' },
        colunas: [
          { chave: 'chave', rotulo: 'Parâmetro', ordenavel: false, render: function (p) { return h('span', { class: 'tbl-link' }, ROTULO_PARAM[p.chave] || p.chave); } },
          { chave: 'valor', rotulo: 'Valor', ordenavel: false, render: function (p) { return /^\d/.test(p.valor) ? h('span', { class: 'mono' }, p.valor) : p.valor; } },
          { chave: 'descricao', rotulo: 'Observação', ordenavel: false, classeTd: 'td-texto', render: function (p) { return h('span', { class: 'td-sec' }, p.descricao); } }
        ] });
      var perfis = db.select('perfis_acesso');
      return h('section', { class: 'view view-secretaria-configuracoes' },
        P.cabecalho({ eyebrow: S.eyebrow(ctx), titulo: 'Configurações da rede', sub: 'Identificação, parâmetros, perfis de acesso e preferências. Na demonstração, tudo aparece para consulta.' }),
        G.callout('info', 'lock', 'Somente consulta na demonstração', 'Nenhuma configuração é alterada: os controles ficam desabilitados e nada é salvo. Itens marcados "a validar" dependem de decisão da rede antes de virarem regra.'),
        h('div', { class: 'grade-2' },
          P.card('Identificação da rede', P.dl([
            ['Rede', rede ? rede.nome : null], ['Sigla', rede ? rede.sigla : null], ['Município', rede ? rede.municipio_ficticio + ' (fictício)' : null],
            ['Ano letivo', ano ? h('span', null, h('span', { class: 'mono' }, String(ano.ano)), ' · ', ui.selo('anoLetivo', ano.situacao, { sm: true })) : null],
            ['Calendário', ano ? h('span', { class: 'mono' }, D.fmtCurta(ano.inicio) + ' a ' + D.fmtCurta(ano.fim)) : null],
            ['Unidades', h('span', { class: 'mono' }, String(tot.escolas))]
          ]), { icone: 'account_balance', familia: 'c-rede', sub: 'Nome, município e marca são fictícios · nenhuma prefeitura real' }),
          P.card('Perfis de acesso', h('div', { class: 'lista-simples' }, perfis.map(function (p) {
            var e = ESCOPO[p.escopo] || [p.escopo, 'lock'];
            return h('div', { class: 'ag-item' }, ui.cti(ICONE_PERFIL[p.id] || 'badge', 'c-equipe', { tam: 'sm' }), h('span', { class: 'ag-corpo' }, h('span', { class: 'ag-titulo' }, p.nome), h('span', { class: 'ag-desc' }, p.descricao)), h('span', { class: 'ag-selos' }, ui.pill(e[0], { sm: true, icone: e[1] })));
          })), { icone: 'admin_panel_settings', familia: 'c-equipe', sub: 'Cada perfil vê só o que lhe cabe' })),
        P.card('Parâmetros da rede', params.el, { icone: 'tune', familia: 'c-rede', sub: 'Valores de referência da demonstração · a validar com a rede', semPadding: true, classe: 'card-tabela' }),
        P.card('Preferências', h('div', { class: 'cfg-lista' },
          O.preferencia('cfg-s-leitura', 'Confirmação de leitura em comunicados da rede', true, 'A rede vê a contagem; a lista nominal fica com a escola.'),
          O.preferencia('cfg-s-academy', 'BF&CO. Academy disponível para as unidades', true, 'Formação complementar em área separada; não altera notas, frequência nem histórico.'),
          O.preferencia('cfg-s-acomp', 'Família acompanha a Academy do estudante', true, 'Só com o vínculo autorizado.'),
          O.preferencia('cfg-s-chat', 'Conversa privada entre adultos e estudantes', false, 'Fora do produto: a comunicação é sempre por canal institucional com registro.'),
          O.preferencia('cfg-s-transp', 'Localização individual no transporte', false, 'Fora do produto: o transporte mostra rotas e horários em texto.')),
          { icone: 'toggle_on', familia: 'c-rede', sub: 'Ilustrativas · controles desabilitados na demonstração' }),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    },
    acoes: {}
  };
})(window.BFCO);
