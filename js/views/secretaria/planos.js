/* js/views/secretaria/planos.js — S7 Planos de ação (#/secretaria/planos; PLANO §3.3, §6 E9a; CTX §5.2, §13.3): lista
   com andamento, responsável e prazo; janela "Novo plano" (560px) grava em planos_acao + planos_acao_etapas; o detalhe
   (720px) tem as etapas marcáveis. SEM classificação punitiva: o plano descreve um acompanhamento com a equipe, a
   situação fala do andamento do próprio plano (nunca da unidade) e as unidades aparecem em ordem alfabética. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, db = BFCO.db;
  var P = BFCO.views.comum.partes, G = BFCO.views.gestao.comum, S = BFCO.views.secretaria.comum, O = BFCO.views.comum.oper;
  var SITUACOES = ['no_prazo', 'atencao', 'concluido'];

  function plano(id) { return q.planosAcao().filter(function (p) { return p.id === id; })[0] || null; }
  function abrangencia(p) { return p.escola ? p.escola.nome_curto : 'Toda a rede'; }

  /* ---------- escrita ---------- */
  // Marcar etapa: com todas feitas o plano fica "Concluído"; ao reabrir uma etapa volta para o andamento conforme o prazo
  function marcarEtapa(planoId, etapaId, feito) {
    db.lote(function () {
      db.update('planos_acao_etapas', etapaId, { feito: feito });
      var p = plano(planoId);
      if (!p) { return; }
      var todas = p.etapas.length > 0 && p.feitas === p.etapas.length;
      if (todas && p.situacao !== 'concluido') { db.update('planos_acao', planoId, { situacao: 'concluido' }); }
      if (!todas && p.situacao === 'concluido') { db.update('planos_acao', planoId, { situacao: p.prazo < D.HOJE ? 'atencao' : 'no_prazo' }); }
    });
  }
  function criarPlano(d) {
    var p;
    db.lote(function () {
      p = db.insert('planos_acao', { escopo: d.escola_id ? 'escola' : 'rede', escola_id: d.escola_id || null, titulo: d.titulo, motivo: d.motivo, responsavel_id: d.responsavel_id, prazo: d.prazo, situacao: 'no_prazo' });
      d.etapas.forEach(function (texto, i) { db.insert('planos_acao_etapas', { plano_id: p.id, ordem: i + 1, texto: texto, feito: false }); });
    });
    return p;
  }
  function responsaveisPossiveis() {
    var lista = [];
    db.select('profissionais', function (p) { return p.funcao === 'gestao_rede' || p.funcao === 'nutricao'; }).forEach(function (p) { lista.push({ valor: p.id, rotulo: p.nome + ' · ' + T.rotulo('funcao', p.funcao) }); });
    q.escolas().forEach(function (e) { var d = e.responsavel_id ? db.get('profissionais', e.responsavel_id) : null; if (d) { lista.push({ valor: d.id, rotulo: d.nome + ' · ' + e.nome_curto }); } });
    return lista;
  }

  /* ---------- janelas ---------- */
  function abrirNovo(abridor, ctx) {
    var sujo = false, janela, ud = q.usuarioDemoAtual();
    function marcar() { sujo = true; }
    var cTitulo = ui.campo({ id: 'pl-titulo', rotulo: 'Título do plano', obrigatorio: true, placeholder: 'Ex.: Apoio à atualização dos diários', attrs: { maxlength: '90', autocomplete: 'off' }, aoMudar: function () { marcar(); if (cTitulo.valor().trim().length >= 5) { cTitulo.erro(null); } } });
    var cMotivo = ui.campo({ id: 'pl-motivo', rotulo: 'O que motivou o acompanhamento', tipo: 'textarea', obrigatorio: true, placeholder: 'Descreva o sinal observado e o que se quer apoiar. Fale do tema, não de pessoas.', attrs: { maxlength: '400' }, dica: 'Um plano organiza apoio com a equipe da unidade; não é avaliação nem penalidade.', aoMudar: function () { marcar(); if (cMotivo.valor().trim().length >= 10) { cMotivo.erro(null); } } });
    var cEscopo = ui.campo({ id: 'pl-escopo', rotulo: 'Abrangência', tipo: 'select', valor: '', opcoes: [{ valor: '', rotulo: 'Toda a rede' }].concat(q.escolas().map(function (e) { return { valor: e.id, rotulo: e.nome_curto }; })), aoMudar: marcar });
    var cResp = ui.campo({ id: 'pl-resp', rotulo: 'Responsável', tipo: 'select', valor: ud && ud.ref_tabela === 'profissionais' ? ud.ref_id : 'prof-rede-01', opcoes: responsaveisPossiveis(), aoMudar: marcar });
    var cPrazo = ui.campo({ id: 'pl-prazo', rotulo: 'Prazo', tipo: 'date', obrigatorio: true, valor: D.somarDias(D.HOJE, 30), attrs: { min: D.somarDias(D.HOJE, 1) }, aoMudar: function () { marcar(); if (cPrazo.valor() > D.HOJE) { cPrazo.erro(null); } } });
    var cEtapas = ui.campo({ id: 'pl-etapas', rotulo: 'Etapas (uma por linha)', tipo: 'textarea', obrigatorio: true, placeholder: 'Reunião com a direção da unidade\nLevantamento com a coordenação\nDevolutiva à equipe', attrs: { maxlength: '600', rows: '4' }, dica: 'De 1 a 8 etapas. Depois de criar, cada etapa pode ser marcada como feita.', aoMudar: function () { marcar(); if (linhas().length) { cEtapas.erro(null); } } });
    function linhas() { return cEtapas.valor().split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean); }
    function validar() {
      var ok = true, primeiro = null, et = linhas();
      function falha(c, msg) { c.erro(msg); ok = false; primeiro = primeiro || c; }
      if (cTitulo.valor().trim().length < 5) { falha(cTitulo, 'Informe um título com pelo menos 5 letras.'); } else { cTitulo.erro(null); }
      if (cMotivo.valor().trim().length < 10) { falha(cMotivo, 'Descreva o que motivou o plano (pelo menos 10 letras).'); } else { cMotivo.erro(null); }
      if (!cPrazo.valor() || cPrazo.valor() <= D.HOJE) { falha(cPrazo, 'Escolha um prazo depois de hoje (' + D.fmtCurta(D.HOJE) + ').'); } else { cPrazo.erro(null); }
      if (!et.length) { falha(cEtapas, 'Escreva pelo menos uma etapa.'); } else if (et.length > 8) { falha(cEtapas, 'Use no máximo 8 etapas (há ' + et.length + ').'); } else { cEtapas.erro(null); }
      if (primeiro) { primeiro.focar(); }
      return ok;
    }
    function salvar() {
      if (!validar()) { return; }
      ctx.local.filtro = 'todos'; ctx.local.unidade = 'todas';
      var p = criarPlano({ titulo: cTitulo.valor().trim(), motivo: cMotivo.valor().trim(), escola_id: cEscopo.valor() || null, responsavel_id: cResp.valor(), prazo: cPrazo.valor(), etapas: linhas() });
      sujo = false;
      janela.fechar('acao');
      ui.toast(T.toasts.planoCriado, { icone: 'flag' });
      O.refoco('plano-abre-' + p.id);
    }
    var form = h('form', { class: 'stack', novalidate: true, onsubmit: function (ev) { ev.preventDefault(); salvar(); } },
      cTitulo.el, cMotivo.el, ui.campoLinha(cEscopo, cResp), cPrazo.el, cEtapas.el,
      h('button', { type: 'submit', class: 'sr-only', tabindex: '-1', 'aria-hidden': 'true' }, 'Criar plano'));
    janela = ui.janela.abrir({ titulo: 'Novo plano de ação', subtitulo: 'Acompanhamento com a equipe · registrado só na demonstração', icone: 'flag', familia: 'c-rede', largura: 560, corpo: form, abridor: abridor, focoInicial: cTitulo.input, sujo: function () { return sujo; },
      rodape: [h('button', { type: 'button', class: 'btn-secondary', onclick: function () { janela.fechar('cancelar'); } }, 'Cancelar'), h('button', { type: 'button', class: 'btn-primary', onclick: salvar }, ui.icone('add'), 'Criar plano')] });
    return janela;
  }
  function abrirDetalhe(planoId, abridor) {
    var p = plano(planoId), janela;
    if (!p) { return null; }
    var andamento = h('div', { class: 'plano-andamento' });
    function desenharAndamento() {
      var a = plano(planoId);
      BFCO.dom.limpar(andamento);
      andamento.appendChild(ui.selo('plano', a.situacao, { sm: true }));
      andamento.appendChild(ui.trilho({ total: a.etapas.length, feitas: a.feitas, rotulo: 'Etapas feitas', classe: 'trk-largo' }));
    }
    desenharAndamento();
    var lista = h('ul', { class: 'plano-etapas' }, p.etapas.map(function (e) {
      var id = 'pl-et-' + e.id;
      return h('li', null, h('label', { class: 'check', for: id }, h('input', { type: 'checkbox', id: id, checked: !!e.feito, onchange: function (ev) {
        marcarEtapa(planoId, e.id, ev.currentTarget.checked);
        desenharAndamento();
        ui.toast(T.toasts.etapaPlano, { icone: 'flag' });
      } }), h('span', null, h('span', { class: 'mono txt-3' }, e.ordem + '. '), e.texto)));
    }));
    var corpo = h('div', { class: 'det' },
      h('div', { class: 'det-topo' }, ui.cti('flag', 'c-rede', { tam: 'big' }),
        h('div', { style: { minWidth: '0' } }, andamento, h('p', { class: 'det-sub' }, p.motivo))),
      P.dl([['Abrangência', p.escola ? h('a', { class: 'lnk', href: '#/secretaria/escolas/' + p.escola.id }, p.escola.nome_curto) : 'Toda a rede'], ['Responsável', p.responsavel ? p.responsavel.nome + ' · ' + T.rotulo('funcao', p.responsavel.funcao) : null], ['Prazo', h('span', { class: 'mono' }, D.fmtCurta(p.prazo))]]),
      h('div', { class: 'det-sec' }, h('h3', { class: 'det-h' }, 'Etapas'),
        p.etapas.length ? lista : h('p', { class: 'small txt-3' }, 'Este plano não tem etapas.'),
        h('p', { class: 'small txt-3' }, 'Marcar todas as etapas conclui o plano. Desmarcar reabre o acompanhamento.')),
      G.callout(null, 'info', 'Acompanhamento, não classificação', 'O plano registra passos combinados com a equipe. Não gera nota, posição nem penalidade para a unidade ou para pessoas.'));
    janela = ui.janela.abrir({ titulo: p.titulo, subtitulo: 'Plano de ação · ' + abrangencia(p), icone: 'flag', familia: 'c-rede', largura: 720, corpo: corpo, abridor: abridor,
      aoFechar: function () { O.refoco('plano-abre-' + planoId); },
      rodape: h('button', { type: 'button', class: 'btn-secondary', onclick: function () { janela.fechar('fechar'); } }, 'Fechar') });
    return janela;
  }

  BFCO.views.secretaria.planos = {
    titulo: function () { return 'Planos de ação'; },
    tabelas: ['planos_acao', 'planos_acao_etapas'],
    render: function (ctx) {
      var local = ctx.local;
      local.filtro = local.filtro || 'todos'; local.unidade = local.unidade || 'todas'; local.tab = local.tab || {};
      var todos = q.planosAcao();
      // E10: a notificação do sino abre o plano (#/secretaria/planos?plano=id), uma vez por chegada
      var qp = ctx.query.plano;
      if (!qp) { local.queryPlano = null; }
      else if (local.queryPlano !== qp && todos.some(function (p) { return p.id === qp; })) { local.queryPlano = qp; setTimeout(function () { abrirDetalhe(qp, document.getElementById('plano-abre-' + qp)); }, 0); }
      function conta(s) { return todos.filter(function (p) { return p.situacao === s; }).length; }
      function filtrar() {
        return todos.filter(function (p) { return (local.filtro === 'todos' || p.situacao === local.filtro) && (local.unidade === 'todas' || (local.unidade === 'rede' ? !p.escola_id : p.escola_id === local.unidade)); });
      }
      function resumo(l) { return S.plural(l.length, 'plano', 'planos') + (l.length !== todos.length ? ' no filtro' : ''); }
      var lista = filtrar();
      var tabela = ui.tabela({ caption: 'Planos de ação da rede', estado: local.tab, porPagina: 10, selo: true, unidade: 'planos', linhas: lista, idLinha: function (p) { return p.id; },
        aoClicarLinha: function (p) { abrirDetalhe(p.id, document.getElementById('plano-abre-' + p.id)); },
        vazio: { icone: 'flag', titulo: 'Nenhum plano neste filtro', texto: 'Troque o filtro ou crie um novo plano de ação.' },
        colunas: [
          { chave: 'titulo', rotulo: 'Plano', render: function (p) { return h('div', { class: 'td-pessoa' }, ui.cti('flag', 'c-rede', { tam: 'sm' }), h('div', { style: { minWidth: '0' } }, h('button', { type: 'button', class: 'tbl-link lnk-btn', id: 'plano-abre-' + p.id, 'aria-haspopup': 'dialog', onclick: function (ev) { abrirDetalhe(p.id, ev.currentTarget); } }, p.titulo), h('div', { class: 'td-sec td-motivo' }, p.motivo))); } },
          { chave: 'abrangencia', rotulo: 'Abrangência', valor: function (p) { return abrangencia(p); }, render: function (p) { return p.escola ? S.linkEscola(p.escola) : ui.pill('Toda a rede', { sm: true, icone: 'account_balance' }); } },
          { chave: 'responsavel', rotulo: 'Responsável', valor: function (p) { return p.responsavel ? p.responsavel.nome : ''; }, render: function (p) { return p.responsavel ? p.responsavel.nome : '—'; } },
          { chave: 'prazo', rotulo: 'Prazo', valor: function (p) { return p.prazo; }, render: function (p) { return h('span', { class: 'mono' }, D.fmtCurta(p.prazo)); } },
          { chave: 'etapas', rotulo: 'Etapas', ordenavel: false, render: function (p) { return ui.trilho({ total: p.etapas.length, feitas: p.feitas, rotulo: 'Etapas feitas', compacto: true }); } },
          { chave: 'situacao', rotulo: 'Andamento', valor: function (p) { return SITUACOES.indexOf(p.situacao); }, render: function (p) { return ui.selo('plano', p.situacao, { sm: true }); } }
        ] });
      function aplicar() { var l = filtrar(); tabela.atualizar(l); filtros.resumo(resumo(l)); }
      var filtros = ui.filtros({ chips: [{ chave: 'todos', rotulo: 'Todos', contagem: todos.length }].concat(SITUACOES.map(function (s) { var t = T.situacao('plano', s); return { chave: s, rotulo: t.rotulo, icone: t.icone, contagem: conta(s) }; })),
        ativo: local.filtro, rotuloChips: 'Filtrar planos por andamento', aoEscolher: function (c) { local.filtro = c; aplicar(); },
        selects: [{ chave: 'unidade', rotulo: 'Abrangência', valor: local.unidade, opcoes: [{ valor: 'todas', rotulo: 'Rede e unidades' }, { valor: 'rede', rotulo: 'Só planos da rede' }].concat(q.escolas().map(function (e) { return { valor: e.id, rotulo: e.nome_curto }; })), aoMudar: function (v) { local.unidade = v; aplicar(); } }],
        resumo: resumo(lista) });
      return h('section', { class: 'view view-secretaria-planos' },
        P.cabecalho({ eyebrow: S.eyebrow(ctx), titulo: 'Planos de ação', sub: 'Acompanhamentos combinados com as equipes das unidades: o que motivou, quem responde, prazo e etapas.',
          direita: h('button', { type: 'button', class: 'btn-primary', id: 'btn-novo-plano', 'data-acao': 'novoPlano', 'aria-haspopup': 'dialog' }, ui.icone('add'), 'Novo plano') }),
        S.faixa([
          G.stat('flag', 'c-rede', 'Planos em andamento', todos.length - conta('concluido'), 'de ' + todos.length + ' registrados'),
          G.stat('schedule', 'c-rede', 'No prazo', conta('no_prazo'), 'seguem o combinado'),
          G.stat('warning', 'c-rede', 'Atenção', conta('atencao'), 'prazo próximo ou etapas a retomar', { warn: conta('atencao') > 0 }),
          G.stat('check_circle', 'c-rede', 'Concluídos', conta('concluido'), 'todas as etapas feitas')
        ], { nota: 'período ilustrativo' }),
        P.card('Planos registrados', h('div', { class: 'stack' }, filtros.el, tabela.el), { icone: 'flag', familia: 'c-rede', sub: 'Abrir o plano mostra as etapas e permite marcá-las' }),
        G.callout('info', 'info', 'Sem classificação de unidades', 'Um plano de ação nasce de um sinal para análise humana e organiza apoio à equipe. O andamento descreve o próprio plano; não compara, pontua nem penaliza escolas ou profissionais.'),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    },
    acoes: {
      novoPlano: function (ev, el, ctx) { abrirNovo(el, ctx); }
    }
  };
})(window.BFCO);
