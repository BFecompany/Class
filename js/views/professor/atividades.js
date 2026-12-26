/* js/views/professor/atividades.js — P4 "Atividades" (#/professor/atividades; PLANO §3.5, §4 item 2, §6 E3; CTX §2.3, §7):
   lista das atividades da turma em uso (situação e entregas) e a janela centralizada "Nova atividade" (560px).
   Regras: a disciplina só pode ser um componente oficial da turma escolhida (turma_disciplinas); validação simples com erro
   sob o campo (título e prazo obrigatórios, prazo ≥ hoje); publicar escreve em tabelas, nunca manda mensagem a outra view:
   atividades + eventos (prazo) + entregas pendentes + notificações aos responsáveis e estudantes da turma (PLANO §1.7).
   Toast "Atividade publicada na demonstração" com a ação "Ver como Família". Título digitado é guardado cru e só é exibido
   por textContent (K10). Um .btn-primary na página ("Nova atividade") e um na janela ("Publicar").
   E11b (CTX §22.7): seção "Versão adaptada" na janela. O professor escolhe UM estudante da turma com plano de apoio, marca
   as adaptações e escreve o texto adaptado; a linha vai para `adaptacoes`. Só esse estudante e a família dele veem a versão:
   os avisos da turma saem iguais para todos, e nada na lista de atividades marca que existe uma versão adaptada. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, P = BFCO.views.comum.partes, db = BFCO.db;
  var I = BFCO.views.comum.inclusao;
  var TIPOS = ['tarefa', 'trabalho', 'projeto', 'leitura', 'material_apoio'];
  var FILTROS = [{ chave: 'todas', rotulo: 'Todas' }, { chave: 'publicada', rotulo: 'Publicadas', icone: 'check_circle' }, { chave: 'agendada', rotulo: 'Agendadas', icone: 'schedule' }, { chave: 'rascunho', rotulo: 'Rascunhos', icone: 'edit' }];

  /* ---------- escrita: publicar / salvar rascunho (PLANO §1.7) ---------- */
  function publicarAtividade(d) {
    var turma = q.turma(d.turma_id), disciplina = db.get('disciplinas', d.disciplina_id);
    var agora = P.agora();
    var publicar = d.situacao === 'publicada';
    var atividade;
    db.lote(function () {
      atividade = db.insert('atividades', {
        turma_id: d.turma_id, disciplina_id: d.disciplina_id, profissional_id: d.profissional_id, tipo: d.tipo, titulo: d.titulo, descricao: d.descricao || '',
        publicada_em: publicar ? agora : null, prazo: d.prazo || null, situacao: d.situacao, anexo_ficticio: d.anexo_ficticio || null,
        visivel_familia: !!d.visivel_familia, visivel_estudante: !!d.visivel_estudante
      });
      // E11b: versão adaptada para um estudante com plano de apoio da própria turma. Nenhum aviso diferente é gerado.
      if (d.adaptada && d.adaptada.estudante_id && q.temPlanoDeApoio(d.adaptada.estudante_id) && (q.turmaDoEstudante(d.adaptada.estudante_id) || {}).id === d.turma_id) {
        db.insert('adaptacoes', { ref_tabela: 'atividades', ref_id: atividade.id, estudante_id: d.adaptada.estudante_id, tipos: d.adaptada.tipos || [], texto_adaptado: d.adaptada.texto });
      }
      if (!publicar) { return; }
      db.insert('eventos', { escopo: 'turma', escola_id: turma.escola_id, turma_id: turma.id, tipo: 'entrega', titulo: 'Entrega: ' + d.titulo, descricao: (disciplina ? disciplina.nome : '') + ' · ' + turma.nome, inicio: d.prazo + 'T23:59', fim: null, local: null, publico: 'todos', atividade_id: atividade.id });
      var tituloResp = 'Nova atividade de ' + (disciplina ? disciplina.nome : '') + ': ' + d.titulo + ' (prazo ' + D.fmtCurta(d.prazo) + ')';
      var tituloEst = d.titulo + ': prazo ' + D.fmtDiaSemanaCurto(d.prazo) + ', ' + D.fmtCurta(d.prazo);
      q.estudantesDaTurma(turma.id).forEach(function (est) {
        db.insert('entregas', { atividade_id: atividade.id, estudante_id: est.id, situacao: 'pendente', devolutiva: null, atualizada_em: null });
        if (d.visivel_estudante) { db.insert('notificacoes', { destinatario_tipo: 'estudante', destinatario_id: est.id, tipo: 'atividade', titulo: tituloEst, ref_tabela: 'atividades', ref_id: atividade.id, criada_em: agora, lida: false }); }
        if (d.visivel_familia) {
          q.responsaveisDoEstudante(est.id).forEach(function (r) {
            if (!r.vinculo.autorizado) { return; }
            db.insert('notificacoes', { destinatario_tipo: 'responsavel', destinatario_id: r.id, tipo: 'atividade', titulo: tituloResp, ref_tabela: 'atividades', ref_id: atividade.id, criada_em: agora, lida: false });
          });
        }
      });
    });
    return atividade;
  }

  /* ---------- janela "Nova atividade" ---------- */
  function abrirFormulario(abridor, ctx) {
    var ud = q.usuarioDemoAtual(), profId = ud ? ud.ref_id : 'prof-01';
    var turmas = q.turmasDoProfessor(profId);
    var turmaInicial = ctx.store.get('turmaId');
    var sujo = false;
    function marcar() { sujo = true; }

    var cTurma = ui.campo({ id: 'na-turma', rotulo: 'Turma', tipo: 'select', valor: turmaInicial, obrigatorio: true, opcoes: turmas.map(function (t) { return { valor: t.id, rotulo: t.nome + ' · ' + t.escola.nome_curto }; }), aoMudar: function () { marcar(); montarDisciplinas(); montarAdaptada(); } });
    var cDisc = ui.campo({ id: 'na-disciplina', rotulo: 'Componente curricular', tipo: 'select', obrigatorio: true, dica: 'Só os componentes oficiais da turma, já definidos pela rede.', opcoes: [], aoMudar: marcar });
    function montarDisciplinas() {
      var turmaId = cTurma.valor();
      var lista = q.disciplinasDoProfissionalNaTurma(turmaId, profId);
      if (!lista.length) { lista = q.disciplinasDaTurma(turmaId); }
      // mantém o componente já escolhido se ele também existir na nova turma; senão Matemática (fluxo da demonstração, CTX §2.3)
      var atual = cDisc.input.value || 'mat';
      var ids = lista.map(function (td) { return td.disciplina_id; });
      var escolhido = ids.indexOf(atual) >= 0 ? atual : (ids.indexOf('mat') >= 0 ? 'mat' : ids[0]);
      BFCO.dom.limpar(cDisc.input);
      lista.forEach(function (td) { cDisc.input.appendChild(h('option', { value: td.disciplina_id, selected: td.disciplina_id === escolhido }, td.disciplina.nome)); });
      cDisc.erro(null);
    }
    montarDisciplinas();
    var cTipo = ui.campo({ id: 'na-tipo', rotulo: 'Tipo', tipo: 'select', valor: 'tarefa', opcoes: TIPOS.map(function (t) { return { valor: t, rotulo: T.rotulo('tipoAtividade', t) }; }), aoMudar: marcar });
    var cTitulo = ui.campo({ id: 'na-titulo', rotulo: 'Título', obrigatorio: true, placeholder: 'Ex.: Problemas com frações', attrs: { maxlength: '90', autocomplete: 'off' }, aoMudar: function () { marcar(); if (cTitulo.valor().trim()) { cTitulo.erro(null); } } });
    var cDesc = ui.campo({ id: 'na-descricao', rotulo: 'Instruções', tipo: 'textarea', placeholder: 'O que o estudante deve fazer, como entregar e o que será observado.', attrs: { maxlength: '600' }, aoMudar: marcar });
    var cPrazo = ui.campo({ id: 'na-prazo', rotulo: 'Prazo de entrega', tipo: 'date', obrigatorio: true, valor: D.somarDias(D.HOJE, 7), attrs: { min: D.HOJE }, dica: 'Hoje na demonstração é ' + D.fmtCurta(D.HOJE) + '.', aoMudar: function () { marcar(); if (cPrazo.valor() >= D.HOJE) { cPrazo.erro(null); } } });
    var cAnexo = ui.campo({ id: 'na-anexo', rotulo: 'Anexo fictício', placeholder: 'Ex.: lista-exercicios.pdf', dica: 'Só o nome aparece na demonstração; nenhum arquivo é enviado.', attrs: { maxlength: '60', autocomplete: 'off' }, aoMudar: marcar });
    var chkFam = h('input', { type: 'checkbox', id: 'na-vis-familia', checked: true, onchange: marcar });
    var chkEst = h('input', { type: 'checkbox', id: 'na-vis-estudante', checked: true, onchange: marcar });
    var visib = h('div', { class: 'field' }, h('span', { class: 'field-label' }, 'Visibilidade'),
      h('div', { class: 'row' }, h('label', { class: 'check', for: 'na-vis-familia' }, chkFam, 'Família'), h('label', { class: 'check', for: 'na-vis-estudante' }, chkEst, 'Estudante')),
      h('span', { class: 'field-hint' }, 'A atividade aparece na agenda da família e no portal do estudante da turma.'));

    /* ---- E11b: versão adaptada (opcional) ---- */
    var cAdEst = ui.campo({ id: 'na-adapt-estudante', rotulo: 'Para quem', tipo: 'select', valor: '', opcoes: [], aoMudar: function () { marcar(); pintarAdaptada(); } });
    var chkTipos = {};
    var tiposEl = h('div', { class: 'adapt-tipos' }, I.TIPOS_ATIVIDADE.map(function (t) {
      chkTipos[t] = h('input', { type: 'checkbox', id: 'na-adapt-' + t, checked: t === 'pictogramas' || t === 'enunciado_audio', onchange: marcar });
      return h('label', { class: 'check', for: 'na-adapt-' + t }, chkTipos[t], T.rotulo('tipoAdaptacao', t));
    }));
    var cAdTexto = ui.campo({ id: 'na-adapt-texto', rotulo: 'Texto adaptado', tipo: 'textarea', placeholder: 'Uma instrução por frase. Ex.: Leia o problema. Desenhe as partes. Escreva a resposta.', dica: 'Frases curtas, uma por passo. Cada frase vira um passo com figura e pode ser ouvida.', attrs: { maxlength: '400' }, aoMudar: function () { marcar(); if (cAdTexto.valor().trim()) { cAdTexto.erro(null); } } });
    var adOrienta = h('div', { class: 'adapt-orienta' });
    var adDetalhe = h('div', { class: 'stack', hidden: true }, adOrienta, h('fieldset', { class: 'field adapt-fieldset' }, h('legend', { class: 'field-label' }, 'Adaptações'), tiposEl), cAdTexto.el,
      h('p', { class: 'small txt-3' }, 'Só o estudante escolhido e a família dele veem esta versão. Os colegas veem a atividade da turma, sem saber que existe outra.'));
    var adVazio = h('p', { class: 'small txt-3', hidden: true }, 'Nenhum estudante desta turma tem plano de apoio registrado.');
    var apoiosTurma = [];
    function montarAdaptada() {
      apoiosTurma = q.apoiosDaTurma(cTurma.valor());
      var atual = cAdEst.input.value;
      BFCO.dom.limpar(cAdEst.input);
      cAdEst.input.appendChild(h('option', { value: '' }, 'Sem versão adaptada'));
      apoiosTurma.forEach(function (a) { cAdEst.input.appendChild(h('option', { value: a.estudante.id, selected: a.estudante.id === atual }, a.estudante.nome)); });
      cAdEst.el.hidden = !apoiosTurma.length;
      adVazio.hidden = !!apoiosTurma.length;
      pintarAdaptada();
    }
    function pintarAdaptada() {
      var id = cAdEst.input.value, item = apoiosTurma.filter(function (a) { return a.estudante.id === id; })[0];
      adDetalhe.hidden = !item;
      BFCO.dom.limpar(adOrienta);
      if (item) { adOrienta.appendChild(h('span', { class: 'legenda' }, 'O que ajuda ' + item.estudante.nome)); adOrienta.appendChild(I.apoiosLista(item.apoios, 'O que ajuda ' + item.estudante.nome)); }
      else { cAdTexto.erro(null); }
    }
    var adaptada = h('section', { class: 'adapt-form', 'aria-labelledby': 'na-adapt-h' },
      h('div', { class: 'adapt-hd' }, ui.cti('tune', 'c-pedag', { tam: 'sm' }), h('div', { class: 'adapt-hd-txt' }, h('h3', { class: 'adapt-titulo', id: 'na-adapt-h' }, 'Versão adaptada'), h('span', { class: 'field-hint' }, 'Opcional. Para um estudante da turma com plano de apoio.'))),
      cAdEst.el, adVazio, adDetalhe);
    montarAdaptada();

    var form = h('form', { class: 'form-atividade stack', novalidate: true, onsubmit: function (ev) { ev.preventDefault(); publicar(); } },
      h('div', { class: 'callout info' }, ui.icone('info'), h('div', null, h('span', { class: 'callout-k' }, 'Atividade de um componente já previsto'), h('p', null, 'A publicação segue o planejamento da escola. A BF&CO. não cria disciplinas nem altera a grade oficial.'))),
      ui.campoLinha(cTurma, cDisc), cTipo.el, cTitulo.el, cDesc.el, ui.campoLinha(cPrazo, cAnexo), visib, adaptada,
      h('button', { type: 'submit', class: 'sr-only', tabindex: '-1', 'aria-hidden': 'true' }, 'Publicar'));

    var janela;
    function dados(situacao) {
      var adEst = cAdEst.input.value;
      return { turma_id: cTurma.valor(), disciplina_id: cDisc.valor(), profissional_id: profId, tipo: cTipo.valor(), titulo: cTitulo.valor().trim(), descricao: cDesc.valor().trim(), prazo: cPrazo.valor() || null, situacao: situacao, anexo_ficticio: cAnexo.valor().trim() || null, visivel_familia: chkFam.checked, visivel_estudante: chkEst.checked,
        adaptada: adEst ? { estudante_id: adEst, tipos: I.TIPOS_ATIVIDADE.filter(function (t) { return chkTipos[t].checked; }), texto: cAdTexto.valor().trim() } : null };
    }
    function validar(exigirPrazo) {
      var ok = true, primeiro = null;
      if (!cTitulo.valor().trim()) { cTitulo.erro('Informe o título da atividade.'); ok = false; primeiro = primeiro || cTitulo; } else { cTitulo.erro(null); }
      if (!cDisc.valor()) { cDisc.erro('Escolha um componente curricular da turma.'); ok = false; primeiro = primeiro || cDisc; } else { cDisc.erro(null); }
      if (exigirPrazo) {
        if (!cPrazo.valor()) { cPrazo.erro('Informe o prazo de entrega.'); ok = false; primeiro = primeiro || cPrazo; }
        else if (cPrazo.valor() < D.HOJE) { cPrazo.erro('O prazo precisa ser hoje (' + D.fmtCurta(D.HOJE) + ') ou uma data futura.'); ok = false; primeiro = primeiro || cPrazo; }
        else { cPrazo.erro(null); }
      }
      if (cAdEst.input.value && !cAdTexto.valor().trim()) { cAdTexto.erro('Escreva o texto adaptado ou escolha "Sem versão adaptada".'); ok = false; primeiro = primeiro || cAdTexto; } else { cAdTexto.erro(null); }
      if (primeiro) { primeiro.focar(); }
      return ok;
    }
    function publicar() {
      if (!validar(true)) { return; }
      var d = dados('publicada');
      var a = publicarAtividade(d);
      sujo = false;
      ctx.store.set('turmaId', d.turma_id);
      janela.fechar('acao'); BFCO.views.comum.oper.refoco('btn-nova-atividade');
      var familiaVe = d.visivel_familia && q.estudantesDaTurma(d.turma_id).some(function (e) { return e.id === 'est-001'; });
      // com versão adaptada, o atalho leva ao portal de quem a recebe (persona da demonstração: Estudante 02)
      if (d.adaptada) {
        var udAd = db.um('usuarios_demo', { perfil: 'estudante', ref_id: d.adaptada.estudante_id }), estAd = db.get('estudantes', d.adaptada.estudante_id);
        ui.toast(T.toasts.atividadeAdaptada, { icone: 'tune', acao: udAd && d.visivel_estudante ? { rotulo: 'Ver como ' + estAd.nome, href: '#/estudante/atividades/' + a.id + '?estudante=' + estAd.id } : null, duracao: 9000 });
        return a;
      }
      ui.toast(T.toasts.atividadePublicada, { icone: 'check_circle', acao: familiaVe ? { rotulo: 'Ver como Família', href: '#/familia/agenda?estudante=est-001' } : null, duracao: 9000 });
      return a;
    }
    function rascunho() {
      if (!validar(false)) { return; }
      publicarAtividade(dados('rascunho'));
      sujo = false;
      janela.fechar('acao'); BFCO.views.comum.oper.refoco('btn-nova-atividade');
      ui.toast(T.toasts.rascunhoSalvo, { icone: 'edit' });
    }
    janela = ui.janela.abrir({
      titulo: 'Nova atividade', subtitulo: 'Formulário centralizado · nada é enviado fora da demonstração', icone: 'assignment', familia: 'c-pedag', largura: 560,
      corpo: form, abridor: abridor, focoInicial: cTurma.input, sujo: function () { return sujo; },
      rodape: [
        h('button', { type: 'button', class: 'btn-secondary', onclick: function () { janela.fechar('cancelar'); } }, 'Cancelar'),
        h('button', { type: 'button', class: 'btn-secondary', onclick: rascunho }, ui.icone('edit'), 'Salvar rascunho'),
        h('button', { type: 'button', class: 'btn-primary', onclick: publicar }, ui.icone('publish'), 'Publicar')
      ]
    });
    return janela;
  }

  /* ---------- página ---------- */
  BFCO.views.professor.atividades = {
    titulo: function () { return 'Atividades'; },
    tabelas: ['atividades', 'entregas'],
    render: function (ctx) {
      var local = ctx.local;
      local.filtro = local.filtro || 'todas';
      local.busca = local.busca || '';
      local.tabela = local.tabela || {};
      var turmaId = ctx.store.get('turmaId'), turma = q.turma(turmaId);
      var ORDEM = { publicada: 0, agendada: 1, rascunho: 2 };
      // ordem padrão: publicadas (mais recentes primeiro), depois agendadas, depois rascunhos (correção pós-E3)
      var todas = q.atividadesTurma(turmaId).slice().sort(function (a, b) {
        var ra = ORDEM[a.situacao] === undefined ? 9 : ORDEM[a.situacao], rb = ORDEM[b.situacao] === undefined ? 9 : ORDEM[b.situacao];
        if (ra !== rb) { return ra - rb; }
        var pa = a.publicada_em || '', pb = b.publicada_em || '';
        if (pa !== pb) { return pa > pb ? -1 : 1; }
        return (a.prazo || '') > (b.prazo || '') ? -1 : 1;
      });
      var lista = todas.filter(function (a) { return (local.filtro === 'todas' || a.situacao === local.filtro) && (!local.busca || ui.filtros.casa(a.titulo + ' ' + (a.disciplina ? a.disciplina.nome : ''), local.busca)); });
      var contagens = { todas: todas.length };
      todas.forEach(function (a) { contagens[a.situacao] = (contagens[a.situacao] || 0) + 1; });

      var filtros = ui.filtros({
        busca: { valor: local.busca, placeholder: 'Buscar por título ou componente', rotulo: 'Buscar atividades', aoMudar: function (t) { local.busca = t; tabela.atualizar(filtrar()); } },
        chips: FILTROS.map(function (f) { return Object.assign({ contagem: contagens[f.chave] || 0 }, f); }), ativo: local.filtro, rotuloChips: 'Filtrar por situação',
        aoEscolher: function (c) { local.filtro = c; tabela.atualizar(filtrar()); }
      });
      function filtrar() { return todas.filter(function (a) { return (local.filtro === 'todas' || a.situacao === local.filtro) && (!local.busca || ui.filtros.casa(a.titulo + ' ' + (a.disciplina ? a.disciplina.nome : ''), local.busca)); }); }

      var tabela = ui.tabela({
        caption: 'Atividades de ' + (turma ? turma.nome : ''), estado: local.tabela, porPagina: 12, selo: true, unidade: 'atividades',
        linhas: lista, idLinha: function (a) { return a.id; }, aoClicarLinha: function (a) { BFCO.router.ir('#/professor/atividades/' + a.id); },
        vazio: { icone: 'assignment', titulo: 'Nenhuma atividade aqui', texto: local.busca || local.filtro !== 'todas' ? 'Ajuste a busca ou o filtro.' : 'Publique a primeira atividade da turma em "Nova atividade".' },
        colunas: [
          { chave: 'titulo', rotulo: 'Atividade', render: function (a) {
            var nova = a.publicada_em && D.soData(a.publicada_em) === D.HOJE;
            return h('div', { class: 'td-pessoa' }, ui.cti('assignment', 'c-pedag', { tam: 'sm' }), h('div', { style: { minWidth: '0' } }, h('a', { class: 'tbl-link', href: '#/professor/atividades/' + a.id }, a.titulo), h('div', { class: 'td-sec small' }, T.rotulo('tipoAtividade', a.tipo) + (a.anexo_ficticio ? ' · anexo fictício' : ''))), nova ? ui.pill('Hoje', { tom: 'info', icone: 'fiber_new', sm: true }) : null);
          } },
          { chave: 'disciplina', rotulo: 'Componente', valor: function (a) { return a.disciplina ? a.disciplina.nome : ''; }, render: function (a) { return a.disciplina ? a.disciplina.nome : ''; } },
          { chave: 'prazo', rotulo: 'Prazo', valor: function (a) { return a.prazo || ''; }, render: function (a) { return a.prazo ? h('span', { class: 'mono', title: D.fmt(a.prazo) }, D.relativo(a.prazo)) : h('span', { class: 'td-sec' }, '—'); } },
          { chave: 'situacao', rotulo: 'Situação', render: function (a) { return ui.selo('atividade', a.situacao, { sm: true }); } },
          { chave: 'entregas', rotulo: 'Entregas', ordenavel: false, render: function (a) {
            if (a.situacao !== 'publicada') { return h('span', { class: 'td-sec' }, '—'); }
            var feitas = (a.entregas.entregue || 0) + (a.entregas.devolvida || 0) + (a.entregas.em_revisao || 0);
            return h('div', { class: 'row', style: { gap: '8px', flexWrap: 'nowrap' } }, ui.trilho({ total: a.entregas.total, feitas: feitas, unidade: 'entregas recebidas', compacto: true, semTexto: true, rotulo: 'Entregas' }), h('span', { class: 'mono small' }, feitas + ' de ' + a.entregas.total));
          } },
          { chave: 'acoes', rotulo: 'Ações', sr: true, render: function (a) { return h('a', { class: 'btn-icon', href: '#/professor/atividades/' + a.id, 'aria-label': 'Abrir detalhe de ' + a.titulo }, ui.icone('open_in_new')); }, classeTd: 'td-acoes' }
        ]
      });

      return h('section', { class: 'view view-atividades' },
        P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def, turma ? turma.nome + ' · ' + turma.escola.nome_curto : ''), titulo: 'Atividades', sub: 'Tarefas, trabalhos, projetos e leituras dos componentes oficiais da turma em uso. Publicar faz a atividade aparecer na agenda da família e no portal do estudante.',
          direita: h('button', { type: 'button', class: 'btn-primary', id: 'btn-nova-atividade', 'data-acao': 'novaAtividade' }, ui.icone('add'), 'Nova atividade') }),
        h('div', { class: 'steps steps-ciclo', 'aria-label': 'Ciclo de uma atividade' },
          h('span', { class: 'step' }, h('span', { class: 'card-step' }, '1'), 'Rascunho'), h('span', { class: 'step cur' }, h('span', { class: 'card-step' }, '2'), 'Publicada'),
          h('span', { class: 'step' }, h('span', { class: 'card-step todo' }, '3'), 'Entregas'), h('span', { class: 'step' }, h('span', { class: 'card-step todo' }, '4'), 'Devolutiva')),
        filtros.el,
        tabela.el);
    },
    acoes: {
      novaAtividade: function (ev, el, ctx) { abrirFormulario(el, ctx); }
    }
  };
  BFCO.views.professor.publicarAtividade = publicarAtividade;
  BFCO.views.professor.abrirNovaAtividade = abrirFormulario;
})(window.BFCO);
