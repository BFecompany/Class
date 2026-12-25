/* js/views/secretaria/comunicados.js — S10 Comunicados (#/secretaria/comunicados; PLANO §3.3, §6 E9a; CTX §5.2, §11):
   comunicados gerais da rede ou segmentados por unidade e por público. Janela "Novo comunicado" (560px) grava em
   comunicados + notificações aos destinatários com cadastro na demonstração; a Família e o Estudante veem na hora.
   Canal institucional com registro: nada é enviado por e-mail, SMS ou aplicativo de mensagens. A rede vê alcance e
   contagem de confirmações, nunca quem leu. Um .btn-primary por vista (página e janela). */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, db = BFCO.db;
  var P = BFCO.views.comum.partes, G = BFCO.views.gestao.comum, S = BFCO.views.secretaria.comum, O = BFCO.views.comum.oper;
  var PUBLICOS = ['familias', 'estudantes', 'equipe', 'todos'], CATEGORIAS = ['aviso', 'evento', 'servico', 'pedagogico'];

  function autorAtual() { var ud = q.usuarioDemoAtual(); return ud && ud.ref_tabela === 'profissionais' ? ud.ref_id : 'prof-rede-01'; }
  function alcance(c) { return c.escola ? c.escola.nome_curto : 'Toda a rede'; }

  function publicar(d) {
    var agora = P.agora(), com;
    db.lote(function () {
      com = db.insert('comunicados', { escopo: d.escola_id ? 'escola' : 'rede', escola_id: d.escola_id || null, turma_id: null, publico: d.publico, categoria: d.categoria, titulo: d.titulo, corpo: d.corpo, publicado_em: d.agendado_para || agora, agendado_para: d.agendado_para || null, requer_confirmacao: d.requer_confirmacao, autor_id: autorAtual() });
      if (d.agendado_para) { return; }
      var respVistos = {}, estVistos = {};
      q.escolas().filter(function (e) { return !d.escola_id || e.id === d.escola_id; }).forEach(function (e) {
        q.estudantesDaEscola(e.id).forEach(function (est) {
          if ((d.publico === 'estudantes' || d.publico === 'todos') && !estVistos[est.id]) { estVistos[est.id] = true; db.insert('notificacoes', { destinatario_tipo: 'estudante', destinatario_id: est.id, tipo: 'comunicado', titulo: d.titulo, ref_tabela: 'comunicados', ref_id: com.id, criada_em: agora, lida: false }); }
          if (d.publico === 'familias' || d.publico === 'todos') {
            q.responsaveisDoEstudante(est.id).forEach(function (r) { if (!r.vinculo.autorizado || respVistos[r.id]) { return; } respVistos[r.id] = true; db.insert('notificacoes', { destinatario_tipo: 'responsavel', destinatario_id: r.id, tipo: 'comunicado', titulo: d.titulo, ref_tabela: 'comunicados', ref_id: com.id, criada_em: agora, lida: false }); });
          }
        });
      });
    });
    return com;
  }

  function abrirNovo(abridor, ctx) {
    var sujo = false, janela;
    function marcar() { sujo = true; }
    var cTitulo = ui.campo({ id: 'sc-titulo', rotulo: 'Título', obrigatorio: true, placeholder: 'Ex.: Calendário do 4º bimestre', attrs: { maxlength: '90', autocomplete: 'off' }, aoMudar: function () { marcar(); if (cTitulo.valor().trim().length >= 5) { cTitulo.erro(null); } } });
    var cCorpo = ui.campo({ id: 'sc-corpo', rotulo: 'Texto do comunicado', tipo: 'textarea', obrigatorio: true, placeholder: 'O que as unidades, as famílias ou os estudantes precisam saber, com data e o que fazer.', attrs: { maxlength: '800' }, aoMudar: function () { marcar(); if (cCorpo.valor().trim().length >= 10) { cCorpo.erro(null); } } });
    var cAlcance = ui.campo({ id: 'sc-alcance', rotulo: 'Alcance', tipo: 'select', valor: '', opcoes: [{ valor: '', rotulo: 'Toda a rede' }].concat(q.escolas().map(function (e) { return { valor: e.id, rotulo: 'Só ' + e.nome_curto }; })), aoMudar: marcar });
    var cPublico = ui.campo({ id: 'sc-publico', rotulo: 'Público', tipo: 'select', valor: 'todos', opcoes: PUBLICOS.map(function (p) { return { valor: p, rotulo: T.rotulo('publico', p) }; }), aoMudar: marcar });
    var cCat = ui.campo({ id: 'sc-cat', rotulo: 'Categoria', tipo: 'select', valor: 'aviso', opcoes: CATEGORIAS.map(function (c) { return { valor: c, rotulo: T.rotulo('categoriaComunicado', c) }; }), aoMudar: marcar });
    var cAgendar = ui.campo({ id: 'sc-agendar', rotulo: 'Agendar para (opcional)', tipo: 'date', attrs: { min: D.somarDias(D.HOJE, 1) }, dica: 'Vazio publica agora na demonstração.', aoMudar: function () { marcar(); if (!cAgendar.valor() || cAgendar.valor() > D.HOJE) { cAgendar.erro(null); } } });
    var chk = h('input', { type: 'checkbox', id: 'sc-conf', onchange: marcar });
    var conf = h('div', { class: 'field' }, h('label', { class: 'check', for: 'sc-conf' }, chk, 'Pedir confirmação de leitura'), h('span', { class: 'field-hint' }, 'A família confirma no aplicativo. A rede vê só a contagem; a lista nominal fica com a escola.'));
    function validar() {
      var ok = true, primeiro = null;
      function falha(c, msg) { c.erro(msg); ok = false; primeiro = primeiro || c; }
      if (cTitulo.valor().trim().length < 5) { falha(cTitulo, 'Informe um título com pelo menos 5 letras.'); } else { cTitulo.erro(null); }
      if (cCorpo.valor().trim().length < 10) { falha(cCorpo, 'Escreva o texto do comunicado (pelo menos 10 letras).'); } else { cCorpo.erro(null); }
      if (cAgendar.valor() && cAgendar.valor() <= D.HOJE) { falha(cAgendar, 'Para agendar, escolha uma data depois de hoje (' + D.fmtCurta(D.HOJE) + ').'); } else { cAgendar.erro(null); }
      if (primeiro) { primeiro.focar(); }
      return ok;
    }
    function salvar() {
      if (!validar()) { return; }
      var agendado = cAgendar.valor() ? cAgendar.valor() + 'T07:00' : null;
      ctx.local.filtro = 'todos';
      var com = publicar({ titulo: cTitulo.valor().trim(), corpo: cCorpo.valor().trim(), escola_id: cAlcance.valor() || null, publico: cPublico.valor(), categoria: cCat.valor(), agendado_para: agendado, requer_confirmacao: chk.checked });
      sujo = false;
      janela.fechar('acao');
      var familiaVe = !agendado && (com.publico === 'familias' || com.publico === 'todos') && (!com.escola_id || com.escola_id === 'hz');
      ui.toast(agendado ? 'Comunicado agendado na demonstração para ' + D.fmtCurta(agendado) + '. Nada foi enviado.' : T.toasts.comunicadoPublicado, { icone: 'campaign', acao: familiaVe ? { rotulo: 'Ver como Família', href: '#/familia?estudante=est-001' } : null });
      O.refoco('scom-abre-' + com.id);
    }
    var form = h('form', { class: 'stack', novalidate: true, onsubmit: function (ev) { ev.preventDefault(); salvar(); } },
      G.callout('info', 'campaign', T.avisos.canalInstitucional, 'O comunicado aparece no aplicativo das famílias e no portal dos estudantes das unidades escolhidas. Nenhuma mensagem, e-mail ou SMS sai desta demonstração.'),
      cTitulo.el, cCorpo.el, ui.campoLinha(cAlcance, cPublico), ui.campoLinha(cCat, cAgendar), conf,
      h('button', { type: 'submit', class: 'sr-only', tabindex: '-1', 'aria-hidden': 'true' }, 'Publicar'));
    janela = ui.janela.abrir({ titulo: 'Novo comunicado da rede', subtitulo: 'Secretaria de Educação · nada é enviado fora da demonstração', icone: 'campaign', familia: 'c-com', largura: 560, corpo: form, abridor: abridor, focoInicial: cTitulo.input, sujo: function () { return sujo; },
      rodape: [h('button', { type: 'button', class: 'btn-secondary', onclick: function () { janela.fechar('cancelar'); } }, 'Cancelar'), h('button', { type: 'button', class: 'btn-primary', onclick: salvar }, ui.icone('publish'), 'Publicar')] });
    return janela;
  }
  function abrirDetalhe(c, abridor) {
    var janela;
    var corpo = h('div', { class: 'det' },
      h('div', { class: 'det-topo' }, ui.cti('campaign', 'c-com', { tam: 'big' }),
        h('div', null, h('div', { class: 'row', style: { gap: '6px' } }, ui.pill(T.rotulo('categoriaComunicado', c.categoria), { sm: true, icone: 'label' }), ui.pill(T.rotulo('publico', c.publico), { sm: true, icone: 'group' }), ui.pill(alcance(c), { sm: true, icone: c.escola ? 'school' : 'account_balance' }), c.agendado ? ui.pill('Agendado', { sm: true, tom: 'info', icone: 'schedule' }) : null),
          h('p', { class: 'det-sub' }, (c.agendado ? 'Agendado para ' : 'Publicado em ') + D.fmtDataHora(c.publicado_em) + (c.autor ? ' · ' + c.autor.nome : '')))),
      h('p', { class: 'det-texto' }, c.corpo),
      c.requer_confirmacao ? G.callout(null, 'task_alt', 'Confirmação de leitura pedida', S.plural(c.confirmadas, 'confirmação registrada', 'confirmações registradas') + ' na demonstração. A lista de quem confirmou fica com cada escola, não com a rede.') : G.callout(null, 'info', 'Sem confirmação de leitura', 'Este comunicado é informativo: aparece no aplicativo e no portal, sem pedir confirmação.'));
    janela = ui.janela.abrir({ titulo: c.titulo, subtitulo: 'Comunicado da rede · ' + alcance(c), icone: 'campaign', familia: 'c-com', largura: 720, corpo: corpo, abridor: abridor, aoFechar: function () { O.refoco('scom-abre-' + c.id); },
      rodape: h('button', { type: 'button', class: 'btn-secondary', onclick: function () { janela.fechar('fechar'); } }, 'Fechar') });
    return janela;
  }

  BFCO.views.secretaria.comunicados = {
    titulo: function () { return 'Comunicados'; },
    tabelas: ['comunicados', 'leituras_comunicado'],
    render: function (ctx) {
      var local = ctx.local;
      local.filtro = local.filtro || 'todos'; local.tab = local.tab || {};
      var todos = q.comunicadosDaRede();
      function filtrar() { return todos.filter(function (c) { return local.filtro === 'todos' || (local.filtro === 'rede' ? !c.escola_id : (local.filtro === 'unidade' ? !!c.escola_id : (local.filtro === 'agendados' ? c.agendado : c.publico === local.filtro))); }); }
      function resumo(l) { return S.plural(l.length, 'comunicado', 'comunicados') + (l.length !== todos.length ? ' no filtro' : ''); }
      function conta(fn) { return todos.filter(fn).length; }
      var lista = filtrar();
      var tabela = ui.tabela({ caption: 'Comunicados da Secretaria', estado: local.tab, porPagina: 10, selo: true, unidade: 'comunicados', linhas: lista, idLinha: function (c) { return c.id; },
        aoClicarLinha: function (c) { abrirDetalhe(c, document.getElementById('scom-abre-' + c.id)); },
        vazio: { icone: 'campaign', titulo: 'Nenhum comunicado neste filtro', texto: 'Troque o filtro ou publique um novo comunicado.' },
        colunas: [
          { chave: 'titulo', rotulo: 'Comunicado', render: function (c) { return h('div', { class: 'td-pessoa' }, ui.cti('campaign', 'c-com', { tam: 'sm' }), h('div', { style: { minWidth: '0' } }, h('button', { type: 'button', class: 'tbl-link lnk-btn', id: 'scom-abre-' + c.id, 'aria-haspopup': 'dialog', onclick: function (ev) { abrirDetalhe(c, ev.currentTarget); } }, c.titulo), h('div', { class: 'td-sec' }, T.rotulo('categoriaComunicado', c.categoria) + ' · ' + T.rotulo('publico', c.publico)))); } },
          { chave: 'alcance', rotulo: 'Alcance', valor: function (c) { return alcance(c); }, render: function (c) { return c.escola ? S.linkEscola(c.escola) : ui.pill('Toda a rede', { sm: true, icone: 'account_balance' }); } },
          { chave: 'publicado_em', rotulo: 'Publicação', valor: function (c) { return c.publicado_em; }, render: function (c) { return h('span', { class: 'mono' }, (c.agendado ? 'agendado · ' : '') + D.fmtDataHora(c.publicado_em)); } },
          { chave: 'autor', rotulo: 'Autor', valor: function (c) { return c.autor ? c.autor.nome : ''; }, render: function (c) { return c.autor ? c.autor.nome : '—'; } },
          { chave: 'conf', rotulo: 'Confirmação', ordenavel: false, render: function (c) { return c.requer_confirmacao ? h('span', null, h('span', { class: 'mono' }, String(c.confirmadas)), h('span', { class: 'td-sec' }, ' confirmaram')) : h('span', { class: 'td-sec' }, 'não pedida'); } }
        ] });
      var filtros = ui.filtros({ chips: [{ chave: 'todos', rotulo: 'Todos', contagem: todos.length }, { chave: 'rede', rotulo: 'Toda a rede', icone: 'account_balance', contagem: conta(function (c) { return !c.escola_id; }) }, { chave: 'unidade', rotulo: 'Por unidade', icone: 'school', contagem: conta(function (c) { return !!c.escola_id; }) }, { chave: 'familias', rotulo: 'Famílias', icone: 'family_restroom', contagem: conta(function (c) { return c.publico === 'familias'; }) }, { chave: 'equipe', rotulo: 'Equipe', icone: 'badge', contagem: conta(function (c) { return c.publico === 'equipe'; }) }, { chave: 'agendados', rotulo: 'Agendados', icone: 'schedule', contagem: conta(function (c) { return c.agendado; }) }],
        ativo: local.filtro, rotuloChips: 'Filtrar comunicados', resumo: resumo(lista), aoEscolher: function (c) { local.filtro = c; var l = filtrar(); tabela.atualizar(l); filtros.resumo(resumo(l)); } });
      return h('section', { class: 'view view-secretaria-comunicados' },
        P.cabecalho({ eyebrow: S.eyebrow(ctx), titulo: 'Comunicados', sub: 'Avisos da Secretaria para toda a rede ou para uma unidade, por público. Publicados no aplicativo e no portal, com registro.',
          direita: h('button', { type: 'button', class: 'btn-primary', 'data-acao': 'novoComunicado', 'aria-haspopup': 'dialog' }, ui.icone('campaign'), 'Novo comunicado') }),
        P.card('Comunicados publicados pela Secretaria', h('div', { class: 'stack' }, filtros.el, tabela.el), { icone: 'campaign', familia: 'c-com', sub: 'Os comunicados de cada escola ficam na Comunicação da unidade' }),
        G.callout(null, 'lock', T.avisos.canalInstitucional, 'A rede acompanha o alcance e a contagem de confirmações. Não há lista pública de leitura nem conversa privada entre adultos e estudantes.'),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    },
    acoes: {
      novoComunicado: function (ev, el, ctx) { abrirNovo(el, ctx); }
    }
  };
})(window.BFCO);
