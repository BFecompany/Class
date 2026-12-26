/* js/views/professor/avaliacoes.js — P7 "Avaliações e notas" (#/professor/avaliacoes; PLANO §3.5, §6 E9b; CTX §7):
   avaliações da turma em uso e a janela centralizada "Lançar notas" (720px), com uma nota por estudante (0 a 10) e a
   chave "Publicar à família e ao estudante". Salvar escreve em `notas` e em `avaliacoes.publicada_familia`; o boletim da
   Família (F6) e as avaliações do Estudante (E8) leem as mesmas tabelas e só mostram o que está publicado.
   Lista sempre em ordem alfabética: sem ranking, sem média da turma, sem comparação entre estudantes (CLAUDE.md regra 6).
   Nota digitada é convertida em número antes de gravar e nunca vira HTML (K10). Um .btn-primary só na janela.
   E11b: a adaptação indicada para a avaliação (tempo extra, ledor, enunciado em áudio) de quem tem plano de apoio na turma
   aparece SÓ dentro das janelas do professor ("Lançar notas" e "Preparar"), nunca na lista da página nem para a turma. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, db = BFCO.db;
  var P = BFCO.views.comum.partes, O = BFCO.views.comum.oper;
  var FILTROS = [{ chave: 'todas', rotulo: 'Todas' }, { chave: 'lancar', rotulo: 'A lançar', icone: 'edit' }, { chave: 'lancada', rotulo: 'Lançadas, não publicadas', icone: 'visibility_off' }, { chave: 'publicada', rotulo: 'Publicadas', icone: 'check_circle' }, { chave: 'agendada', rotulo: 'Agendadas', icone: 'schedule' }];
  var ESTADO = {
    agendada: ['Agendada', '', 'schedule'], lancar: ['A lançar', 'warn', 'edit'],
    lancada: ['Lançada, não publicada', 'info', 'visibility_off'], publicada: ['Publicada à família', 'ok', 'check_circle']
  };

  function estadoDe(a) {
    if (a.publicada_familia) { return 'publicada'; }
    if (!a.aplicada) { return 'agendada'; }
    return a.lancadas ? 'lancada' : 'lancar';
  }
  function seloEstado(a) { var e = ESTADO[estadoDe(a)]; return ui.pill(e[0], { tom: e[1], icone: e[2], sm: true }); }
  // "8,5" ou "8.5" → 8.5; vazio → null (sem nota); fora de 0–10 ou com mais de uma casa → NaN
  function lerNota(texto) {
    var s = String(texto || '').trim().replace(',', '.');
    if (!s) { return null; }
    if (!/^\d{1,2}(\.\d)?$/.test(s)) { return NaN; }
    var n = parseFloat(s);
    return n >= 0 && n <= 10 ? n : NaN;
  }

  /* ---------- escrita: notas + publicação (PLANO §1.7) ---------- */
  function salvarNotas(avaliacaoId, valores, publicar) {
    var a = db.get('avaliacoes', avaliacaoId), disc = db.get('disciplinas', a.disciplina_id);
    var passouAPublicar = publicar && !a.publicada_familia, agora = P.agora();
    db.lote(function () {
      q.notasDaAvaliacao(avaliacaoId).forEach(function (l) {
        var v = valores[l.estudante.id];
        if (v === null || v === undefined) { if (l.nota) { db.remove('notas', l.nota.id); } return; }
        if (l.nota) { if (l.nota.valor !== v) { db.update('notas', l.nota.id, { valor: v }); } }
        else { db.insert('notas', { avaliacao_id: avaliacaoId, estudante_id: l.estudante.id, valor: v, devolutiva: null }); }
        if (!passouAPublicar) { return; }
        var titulo = 'Nota publicada: ' + (disc ? disc.nome : 'avaliação') + ' · ' + D.fmtCurta(a.data);
        db.insert('notificacoes', { destinatario_tipo: 'estudante', destinatario_id: l.estudante.id, tipo: 'atividade', titulo: titulo, ref_tabela: 'avaliacoes', ref_id: a.id, criada_em: agora, lida: false });
        q.responsaveisDoEstudante(l.estudante.id).forEach(function (r) {
          if (!r.vinculo.autorizado) { return; }
          db.insert('notificacoes', { destinatario_tipo: 'responsavel', destinatario_id: r.id, tipo: 'atividade', titulo: titulo, ref_tabela: 'avaliacoes', ref_id: a.id, criada_em: agora, lida: false });
        });
      });
      if (a.publicada_familia !== !!publicar) { db.update('avaliacoes', a.id, { publicada_familia: !!publicar }); }
    });
    return { passouAPublicar: passouAPublicar, recolheu: !publicar && a.publicada_familia };
  }

  /* ---------- E11b: adaptação indicada na avaliação (só nas janelas do professor) ---------- */
  function salvarAdaptacoes(avaliacaoId, mapa) {
    db.lote(function () {
      Object.keys(mapa).forEach(function (estId) {
        var tipos = mapa[estId], atual = q.adaptacaoPara('avaliacoes', avaliacaoId, estId);
        if (!tipos.length) { if (atual) { db.remove('adaptacoes', atual.id); } return; }
        if (atual) { if ((atual.tipos || []).join(',') !== tipos.join(',')) { db.update('adaptacoes', atual.id, { tipos: tipos }); } }
        else if (q.temPlanoDeApoio(estId)) { db.insert('adaptacoes', { ref_tabela: 'avaliacoes', ref_id: avaliacaoId, estudante_id: estId, tipos: tipos, texto_adaptado: null }); }
      });
    });
  }
  // Uma linha por estudante da turma com plano de apoio, com as três adaptações de avaliação. Sem ninguém: não existe bloco.
  function blocoAdaptacao(a, marcar) {
    var I = BFCO.views.comum.inclusao, lista = q.apoiosDaTurma(a.turma_id), caixas = {};
    if (!lista.length) { return null; }
    var el = h('section', { class: 'adapt-form', 'aria-labelledby': 'ava-adapt-h' },
      h('div', { class: 'adapt-hd' }, ui.cti('tune', 'c-pedag', { tam: 'sm' }), h('div', { class: 'adapt-hd-txt' }, h('h3', { class: 'adapt-titulo', id: 'ava-adapt-h' }, 'Adaptação indicada'), h('span', { class: 'field-hint' }, 'Só você vê este bloco. Vale para esta avaliação e não muda a nota nem o conteúdo cobrado.'))),
      lista.map(function (item) {
        var atual = q.adaptacaoPara('avaliacoes', a.id, item.estudante.id), tipos = atual ? atual.tipos || [] : [];
        caixas[item.estudante.id] = {};
        return h('fieldset', { class: 'field adapt-fieldset' }, h('legend', { class: 'field-label' }, item.estudante.nome),
          h('div', { class: 'adapt-tipos' }, I.TIPOS_AVALIACAO.map(function (t) {
            var id = 'ava-adapt-' + item.estudante.id + '-' + t;
            var c = caixas[item.estudante.id][t] = h('input', { type: 'checkbox', id: id, checked: tipos.indexOf(t) >= 0, onchange: marcar });
            return h('label', { class: 'check', for: id }, c, T.rotulo('tipoAdaptacao', t));
          })));
      }));
    return { el: el, salvar: function () {
      var mapa = {};
      Object.keys(caixas).forEach(function (estId) { mapa[estId] = I.TIPOS_AVALIACAO.filter(function (t) { return caixas[estId][t].checked; }); });
      salvarAdaptacoes(a.id, mapa);
    } };
  }
  // Avaliação ainda não aplicada: a janela "Preparar" só traz os dados e a adaptação indicada
  function abrirPreparo(abridor, avaliacaoId) {
    var a = db.get('avaliacoes', avaliacaoId);
    if (!a) { return null; }
    var disc = db.get('disciplinas', a.disciplina_id), turma = q.turma(a.turma_id), sujo = false, janela;
    var bloco = blocoAdaptacao(a, function () { sujo = true; });
    function salvar() {
      if (bloco) { bloco.salvar(); }
      sujo = false;
      janela.fechar('acao');
      ui.toast(bloco ? 'Adaptação indicada salva na demonstração' : T.toasts.acaoSimulada, { icone: 'tune' });
      O.refoco('ava-prep-' + avaliacaoId);
    }
    var form = h('form', { class: 'stack', novalidate: true, onsubmit: function (ev) { ev.preventDefault(); salvar(); } },
      P.dl([['Componente', disc ? disc.nome : '—'], ['Aplicação em', h('span', { class: 'mono' }, D.fmt(a.data))], ['Bimestre', (db.get('periodos', a.periodo_id) || {}).nome || '—']]),
      bloco ? bloco.el : h('div', { class: 'callout' }, ui.icone('info'), h('div', null, h('span', { class: 'callout-k' }, 'Sem adaptação a indicar'), h('p', null, 'Nenhum estudante desta turma tem plano de apoio registrado.'))),
      h('p', { class: 'small txt-3' }, 'As notas são lançadas depois da aplicação.'),
      h('button', { type: 'submit', class: 'sr-only', tabindex: '-1', 'aria-hidden': 'true' }, 'Salvar'));
    janela = ui.janela.abrir({ titulo: 'Preparar avaliação', subtitulo: a.titulo + (turma ? ' · ' + turma.nome : ''), icone: 'grading', familia: 'c-pedag', largura: 560, corpo: form, abridor: abridor, sujo: function () { return sujo; },
      rodape: [h('button', { type: 'button', class: 'btn-secondary', onclick: function () { janela.fechar('cancelar'); } }, 'Cancelar'), h('button', { type: 'button', class: 'btn-primary', onclick: salvar }, ui.icone('save'), 'Salvar')] });
    return janela;
  }

  /* ---------- janela "Lançar notas" ---------- */
  function abrirNotas(abridor, avaliacaoId) {
    var a = db.get('avaliacoes', avaliacaoId);
    if (!a) { return null; }
    var disc = db.get('disciplinas', a.disciplina_id), turma = q.turma(a.turma_id), linhas = q.notasDaAvaliacao(avaliacaoId);
    var sujo = false, janela, campos = [];
    function marcar() { sujo = true; }

    var erroGeral = h('p', { class: 'field-error', id: 'nt-erro', role: 'alert', hidden: true }, ui.icone('error'), h('span', { class: 'field-error-txt' }));
    function erro(texto) { erroGeral.hidden = !texto; erroGeral.querySelector('.field-error-txt').textContent = texto || ''; }

    var lista = h('ol', { class: 'notas-lista', 'aria-label': 'Notas por estudante, em ordem alfabética' }, linhas.map(function (l) {
      var id = 'nt-' + l.estudante.id;
      var input = h('input', { type: 'text', class: 'input-field mono nota-input', id: id, inputmode: 'decimal', autocomplete: 'off', maxlength: '4', placeholder: '—', 'aria-label': 'Nota de ' + l.estudante.nome + ', de 0 a 10',
        oninput: function () { marcar(); if (!isNaN(lerNota(input.value))) { input.removeAttribute('aria-invalid'); item.classList.remove('is-invalid'); } } });
      if (l.nota) { input.value = T.numero(l.nota.valor); }
      var item = h('li', { class: 'nota-linha field' },
        h('label', { class: 'nota-est', for: id }, ui.avatar(ui.iniciais(l.estudante.nome), { tam: 'sm' }), h('span', { class: 'nota-nome' }, l.estudante.nome)),
        input);
      campos.push({ estudante: l.estudante, input: input, item: item });
      return item;
    }));

    var chk = h('input', { type: 'checkbox', id: 'nt-publicar', checked: !!a.publicada_familia, onchange: function () { marcar(); estado.textContent = chk.checked ? 'Publicada' : 'Não publicada'; } });
    var estado = h('span', { class: 'cfg-estado' }, a.publicada_familia ? 'Publicada' : 'Não publicada');
    var publicar = h('div', { class: 'cfg-linha nota-publicar' },
      h('div', { class: 'cfg-txt' }, h('label', { class: 'cfg-rotulo', for: 'nt-publicar' }, 'Publicar à família e ao estudante'),
        h('span', { class: 'field-hint' }, 'Publicada, a nota aparece no boletim da família e nas avaliações do estudante. Cada um vê só a própria nota.')),
      h('div', { class: 'cfg-ctl' }, estado, h('span', { class: 'tgl' }, chk, h('span', { class: 'tgl-track' }), h('span', { class: 'tgl-thumb' }))));

    var blocoAd = blocoAdaptacao(a, marcar);

    function salvar() {
      var valores = {}, primeiro = null, preenchidas = 0;
      campos.forEach(function (c) {
        var v = lerNota(c.input.value), ruim = v !== null && isNaN(v);
        c.item.classList.toggle('is-invalid', ruim);
        if (ruim) { c.input.setAttribute('aria-invalid', 'true'); primeiro = primeiro || c.input; return; }
        c.input.removeAttribute('aria-invalid');
        valores[c.estudante.id] = v;
        if (v !== null) { preenchidas++; }
      });
      if (primeiro) { erro('Use notas de 0 a 10, com até uma casa decimal (ex.: 7,5). Corrija os campos marcados.'); primeiro.focus(); return; }
      if (chk.checked && !preenchidas) { erro('Lance pelo menos uma nota antes de publicar.'); campos[0] && campos[0].input.focus(); return; }
      erro(null);
      var r = salvarNotas(avaliacaoId, valores, chk.checked);
      if (blocoAd) { blocoAd.salvar(); }
      sujo = false;
      janela.fechar('acao');
      var familiaVe = chk.checked && valores['est-001'] !== undefined && valores['est-001'] !== null;
      ui.toast(r.passouAPublicar ? T.toasts.notasPublicadas : (r.recolheu ? T.toasts.notasRecolhidas : T.toasts.notasSalvas),
        { icone: 'grading', acao: familiaVe ? { rotulo: 'Ver como Família', href: '#/familia/boletim?estudante=est-001' } : null, duracao: familiaVe ? 9000 : undefined });
      O.refoco('ava-notas-' + avaliacaoId);
    }

    var form = h('form', { class: 'stack', novalidate: true, onsubmit: function (ev) { ev.preventDefault(); salvar(); } },
      h('div', { class: 'callout info' }, ui.icone('info'), h('div', null, h('span', { class: 'callout-k' }, 'Notas do currículo oficial'),
        h('p', null, 'Escala de 0 a 10. Deixe em branco quem ainda não tem nota. A lista está em ordem alfabética: não há ranking nem média da turma.'))),
      P.dl([['Componente', disc ? disc.nome : '—'], ['Aplicada em', h('span', { class: 'mono' }, D.fmt(a.data))], ['Bimestre', (db.get('periodos', a.periodo_id) || {}).nome || '—']]),
      erroGeral, lista, blocoAd ? blocoAd.el : null, publicar,
      h('button', { type: 'submit', class: 'sr-only', tabindex: '-1', 'aria-hidden': 'true' }, 'Salvar notas'));

    janela = ui.janela.abrir({
      titulo: 'Lançar notas', subtitulo: a.titulo + (turma ? ' · ' + turma.nome : ''), icone: 'grading', familia: 'c-pedag', largura: 720,
      corpo: form, abridor: abridor, focoInicial: campos[0] ? campos[0].input : null, sujo: function () { return sujo; },
      rodape: [
        h('button', { type: 'button', class: 'btn-secondary', onclick: function () { janela.fechar('cancelar'); } }, 'Cancelar'),
        h('button', { type: 'button', class: 'btn-primary', onclick: salvar }, ui.icone('save'), 'Salvar notas')
      ]
    });
    return janela;
  }

  /* ---------- página ---------- */
  BFCO.views.professor.avaliacoes = {
    titulo: function () { return 'Avaliações e notas'; },
    tabelas: ['avaliacoes', 'notas'],   // adaptacoes fica de fora de propósito: a página não mostra nada sobre adaptação
    render: function (ctx) {
      var local = ctx.local;
      local.filtro = local.filtro || 'todas';
      local.tabela = local.tabela || {};
      var ud = q.usuarioDemoAtual(), profId = ud ? ud.ref_id : 'prof-01';
      var turmaId = ctx.store.get('turmaId'), turma = q.turma(turmaId);
      // só os componentes que o professor leciona na turma (a nota é de quem dá a aula)
      var meus = q.disciplinasDoProfissionalNaTurma(turmaId, profId).map(function (td) { return td.disciplina_id; });
      var todas = q.avaliacoesDaTurma(turmaId).filter(function (a) { return !meus.length || meus.indexOf(a.disciplina_id) >= 0; });
      var contagens = { todas: todas.length };
      todas.forEach(function (a) { var e = estadoDe(a); contagens[e] = (contagens[e] || 0) + 1; });
      function filtrar() { return todas.filter(function (a) { return local.filtro === 'todas' || estadoDe(a) === local.filtro; }); }

      var tabela = ui.tabela({
        caption: 'Avaliações de ' + (turma ? turma.nome : ''), estado: local.tabela, porPagina: 12, selo: true, unidade: 'avaliações',
        linhas: filtrar(), idLinha: function (a) { return a.id; },
        vazio: { icone: 'grading', titulo: 'Nenhuma avaliação aqui', texto: local.filtro !== 'todas' ? 'Troque o filtro para ver as outras avaliações.' : 'Esta turma não tem avaliações cadastradas na demonstração.' },
        colunas: [
          { chave: 'titulo', rotulo: 'Avaliação', render: function (a) { return h('div', { class: 'td-pessoa' }, ui.cti('grading', 'c-pedag', { tam: 'sm' }), h('div', { style: { minWidth: '0' } }, h('span', { class: 'tbl-link' }, a.titulo), h('div', { class: 'td-sec small' }, a.disciplina ? a.disciplina.nome : ''))); } },
          { chave: 'data', rotulo: 'Data', valor: function (a) { return a.data; }, render: function (a) { return h('span', { class: 'mono' }, D.fmtCurta(a.data)); } },
          { chave: 'periodo', rotulo: 'Bimestre', valor: function (a) { return a.periodo ? a.periodo.ordem : 0; }, render: function (a) { return a.periodo ? a.periodo.nome : '—'; } },
          { chave: 'notas', rotulo: 'Notas lançadas', ordenavel: false, render: function (a) {
            if (!a.aplicada) { return h('span', { class: 'td-sec' }, '—'); }
            return h('div', { class: 'row', style: { gap: '8px', flexWrap: 'nowrap' } }, ui.trilho({ total: a.estudantes, feitas: a.lancadas, unidade: 'notas lançadas', compacto: true, semTexto: true, rotulo: 'Notas' }), h('span', { class: 'mono small' }, a.lancadas + ' de ' + a.estudantes));
          } },
          { chave: 'situacao', rotulo: 'Situação', valor: function (a) { return estadoDe(a); }, render: seloEstado },
          { chave: 'acoes', rotulo: 'Ações', sr: true, classeTd: 'td-acoes', render: function (a) {
            if (!a.aplicada) { return h('button', { type: 'button', class: 'btn-secondary btn-sm', id: 'ava-prep-' + a.id, 'aria-haspopup': 'dialog', 'aria-label': 'Preparar ' + a.titulo + ', aplicação em ' + D.fmtCurta(a.data), onclick: function (ev) { abrirPreparo(ev.currentTarget, a.id); } }, ui.icone('edit_calendar'), 'Preparar'); }
            return h('button', { type: 'button', class: 'btn-secondary btn-sm', id: 'ava-notas-' + a.id, 'aria-haspopup': 'dialog', 'aria-label': (a.lancadas ? 'Editar notas de ' : 'Lançar notas de ') + a.titulo, onclick: function (ev) { abrirNotas(ev.currentTarget, a.id); } }, ui.icone(a.lancadas ? 'edit' : 'grading'), a.lancadas ? 'Editar notas' : 'Lançar notas');
          } }
        ]
      });
      var filtros = ui.filtros({
        chips: FILTROS.map(function (f) { return Object.assign({ contagem: contagens[f.chave] || 0 }, f); }), ativo: local.filtro, rotuloChips: 'Filtrar por situação',
        aoEscolher: function (c) { local.filtro = c; tabela.atualizar(filtrar()); }
      });

      return h('section', { class: 'view view-prof-avaliacoes' },
        P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def, turma ? turma.nome + ' · ' + turma.escola.nome_curto : ''), titulo: 'Avaliações e notas', sub: 'Avaliações dos seus componentes na turma em uso. Lance as notas depois da aplicação e publique quando estiverem prontas para a família e o estudante.' }),
        filtros.el,
        tabela.el,
        h('div', { class: 'callout' }, ui.icone('lock'), h('div', null, h('span', { class: 'callout-k' }, 'O que a família vê'),
          h('p', null, 'Só as notas publicadas, e só as do próprio estudante. A BF&CO. Academy é formação complementar e não entra nestas notas.'))));
    }
  };
  BFCO.views.professor.salvarNotas = salvarNotas;
  BFCO.views.professor.salvarAdaptacoes = salvarAdaptacoes;
})(window.BFCO);
