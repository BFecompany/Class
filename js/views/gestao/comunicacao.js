/* js/views/gestao/comunicacao.js — G8 Comunicação (#/gestao/comunicacao; PLANO §3.4, §6 E4; CTX §6, §11): abas Comunicados
   (com confirmação de leitura por proporção), Atendimento (conversas institucionais com registro + solicitações de documentos)
   e Reuniões. Janela "Novo comunicado" (560px) grava em comunicados + notificações aos destinatários da unidade: a Família vê
   o comunicado na hora. Toda ação simulada confirma com honestidade: nada é enviado fora da demonstração. Sem chat privado
   adulto–menor: só canais institucionais com registro (CLAUDE.md regra 6). Um .btn-primary por vista (página e janela). */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, P = BFCO.views.comum.partes, G = BFCO.views.gestao.comum, db = BFCO.db;
  var ABAS = [{ chave: 'comunicados', rotulo: 'Comunicados', icone: 'campaign' }, { chave: 'atendimento', rotulo: 'Atendimento', icone: 'handshake' }, { chave: 'reunioes', rotulo: 'Reuniões', icone: 'event' }];
  var PUBLICOS = ['familias', 'estudantes', 'equipe', 'todos'], CATEGORIAS = ['aviso', 'evento', 'servico', 'pedagogico'];

  function autorAtual() { var ud = q.usuarioDemoAtual(); return ud ? ud.ref_id : 'prof-dir-01'; }

  /* ---------- escrita ---------- */
  function publicarComunicado(d, escola) {
    var agora = P.agora(), com;
    db.lote(function () {
      com = db.insert('comunicados', { escopo: d.escopo, escola_id: escola.id, turma_id: d.escopo === 'turma' ? d.turma_id : null, publico: d.publico, categoria: d.categoria, titulo: d.titulo, corpo: d.corpo, publicado_em: d.agendado_para || agora, agendado_para: d.agendado_para || null, requer_confirmacao: !!d.requer_confirmacao, autor_id: autorAtual(), publicado_na_demo: true });
      if (d.agendado_para) { return; }
      var estudantes = d.escopo === 'turma' ? q.estudantesDaTurma(d.turma_id) : q.estudantesDaEscola(escola.id);
      var respVistos = {};
      estudantes.forEach(function (e) {
        if (d.publico === 'estudantes' || d.publico === 'todos') { db.insert('notificacoes', { destinatario_tipo: 'estudante', destinatario_id: e.id, tipo: 'comunicado', titulo: d.titulo, ref_tabela: 'comunicados', ref_id: com.id, criada_em: agora, lida: false }); }
        if (d.publico === 'familias' || d.publico === 'todos') {
          q.responsaveisDoEstudante(e.id).forEach(function (r) { if (!r.vinculo.autorizado || respVistos[r.id]) { return; } respVistos[r.id] = true; db.insert('notificacoes', { destinatario_tipo: 'responsavel', destinatario_id: r.id, tipo: 'comunicado', titulo: d.titulo, ref_tabela: 'comunicados', ref_id: com.id, criada_em: agora, lida: false }); });
        }
      });
    });
    return com;
  }
  function encaminhar(conversa, prof) {
    var agora = P.agora();
    db.lote(function () {
      db.update('conversas', conversa.id, { profissional_id: prof.id, canal: prof.funcao === 'coordenacao' ? 'coordenacao' : (prof.funcao === 'secretaria_escolar' ? 'secretaria_escolar' : conversa.canal), situacao: 'aberta' });
      db.insert('mensagens', { conversa_id: conversa.id, autor_tipo: 'sistema', autor_id: null, texto: 'Atendimento encaminhado para ' + prof.nome + ' (' + T.rotulo('funcao', prof.funcao) + ') na demonstração.', enviada_em: agora, simulada: true });
    });
  }
  function confirmarReuniao(r) {
    var agora = P.agora();
    db.lote(function () {
      db.update('reunioes', r.id, { situacao: 'confirmada' });
      db.insert('notificacoes', { destinatario_tipo: 'responsavel', destinatario_id: r.responsavel_id, tipo: 'evento', titulo: 'Reunião confirmada para ' + D.fmtCurta(r.inicio) + ', ' + D.soHora(r.inicio), ref_tabela: 'reunioes', ref_id: r.id, criada_em: agora, lida: false });
      if (r.profissional_id) { db.insert('notificacoes', { destinatario_tipo: 'profissional', destinatario_id: r.profissional_id, tipo: 'evento', titulo: 'Reunião com ' + (r.responsavel ? r.responsavel.nome : 'responsável') + ' confirmada para ' + D.fmtCurta(r.inicio) + ', ' + D.soHora(r.inicio), ref_tabela: 'reunioes', ref_id: r.id, criada_em: agora, lida: false }); }
    });
  }

  /* ---------- janelas ---------- */
  function abrirNovoComunicado(abridor, ctx) {
    var escola = G.escolaAtual(ctx), turmas = q.turmasDaEscola(escola.id), sujo = false;
    function marcar() { sujo = true; }
    var cTitulo = ui.campo({ id: 'nc-titulo', rotulo: 'Título', obrigatorio: true, placeholder: 'Ex.: Reunião de pais do 5º ano', attrs: { maxlength: '90', autocomplete: 'off' }, aoMudar: function () { marcar(); if (cTitulo.valor().trim().length >= 5) { cTitulo.erro(null); } } });
    var cCorpo = ui.campo({ id: 'nc-corpo', rotulo: 'Texto do comunicado', tipo: 'textarea', obrigatorio: true, placeholder: 'O que a família ou a equipe precisa saber, com data, horário e o que fazer.', attrs: { maxlength: '800' }, aoMudar: function () { marcar(); if (cCorpo.valor().trim().length >= 10) { cCorpo.erro(null); } } });
    var cPublico = ui.campo({ id: 'nc-publico', rotulo: 'Público', tipo: 'select', valor: 'familias', opcoes: PUBLICOS.map(function (p) { return { valor: p, rotulo: T.rotulo('publico', p) }; }), aoMudar: marcar });
    var cCat = ui.campo({ id: 'nc-cat', rotulo: 'Categoria', tipo: 'select', valor: 'aviso', opcoes: CATEGORIAS.map(function (c) { return { valor: c, rotulo: T.rotulo('categoriaComunicado', c) }; }), aoMudar: marcar });
    var cEscopo = ui.campo({ id: 'nc-escopo', rotulo: 'Alcance', tipo: 'select', valor: 'escola', opcoes: [{ valor: 'escola', rotulo: 'Toda a escola' }, { valor: 'turma', rotulo: 'Uma turma' }], aoMudar: function (v) { marcar(); cTurma.el.hidden = v !== 'turma'; } });
    var cTurma = ui.campo({ id: 'nc-turma', rotulo: 'Turma', tipo: 'select', valor: 'hz-5a', opcoes: turmas.map(function (t) { return { valor: t.id, rotulo: t.nome + ' · ' + T.rotulo('turno', t.turno) }; }), aoMudar: marcar });
    cTurma.el.hidden = true;
    var cAgendar = ui.campo({ id: 'nc-agendar', rotulo: 'Agendar para (opcional)', tipo: 'date', attrs: { min: D.somarDias(D.HOJE, 1) }, dica: 'Vazio publica agora na demonstração. Com data, fica agendado e só aparece às famílias nessa data.', aoMudar: function () { marcar(); cAgendar.erro(null); } });
    var chkConf = h('input', { type: 'checkbox', id: 'nc-conf', onchange: marcar });
    var conf = h('div', { class: 'field' }, h('label', { class: 'check', for: 'nc-conf' }, chkConf, 'Pedir confirmação de leitura'), h('span', { class: 'field-hint' }, 'A família confirma no aplicativo; a escola acompanha quem confirmou, sem lista pública.'));
    var form = h('form', { class: 'form-comunicado stack', novalidate: true, onsubmit: function (ev) { ev.preventDefault(); publicar(); } },
      G.callout('info', 'campaign', T.avisos.canalInstitucional, 'O comunicado aparece no aplicativo da família e no portal do estudante da unidade. Nenhuma mensagem, e-mail ou SMS sai desta demonstração.'),
      cTitulo.el, cCorpo.el, ui.campoLinha(cPublico, cCat), ui.campoLinha(cEscopo, cTurma), cAgendar.el, conf,
      h('button', { type: 'submit', class: 'sr-only', tabindex: '-1', 'aria-hidden': 'true' }, 'Publicar'));
    var janela;
    function validar() {
      var ok = true, primeiro = null;
      function falha(c, msg) { c.erro(msg); ok = false; primeiro = primeiro || c; }
      if (cTitulo.valor().trim().length < 5) { falha(cTitulo, 'Informe um título com pelo menos 5 letras.'); } else { cTitulo.erro(null); }
      if (cCorpo.valor().trim().length < 10) { falha(cCorpo, 'Escreva o texto do comunicado (pelo menos 10 letras).'); } else { cCorpo.erro(null); }
      if (cAgendar.valor() && cAgendar.valor() <= D.HOJE) { falha(cAgendar, 'Para agendar, escolha uma data depois de hoje (' + D.fmtCurta(D.HOJE) + ').'); } else { cAgendar.erro(null); }
      if (primeiro) { primeiro.focar(); }
      return ok;
    }
    function publicar() {
      if (!validar()) { return; }
      var agendado = cAgendar.valor() ? cAgendar.valor() + 'T07:00' : null;
      var com = publicarComunicado({ titulo: cTitulo.valor().trim(), corpo: cCorpo.valor().trim(), publico: cPublico.valor(), categoria: cCat.valor(), escopo: cEscopo.valor(), turma_id: cTurma.valor(), agendado_para: agendado, requer_confirmacao: chkConf.checked }, escola);
      sujo = false;
      janela.fechar('acao');
      ctx.local.aba = 'comunicados';
      var familiaVe = !agendado && (com.publico === 'familias' || com.publico === 'todos') && (com.escopo !== 'turma' || q.estudantesDaTurma(com.turma_id).some(function (e) { return e.id === 'est-001'; }));
      ui.toast(agendado ? 'Comunicado agendado na demonstração para ' + D.fmtCurta(agendado) + '. Nada foi enviado.' : T.toasts.comunicadoPublicado, { icone: 'campaign', acao: familiaVe ? { rotulo: 'Ver como Família', href: '#/familia?estudante=est-001' } : null });
    }
    janela = ui.janela.abrir({ titulo: 'Novo comunicado', subtitulo: escola.nome_curto + ' · nada é enviado fora da demonstração', icone: 'campaign', familia: 'c-com', largura: 560, corpo: form, abridor: abridor, focoInicial: cTitulo.input, sujo: function () { return sujo; },
      rodape: [h('button', { type: 'button', class: 'btn-secondary', onclick: function () { janela.fechar('cancelar'); } }, 'Cancelar'), h('button', { type: 'button', class: 'btn-primary', onclick: publicar }, ui.icone('publish'), 'Publicar')] });
    return janela;
  }
  function abrirComunicado(c, abridor) {
    var pct = c.destinatarios ? Math.round(100 * (c.requer_confirmacao ? c.confirmadas : c.leituras) / c.destinatarios) : null;
    var corpo = h('div', { class: 'det' },
      h('div', { class: 'det-topo' }, ui.cti('campaign', 'c-com', { tam: 'big' }),
        h('div', null, h('div', { class: 'row', style: { gap: '6px' } }, ui.pill(T.rotulo('categoriaComunicado', c.categoria), { sm: true, icone: 'label' }), ui.pill(T.rotulo('publico', c.publico), { sm: true, icone: 'group' }), c.turma ? ui.pill(c.turma.nome, { sm: true, icone: 'class' }) : ui.pill(T.rotulo('escopo', c.escopo), { sm: true, icone: c.escopo === 'rede' ? 'account_balance' : 'school' }), c.agendado ? ui.pill('Agendado', { tom: 'info', icone: 'schedule', sm: true }) : null, c.publicado_na_demo ? ui.pill('Publicado na demonstração', { tom: 'info', icone: 'fiber_new', sm: true }) : null),
          h('p', { class: 'det-sub' }, (c.agendado ? 'Agendado para ' : 'Publicado em ') + D.fmtDataHora(c.publicado_em) + (c.autor ? ' · ' + c.autor.nome : '')))),
      h('p', { class: 'det-texto' }, c.corpo),
      c.destinatarios !== null ? h('div', { class: 'det-entrega stack' },
        h('span', { class: 'legenda' }, c.requer_confirmacao ? 'Confirmação de leitura' : 'Leituras registradas'),
        ui.proporcao({ valor: c.requer_confirmacao ? c.confirmadas : c.leituras, total: c.destinatarios, rotulo: c.requer_confirmacao ? 'Confirmaram' : 'Leram', texto: T.numero(c.requer_confirmacao ? c.confirmadas : c.leituras) + ' de ' + T.numero(c.destinatarios) + ' responsáveis' + (pct !== null ? ' (' + pct + '%)' : ''), lg: true }),
        c.requer_confirmacao && c.confirmadas < c.destinatarios ? h('p', { class: 'small txt-3' }, 'Quem não confirmou recebe um lembrete no aplicativo. A lista nominal fica com a secretaria escolar, não é pública.') : null) : G.callout(null, 'info', 'Sem contagem de leitura', c.publico === 'equipe' ? 'Comunicados internos à equipe não pedem confirmação das famílias.' : 'Comunicados só a estudantes não têm confirmação de leitura por responsáveis.'));
    var acoes = [h('button', { type: 'button', class: 'btn-secondary', onclick: function () { j.fechar('fechar'); } }, 'Fechar')];
    if (c.requer_confirmacao && c.destinatarios && c.confirmadas < c.destinatarios && !c.agendado) {
      acoes.push(h('button', { type: 'button', class: 'btn-primary', onclick: function () { j.fechar('acao'); ui.toast(T.toasts.lembreteSimulado, { icone: 'notifications' }); } }, ui.icone('notifications'), 'Lembrar quem não confirmou (' + T.numero(c.destinatarios - c.confirmadas) + ')'));
    }
    var j = ui.janela.abrir({ titulo: c.titulo, icone: 'campaign', familia: 'c-com', largura: 720, corpo: corpo, abridor: abridor, rodape: acoes });
    return j;
  }
  function abrirConversa(c, abridor) {
    var corpo = h('div', { class: 'det' },
      h('div', { class: 'det-topo' }, ui.cti('handshake', 'c-com', { tam: 'big' }),
        h('div', null, h('div', { class: 'row', style: { gap: '6px' } }, ui.pill(T.rotulo('canalConversa', c.canal), { sm: true, icone: 'forum' }), ui.selo('conversa', c.situacao, { sm: true }), c.turma ? ui.pill(c.turma.nome, { sm: true, icone: 'class' }) : null),
          h('p', { class: 'det-sub' }, c.assunto))),
      P.dl([['Família', c.responsavel ? c.responsavel.nome : null], ['Estudante', c.estudante ? h('a', { class: 'lnk', href: '#/gestao/alunos/' + c.estudante.id }, c.estudante.nome) : null], ['Atendido por', c.profissional ? c.profissional.nome + ' · ' + T.rotulo('funcao', c.profissional.funcao) : null]]),
      h('div', { class: 'bolhas' }, c.mensagens.map(function (m) {
        if (m.autor_tipo === 'sistema') { return h('div', { class: 'bolha is-sistema' }, ui.icone('info'), m.texto); }
        var autor = m.autor_tipo === 'responsavel' ? db.get('responsaveis', m.autor_id) : (m.autor_tipo === 'estudante' ? db.get('estudantes', m.autor_id) : db.get('profissionais', m.autor_id));
        return h('div', { class: 'bolha' + (m.autor_tipo === 'profissional' ? ' is-minha' : '') }, h('div', { class: 'bolha-meta' }, h('strong', null, autor ? autor.nome : T.rotulo('autorTipo', m.autor_tipo)), h('span', null, D.fmtDataHora(m.enviada_em)), m.simulada ? ui.pill(T.avisos.enviadaDemo, { sm: true, icone: 'science' }) : null), h('div', { class: 'bolha-txt' }, m.texto));
      })),
      G.callout(null, 'lock', T.avisos.canalInstitucional, 'A gestão lê e encaminha; a resposta é dada pelo profissional responsável no próprio canal, com registro.'));
    var j = ui.janela.abrir({ titulo: 'Atendimento', subtitulo: c.assunto, icone: 'handshake', familia: 'c-com', largura: 720, corpo: corpo, abridor: abridor, rodape: h('button', { type: 'button', class: 'btn-secondary', onclick: function () { j.fechar('fechar'); } }, 'Fechar') });
    return j;
  }
  function menuEncaminhar(ancora, c, escola) {
    var equipe = db.select('lotacoes', function (l) { return l.escola_id === escola.id && ['coordenacao', 'secretaria_escolar', 'direcao'].indexOf(l.funcao) >= 0; }).map(function (l) { return db.get('profissionais', l.profissional_id); }).filter(Boolean);
    ui.popover.abrir(ancora, { titulo: 'Encaminhar para', alinhar: 'direita', itens: equipe.map(function (p) { return { rotulo: p.nome, descricao: T.rotulo('funcao', p.funcao), icone: 'badge', ativo: c.profissional_id === p.id, aoClicar: function () { if (c.profissional_id === p.id) { return; } encaminhar(c, p); ui.toast(T.toasts.encaminhamentoRegistrado, { icone: 'forward' }); } }; }) });
  }

  /* ---------- abas ---------- */
  function abaComunicados(ctx, escola, local) {
    local.filtroCom = local.filtroCom || 'todos'; local.tabCom = local.tabCom || {};
    var todos = q.comunicadosDaEscola(escola.id);
    var lista = todos.filter(function (c) { return local.filtroCom === 'todos' || (local.filtroCom === 'confirmacao' ? c.requer_confirmacao : c.publico === local.filtroCom); });
    var filtros = ui.filtros({ chips: [{ chave: 'todos', rotulo: 'Todos', contagem: todos.length }, { chave: 'familias', rotulo: 'Famílias', icone: 'family_restroom', contagem: todos.filter(function (c) { return c.publico === 'familias'; }).length }, { chave: 'estudantes', rotulo: 'Estudantes', icone: 'person', contagem: todos.filter(function (c) { return c.publico === 'estudantes'; }).length }, { chave: 'equipe', rotulo: 'Equipe', icone: 'badge', contagem: todos.filter(function (c) { return c.publico === 'equipe'; }).length }, { chave: 'confirmacao', rotulo: 'Com confirmação', icone: 'task_alt', contagem: todos.filter(function (c) { return c.requer_confirmacao; }).length }], ativo: local.filtroCom, rotuloChips: 'Filtrar comunicados', aoEscolher: function (c) { local.filtroCom = c; BFCO.router.atualizar(); } });
    var tabela = ui.tabela({ caption: 'Comunicados · ' + escola.nome_curto, estado: local.tabCom, porPagina: 10, selo: true, unidade: 'comunicados', linhas: lista, idLinha: function (c) { return c.id; }, aoClicarLinha: function (c, ev) { abrirComunicado(c, ev && ev.currentTarget); },
      vazio: { icone: 'campaign', titulo: 'Nenhum comunicado neste filtro' },
      colunas: [
        { chave: 'titulo', rotulo: 'Comunicado', render: function (c) { return h('div', { class: 'td-pessoa' }, ui.cti('campaign', 'c-com', { tam: 'sm' }), h('div', { style: { minWidth: '0' } }, h('button', { type: 'button', class: 'tbl-link lnk-btn', onclick: function (ev) { abrirComunicado(c, ev.currentTarget); } }, c.titulo), h('div', { class: 'td-sec' }, T.rotulo('categoriaComunicado', c.categoria) + ' · ' + T.rotulo('publico', c.publico) + ' · ' + (c.turma ? c.turma.nome : T.rotulo('escopo', c.escopo)))), c.publicado_na_demo ? ui.pill('Nova', { tom: 'info', icone: 'fiber_new', sm: true }) : null); } },
        { chave: 'publicado_em', rotulo: 'Publicado em', valor: function (c) { return c.publicado_em; }, render: function (c) { return h('span', { class: 'mono' }, (c.agendado ? 'agendado · ' : '') + D.fmtDataHora(c.publicado_em)); } },
        { chave: 'autor', rotulo: 'Autor', valor: function (c) { return c.autor ? c.autor.nome : ''; }, render: function (c) { return c.autor ? c.autor.nome : '—'; } },
        { chave: 'leitura', rotulo: 'Leitura', num: true, valor: function (c) { return c.destinatarios ? (c.requer_confirmacao ? c.confirmadas : c.leituras) / c.destinatarios : null; }, render: function (c) {
          if (!c.destinatarios) { return h('span', { class: 'td-sec' }, c.publico === 'equipe' ? 'interno à equipe' : 'sem confirmação'); }
          var n = c.requer_confirmacao ? c.confirmadas : c.leituras;
          return ui.proporcao({ valor: n, total: c.destinatarios, rotulo: c.requer_confirmacao ? 'Confirmaram' : 'Leram', texto: T.numero(n) + ' de ' + T.numero(c.destinatarios) + (c.requer_confirmacao ? ' confirmaram' : ' leram') });
        } }
      ] });
    return h('div', { class: 'stack' }, filtros.el, tabela.el, G.callout(null, 'lock', 'Leitura por responsável', 'A escola acompanha a proporção de leitura e lembra quem não confirmou. A lista nominal de leitura fica com a secretaria escolar, não é pública.'));
  }
  function abaAtendimento(ctx, escola, local) {
    local.filtroAt = local.filtroAt || 'todas'; local.tabAt = local.tabAt || {}; local.tabSol = local.tabSol || {};
    var todas = q.conversasDaEscola(escola.id).filter(function (c) { return c.canal !== 'estudante_professor'; });
    var lista = todas.filter(function (c) { return local.filtroAt === 'todas' || c.situacao === local.filtroAt; });
    var sols = q.solicitacoesDaEscola(escola.id);
    var filtros = ui.filtros({ chips: [{ chave: 'todas', rotulo: 'Todas', contagem: todas.length }, { chave: 'aberta', rotulo: 'Abertas', icone: 'schedule', contagem: todas.filter(function (c) { return c.situacao === 'aberta'; }).length }, { chave: 'respondida', rotulo: 'Respondidas', icone: 'check_circle', contagem: todas.filter(function (c) { return c.situacao === 'respondida'; }).length }, { chave: 'encerrada', rotulo: 'Encerradas', icone: 'remove', contagem: todas.filter(function (c) { return c.situacao === 'encerrada'; }).length }], ativo: local.filtroAt, rotuloChips: 'Filtrar atendimentos', aoEscolher: function (c) { local.filtroAt = c; BFCO.router.atualizar(); } });
    var tabela = ui.tabela({ caption: 'Atendimentos · ' + escola.nome_curto, estado: local.tabAt, porPagina: 10, selo: true, unidade: 'atendimentos', linhas: lista, idLinha: function (c) { return c.id; }, aoClicarLinha: function (c, ev) { abrirConversa(c, ev && ev.currentTarget); },
      vazio: { icone: 'handshake', titulo: 'Nenhum atendimento neste filtro' },
      colunas: [
        { chave: 'assunto', rotulo: 'Assunto', render: function (c) { return h('div', { class: 'td-pessoa' }, ui.cti('handshake', 'c-com', { tam: 'sm' }), h('div', { style: { minWidth: '0' } }, h('button', { type: 'button', class: 'tbl-link lnk-btn', onclick: function (ev) { abrirConversa(c, ev.currentTarget); } }, c.assunto), h('div', { class: 'td-sec' }, T.rotulo('canalConversa', c.canal) + (c.responsavel ? ' · ' + c.responsavel.nome : '') + (c.estudante ? ' · sobre ' + c.estudante.nome : '')))); } },
        { chave: 'prof', rotulo: 'Atendido por', valor: function (c) { return c.profissional ? c.profissional.nome : ''; }, render: function (c) { return c.profissional ? h('span', null, c.profissional.nome, h('span', { class: 'td-sec' }, ' · ' + T.rotulo('funcao', c.profissional.funcao))) : '—'; } },
        { chave: 'ultima', rotulo: 'Última mensagem', valor: function (c) { return c.ultima ? c.ultima.enviada_em : ''; }, render: function (c) { return c.ultima ? h('span', { class: 'mono' }, D.fmtDataHora(c.ultima.enviada_em)) : '—'; } },
        { chave: 'situacao', rotulo: 'Situação', valor: function (c) { return c.situacao; }, render: function (c) { return ui.selo('conversa', c.situacao, { sm: true }); } },
        { chave: 'acoes', rotulo: 'Ações', sr: true, classeTd: 'td-acoes', render: function (c) { return c.situacao === 'encerrada' ? null : h('button', { type: 'button', class: 'btn-secondary btn-sm', 'aria-haspopup': 'menu', 'aria-expanded': 'false', 'aria-label': 'Encaminhar atendimento: ' + c.assunto, onclick: function (ev) { menuEncaminhar(ev.currentTarget, c, escola); } }, ui.icone('forward'), 'Encaminhar'); } }
      ] });
    var tabelaSol = ui.tabela({ caption: 'Solicitações de documentos', estado: local.tabSol, porPagina: 10, selo: true, unidade: 'solicitações', linhas: sols, vazio: { icone: 'description', titulo: 'Nenhuma solicitação' }, colunas: [
      { chave: 'tipo', rotulo: 'Documento', valor: function (s) { return T.rotulo('tipoDocumento', s.tipo); }, render: function (s) { return h('div', { class: 'td-pessoa' }, ui.cti('description', 'c-equipe', { tam: 'sm' }), h('span', { class: 'tbl-link' }, T.rotulo('tipoDocumento', s.tipo))); } },
      { chave: 'estudante', rotulo: 'Estudante', valor: function (s) { return s.estudante ? s.estudante.nome : ''; }, render: function (s) { return s.estudante ? h('a', { class: 'tbl-link', href: '#/gestao/alunos/' + s.estudante.id + '?aba=matricula' }, s.estudante.nome) : '—'; } },
      { chave: 'resp', rotulo: 'Solicitante', valor: function (s) { return s.responsavel ? s.responsavel.nome : ''; }, render: function (s) { return s.responsavel ? s.responsavel.nome : '—'; } },
      { chave: 'aberta_em', rotulo: 'Aberta em', valor: function (s) { return s.aberta_em; }, render: function (s) { return h('span', { class: 'mono' }, D.fmtCurta(s.aberta_em)); } },
      { chave: 'situacao', rotulo: 'Situação', valor: function (s) { return s.situacao; }, render: function (s) { return ui.selo('solicitacao', s.situacao, { sm: true }); } }
    ] });
    return h('div', { class: 'stack' },
      G.callout('info', 'forum', T.avisos.canalInstitucional, 'Famílias falam com professor(a), coordenação ou secretaria escolar pelo aplicativo, sempre com registro. A conversa do estudante é só com o professor da disciplina e acompanhada pela escola; por isso não aparece aqui.'),
      P.card('Conversas com famílias', h('div', { class: 'stack' }, filtros.el, tabela.el), { icone: 'handshake', familia: 'c-com', sub: 'Encaminhar muda quem atende e registra a passagem na conversa' }),
      P.card('Solicitações de documentos', tabelaSol.el, { icone: 'description', familia: 'c-equipe', sub: 'Declarações, histórico e transferências pedidos pelo aplicativo · o atendimento completo é da Central de solicitações', semPadding: true }));
  }
  function abaReunioes(ctx, escola, local) {
    local.tabReu = local.tabReu || {};
    var lista = q.reunioesDaEscola(escola.id);
    var tabela = ui.tabela({ caption: 'Reuniões com famílias · ' + escola.nome_curto, estado: local.tabReu, porPagina: 10, selo: true, unidade: 'reuniões', linhas: lista, idLinha: function (r) { return r.id; }, vazio: { icone: 'event', titulo: 'Nenhuma reunião registrada' }, colunas: [
      { chave: 'inicio', rotulo: 'Quando', valor: function (r) { return r.inicio; }, render: function (r) { return h('span', { class: 'mono' }, D.fmtDiaSemanaCurto(r.inicio) + ' ' + D.fmtCurta(r.inicio) + ' · ' + D.soHora(r.inicio)); } },
      { chave: 'resp', rotulo: 'Família', valor: function (r) { return r.responsavel ? r.responsavel.nome : ''; }, render: function (r) { return h('div', { class: 'td-pessoa' }, ui.avatar(ui.iniciais(r.responsavel ? r.responsavel.nome : '?'), { tam: 'sm' }), h('div', null, h('span', { class: 'tbl-link' }, r.responsavel ? r.responsavel.nome : '—'), r.estudante ? h('div', { class: 'td-sec' }, 'sobre ', h('a', { class: 'lnk', href: '#/gestao/alunos/' + r.estudante.id }, r.estudante.nome)) : null)); } },
      { chave: 'prof', rotulo: 'Com', valor: function (r) { return r.profissional ? r.profissional.nome : ''; }, render: function (r) { return r.profissional ? h('span', null, r.profissional.nome, h('span', { class: 'td-sec' }, ' · ' + T.rotulo('funcao', r.profissional.funcao))) : '—'; } },
      { chave: 'situacao', rotulo: 'Situação', valor: function (r) { return r.situacao; }, render: function (r) { return ui.selo('reuniao', r.situacao, { sm: true }); } },
      { chave: 'acoes', rotulo: 'Ações', sr: true, classeTd: 'td-acoes', render: function (r) { return r.situacao === 'solicitada' ? h('button', { type: 'button', class: 'btn-secondary btn-sm', 'aria-label': 'Confirmar reunião com ' + (r.responsavel ? r.responsavel.nome : 'responsável'), onclick: function () { confirmarReuniao(r); ui.toast(T.toasts.reuniaoConfirmada, { icone: 'event_available', acao: { rotulo: 'Ver como Família', href: '#/familia/agenda?estudante=' + (r.estudante_id || 'est-001') } }); } }, ui.icone('event_available'), 'Confirmar') : null; } }
    ] });
    return h('div', { class: 'stack' }, tabela.el, G.callout(null, 'info', 'Reuniões pedidas pela família', 'A família solicita pelo aplicativo; a escola confirma e a reunião entra na agenda das duas partes. Confirmar aqui registra a confirmação na demonstração e avisa a família e o profissional; nada é enviado fora dela.'));
  }

  // E10: entrada da tela de consulta das conversas Estudante–professor (supervisão da coordenação)
  function atalhoSupervisao() {
    return h('div', { class: 'callout info' }, ui.icone('visibility'), h('div', null, h('span', { class: 'callout-k' }, 'Conversas entre estudantes e professores'),
      h('p', null, 'São conversas com registro, acompanhadas pela escola. A coordenação consulta todas, sem responder por esta tela. ', h('a', { class: 'lnk', href: '#/gestao/comunicacao/supervisao' }, 'Abrir supervisão de conversas', ui.icone('arrow_forward')))));
  }

  BFCO.views.gestao.comunicacao = {
    titulo: function () { return 'Comunicação'; },
    tabelas: ['comunicados', 'leituras_comunicado', 'conversas', 'mensagens', 'reunioes', 'solicitacoes_documentos'],
    render: function (ctx) {
      var local = ctx.local, escola = G.escolaAtual(ctx), nominal = G.temNominal(escola.id);
      if (ctx.query.aba && ABAS.some(function (a) { return a.chave === ctx.query.aba; }) && local.queryAba !== ctx.query.aba) { local.aba = ctx.query.aba; local.queryAba = ctx.query.aba; }
      local.aba = local.aba || 'comunicados';
      var cabecalho = P.cabecalho({ eyebrow: G.eyebrow(ctx), titulo: 'Comunicação', sub: 'Comunicados com confirmação de leitura, atendimento às famílias pelos canais institucionais e reuniões. Tudo com registro; nada sai da demonstração.',
        direita: nominal ? h('button', { type: 'button', class: 'btn-primary', 'data-acao': 'novoComunicado', 'aria-haspopup': 'dialog' }, ui.icone('campaign'), 'Novo comunicado') : null });
      if (!nominal) {
        var comRede = q.comunicadosDaEscola(escola.id);
        return h('section', { class: 'view view-gestao-comunicacao' }, cabecalho,
          G.hintNominal({ complemento: 'e não lista atendimentos nem reuniões', escolaId: escola.id }), atalhoSupervisao(),
          P.card('Comunicados visíveis à unidade', comRede.length ? h('div', { class: 'lista-simples' }, comRede.map(function (c) { return h('button', { type: 'button', class: 'ag-item ag-link', onclick: function (ev) { abrirComunicado(c, ev.currentTarget); } }, h('span', { class: 'ag-quando mono' }, D.fmtCurta(c.publicado_em)), ui.cti('campaign', 'c-com', { tam: 'sm' }), h('span', { class: 'ag-corpo' }, h('span', { class: 'ag-titulo' }, c.titulo), h('span', { class: 'ag-desc' }, T.rotulo('categoriaComunicado', c.categoria) + ' · ' + T.rotulo('escopo', c.escopo))), h('span', { class: 'ag-selos' }, ui.pill(T.rotulo('publico', c.publico), { sm: true, icone: 'group' }))); })) : P.vazio({ icone: 'campaign', titulo: 'Nenhum comunicado' }), { icone: 'campaign', familia: 'c-com' }),
          h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
      }
      var abertas = q.conversasDaEscola(escola.id).filter(function (c) { return c.situacao === 'aberta' && c.canal !== 'estudante_professor'; }).length;
      var solicitadas = q.reunioesDaEscola(escola.id).filter(function (r) { return r.situacao === 'solicitada'; }).length;
      var abas = ui.abas({ abas: [Object.assign({}, ABAS[0]), Object.assign({ contagem: abertas || null }, ABAS[1]), Object.assign({ contagem: solicitadas || null }, ABAS[2])], ativa: local.aba, rotulo: 'Seções da comunicação', aoTrocar: function (c) { local.aba = c; }, conteudo: function (c) {
        if (c === 'atendimento') { return abaAtendimento(ctx, escola, local); }
        if (c === 'reunioes') { return abaReunioes(ctx, escola, local); }
        return abaComunicados(ctx, escola, local);
      } });
      return h('section', { class: 'view view-gestao-comunicacao' }, cabecalho, abas.el, atalhoSupervisao(), h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    },
    acoes: {
      novoComunicado: function (ev, el, ctx) { abrirNovoComunicado(el, ctx); },
      usarHorizonte: G.usarHorizonte
    }
  };
})(window.BFCO);
