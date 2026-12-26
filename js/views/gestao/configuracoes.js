/* js/views/gestao/configuracoes.js — G16 Configurações da escola (#/gestao/configuracoes; PLANO §3.4, §6 E9a): resumo
   do ano letivo, períodos, turnos, salas e parâmetros que a unidade herda da rede. Só leitura: os controles aparecem
   desabilitados com o rótulo "Demonstração" e o estado escrito (Ativado/Desativado). Nada é alterado. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, db = BFCO.db;
  var P = BFCO.views.comum.partes, G = BFCO.views.gestao.comum, O = BFCO.views.comum.oper;
  var ROTULO_PARAM = { frequencia_minima: 'Frequência mínima de referência', ano_letivo: 'Ano letivo', bimestres: 'Períodos avaliativos', publicacao_cardapio: 'Publicação do cardápio', prazo_documentos: 'Prazo para documentos', canal_familias: 'Canais com as famílias' };

  BFCO.views.gestao.configuracoes = {
    titulo: function () { return 'Configurações da escola'; },
    tabelas: ['escolas', 'salas', 'periodos'],
    render: function (ctx) {
      var local = ctx.local, escola = G.escolaAtual(ctx);
      local.tabSalas = local.tabSalas || {};
      var rede = q.rede(), ano = rede ? db.get('anos_letivos', rede.ano_letivo_atual_id) : null;
      var periodos = ano ? db.select('periodos', { ano_letivo_id: ano.id }, { ordenar: 'ordem' }) : [];
      var completa = q.escolasRede().filter(function (e) { return e.id === escola.id; })[0] || escola;
      var sl = q.salasDaEscola(escola.id), salas = sl.lista, salasCompletas = sl.completo;
      var cUnidade = P.card('Unidade', P.dl([
        ['Nome', escola.nome], ['Situação', ui.selo('escola', escola.situacao, { sm: true })], ['Zona', T.rotulo('zona', escola.zona)],
        ['Etapas', (completa.etapas_nomes || []).join(' · ')], ['Turnos', T.listaTurnos(escola.turnos)],
        ['Capacidade', h('span', { class: 'mono' }, T.numero(escola.capacidade) + ' estudantes')], ['Salas e espaços', h('span', null, h('span', { class: 'mono' }, String(sl.total)), salasCompletas ? h('span', { class: 'td-sec' }, ' · ' + sl.aula + ' salas de aula e ' + sl.outros + ' outros espaços') : null)],
        ['Direção', completa.direcao ? completa.direcao.nome : null]
      ]), { icone: 'school', familia: 'c-rede', sub: 'Cadastro mantido pela Secretaria de Educação' });
      var cAno = P.card('Ano letivo e períodos', h('div', { class: 'stack' },
        ano ? P.dl([['Ano letivo', h('span', { class: 'mono' }, String(ano.ano))], ['Início', h('span', { class: 'mono' }, D.fmtCurta(ano.inicio))], ['Término', h('span', { class: 'mono' }, D.fmtCurta(ano.fim))], ['Situação', ui.selo('anoLetivo', ano.situacao, { sm: true })]]) : null,
        periodos.length ? h('div', { class: 'lista-simples' }, periodos.map(function (p) {
          return h('div', { class: 'ag-item' }, h('span', { class: 'card-step' + (p.situacao === 'fechado' ? ' done' : (p.situacao === 'futuro' ? ' todo' : '')), 'aria-hidden': 'true' }, String(p.ordem)),
            h('span', { class: 'ag-corpo' }, h('span', { class: 'ag-titulo' }, p.nome), h('span', { class: 'ag-desc mono' }, D.fmtCurta(p.inicio) + ' a ' + D.fmtCurta(p.fim))),
            h('span', { class: 'ag-selos' }, ui.selo('periodo', p.situacao, { sm: true })));
        })) : P.vazio({ icone: 'calendar_month', titulo: 'Sem períodos cadastrados' })),
        { icone: 'calendar_month', familia: 'c-pedag', sub: 'Calendário definido pela rede · igual para todas as unidades' });
      var cSalas = P.card('Salas e espaços', salas.length ? h('div', { class: 'stack' },
        ui.tabela({ caption: 'Salas e espaços · ' + escola.nome_curto, estado: local.tabSalas, porPagina: 8, linhas: salas, unidade: 'espaços cadastrados', vazio: { icone: 'meeting_room', titulo: 'Sem salas cadastradas' }, colunas: [
          { chave: 'nome', rotulo: 'Espaço', render: function (s) { return h('span', { class: 'tbl-link' }, s.nome); } },
          { chave: 'tipo', rotulo: 'Tipo', valor: function (s) { return T.rotulo('tipoSala', s.tipo); }, render: function (s) { return T.rotulo('tipoSala', s.tipo); } },
          { chave: 'capacidade', rotulo: 'Capacidade', num: true, render: function (s) { return h('span', { class: 'mono' }, String(s.capacidade)); } }
        ] }).el,
        salasCompletas ? null : h('p', { class: 'small txt-3' }, 'Na demonstração, esta unidade tem ' + G.plural(salas.length, 'espaço detalhado', 'espaços detalhados') + ' de ' + sl.total + ' salas e espaços do cadastro da rede.'))
        : P.vazio({ icone: 'meeting_room', titulo: 'Salas sem detalhe nesta unidade', texto: 'A unidade tem ' + sl.total + ' salas e espaços no cadastro da rede. O detalhe por sala está disponível na E. M. Horizonte.' }),
        { icone: 'meeting_room', familia: 'c-oper', sub: 'Usados em turmas, horários e reservas' });
      var cParam = P.card('Parâmetros herdados da rede', h('div', { class: 'stack' },
        h('dl', { class: 'det-dl cfg-params' }, db.select('parametros_rede').map(function (p) { return [h('dt', null, ROTULO_PARAM[p.chave] || p.chave), h('dd', null, h('span', { class: /^\d/.test(p.valor) ? 'mono' : null }, p.valor), h('span', { class: 'td-sec cfg-desc' }, p.descricao))]; })),
        h('div', { class: 'cfg-lista' },
          O.preferencia('cfg-g-leitura', 'Pedir confirmação de leitura nos comunicados da unidade', true, 'Vale como padrão ao criar um comunicado.'),
          O.preferencia('cfg-g-cardapio', 'Publicar o cardápio às famílias', true, 'Depois da revisão da nutrição.'),
          O.preferencia('cfg-g-galeria', 'Galeria visível às famílias', false, 'Depende de autorização de uso de imagem (a validar).'))),
        { icone: 'tune', familia: 'c-equipe', sub: 'A Secretaria define; a escola consulta' });
      return h('section', { class: 'view view-gestao-configuracoes' }, P.cabecalho({ eyebrow: G.eyebrow(ctx), titulo: 'Configurações da escola', sub: 'Resumo do que organiza a rotina da unidade: ano letivo, períodos, turnos, salas e parâmetros da rede.' }),
        G.callout('info', 'lock', 'Somente consulta na demonstração', 'Nenhuma configuração é alterada aqui. Os controles aparecem desabilitados para mostrar o que a unidade poderá ajustar; valores marcados "a validar" dependem de decisão da rede.'),
        h('div', { class: 'grade-2' }, cUnidade, cAno, cSalas, cParam),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    },
    acoes: {}
  };
})(window.BFCO);
