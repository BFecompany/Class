/* js/views/estudante/materiais.js — E7 "Materiais e biblioteca" (#/estudante/materiais; PLANO §3.7, §6 E9b; CTX §9):
   materiais de apoio que os professores publicaram para a turma (mesma tabela `materiais` do Professor › Materiais) e o
   acervo da biblioteca da escola. Filtro por componente curricular. Só leitura: nenhum arquivo, vídeo ou endereço existe
   na demonstração, e nada abre fora dela. A BF&CO. Academy fica em área separada e não aparece aqui. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, P = BFCO.views.comum.partes;

  BFCO.views.estudante.materiais = {
    titulo: function () { return 'Materiais'; },
    descricao: 'Materiais de apoio publicados pelos professores da turma e acervo da biblioteca da escola. Só leitura; nenhum arquivo existe na demonstração.',
    tabelas: ['materiais', 'biblioteca_itens'],
    render: function (ctx) {
      var local = ctx.local;
      local.modo = local.modo || 'turma';
      local.disc = local.disc || 'todos';
      var ud = q.usuarioDemoAtual(), estId = ud ? ud.ref_id : ctx.store.get('personaEstudante');
      var kids = P.eKids(estId), tb = q.turmaDoEstudante(estId), turma = tb ? q.turma(tb.id) : null;
      var materiais = turma ? q.materiaisDaTurma(turma.id) : [], biblioteca = turma ? q.bibliotecaDaEscola(turma.escola_id) : [];
      var discs = [];
      materiais.forEach(function (m) { if (m.disciplina && !discs.some(function (d) { return d.id === m.disciplina.id; })) { discs.push(m.disciplina); } });
      discs.sort(function (a, b) { return a.nome < b.nome ? -1 : 1; });
      if (local.disc !== 'todos' && !discs.some(function (d) { return d.id === local.disc; })) { local.disc = 'todos'; }

      var corpo = h('div', { class: 'view-corpo', 'aria-live': 'polite' });
      var filtros = ui.filtros({ chips: [{ chave: 'todos', rotulo: 'Todos', contagem: materiais.length }].concat(discs.map(function (d) { return { chave: d.id, rotulo: d.nome, contagem: materiais.filter(function (m) { return m.disciplina_id === d.id; }).length }; })),
        ativo: local.disc, rotuloChips: 'Filtrar por componente curricular', aoEscolher: function (c) { local.disc = c; desenhar(); } });
      function cartao(icone, familia, titulo, meta, selos, descricao) {
        return h('div', { class: 'atv-card' + (kids ? ' lg' : ''), role: 'listitem' }, ui.cti(icone, familia, { tam: 'sm' }),
          h('span', { class: 'atv-corpo' }, h('span', { class: 'atv-titulo' }, titulo), h('span', { class: 'atv-meta' }, meta), descricao ? h('span', { class: 'atv-desc' }, descricao) : null),
          h('span', { class: 'atv-selos' }, selos));
      }
      function desenhar() {
        var no;
        if (local.modo === 'biblioteca') {
          no = biblioteca.length ? h('div', { class: 'atv-lista', role: 'list', 'aria-label': 'Acervo da biblioteca' }, biblioteca.map(function (b) {
            return cartao(b.tipo === 'digital' ? 'devices' : 'menu_book', 'c-equipe', b.titulo, T.rotulo('tipoBiblioteca', b.tipo) + ' · acervo ilustrativo',
              b.disponivel ? ui.pill('Disponível', { tom: 'ok', icone: 'check_circle', sm: true }) : ui.pill('Emprestado', { icone: 'schedule', sm: true }));
          })) : P.vazio({ icone: 'local_library', titulo: 'Acervo não cadastrado', texto: (turma ? turma.escola.nome_curto : 'A escola') + ' não tem acervo de biblioteca nesta demonstração.' });
        } else {
          var lista = materiais.filter(function (m) { return local.disc === 'todos' || m.disciplina_id === local.disc; });
          no = h('div', { class: 'stack' }, discs.length > 1 ? filtros.el : null,
            lista.length ? h('div', { class: 'atv-lista', role: 'list', 'aria-label': 'Materiais da turma' }, lista.map(function (m) {
              return cartao(P.iconeMaterial(m.tipo), 'c-pedag', m.titulo, (m.disciplina ? m.disciplina.nome + ' · ' : '') + 'publicado em ' + D.fmtCurta(m.publicado_em),
                [m.publicado_em === D.HOJE ? ui.pill('Novo', { tom: 'info', icone: 'fiber_new', sm: true }) : null, ui.pill(T.rotulo('tipoMaterial', m.tipo), { sm: true, icone: P.iconeMaterial(m.tipo) })], kids ? null : m.descricao);
            })) : P.vazio({ icone: 'folder_open', titulo: 'Nenhum material ainda', texto: 'Quando um professor publicar um material para a sua turma, ele aparece aqui.' }));
        }
        BFCO.dom.limpar(corpo).appendChild(no);
      }
      desenhar();
      var seg = ui.seg({ rotulo: 'O que mostrar', valor: local.modo, classe: 'seg-cheio', opcoes: [{ valor: 'turma', rotulo: 'Da turma', icone: 'folder_open' }, { valor: 'biblioteca', rotulo: 'Biblioteca', icone: 'local_library' }], aoTrocar: function (v) { local.modo = v; desenhar(); } });

      return h('section', { class: 'view view-est-materiais' + (kids ? ' is-kids' : '') },
        P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def, turma ? turma.nome : ''), titulo: 'Materiais', sub: kids ? 'O que os professores separaram para você.' : 'Materiais de apoio da sua turma e o acervo da biblioteca da escola.' }),
        seg.el,
        corpo,
        h('p', { class: 'legenda' }, 'Materiais ilustrativos: nenhum arquivo, vídeo ou endereço existe nesta demonstração.'));
    }
  };
})(window.BFCO);
