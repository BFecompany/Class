/* js/views/familia/conversa.js — F5 "Conversa" (#/familia/mensagens/:id; rota-janela 560 / página cheia no celular;
   PLANO §3.6; CTX §11): histórico e envio simulado num canal institucional. ":id" é uma conversa existente ou
   "nova:<canal>" (professor · coordenacao · secretaria_escolar), que só cria a conversa quando a primeira mensagem é
   registrada. Conversa do estudante com o professor abre em modo consulta (o responsável lê, não escreve).
   Conversa de outro estudante nunca abre: a tela pede para trocar o estudante. "Enviar mensagem" é o único primário;
   grava `mensagens` com simulada = true e avisa o profissional. Texto digitado só por textContent (K10). */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, q = BFCO.q, P = BFCO.views.comum.partes, db = BFCO.db;
  var CANAIS = ['professor', 'coordenacao', 'secretaria_escolar'];

  function responsavelAtual() { var ud = q.usuarioDemoAtual(); return ud ? ud.ref_id : 'resp-001'; }
  function resolver(id, respId, estId) {
    if (!id || !q.vinculoAutorizado(respId, estId)) { return null; }
    if (id.indexOf('nova:') === 0) {
      var canal = id.slice(5), prof = CANAIS.indexOf(canal) >= 0 ? q.profissionalDoCanal(canal, estId) : null;
      return prof ? { nova: true, canal: canal, profissional: prof } : null;
    }
    var c = q.conversa(id);
    if (!c) { return null; }
    if (c.estudante_id !== estId) { return { outro: true }; }
    if (c.canal === 'estudante_professor') { return { conversa: c, canal: c.canal, profissional: c.profissional, consulta: true }; }
    if (c.responsavel_id !== respId) { return null; }
    return { conversa: c, canal: c.canal, profissional: c.profissional };
  }
  function indisponivel(outro) {
    return P.vazio({ icone: outro ? 'swap_horiz' : 'search_off', titulo: outro ? 'Conversa de outro estudante' : 'Conversa não encontrada',
      texto: outro ? 'Esta conversa não é do estudante selecionado. Troque o estudante no topo para vê-la.' : 'Ela pode ter sido removida ao reiniciar a demonstração.',
      acao: { rotulo: 'Voltar às mensagens', href: '#/familia/mensagens' } });
  }

  BFCO.views.familia.conversa = {
    titulo: function (ctx) {
      var r = resolver(ctx.params.id, responsavelAtual(), ctx.store.get('estudanteFamiliaId'));
      if (!r || r.outro) { return 'Conversa'; }
      return r.nova ? 'Nova mensagem · ' + T.rotulo('canalConversa', r.canal) : r.conversa.assunto;
    },
    descricao: 'Conversa num canal institucional da escola, com registro. O envio é simulado: a mensagem aparece aqui e para o profissional, e nada sai da demonstração.',
    tabelas: ['conversas', 'mensagens'],
    render: function (ctx) {
      var respId = responsavelAtual(), estId = ctx.store.get('estudanteFamiliaId'), est = q.estudante(estId);
      var r = resolver(ctx.params.id, respId, estId);
      if (!r || !est) { return indisponivel(false); }
      if (r.outro) { return indisponivel(true); }
      var c = r.conversa || null, prof = r.profissional;
      if (c) { P.lerNotificacao('responsavel', respId, 'conversas', c.id); }
      var encerrada = c && c.situacao === 'encerrada';

      var aviso = r.consulta
        ? h('div', { class: 'callout info' }, ui.icone('visibility'), h('div', null, h('span', { class: 'callout-k' }, 'Somente consulta'), h('p', null, 'Conversa de ' + est.nome + ' com ' + (prof ? prof.nome : 'o(a) professor(a)') + '. Quem escreve é o estudante; você pode consultar e a coordenação acompanha.')))
        : h('div', { class: 'callout' }, ui.icone('verified_user'), h('div', null, h('span', { class: 'callout-k' }, T.avisos.canalInstitucional), h('p', null, 'A conversa fica registrada na escola e pode ser encaminhada à coordenação.')));

      var form = null;
      if (encerrada) {
        form = h('div', { class: 'callout' }, ui.icone('lock'), h('div', null, h('span', { class: 'callout-k' }, 'Conversa encerrada'), h('p', null, 'Encerrada pela escola. Para um novo assunto, comece outra mensagem pelo canal.')));
      } else if (!r.consulta) {
        var assunto = r.nova ? ui.campo({ id: 'fam-msg-assunto', rotulo: 'Assunto', placeholder: 'Ex.: Dúvida sobre a atividade', obrigatorio: true, attrs: { maxlength: '80', autocomplete: 'off' } }) : null;
        var texto = ui.campo({ id: 'fam-msg-texto', tipo: 'textarea', rotulo: r.nova ? 'Mensagem' : 'Sua mensagem', placeholder: 'Escreva para ' + (prof ? prof.nome : 'a escola') + '.', obrigatorio: true, attrs: { maxlength: '600', rows: '3' } });
        ctx.local._assunto = assunto; ctx.local._texto = texto;
        form = h('form', { class: 'stack conv-form', 'data-acao': 'enviar', novalidate: true },
          assunto ? assunto.el : null, texto.el,
          h('div', { class: 'det-acoes conv-acoes' },
            h('span', { class: 'small txt-3' }, 'Envio simulado: nada sai desta demonstração.'),
            h('button', { type: 'submit', class: 'btn-primary' }, ui.icone('send'), 'Enviar mensagem')));
      }

      return h('div', { class: 'det conv' },
        h('div', { class: 'det-topo' }, ui.cti(r.consulta ? 'visibility' : 'chat', r.consulta ? 'c-aluno' : 'c-com', { tam: 'big' }),
          h('div', { style: { minWidth: '0' } },
            h('div', { class: 'row', style: { gap: '6px' } }, ui.pill(T.rotulo('canalConversa', r.canal), { sm: true, icone: 'forum' }), c ? ui.selo('conversa', c.situacao, { sm: true }) : ui.pill('Nova conversa', { sm: true, icone: 'edit', tom: 'info' })),
            h('p', { class: 'det-sub' }, (prof ? prof.nome : 'Escola') + ' · sobre ' + est.nome))),
        aviso,
        c ? P.bolhas(c, { tipo: 'responsavel', id: respId }) : h('p', { class: 'small txt-3' }, 'Escreva a primeira mensagem. A conversa começa quando ela for registrada.'),
        form);
    },
    acoes: {
      enviar: function (ev, el, ctx) {
        var respId = responsavelAtual(), estId = ctx.store.get('estudanteFamiliaId');
        var r = resolver(ctx.params.id, respId, estId), assunto = ctx.local._assunto, texto = ctx.local._texto;
        if (!r || r.outro || r.consulta || !texto) { return; }
        var titulo = assunto ? assunto.valor().trim() : '', corpo = texto.valor().trim(), erro = null;
        if (assunto) { assunto.erro(titulo ? null : 'Informe o assunto.'); if (!titulo) { erro = assunto; } }
        texto.erro(corpo ? null : 'Escreva a mensagem antes de enviar.');
        if (!corpo && !erro) { erro = texto; }
        if (erro) { erro.focar(); return; }
        var agora = P.agora(), tb = q.turmaDoEstudante(estId), resp = db.get('responsaveis', respId), id = r.conversa ? r.conversa.id : null;
        db.lote(function () {
          if (!id) {
            id = db.insert('conversas', { canal: r.canal, escola_id: tb ? tb.escola_id : null, turma_id: r.canal === 'professor' && tb ? tb.id : null, estudante_id: estId, responsavel_id: respId, profissional_id: r.profissional.id, assunto: titulo, situacao: 'aberta' }).id;
          } else { db.update('conversas', id, { situacao: 'aberta' }); }
          db.insert('mensagens', { conversa_id: id, autor_tipo: 'responsavel', autor_id: respId, texto: corpo, enviada_em: agora, simulada: true });
          db.insert('notificacoes', { destinatario_tipo: 'profissional', destinatario_id: r.profissional.id, tipo: 'mensagem', titulo: (resp ? resp.nome : 'Responsável') + ' enviou mensagem: ' + (r.conversa ? r.conversa.assunto : titulo), ref_tabela: 'conversas', ref_id: id, criada_em: agora, lida: false });
        });
        ui.toast(T.toasts.mensagemRegistrada, { icone: 'mark_chat_read' });
        if (r.nova) { BFCO.router.substituir('#/familia/mensagens/' + id); return; }
        var campo = document.getElementById('fam-msg-texto'); if (campo) { BFCO.dom.focoSeguro(campo); }
      }
    }
  };
})(window.BFCO);
