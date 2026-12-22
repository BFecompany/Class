/* js/views/familia/merenda.js — F7 "Merenda" (#/familia/merenda; PLANO §3.6, §4 G9 → F7; CTX §8, §10): cardápio do dia e
   da semana da escola do estudante selecionado. Só os dias publicados pela gestão mostram os itens; os demais aparecem
   como "Em revisão pela escola". Lê a mesma tabela `cardapios` que a Gestão publica (q.cardapioSemana): publicar um dia
   em Gestão › Merenda aparece aqui. Cardápio sempre marcado como ilustrativo. Só leitura. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, P = BFCO.views.comum.partes;

  function responsavelAtual() { var ud = q.usuarioDemoAtual(); return ud ? ud.ref_id : 'resp-001'; }
  function maiuscula(s) { return s.replace(/^./, function (c) { return c.toUpperCase(); }); }
  function dia(d, grande) {
    var publicado = d.situacao === 'publicado' && d.refeicoes.length;
    var selo = !d.letivo ? ui.pill(d.feriado ? 'Feriado' : 'Sem aula', { sm: true, icone: 'event_busy' })
      : (publicado ? ui.selo('cardapio', 'publicado', { sm: true }) : ui.pill('Em revisão pela escola', { sm: true, icone: 'pending', tom: 'warn' }));
    var corpo = !d.letivo ? h('p', { class: 'small txt-3' }, d.feriado || 'Não há aula neste dia.')
      : (publicado ? h('div', { class: 'stack mer-refs' }, d.refeicoes.map(function (r) { return h('div', { class: 'merenda-ref' }, h('span', { class: 'legenda' }, T.rotulo('refeicao', r.refeicao)), h('p', null, r.itens)); }))
        : h('p', { class: 'small txt-3' }, 'O cardápio deste dia aparece aqui quando a escola publicar.'));
    return h('section', { class: 'mer-dia' + (d.hoje ? ' is-hoje' : '') + (grande ? ' lg' : ''), 'aria-label': D.fmtExtensa(d.data) },
      h('div', { class: 'mer-dia-hd' },
        h('h3', { class: 'mer-dia-titulo' }, maiuscula(D.fmtDiaSemanaCurto(d.data)) + ' · ' + D.fmtDiaMes(d.data)),
        h('span', { class: 'row', style: { gap: '6px' } }, d.hoje ? ui.pill('Hoje', { tom: 'info', icone: 'today', sm: true }) : null, selo)),
      corpo);
  }

  BFCO.views.familia.merenda = {
    titulo: function () { return 'Merenda'; },
    descricao: 'Cardápio do dia e da semana da escola do estudante selecionado. Só os dias publicados pela gestão aparecem; publicar um dia em Gestão › Merenda atualiza esta tela.',
    tabelas: ['cardapios', 'matriculas'],
    render: function (ctx) {
      var local = ctx.local, respId = responsavelAtual(), estId = ctx.store.get('estudanteFamiliaId'), est = q.estudante(estId);
      local.modo = local.modo || 'hoje';
      if (!est || !q.vinculoAutorizado(respId, estId)) {
        return h('section', { class: 'view' }, P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def), titulo: 'Merenda' }), P.vazio({ icone: 'family_restroom', titulo: 'Nenhum estudante vinculado', texto: 'Escolha um estudante no topo da tela.' }));
      }
      var tb = q.turmaDoEstudante(estId), turma = tb ? q.turma(tb.id) : null;
      var semana = turma ? q.cardapioSemana(turma.escola_id) : [];
      var temCardapio = semana.some(function (d) { return d.refeicoes.length; });
      var publicados = semana.filter(function (d) { return d.situacao === 'publicado' && d.refeicoes.length; }).length;
      var letivos = semana.filter(function (d) { return d.letivo; }).length;

      var corpo = h('div', { class: 'view-corpo' });
      function desenhar() {
        var no;
        if (!temCardapio) {
          no = P.vazio({ icone: 'restaurant', titulo: 'Cardápio não cadastrado', texto: (turma ? turma.escola.nome_curto : 'A escola') + ' ainda não tem cardápio cadastrado nesta demonstração. Quando a escola publicar, ele aparece aqui.' });
        } else if (local.modo === 'hoje') {
          var hoje = semana.filter(function (d) { return d.hoje; })[0];
          no = hoje ? dia(hoje, true) : P.vazio({ icone: 'event_busy', titulo: 'Hoje não há aula' });
        } else {
          no = h('div', { class: 'mer-semana' }, semana.map(function (d) { return dia(d, false); }));
        }
        BFCO.dom.limpar(corpo).appendChild(no);
      }
      desenhar();
      var seg = ui.seg({ rotulo: 'Período', valor: local.modo, classe: 'seg-cheio', opcoes: [{ valor: 'hoje', rotulo: 'Hoje', icone: 'today' }, { valor: 'semana', rotulo: 'Semana', icone: 'date_range' }], aoTrocar: function (v) { local.modo = v; desenhar(); } });

      return h('section', { class: 'view view-fam-merenda' },
        P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def, est.nome + (turma ? ' · ' + turma.escola.nome_curto : '')), titulo: 'Merenda', sub: semana.length ? 'Semana de ' + D.fmtCurta(semana[0].data) + ' a ' + D.fmtCurta(semana[semana.length - 1].data) + (temCardapio ? ' · ' + publicados + ' de ' + letivos + ' dias publicados' : '') : null, direita: ui.pill(T.avisos.cardapio, { tom: 'nv', icone: 'restaurant', sm: true }) }),
        seg.el,
        corpo,
        h('div', { class: 'callout' }, ui.icone('info'), h('div', null, h('span', { class: 'callout-k' }, 'Quem define o cardápio'), h('p', null, 'A nutricionista da rede planeja e revisa; a escola publica. Restrições alimentares são tratadas diretamente com a escola, em registro restrito.'))),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios + ' · ' + T.avisos.cardapio));
    }
  };
})(window.BFCO);
