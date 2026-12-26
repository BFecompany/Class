/* js/views/gestao/merenda.js — G9 Merenda (#/gestao/merenda; PLANO §3.4, §6 E4; CTX §6): cardápio da semana por dia (lanche e
   almoço) com situação planejado/em revisão/publicado e publicação simulada (db.update em cardapios → a Família lê a mesma
   tabela por q.cardapioSemana), execução recente (refeições servidas e sobras), estoque com itens abaixo do mínimo e o número
   de restrições alimentares registradas (detalhe restrito). Cardápio sempre marcado como ilustrativo. Um .btn-primary
   ("Publicar dias em revisão"); ações por linha em .btn-secondary. Unidades sem dado nominal: .hint-card. Na Mirante há
   cardápio da unidade (seed-mirante.js) e nenhum registro de execução ou estoque: a tela mostra o cardápio e diz o que falta. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, P = BFCO.views.comum.partes, G = BFCO.views.gestao.comum, db = BFCO.db;

  function mudarSituacao(escolaId, datas, situacao) {
    db.lote(function () {
      datas.forEach(function (data) { db.select('cardapios', { escola_id: escolaId, data: data }).forEach(function (c) { db.update('cardapios', c.id, { situacao: situacao }); }); });
    });
  }
  // Estudante do Responsável 01 nesta unidade (Estudante 01 na Horizonte, Estudante EM 01 na Mirante), para o atalho "Ver como Família"
  function estudanteDaFamilia(escolaId) {
    var v = db.select('vinculos', { responsavel_id: 'resp-001' }).filter(function (x) { var m = db.um('matriculas', { estudante_id: x.estudante_id }), t = m ? db.get('turmas', m.turma_id) : null; return !!t && t.escola_id === escolaId; })[0];
    return v ? v.estudante_id : null;
  }
  function toastPublicado(n, escolaId) {
    var est = estudanteDaFamilia(escolaId);
    ui.toast(T.toasts.cardapioPublicado + (n > 1 ? ' (' + n + ' dias)' : ''), { icone: 'restaurant', acao: est ? { rotulo: 'Ver como Família', href: '#/familia/merenda?estudante=' + est } : null });
  }

  BFCO.views.gestao.merenda = {
    titulo: function () { return 'Merenda'; },
    tabelas: ['cardapios', 'execucao_merenda', 'estoque_itens'],
    render: function (ctx) {
      var local = ctx.local, escola = G.escolaAtual(ctx), nominal = G.temNominal(escola.id);
      local.semana = local.semana || 'atual'; local.tabCard = local.tabCard || {}; local.tabEst = local.tabEst || {};
      var cabecalho = P.cabecalho({ eyebrow: G.eyebrow(ctx), titulo: 'Merenda', sub: 'Cardápio da semana, execução das refeições e estoque. A nutricionista planeja e revisa; a gestão publica às famílias.', direita: ui.pill(T.avisos.cardapio, { tom: 'nv', icone: 'restaurant', sm: true }) });
      var soCardapio = !nominal && db.count('cardapios', { escola_id: escola.id }) > 0;
      if (!nominal && !soCardapio) {
        return h('section', { class: 'view view-gestao-merenda' }, cabecalho, G.hintNominal({ complemento: 'e não detalha cardápio, execução e estoque' }), h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
      }
      var dataRef = local.semana === 'anterior' ? D.somarDias(D.HOJE, -7) : D.HOJE;
      var semana = q.cardapioSemana(escola.id, dataRef).filter(function (d) { return d.letivo || d.refeicoes.length; });
      var emRevisao = semana.filter(function (d) { return d.situacao === 'revisao'; });
      var exec = q.execucaoMerenda(escola.id, 10), estoque = q.estoqueMerenda(escola.id), restricoes = q.restricoesAlimentaresDaEscola(escola.id);
      var seg = ui.seg({ sm: true, rotulo: 'Semana', valor: local.semana, opcoes: [{ valor: 'anterior', rotulo: 'Semana anterior' }, { valor: 'atual', rotulo: 'Semana atual' }], aoTrocar: function (v) { local.semana = v; BFCO.router.atualizar(); } });
      function refeicao(d, tipo) { var r = d.refeicoes.filter(function (x) { return x.refeicao === tipo; })[0]; return r ? r.itens : null; }
      var tabela = ui.tabela({ caption: 'Cardápio da semana · ' + escola.nome_curto, estado: local.tabCard, porPagina: 7, selo: true, unidade: 'dias', linhas: semana, idLinha: function (d) { return d.data; },
        rodapeExtra: h('span', { class: 'td-sec' }, T.avisos.cardapio + ' · publicar aqui atualiza a tela Merenda da Família'),
        colunas: [
          { chave: 'data', rotulo: 'Dia', ordenavel: false, render: function (d) { return h('span', null, h('span', { class: 'mono' }, D.fmtDiaSemanaCurto(d.data) + ' ' + D.fmtCurta(d.data)), d.hoje ? ui.pill('Hoje', { tom: 'info', icone: 'today', sm: true, classe: 'ml-6' }) : null, d.feriado ? h('span', { class: 'td-sec' }, ' · ' + d.feriado) : null); } },
          { chave: 'lanche', rotulo: 'Lanche', ordenavel: false, render: function (d) { var r = refeicao(d, 'lanche'); return r ? h('span', { class: 'card-itens' }, r) : h('span', { class: 'td-sec' }, d.letivo ? 'a planejar' : 'sem aula'); } },
          { chave: 'almoco', rotulo: 'Almoço', ordenavel: false, render: function (d) { var r = refeicao(d, 'almoco'); return r ? h('span', { class: 'card-itens' }, r) : h('span', { class: 'td-sec' }, d.letivo ? 'a planejar' : 'sem aula'); } },
          { chave: 'situacao', rotulo: 'Situação', ordenavel: false, render: function (d) { return d.refeicoes.length ? ui.selo('cardapio', d.situacao, { sm: true }) : (d.letivo ? ui.pill('Sem cardápio', { sm: true, icone: 'remove' }) : ui.pill('Sem aula', { sm: true, icone: 'event_busy' })); } },
          { chave: 'acoes', rotulo: 'Ações', sr: true, classeTd: 'td-acoes', render: function (d) {
            if (!d.refeicoes.length) { return null; }
            if (d.situacao === 'revisao') { return h('button', { type: 'button', class: 'btn-secondary btn-sm', 'aria-label': 'Publicar cardápio de ' + D.fmtCurta(d.data), onclick: function () { mudarSituacao(escola.id, [d.data], 'publicado'); toastPublicado(1, escola.id); } }, ui.icone('publish'), 'Publicar'); }
            if (d.situacao === 'planejado') { return h('button', { type: 'button', class: 'btn-secondary btn-sm', 'aria-label': 'Enviar para revisão o cardápio de ' + D.fmtCurta(d.data), onclick: function () { mudarSituacao(escola.id, [d.data], 'revisao'); ui.toast(T.toasts.cardapioRevisao, { icone: 'rate_review' }); } }, ui.icone('rate_review'), 'Enviar para revisão'); }
            return h('span', { class: 'td-sec' }, 'visível às famílias');
          } }
        ] });
      var ultima = exec.ultima;
      var grafico = exec.recentes.length ? ui.graficos.colunas({ dados: exec.recentes.map(function (e) { return { rotulo: D.fmtCurta(e.data).slice(0, 5), valor: e.refeicoes_servidas }; }), formato: function (v) { return T.numero(v); }, titulo: 'Refeições servidas por dia · últimos ' + exec.recentes.length + ' dias letivos', serieUnica: true, min: 300, semLegenda: true, nota: 'Média do mês: ' + T.numero(exec.mediaServidas) + ' refeições por dia.' }) : P.vazio({ icone: 'restaurant', titulo: 'Sem execução registrada' });
      var tabelaEst = ui.tabela({ caption: 'Estoque da cozinha', estado: local.tabEst, porPagina: 10, selo: true, unidade: 'itens', linhas: estoque.itens, colunas: [
        { chave: 'item', rotulo: 'Item', render: function (i) { return h('div', { class: 'td-pessoa' }, ui.cti('inventory_2', 'c-oper', { tam: 'sm' }), h('span', { class: 'tbl-link' }, i.item)); } },
        { chave: 'quantidade', rotulo: 'Em estoque', num: true, render: function (i) { return h('span', { class: 'mono' }, T.numero(i.quantidade) + ' ' + i.unidade); } },
        { chave: 'minimo', rotulo: 'Mínimo', num: true, render: function (i) { return h('span', { class: 'mono td-sec' }, T.numero(i.minimo) + ' ' + i.unidade); } },
        { chave: 'abaixo', rotulo: 'Situação', valor: function (i) { return i.abaixo ? 0 : 1; }, render: function (i) { return i.abaixo ? ui.pill('Repor', { tom: 'warn', icone: 'warning', sm: true }) : ui.pill('Adequado', { tom: 'ok', icone: 'check_circle', sm: true }); } }
      ] });
      var cCardapio = P.card('Cardápio da semana', h('div', { class: 'stack' },
          h('div', { class: 'row merenda-barra' }, seg.el, emRevisao.length ? h('button', { type: 'button', class: 'btn-primary', 'data-acao': 'publicarRevisao' }, ui.icone('publish'), 'Publicar dias em revisão (' + emRevisao.length + ')') : ui.pill('Nenhum dia aguardando publicação', { sm: true, icone: 'check_circle', tom: 'ok' })),
          emRevisao.length ? G.callout('warn', 'pending', G.plural(emRevisao.length, 'dia revisado pela nutrição aguarda publicação', 'dias revisados pela nutrição aguardam publicação'), 'Publicar torna o cardápio visível na tela Merenda da Família. Nenhuma mensagem é enviada fora da demonstração.') : null,
          tabela.el), { icone: 'restaurant_menu', familia: 'c-oper', sub: (local.semana === 'anterior' ? 'Semana anterior · ' : 'Semana atual · ') + D.fmtCurta(D.diasDaSemana(dataRef)[0]) + ' a ' + D.fmtCurta(D.diasDaSemana(dataRef)[4]) });
      if (soCardapio) {
        return h('section', { class: 'view view-gestao-merenda' }, cabecalho, cCardapio,
          G.callout('info', 'info', 'Execução e estoque não detalhados nesta unidade', 'Na demonstração, a ' + escola.nome_curto + ' tem o cardápio da unidade, o mesmo que a Família vê. O registro diário das refeições, o estoque da cozinha e a contagem de restrições alimentares estão carregados só para a E. M. Horizonte.'),
          h('p', { class: 'legenda' }, T.avisos.dadosFicticios + ' · ' + T.avisos.cardapio));
      }
      return h('section', { class: 'view view-gestao-merenda' }, cabecalho,
        h('div', { class: 'ind-band' },
          G.stat('restaurant', 'c-oper', 'Refeições no último dia letivo', ultima ? T.numero(ultima.refeicoes_servidas) : '—', ultima ? D.fmtDiaSemanaCurto(ultima.data) + ' ' + D.fmtCurta(ultima.data) : 'sem registro'),
          G.stat('trending_flat', 'c-oper', 'Média do mês', T.numero(exec.mediaServidas), 'por dia letivo · ' + exec.dias + ' dias registrados'),
          G.stat('delete_sweep', 'c-oper', 'Sobras médias', T.numero(exec.mediaSobras) + ' kg', 'por dia · indicador para ajuste do cardápio'),
          G.stat('inventory_2', 'c-oper', 'Itens abaixo do mínimo', T.numero(estoque.abaixo), estoque.abaixo ? estoque.itens.filter(function (i) { return i.abaixo; }).map(function (i) { return i.item; }).join(' · ') : 'Estoque adequado', { warn: estoque.abaixo > 0 })),
        cCardapio,
        h('div', { class: 'grade-2' },
          P.card('Execução das refeições', grafico, { icone: 'bar_chart', familia: 'c-oper', sub: 'Registro diário da cozinha · setembro' }),
          P.card('Estoque', tabelaEst.el, { icone: 'inventory_2', familia: 'c-oper', sub: 'Itens com mínimo definido pela nutrição', semPadding: true })),
        G.callout('warn', 'lock', G.plural(restricoes, 'estudante com restrição alimentar registrada', 'estudantes com restrição alimentar registrada'), 'O detalhe de cada restrição é restrito à nutrição e à equipe autorizada. A cozinha recebe a orientação pelo canal interno; nenhum nome aparece aqui.'),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios + ' · ' + T.avisos.cardapio));
    },
    acoes: {
      publicarRevisao: function (ev, el, ctx) {
        var escola = G.escolaAtual(ctx);
        var datas = {};
        db.select('cardapios', { escola_id: escola.id, situacao: 'revisao' }).forEach(function (c) { datas[c.data] = true; });
        var lista = Object.keys(datas);
        if (!lista.length) { return; }
        mudarSituacao(escola.id, lista, 'publicado');
        toastPublicado(lista.length, escola.id);
      },
      usarHorizonte: G.usarHorizonte
    }
  };
})(window.BFCO);
