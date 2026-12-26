/* js/views/professor/materiais.js — P8 "Materiais" (#/professor/materiais; PLANO §3.5, §6 E9b; CTX §7): materiais de apoio
   da turma em uso (texto, PDF, vídeo, link autorizado) e a janela centralizada "Novo material" (560px). O componente só
   pode ser um componente oficial da turma. Publicar grava em `materiais` e avisa os estudantes da turma; o Estudante vê
   em Materiais (E7). Nenhum arquivo, vídeo ou endereço existe: o material é um registro ilustrativo. Título e descrição
   digitados só são exibidos por textContent (K10). Um .btn-primary na página e um na janela. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, db = BFCO.db;
  var P = BFCO.views.comum.partes, O = BFCO.views.comum.oper;
  var TIPOS = ['texto', 'pdf', 'video', 'link'];

  function publicarMaterial(d) {
    var m, agora = P.agora(), disc = db.get('disciplinas', d.disciplina_id);
    db.lote(function () {
      m = db.insert('materiais', { turma_id: d.turma_id, disciplina_id: d.disciplina_id, titulo: d.titulo, tipo: d.tipo, descricao: d.descricao || '', publicado_em: D.HOJE });
      q.estudantesDaTurma(d.turma_id).forEach(function (est) {
        db.insert('notificacoes', { destinatario_tipo: 'estudante', destinatario_id: est.id, tipo: 'atividade', titulo: 'Novo material de ' + (disc ? disc.nome : 'apoio') + ': ' + d.titulo, ref_tabela: 'materiais', ref_id: m.id, criada_em: agora, lida: false });
      });
    });
    return m;
  }

  function abrirFormulario(abridor, ctx) {
    var ud = q.usuarioDemoAtual(), profId = ud ? ud.ref_id : 'prof-01';
    var turmas = q.turmasDoProfessor(profId), sujo = false, janela;
    function marcar() { sujo = true; }
    var cTurma = ui.campo({ id: 'nm-turma', rotulo: 'Turma', tipo: 'select', valor: ctx.store.get('turmaId'), obrigatorio: true, opcoes: turmas.map(function (t) { return { valor: t.id, rotulo: t.nome + ' · ' + t.escola.nome_curto }; }), aoMudar: function () { marcar(); montarDisciplinas(); } });
    var cDisc = ui.campo({ id: 'nm-disciplina', rotulo: 'Componente curricular', tipo: 'select', obrigatorio: true, dica: 'Só os componentes oficiais da turma.', opcoes: [], aoMudar: marcar });
    function montarDisciplinas() {
      var lista = q.disciplinasDoProfissionalNaTurma(cTurma.valor(), profId);
      if (!lista.length) { lista = q.disciplinasDaTurma(cTurma.valor()); }
      var atual = cDisc.input.value, ids = lista.map(function (td) { return td.disciplina_id; });
      var escolhido = ids.indexOf(atual) >= 0 ? atual : ids[0];
      BFCO.dom.limpar(cDisc.input);
      lista.forEach(function (td) { cDisc.input.appendChild(h('option', { value: td.disciplina_id, selected: td.disciplina_id === escolhido }, td.disciplina.nome)); });
    }
    montarDisciplinas();
    var cTipo = ui.campo({ id: 'nm-tipo', rotulo: 'Tipo', tipo: 'select', valor: 'texto', opcoes: TIPOS.map(function (t) { return { valor: t, rotulo: T.rotulo('tipoMaterial', t) }; }), dica: 'Só o tipo é registrado: nenhum arquivo, vídeo ou endereço é enviado.', aoMudar: marcar });
    var cTitulo = ui.campo({ id: 'nm-titulo', rotulo: 'Título', obrigatorio: true, placeholder: 'Ex.: Resumo de frações equivalentes', attrs: { maxlength: '90', autocomplete: 'off' }, aoMudar: function () { marcar(); if (cTitulo.valor().trim()) { cTitulo.erro(null); } } });
    var cDesc = ui.campo({ id: 'nm-descricao', rotulo: 'Descrição', tipo: 'textarea', placeholder: 'Para que serve e como o estudante deve usar.', attrs: { maxlength: '300' }, aoMudar: marcar });

    function salvar() {
      if (!cTitulo.valor().trim()) { cTitulo.erro('Informe o título do material.'); cTitulo.focar(); return; }
      if (!cDisc.valor()) { cDisc.erro('Escolha um componente curricular da turma.'); cDisc.focar(); return; }
      var d = { turma_id: cTurma.valor(), disciplina_id: cDisc.valor(), tipo: cTipo.valor(), titulo: cTitulo.valor().trim(), descricao: cDesc.valor().trim() };
      publicarMaterial(d);
      sujo = false;
      ctx.store.set('turmaId', d.turma_id);
      janela.fechar('acao');
      ui.toast(T.toasts.materialPublicado, { icone: 'folder_open' });
      O.refoco('btn-novo-material');
    }
    var form = h('form', { class: 'stack', novalidate: true, onsubmit: function (ev) { ev.preventDefault(); salvar(); } },
      h('div', { class: 'callout info' }, ui.icone('info'), h('div', null, h('span', { class: 'callout-k' }, 'Material de um componente já previsto'), h('p', null, 'O material apoia as aulas do currículo oficial. Na demonstração ele é um registro ilustrativo, sem arquivo.'))),
      ui.campoLinha(cTurma, cDisc), cTipo.el, cTitulo.el, cDesc.el,
      h('button', { type: 'submit', class: 'sr-only', tabindex: '-1', 'aria-hidden': 'true' }, 'Publicar material'));
    janela = ui.janela.abrir({ titulo: 'Novo material', subtitulo: 'Formulário centralizado · nenhum arquivo é enviado', icone: 'folder_open', familia: 'c-pedag', largura: 560, corpo: form, abridor: abridor, focoInicial: cTurma.input, sujo: function () { return sujo; },
      rodape: [h('button', { type: 'button', class: 'btn-secondary', onclick: function () { janela.fechar('cancelar'); } }, 'Cancelar'), h('button', { type: 'button', class: 'btn-primary', onclick: salvar }, ui.icone('publish'), 'Publicar material')] });
    return janela;
  }

  BFCO.views.professor.materiais = {
    titulo: function () { return 'Materiais'; },
    tabelas: ['materiais'],
    render: function (ctx) {
      var local = ctx.local;
      local.filtro = local.filtro || 'todos';
      local.busca = local.busca || '';
      local.tabela = local.tabela || {};
      var turmaId = ctx.store.get('turmaId'), turma = q.turma(turmaId), todos = q.materiaisDaTurma(turmaId);
      function filtrar() { return todos.filter(function (m) { return (local.filtro === 'todos' || m.tipo === local.filtro) && (!local.busca || ui.filtros.casa(m.titulo + ' ' + (m.disciplina ? m.disciplina.nome : ''), local.busca)); }); }
      var tabela = ui.tabela({
        caption: 'Materiais de ' + (turma ? turma.nome : ''), estado: local.tabela, porPagina: 12, selo: true, unidade: 'materiais', linhas: filtrar(), idLinha: function (m) { return m.id; },
        vazio: { icone: 'folder_open', titulo: 'Nenhum material aqui', texto: local.busca || local.filtro !== 'todos' ? 'Ajuste a busca ou o filtro.' : 'Publique o primeiro material da turma em "Novo material".' },
        colunas: [
          { chave: 'titulo', rotulo: 'Material', classeTd: 'td-texto', render: function (m) {
            return h('div', { class: 'td-pessoa' }, ui.cti(P.iconeMaterial(m.tipo), 'c-pedag', { tam: 'sm' }), h('div', { style: { minWidth: '0' } }, h('span', { class: 'tbl-link' }, m.titulo), m.descricao ? h('div', { class: 'td-sec small' }, m.descricao) : null), m.publicado_em === D.HOJE ? ui.pill('Hoje', { tom: 'info', icone: 'fiber_new', sm: true }) : null);
          } },
          { chave: 'disciplina', rotulo: 'Componente', valor: function (m) { return m.disciplina ? m.disciplina.nome : ''; }, render: function (m) { return m.disciplina ? m.disciplina.nome : '—'; } },
          { chave: 'tipo', rotulo: 'Tipo', valor: function (m) { return T.rotulo('tipoMaterial', m.tipo); }, render: function (m) { return ui.pill(T.rotulo('tipoMaterial', m.tipo), { sm: true, icone: P.iconeMaterial(m.tipo) }); } },
          { chave: 'publicado_em', rotulo: 'Publicado em', valor: function (m) { return m.publicado_em; }, render: function (m) { return h('span', { class: 'mono' }, D.fmtCurta(m.publicado_em)); } }
        ]
      });
      var filtros = ui.filtros({
        busca: { valor: local.busca, placeholder: 'Buscar por título ou componente', rotulo: 'Buscar materiais', aoMudar: function (t) { local.busca = t; tabela.atualizar(filtrar()); } },
        chips: [{ chave: 'todos', rotulo: 'Todos', contagem: todos.length }].concat(TIPOS.map(function (t) { return { chave: t, rotulo: T.rotulo('tipoMaterial', t), icone: P.iconeMaterial(t), contagem: todos.filter(function (m) { return m.tipo === t; }).length }; })),
        ativo: local.filtro, rotuloChips: 'Filtrar por tipo', aoEscolher: function (c) { local.filtro = c; tabela.atualizar(filtrar()); }
      });
      return h('section', { class: 'view view-prof-materiais' },
        P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def, turma ? turma.nome + ' · ' + turma.escola.nome_curto : ''), titulo: 'Materiais', sub: 'Textos, PDFs, vídeos e links autorizados de apoio às aulas da turma em uso. O estudante vê em Materiais.',
          direita: h('button', { type: 'button', class: 'btn-primary', id: 'btn-novo-material', 'data-acao': 'novoMaterial', 'aria-haspopup': 'dialog' }, ui.icone('add'), 'Novo material') }),
        filtros.el,
        tabela.el,
        h('p', { class: 'legenda' }, 'Materiais ilustrativos: nenhum arquivo, vídeo ou endereço existe nesta demonstração.'));
    },
    acoes: { novoMaterial: function (ev, el, ctx) { abrirFormulario(el, ctx); } }
  };
  BFCO.views.professor.publicarMaterial = publicarMaterial;
})(window.BFCO);
