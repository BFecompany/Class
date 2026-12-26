/* js/views/gestao/manutencao.js — G13 Manutenção (#/gestao/manutencao; PLANO §3.4, §6 E9a; CTX §12.4): chamados da unidade
   com prioridade, responsável, prazo, situação e histórico. Janela "Novo chamado" (560px) grava em chamados +
   chamados_historico; "Registrar andamento" muda a situação e acrescenta uma linha ao histórico. Nada é enviado a
   fornecedor nem à Secretaria: toda ação confirma que ficou só na demonstração. Um .btn-primary por vista. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, db = BFCO.db;
  var P = BFCO.views.comum.partes, G = BFCO.views.gestao.comum, O = BFCO.views.comum.oper;
  var SITUACOES = ['aberto', 'em_atendimento', 'bloqueado', 'concluido'];
  var CATEGORIAS = ['eletrica', 'hidraulica', 'mobiliario', 'informatica', 'limpeza'], PRIORIDADES = ['baixa', 'media', 'alta'];
  var TEXTO_PADRAO = { aberto: 'Chamado reaberto', em_atendimento: 'Atendimento iniciado', bloqueado: 'Chamado bloqueado: aguardando providência', concluido: 'Serviço concluído e conferido' };
  var ICONE_CAT = { eletrica: 'bolt', hidraulica: 'water_drop', mobiliario: 'chair', informatica: 'computer', limpeza: 'cleaning_services' };

  /* ---------- escrita ---------- */
  function mudarSituacao(chamadoId, nova, texto) {
    db.lote(function () {
      db.update('chamados', chamadoId, { situacao: nova });
      db.insert('chamados_historico', { chamado_id: chamadoId, em: P.agora(), texto: texto || TEXTO_PADRAO[nova], situacao: nova });
    });
  }
  function abrirChamado(d, escola) {
    var c, agora = P.agora();
    db.lote(function () {
      c = db.insert('chamados', { escola_id: escola.id, categoria: d.categoria, titulo: d.titulo, descricao: d.descricao, prioridade: d.prioridade, responsavel_id: d.responsavel_id, aberto_em: agora, prazo: d.prazo, situacao: 'aberto' });
      db.insert('chamados_historico', { chamado_id: c.id, em: agora, texto: 'Chamado aberto', situacao: 'aberto' });
    });
    return c;
  }
  function responsaveisPossiveis(escolaId) {
    return q.equipeDaEscola(escolaId).filter(function (p) { return ['apoio', 'direcao', 'coordenacao', 'secretaria_escolar'].indexOf(p.funcaoLotacao) >= 0; });
  }
  function pillPrioridade(p) { return ui.pill(T.rotulo('prioridade', p), { sm: true, tom: p === 'alta' ? 'warn' : '', icone: p === 'alta' ? 'priority_high' : (p === 'media' ? 'drag_handle' : 'arrow_downward') }); }

  /* ---------- janelas ---------- */
  function abrirNovo(abridor, ctx) {
    var escola = G.escolaAtual(ctx), equipe = responsaveisPossiveis(escola.id), sujo = false, janela;
    function marcar() { sujo = true; }
    var cTitulo = ui.campo({ id: 'ch-titulo', rotulo: 'O que precisa de reparo', obrigatorio: true, placeholder: 'Ex.: Ventilador da Sala 4 sem funcionar', attrs: { maxlength: '90', autocomplete: 'off' }, aoMudar: function () { marcar(); if (cTitulo.valor().trim().length >= 5) { cTitulo.erro(null); } } });
    var cDesc = ui.campo({ id: 'ch-desc', rotulo: 'Descrição', tipo: 'textarea', obrigatorio: true, placeholder: 'Onde fica, desde quando e o que já foi tentado.', attrs: { maxlength: '400' }, aoMudar: function () { marcar(); if (cDesc.valor().trim().length >= 10) { cDesc.erro(null); } } });
    var cCat = ui.campo({ id: 'ch-cat', rotulo: 'Categoria', tipo: 'select', valor: 'eletrica', opcoes: CATEGORIAS.map(function (c) { return { valor: c, rotulo: T.rotulo('categoriaChamado', c) }; }), aoMudar: marcar });
    var cPri = ui.campo({ id: 'ch-pri', rotulo: 'Prioridade', tipo: 'select', valor: 'media', opcoes: PRIORIDADES.map(function (p) { return { valor: p, rotulo: T.rotulo('prioridade', p) }; }), aoMudar: marcar });
    var cResp = ui.campo({ id: 'ch-resp', rotulo: 'Responsável', tipo: 'select', valor: equipe.length ? equipe[0].id : '', opcoes: equipe.map(function (p) { return { valor: p.id, rotulo: p.nome + ' · ' + T.rotulo('funcao', p.funcaoLotacao) }; }), aoMudar: marcar });
    var cPrazo = ui.campo({ id: 'ch-prazo', rotulo: 'Prazo', tipo: 'date', obrigatorio: true, valor: D.somarDias(D.HOJE, 7), attrs: { min: D.HOJE }, dica: 'Hoje, na demonstração, é ' + D.fmtCurta(D.HOJE) + '.', aoMudar: function () { marcar(); if (cPrazo.valor() >= D.HOJE) { cPrazo.erro(null); } } });
    function validar() {
      var ok = true, primeiro = null;
      function falha(c, msg) { c.erro(msg); ok = false; primeiro = primeiro || c; }
      if (cTitulo.valor().trim().length < 5) { falha(cTitulo, 'Diga o que precisa de reparo (pelo menos 5 letras).'); } else { cTitulo.erro(null); }
      if (cDesc.valor().trim().length < 10) { falha(cDesc, 'Descreva o problema (pelo menos 10 letras).'); } else { cDesc.erro(null); }
      if (!cPrazo.valor() || cPrazo.valor() < D.HOJE) { falha(cPrazo, 'Escolha um prazo a partir de hoje (' + D.fmtCurta(D.HOJE) + ').'); } else { cPrazo.erro(null); }
      if (primeiro) { primeiro.focar(); }
      return ok;
    }
    function salvar() {
      if (!validar()) { return; }
      ctx.local.filtro = 'todos'; ctx.local.busca = '';
      var c = abrirChamado({ titulo: cTitulo.valor().trim(), descricao: cDesc.valor().trim(), categoria: cCat.valor(), prioridade: cPri.valor(), responsavel_id: cResp.valor() || null, prazo: cPrazo.valor() }, escola);
      sujo = false;
      janela.fechar('acao');
      ui.toast(T.toasts.chamadoAberto, { icone: 'build' });
      O.refoco('cham-abre-' + c.id);
    }
    var form = h('form', { class: 'stack', novalidate: true, onsubmit: function (ev) { ev.preventDefault(); salvar(); } },
      G.callout('info', 'build', 'Registro interno da unidade', 'O chamado fica registrado nesta demonstração. Nenhum fornecedor, equipe externa ou Secretaria é acionado.'),
      cTitulo.el, cDesc.el, ui.campoLinha(cCat, cPri), ui.campoLinha(cResp, cPrazo),
      h('button', { type: 'submit', class: 'sr-only', tabindex: '-1', 'aria-hidden': 'true' }, 'Abrir chamado'));
    janela = ui.janela.abrir({ titulo: 'Novo chamado', subtitulo: escola.nome_curto + ' · manutenção', icone: 'build', familia: 'c-oper', largura: 560, corpo: form, abridor: abridor, focoInicial: cTitulo.input, sujo: function () { return sujo; },
      rodape: [h('button', { type: 'button', class: 'btn-secondary', onclick: function () { janela.fechar('cancelar'); } }, 'Cancelar'), h('button', { type: 'button', class: 'btn-primary', onclick: salvar }, ui.icone('add'), 'Abrir chamado')] });
    return janela;
  }
  function abrirDetalhe(chamadoId, abridor) {
    var janela, sujo = false;
    function corpo() {
      var c = q.chamado(chamadoId);
      if (!c) { return P.vazio({ icone: 'build', titulo: 'Chamado não encontrado' }); }
      var outras = SITUACOES.filter(function (s) { return s !== c.situacao; });
      var cSit = ui.campo({ id: 'ch-nova-sit', rotulo: 'Nova situação', tipo: 'select', valor: outras[0], opcoes: outras.map(function (s) { return { valor: s, rotulo: T.situacao('chamado', s).rotulo }; }) });
      var cObs = ui.campo({ id: 'ch-obs', rotulo: 'Observação (opcional)', placeholder: 'Ex.: Peça solicitada ao almoxarifado', attrs: { maxlength: '140', autocomplete: 'off' }, dica: 'Vazio usa o texto padrão da situação.', aoMudar: function (v) { sujo = !!String(v || '').trim(); } });
      function registrar() {
        var nova = cSit.valor();
        mudarSituacao(c.id, nova, cObs.valor().trim());
        sujo = false;
        janela.trocarCorpo(corpo());
        ui.toast(T.toasts.situacaoAtualizada + ': ' + T.situacao('chamado', nova).rotulo.toLowerCase(), { icone: 'build' });
        var alvo = document.getElementById('ch-nova-sit'); if (alvo) { BFCO.dom.focoSeguro(alvo); }
      }
      return h('div', { class: 'det' },
        h('div', { class: 'det-topo' }, ui.cti(ICONE_CAT[c.categoria] || 'build', 'c-oper', { tam: 'big' }),
          h('div', null, h('div', { class: 'row', style: { gap: '6px' } }, ui.selo('chamado', c.situacao, { sm: true }), pillPrioridade(c.prioridade), ui.pill(T.rotulo('categoriaChamado', c.categoria), { sm: true, icone: 'label' })),
            h('p', { class: 'det-sub' }, c.descricao))),
        P.dl([['Responsável', c.responsavel ? c.responsavel.nome + ' · ' + T.rotulo('funcao', c.responsavel.funcao) : null], ['Aberto em', D.fmtDataHora(c.aberto_em)], ['Prazo', O.prazo(c.prazo, c.atrasado)]]),
        h('div', { class: 'det-sec' }, h('h3', { class: 'det-h' }, 'Histórico'), O.historico(c.historico, 'chamado')),
        h('form', { class: 'det-sec det-andamento', novalidate: true, onsubmit: function (ev) { ev.preventDefault(); registrar(); } },
          h('h3', { class: 'det-h' }, 'Registrar andamento'),
          ui.campoLinha(cSit, cObs),
          h('div', { class: 'det-acoes' }, h('button', { type: 'submit', class: 'btn-primary' }, ui.icone('check'), 'Registrar andamento'), h('span', { class: 'small txt-3' }, 'Fica registrado só na demonstração.'))));
    }
    var c0 = q.chamado(chamadoId);
    janela = ui.janela.abrir({ titulo: c0 ? c0.titulo : 'Chamado', subtitulo: 'Chamado de manutenção', icone: 'build', familia: 'c-oper', largura: 720, corpo: corpo(), abridor: abridor, sujo: function () { return sujo; },
      aoFechar: function () { O.refoco('cham-abre-' + chamadoId); },
      rodape: h('button', { type: 'button', class: 'btn-secondary', onclick: function () { janela.fechar('fechar'); } }, 'Fechar') });
    return janela;
  }

  BFCO.views.gestao.manutencao = {
    titulo: function () { return 'Manutenção'; },
    tabelas: ['chamados', 'chamados_historico'],
    render: function (ctx) {
      var local = ctx.local, escola = G.escolaAtual(ctx), nominal = G.temNominal(escola.id);
      local.filtro = local.filtro || 'todos'; local.busca = local.busca || ''; local.tab = local.tab || {};
      var cabecalho = P.cabecalho({ eyebrow: G.eyebrow(ctx), titulo: 'Manutenção', sub: 'Chamados de reparo da unidade, com prioridade, responsável, prazo e histórico de cada passo.',
        direita: nominal ? h('button', { type: 'button', class: 'btn-primary', 'data-acao': 'novoChamado', 'aria-haspopup': 'dialog' }, ui.icone('add'), 'Novo chamado') : null });
      if (!nominal) {
        return h('section', { class: 'view view-gestao-manutencao' }, cabecalho, G.hintNominal({ complemento: 'e não lista chamados de manutenção' }), h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
      }
      var todos = q.chamadosDaEscola(escola.id);
      // E10: a notificação do sino abre o chamado (#/gestao/manutencao?chamado=id), uma vez por chegada
      var qc = ctx.query.chamado;
      if (!qc) { local.queryChamado = null; }
      else if (local.queryChamado !== qc && todos.some(function (c) { return c.id === qc; })) { local.queryChamado = qc; setTimeout(function () { abrirDetalhe(qc, document.getElementById('cham-abre-' + qc)); }, 0); }
      function conta(s) { return todos.filter(function (c) { return c.situacao === s; }).length; }
      var atrasados = todos.filter(function (c) { return c.atrasado; }).length;
      function filtrar() {
        return todos.filter(function (c) {
          return (local.filtro === 'todos' || (local.filtro === 'atrasado' ? c.atrasado : c.situacao === local.filtro)) && (!local.busca || ui.filtros.casa(c.titulo + ' ' + c.descricao + ' ' + T.rotulo('categoriaChamado', c.categoria), local.busca));
        });
      }
      function resumo(l) { return G.plural(l.length, 'chamado', 'chamados') + (local.filtro !== 'todos' || local.busca ? ' no filtro' : ''); }
      var lista = filtrar();
      var tabela = ui.tabela({ caption: 'Chamados de manutenção · ' + escola.nome_curto, estado: local.tab, porPagina: 10, selo: true, unidade: 'chamados', linhas: lista, idLinha: function (c) { return c.id; },
        aoClicarLinha: function (c) { abrirDetalhe(c.id, document.getElementById('cham-abre-' + c.id)); },
        vazio: { icone: 'build', titulo: 'Nenhum chamado neste filtro', texto: 'Troque o filtro ou abra um novo chamado.' },
        colunas: [
          { chave: 'titulo', rotulo: 'Chamado', render: function (c) { return h('div', { class: 'td-pessoa' }, ui.cti(ICONE_CAT[c.categoria] || 'build', 'c-oper', { tam: 'sm' }), h('div', { style: { minWidth: '0' } }, h('button', { type: 'button', class: 'tbl-link lnk-btn', id: 'cham-abre-' + c.id, 'aria-haspopup': 'dialog', onclick: function (ev) { abrirDetalhe(c.id, ev.currentTarget); } }, c.titulo), h('div', { class: 'td-sec' }, T.rotulo('categoriaChamado', c.categoria) + ' · aberto em ' + D.fmtCurta(c.aberto_em)))); } },
          { chave: 'prioridade', rotulo: 'Prioridade', valor: function (c) { return PRIORIDADES.indexOf(c.prioridade); }, render: function (c) { return pillPrioridade(c.prioridade); } },
          { chave: 'responsavel', rotulo: 'Responsável', valor: function (c) { return c.responsavel ? c.responsavel.nome : ''; }, render: function (c) { return c.responsavel ? c.responsavel.nome : '—'; } },
          { chave: 'prazo', rotulo: 'Prazo', valor: function (c) { return c.prazo; }, render: function (c) { return O.prazo(c.prazo, c.atrasado); } },
          { chave: 'situacao', rotulo: 'Situação', valor: function (c) { return SITUACOES.indexOf(c.situacao); }, render: function (c) { return ui.selo('chamado', c.situacao, { sm: true }); } },
          { chave: 'acoes', rotulo: 'Ações', sr: true, classeTd: 'td-acoes', render: function (c) {
            return O.btnSituacao({ id: 'cham-sit-' + c.id, dominio: 'chamado', valores: SITUACOES, atual: c.situacao, alvo: c.titulo, aoEscolher: function (v) { mudarSituacao(c.id, v); ui.toast(T.toasts.situacaoAtualizada + ': ' + T.situacao('chamado', v).rotulo.toLowerCase(), { icone: 'build' }); } });
          } }
        ] });
      var filtros = ui.filtros({ busca: { valor: local.busca, placeholder: 'Buscar chamado', rotulo: 'Buscar chamado por título, descrição ou categoria', aoMudar: function (v) { local.busca = v; var l = filtrar(); tabela.atualizar(l); filtros.resumo(resumo(l)); } },
        chips: [{ chave: 'todos', rotulo: 'Todos', contagem: todos.length }].concat(SITUACOES.map(function (s) { var t = T.situacao('chamado', s); return { chave: s, rotulo: t.rotulo, icone: t.icone, contagem: conta(s) }; })).concat([{ chave: 'atrasado', rotulo: 'Prazo vencido', icone: 'event_busy', contagem: atrasados }]),
        ativo: local.filtro, rotuloChips: 'Filtrar chamados por situação', resumo: resumo(lista),
        aoEscolher: function (c) { local.filtro = c; var l = filtrar(); tabela.atualizar(l); filtros.resumo(resumo(l)); } });
      return h('section', { class: 'view view-gestao-manutencao' }, cabecalho,
        O.faixa([
          G.stat('pending', 'c-oper', 'Abertos', conta('aberto'), 'aguardando início'),
          G.stat('sync', 'c-oper', 'Em atendimento', conta('em_atendimento'), 'com responsável trabalhando'),
          G.stat('error', 'c-oper', 'Bloqueados', conta('bloqueado'), 'dependem de material ou decisão', { warn: conta('bloqueado') > 0 }),
          G.stat('check_circle', 'c-oper', 'Concluídos', conta('concluido'), 'no período ilustrativo')
        ], atrasados ? G.plural(atrasados, 'chamado com prazo vencido', 'chamados com prazo vencido') : null),
        P.card('Chamados da unidade', h('div', { class: 'stack' }, filtros.el, tabela.el), { icone: 'build', familia: 'c-oper', sub: 'Abrir o chamado mostra o histórico e registra o andamento' }),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    },
    acoes: {
      novoChamado: function (ev, el, ctx) { abrirNovo(el, ctx); },
      usarHorizonte: G.usarHorizonte
    }
  };
})(window.BFCO);
