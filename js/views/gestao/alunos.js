/* js/views/gestao/alunos.js — G2 Alunos (#/gestao/alunos; PLANO §3.4, §6 E4; DS §10.4): busca por nome ou código, filtro por
   turma (select) e situação (chips com contagem), tabela paginada (25 por página, ordem alfabética; nunca por desempenho) e a
   janela centralizada "Novo aluno" (560px) com validação e cadastro simulado: grava em estudantes/matriculas/responsaveis/
   vinculos até "Reiniciar demonstração". A Horizonte tem lista nominal completa; a Mirante mostra a turma de amostra (31
   estudantes) com o aviso de amostra e os totais agregados da unidade, sem cadastro; nas demais unidades, o .hint-card.
   Parâmetro ?t=<turma> pré-filtra a turma (não usa ?turma=, que o roteador reserva para o Professor). */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, P = BFCO.views.comum.partes, G = BFCO.views.gestao.comum, db = BFCO.db;
  var SITUACOES = [{ chave: 'todas', rotulo: 'Todas' }, { chave: 'ativa', rotulo: 'Matrícula ativa', icone: 'check_circle' }, { chave: 'apoio', rotulo: 'Com apoio registrado', icone: 'lock' }, { chave: 'baixa', rotulo: 'Frequência abaixo de 75%', icone: 'warning' }, { chave: 'novos', rotulo: 'Cadastrados na demonstração', icone: 'fiber_new' }];

  /* ---------- escrita: cadastro simulado ---------- */
  function cadastrar(d, escola) {
    var n = q.estudantesDaEscola(escola.id).length + 1, codigo = escola.id.toUpperCase() + '-2026-' + ('0000' + n).slice(-4);
    var est;
    db.lote(function () {
      est = db.insert('estudantes', { nome: d.nome, data_nascimento: d.nascimento, codigo_matricula: codigo, necessita_apoio: false, cadastrado_na_demo: true });
      db.insert('matriculas', { estudante_id: est.id, turma_id: d.turma_id, ano_letivo_id: 'al-2026', situacao: 'ativa', data: D.HOJE });
      var resp = db.insert('responsaveis', { nome: d.responsavel, prefere_canal: 'app' });
      db.insert('vinculos', { responsavel_id: resp.id, estudante_id: est.id, parentesco: d.parentesco, autorizado: true, pode_ver_academy: false });
    });
    return est;
  }

  /* ---------- janela "Novo aluno" ---------- */
  function abrirNovo(abridor, ctx) {
    var escola = G.escolaAtual(ctx), turmas = q.turmasDaEscola(escola.id);
    var sujo = false;
    function marcar() { sujo = true; }
    var cNome = ui.campo({ id: 'na-nome', rotulo: 'Nome do estudante (pseudônimo)', obrigatorio: true, placeholder: 'Ex.: Estudante 429', dica: 'Use um nome fictício. Nada digitado aqui sai desta demonstração.', attrs: { maxlength: '60', autocomplete: 'off' }, aoMudar: function () { marcar(); if (cNome.valor().trim().length >= 3) { cNome.erro(null); } } });
    var cNasc = ui.campo({ id: 'na-nasc', rotulo: 'Data de nascimento', tipo: 'date', obrigatorio: true, attrs: { min: '2005-01-01', max: '2021-12-31' }, aoMudar: function () { marcar(); cNasc.erro(null); } });
    var cTurma = ui.campo({ id: 'na-turma', rotulo: 'Turma', tipo: 'select', obrigatorio: true, valor: ctx.local.turma && ctx.local.turma !== 'todas' ? ctx.local.turma : null,
      opcoes: turmas.map(function (t) { return { valor: t.id, rotulo: t.nome + ' · ' + T.rotulo('turno', t.turno) + ' · ' + t.estudantes + ' de ' + t.capacidade + ' vagas' }; }), dica: 'A grade e a capacidade de cada turma são definidas pela escola.', aoMudar: function () { marcar(); cTurma.erro(null); } });
    var cResp = ui.campo({ id: 'na-resp', rotulo: 'Responsável (pseudônimo)', obrigatorio: true, placeholder: 'Ex.: Responsável 429', attrs: { maxlength: '60', autocomplete: 'off' }, aoMudar: function () { marcar(); if (cResp.valor().trim().length >= 3) { cResp.erro(null); } } });
    var cPar = ui.campo({ id: 'na-par', rotulo: 'Parentesco', tipo: 'select', valor: 'responsavel_legal', opcoes: ['mae', 'pai', 'responsavel_legal'].map(function (p) { return { valor: p, rotulo: T.rotulo('parentesco', p) }; }), aoMudar: marcar });
    var form = h('form', { class: 'form-aluno stack', novalidate: true, onsubmit: function (ev) { ev.preventDefault(); salvar(); } },
      G.callout('info', 'science', 'Cadastro simulado', 'Este formulário demonstra a validação e o fluxo de matrícula. Não digite dados reais: nenhum endereço, documento ou contato é pedido, e nada é salvo fora desta tela.'),
      cNome.el, ui.campoLinha(cNasc, cTurma), ui.campoLinha(cResp, cPar),
      h('button', { type: 'submit', class: 'sr-only', tabindex: '-1', 'aria-hidden': 'true' }, 'Salvar'));
    var janela;
    function validar() {
      var ok = true, primeiro = null;
      function falha(c, msg) { c.erro(msg); ok = false; primeiro = primeiro || c; }
      if (cNome.valor().trim().length < 3) { falha(cNome, 'Informe um nome fictício com pelo menos 3 letras.'); } else { cNome.erro(null); }
      var nasc = cNasc.valor();
      if (!nasc) { falha(cNasc, 'Informe a data de nascimento.'); }
      else { var idade = D.idade(nasc); if (nasc >= D.HOJE || idade < 4 || idade > 21) { falha(cNasc, 'A idade precisa ficar entre 4 e 21 anos na data da demonstração (' + D.fmtCurta(D.HOJE) + ').'); } else { cNasc.erro(null); } }
      var turma = q.turma(cTurma.valor());
      if (!turma) { falha(cTurma, 'Escolha a turma.'); }
      else if (turma.estudantes >= turma.capacidade) { falha(cTurma, 'A turma ' + turma.nome + ' está na capacidade (' + turma.capacidade + ' vagas). Escolha outra turma.'); }
      else { cTurma.erro(null); }
      if (cResp.valor().trim().length < 3) { falha(cResp, 'Informe o nome fictício do responsável.'); } else { cResp.erro(null); }
      if (primeiro) { primeiro.focar(); }
      return ok;
    }
    function salvar() {
      if (!validar()) { return; }
      // limpa busca e filtros antes de gravar: o db:mudou re-renderiza a lista já sem filtro, com o novo cadastro visível
      ctx.local.busca = ''; ctx.local.situacao = 'todas'; ctx.local.turma = 'todas';
      var est = cadastrar({ nome: cNome.valor().trim(), nascimento: cNasc.valor(), turma_id: cTurma.valor(), responsavel: cResp.valor().trim(), parentesco: cPar.valor() }, escola);
      sujo = false;
      janela.fechar('acao');
      ui.toast(T.toasts.cadastroSimulado, { icone: 'person_add', acao: { rotulo: 'Ver cadastro', href: '#/gestao/alunos/' + est.id } });
    }
    janela = ui.janela.abrir({
      titulo: 'Novo aluno', subtitulo: 'Cadastro simulado · ' + escola.nome_curto, icone: 'person_add', familia: 'c-aluno', largura: 560, corpo: form, abridor: abridor, focoInicial: cNome.input, sujo: function () { return sujo; },
      rodape: [h('button', { type: 'button', class: 'btn-secondary', onclick: function () { janela.fechar('cancelar'); } }, 'Cancelar'), h('button', { type: 'button', class: 'btn-primary', onclick: salvar }, ui.icone('save'), 'Salvar cadastro')]
    });
    return janela;
  }

  /* ---------- página ---------- */
  BFCO.views.gestao.alunos = {
    titulo: function () { return 'Alunos'; },
    tabelas: ['estudantes', 'matriculas', 'vinculos', 'frequencias', 'aulas'],
    render: function (ctx) {
      var local = ctx.local, escola = G.escolaAtual(ctx), nominal = G.temNominal(escola.id), ind = q.indicadoresEscola(escola.id);
      var amostra = !nominal && G.temAmostra(escola.id);
      local.busca = local.busca || ''; local.situacao = local.situacao || 'todas'; local.tabela = local.tabela || {};
      if (ctx.query.t && db.get('turmas', ctx.query.t) && local.queryT !== ctx.query.t) { local.turma = ctx.query.t; local.queryT = ctx.query.t; }
      local.turma = local.turma || 'todas';
      var cabecalho = P.cabecalho({ eyebrow: G.eyebrow(ctx), titulo: 'Alunos', sub: amostra ? 'Lista nominal da turma de amostra, com matrícula, frequência do bimestre e responsável. Os totais da unidade aparecem como indicadores agregados.' : 'Lista nominal da unidade com matrícula, turma, frequência do bimestre e responsável. Busque por nome ou código e filtre por turma ou situação.',
        direita: nominal ? h('button', { type: 'button', class: 'btn-primary', 'data-acao': 'novoAluno', 'aria-haspopup': 'dialog' }, ui.icone('person_add'), 'Novo aluno') : null });
      var bandaAgregada = nominal ? null : h('div', { class: 'ind-band' }, G.stat('person', 'c-aluno', 'Alunos', T.numero(ind.estudantes), 'Indicador agregado · ocupação de ' + T.percentual(ind.ocupacaoPct)), G.stat('class', 'c-rede', 'Turmas', T.numero(ind.turmas), T.listaTurnos(escola.turnos)));
      if (!nominal && !amostra) {
        return h('section', { class: 'view view-gestao-alunos' }, cabecalho, bandaAgregada,
          G.hintNominal(), h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
      }
      var periodo = D.periodoAtual(), freqs = q.frequenciaPorEstudante(periodo ? periodo.id : null);
      var todos = q.estudantesDaEscola(escola.id).map(function (e) { return Object.assign(e, { freq: freqs[e.id] || null }); });
      var turmas = q.turmasDaEscola(escola.id);
      function casaSituacao(e) {
        if (local.situacao === 'ativa') { return e.matricula.situacao === 'ativa'; }
        if (local.situacao === 'apoio') { return !!e.necessita_apoio; }
        if (local.situacao === 'baixa') { return !!(e.freq && e.freq.pct !== null && e.freq.pct < 75); }
        if (local.situacao === 'novos') { return !!e.cadastrado_na_demo; }
        return true;
      }
      function filtrar() {
        return todos.filter(function (e) { return (local.turma === 'todas' || e.turma.id === local.turma) && casaSituacao(e) && (!local.busca || ui.filtros.casa(e.nome + ' ' + (e.codigo_matricula || ''), local.busca)); });
      }
      var contagens = { todas: 0, ativa: 0, apoio: 0, baixa: 0, novos: 0 };
      todos.forEach(function (e) {
        if (local.turma !== 'todas' && e.turma.id !== local.turma) { return; }
        contagens.todas++; if (e.matricula.situacao === 'ativa') { contagens.ativa++; } if (e.necessita_apoio) { contagens.apoio++; } if (e.freq && e.freq.pct !== null && e.freq.pct < 75) { contagens.baixa++; } if (e.cadastrado_na_demo) { contagens.novos++; }
      });
      var lista = filtrar();
      function resumo(n) { return n === todos.length ? T.numero(n) + (amostra ? ' estudantes na amostra' : ' estudantes na unidade') : T.numero(n) + ' de ' + T.numero(todos.length) + ' estudantes' + (amostra ? ' da amostra' : ''); }
      var filtros = ui.filtros({
        busca: { valor: local.busca, placeholder: 'Buscar por nome ou código de matrícula', rotulo: 'Buscar estudantes', aoMudar: function (t) { local.busca = t; atualizar(); } },
        selects: [{ chave: 'turma', rotulo: 'Filtrar por turma', valor: local.turma, opcoes: [{ valor: 'todas', rotulo: 'Todas as turmas' }].concat(turmas.map(function (t) { return { valor: t.id, rotulo: t.nome + ' · ' + T.rotulo('turno', t.turno) }; })), aoMudar: function (v) { local.turma = v; BFCO.router.atualizar(); } }],
        chips: SITUACOES.map(function (s) { return Object.assign({ contagem: contagens[s.chave] }, s); }), ativo: local.situacao, rotuloChips: 'Filtrar por situação',
        aoEscolher: function (c) { local.situacao = c; atualizar(); },
        resumo: resumo(lista.length)
      });
      function atualizar() { var l = filtrar(); tabela.atualizar(l); filtros.resumo(resumo(l.length)); }
      var tabela = ui.tabela({
        caption: 'Estudantes de ' + escola.nome_curto + (amostra ? ' · turma de amostra' : ''), estado: local.tabela, porPagina: 25, selo: true, unidade: 'estudantes', linhas: lista,
        idLinha: function (e) { return e.id; }, aoClicarLinha: function (e) { BFCO.router.ir('#/gestao/alunos/' + e.id); },
        vazio: { icone: 'person_search', titulo: 'Nenhum estudante encontrado', texto: local.busca ? 'Nenhum nome ou código contém "' + local.busca + '". Limpe a busca ou troque o filtro.' : 'Nenhum estudante nesta combinação de turma e situação.' },
        colunas: [
          { chave: 'nome', rotulo: 'Estudante', render: function (e) { return G.pessoaEstudante(e); } },
          { chave: 'turma', rotulo: 'Turma', valor: function (e) { return (e.turma.serie ? e.turma.serie.ordem : 0) * 10 + e.turma.nome; }, render: function (e) { return h('span', null, e.turma.nome, h('span', { class: 'td-sec' }, ' · ' + T.rotulo('turno', e.turma.turno))); } },
          { chave: 'situacao', rotulo: 'Matrícula', valor: function (e) { return e.matricula.situacao; }, render: function (e) { return h('span', { class: 'row', style: { gap: '6px' } }, ui.selo('matricula', e.matricula.situacao, { sm: true }), e.cadastrado_na_demo ? ui.pill('Demonstração', { tom: 'info', icone: 'fiber_new', sm: true }) : null, e.necessita_apoio ? ui.pill('Apoio registrado', { tom: 'nv', icone: 'lock', sm: true, title: T.avisos.registroRestrito }) : null); } },
          { chave: 'freq', rotulo: 'Frequência no bimestre', num: true, valor: function (e) { return e.freq ? e.freq.pct : null; }, render: function (e) { return e.freq && e.freq.pct !== null ? h('span', { class: 'mono' + (e.freq.pct < 75 ? ' txt-warn' : '') }, T.percentual(e.freq.pct)) : h('span', { class: 'td-sec', title: 'Na demonstração, só o 5º ano A e o 5º ano B têm frequência lançada' }, 'sem registros'); } },
          { chave: 'responsavel', rotulo: 'Responsável', valor: function (e) { return e.responsavel ? e.responsavel.nome : ''; }, render: function (e) { return e.responsavel ? h('span', null, e.responsavel.nome, h('span', { class: 'td-sec' }, ' · ' + T.rotulo('parentesco', e.vinculo.parentesco))) : h('span', { class: 'td-sec' }, '—'); } },
          { chave: 'acoes', rotulo: 'Ações', sr: true, classeTd: 'td-acoes', render: function (e) { return h('a', { class: 'btn-secondary btn-sm', href: '#/gestao/alunos/' + e.id, 'aria-label': 'Abrir ficha de ' + e.nome }, 'Abrir'); } }
        ]
      });
      return h('section', { class: 'view view-gestao-alunos' }, cabecalho, bandaAgregada,
        amostra ? G.calloutAmostra(escola.id, 'O cadastro simulado de aluno fica na E. M. Horizonte.') : null,
        P.card(null, h('div', { class: 'stack' }, filtros.el, tabela.el), { classe: 'card-tabela' }),
        G.callout(null, 'lock', 'O que esta lista não mostra', 'Endereço, documentos pessoais, contatos e registros de saúde não aparecem na demonstração. No produto, cada campo segue a política de acesso da rede.'),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    },
    acoes: {
      novoAluno: function (ev, el, ctx) { abrirNovo(el, ctx); },
      usarHorizonte: G.usarHorizonte
    }
  };
})(window.BFCO);
