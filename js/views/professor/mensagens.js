/* js/views/professor/mensagens.js — P6 "Mensagens" (#/professor/mensagens; PLANO §3.5; CTX §7, §11): mensagens institucionais
   com responsáveis (aba Responsáveis) e com estudantes das próprias disciplinas (aba Estudantes), sempre com contexto
   (estudante, turma), registro e acompanhamento da escola. Nada de conversa irrestrita adulto–menor (CLAUDE.md regra 6).
   Responder (único primário) grava em `mensagens` com simulada = true, rotulada "Enviada na demonstração", e notifica o
   destinatário; "Solicitar reunião" grava em `reunioes` (aparece na agenda do professor e da família). Toasts honestos:
   "Mensagem registrada na demonstração. Nada foi enviado." Texto digitado só por textContent (K10). */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, P = BFCO.views.comum.partes, db = BFCO.db;
  var ABAS = [{ chave: 'responsaveis', rotulo: 'Responsáveis', icone: 'family_restroom', canais: ['professor'] }, { chave: 'estudantes', rotulo: 'Estudantes', icone: 'person', canais: ['estudante_professor'] }];

  function autorNome(m, c) {
    if (m.autor_tipo === 'profissional') { var p = db.get('profissionais', m.autor_id); return p ? p.nome : 'Escola'; }
    if (m.autor_tipo === 'responsavel') { return c.responsavel ? c.responsavel.nome : 'Responsável'; }
    if (m.autor_tipo === 'estudante') { return c.estudante ? c.estudante.nome : 'Estudante'; }
    return 'Sistema';
  }
  function contexto(c) {
    var partes = [];
    if (c.canal === 'estudante_professor') { partes.push(c.estudante ? c.estudante.nome : ''); }
    else { partes.push(c.responsavel ? c.responsavel.nome : ''); if (c.estudante) { partes.push('sobre ' + c.estudante.nome); } }
    if (c.turma) { partes.push(c.turma.nome); }
    return partes.filter(Boolean).join(' · ');
  }
  function bolha(m, c, profId) {
    var minha = m.autor_tipo === 'profissional' && m.autor_id === profId;
    if (m.autor_tipo === 'sistema') { return h('div', { class: 'bolha is-sistema', role: 'listitem' }, ui.icone('info'), ' ', m.texto, ' · ' + D.fmtDataHora(m.enviada_em)); }
    return h('div', { class: 'bolha' + (minha ? ' is-minha' : ''), role: 'listitem' },
      h('div', { class: 'bolha-meta' }, h('strong', null, autorNome(m, c)), h('span', { class: 'mono' }, D.fmtDataHora(m.enviada_em)), m.simulada ? ui.pill(T.avisos.enviadaDemo, { tom: 'nv', icone: 'science', sm: true }) : null),
      h('p', { class: 'bolha-txt' }, m.texto));
  }

  BFCO.views.professor.mensagens = {
    titulo: function () { return 'Mensagens'; },
    tabelas: ['conversas', 'mensagens', 'reunioes'],
    render: function (ctx) {
      var local = ctx.local;
      var ud = q.usuarioDemoAtual(), profId = ud ? ud.ref_id : 'prof-01';
      if (ctx.query.conversa && db.get('conversas', ctx.query.conversa)) { local.conversaId = ctx.query.conversa; var cq = db.get('conversas', ctx.query.conversa); local.aba = cq.canal === 'estudante_professor' ? 'estudantes' : 'responsaveis'; }
      local.aba = local.aba || 'responsaveis';
      var aba = ABAS.filter(function (a) { return a.chave === local.aba; })[0] || ABAS[0];
      var conversas = q.conversasDoProfissional(profId, aba.canais);
      var abertas = {};
      ABAS.forEach(function (a) { abertas[a.chave] = q.conversasDoProfissional(profId, a.canais).filter(function (c) { return c.situacao === 'aberta'; }).length; });
      if (!local.conversaId || !conversas.some(function (c) { return c.id === local.conversaId; })) { local.conversaId = conversas.length ? conversas[0].id : null; }
      var atual = conversas.filter(function (c) { return c.id === local.conversaId; })[0] || null;

      var abas = ui.abas({ rotulo: 'Canal', ativa: local.aba, abas: ABAS.map(function (a) { return { chave: a.chave, rotulo: a.rotulo, icone: a.icone, contagem: abertas[a.chave] || undefined }; }), aoTrocar: function (k) { local.aba = k; local.conversaId = null; BFCO.router.atualizar(); } });

      var lista = h('div', { class: 'msgs-lista', role: 'list', 'aria-label': 'Conversas com ' + aba.rotulo.toLowerCase() }, conversas.length ? conversas.map(function (c) {
        var sel = atual && c.id === atual.id;
        return h('button', { type: 'button', class: 'msg-item', role: 'listitem', 'aria-current': sel ? 'true' : null, 'data-acao': 'abrirConversa', 'data-id': c.id },
          ui.avatar(ui.iniciais(c.canal === 'estudante_professor' ? (c.estudante ? c.estudante.nome : '') : (c.responsavel ? c.responsavel.nome : '')), { tam: 'md' }),
          h('div', { class: 'msg-item-txt' },
            h('div', { class: 'msg-item-topo' }, h('span', { class: 'msg-item-assunto' }, c.assunto), c.ultima ? h('span', { class: 'msg-item-hora mono' }, P.quando(c.ultima.enviada_em)) : null),
            h('div', { class: 'msg-item-ctx' }, contexto(c)),
            c.ultima ? h('div', { class: 'msg-item-trecho' }, (c.ultima.autor_tipo === 'profissional' ? 'Você: ' : '') + c.ultima.texto) : null,
            h('div', null, ui.selo('conversa', c.situacao, { sm: true }))));
      }) : P.vazio({ icone: 'forum', titulo: 'Nenhuma conversa', texto: 'Não há conversas neste canal na demonstração.' }));

      var painel;
      if (!atual) {
        painel = P.vazio({ icone: 'chat', titulo: 'Escolha uma conversa', texto: 'As conversas ficam registradas e podem ser acompanhadas pela coordenação.' });
      } else {
        var encerrada = atual.situacao === 'encerrada';
        var eEstudante = atual.canal === 'estudante_professor';
        var campo = ui.campo({ id: 'resposta-' + atual.id, tipo: 'textarea', rotulo: 'Sua resposta', placeholder: eEstudante ? 'Responda à dúvida do estudante. A conversa fica registrada para a escola.' : 'Escreva a resposta ao responsável.', attrs: { maxlength: '600', rows: '3' } });
        var form = encerrada ? h('div', { class: 'callout' }, ui.icone('lock'), h('div', null, h('span', { class: 'callout-k' }, 'Conversa encerrada'), h('p', null, 'Encerrada pela escola. Um novo contato começa pela coordenação.')))
          : h('form', { class: 'msgs-form stack', 'data-acao': 'responder', 'data-id': atual.id, novalidate: true },
            campo.el,
            h('div', { class: 'btn-row msgs-form-acoes' },
              eEstudante ? null : h('button', { type: 'button', class: 'btn-secondary', 'data-acao': 'solicitarReuniao', 'data-id': atual.id }, ui.icone('handshake'), 'Solicitar reunião'),
              h('button', { type: 'submit', class: 'btn-primary' }, ui.icone('send'), 'Responder')));
        painel = h('div', { class: 'msgs-conversa' },
          h('div', { class: 'msgs-conversa-hd' },
            ui.cti(eEstudante ? 'person' : 'family_restroom', eEstudante ? 'c-aluno' : 'c-com'),
            h('div', { style: { minWidth: '0' } }, h('h2', { class: 'card-title' }, atual.assunto), h('div', { class: 'card-sub' }, contexto(atual) + (atual.turma ? '' : ''))),
            h('div', { class: 'card-acoes' }, ui.selo('conversa', atual.situacao, { sm: true }))),
          h('div', { class: 'callout ' + (eEstudante ? 'info' : '') }, ui.icone(eEstudante ? 'visibility' : 'verified_user'), h('div', null, h('span', { class: 'callout-k' }, eEstudante ? T.avisos.conversaEstudante : T.avisos.canalInstitucional), h('p', null, eEstudante ? 'O estudante só fala com professores das próprias disciplinas. A coordenação pode acompanhar e o responsável pode consultar.' : 'Mensagens sobre o estudante transitam em canal institucional, com registro e encaminhamento.'))),
          h('div', { class: 'bolhas', role: 'list', 'aria-label': 'Mensagens da conversa' }, atual.mensagens.map(function (m) { return bolha(m, atual, profId); })),
          form);
        local._campo = campo;
      }

      return h('section', { class: 'view view-mensagens' },
        P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def), titulo: 'Mensagens', sub: 'Canais institucionais com registro: responsáveis das suas turmas e estudantes das suas disciplinas. Respostas e solicitações ficam registradas na demonstração; nada é enviado.' }),
        abas.el,
        h('div', { class: 'msgs-grid' }, h('div', { class: 'card msgs-card-lista' }, lista), h('div', { class: 'card msgs-card-conversa' }, h('div', { class: 'card-bd' }, painel))));
    },
    acoes: {
      abrirConversa: function (ev, el, ctx) { ctx.local.conversaId = el.getAttribute('data-id'); BFCO.router.atualizar(); var sel = document.querySelector('.msg-item[aria-current="true"]'); if (sel) { BFCO.dom.focoSeguro(sel); } },
      responder: function (ev, el, ctx) {
        var id = el.getAttribute('data-id'), c = q.conversa(id);
        var campo = ctx.local._campo;
        if (!c || !campo) { return; }
        var texto = campo.valor().trim();
        if (!texto) { campo.erro('Escreva a mensagem antes de registrar.'); campo.focar(); return; }
        campo.erro(null);
        var ud = q.usuarioDemoAtual(), profId = ud ? ud.ref_id : 'prof-01';
        var agora = P.agora();
        db.lote(function () {
          db.insert('mensagens', { conversa_id: c.id, autor_tipo: 'profissional', autor_id: profId, texto: texto, enviada_em: agora, simulada: true });
          db.update('conversas', c.id, { situacao: 'respondida' });
          var prof = db.get('profissionais', profId);
          if (c.canal === 'estudante_professor' && c.estudante_id) { db.insert('notificacoes', { destinatario_tipo: 'estudante', destinatario_id: c.estudante_id, tipo: 'mensagem', titulo: (prof ? prof.nome : 'Professor(a)') + ' respondeu: ' + c.assunto, ref_tabela: 'conversas', ref_id: c.id, criada_em: agora, lida: false }); }
          else if (c.responsavel_id) { db.insert('notificacoes', { destinatario_tipo: 'responsavel', destinatario_id: c.responsavel_id, tipo: 'mensagem', titulo: (prof ? prof.nome : 'Professor(a)') + ' respondeu: ' + c.assunto, ref_tabela: 'conversas', ref_id: c.id, criada_em: agora, lida: false }); }
        });
        ui.toast(T.toasts.mensagemRegistrada, { icone: 'mark_chat_read' });
        var f = document.getElementById('resposta-' + c.id); if (f) { BFCO.dom.focoSeguro(f); }
      },
      solicitarReuniao: function (ev, el, ctx) {
        var id = el.getAttribute('data-id'), c = q.conversa(id);
        if (!c || !c.responsavel_id) { return; }
        var ud = q.usuarioDemoAtual(), profId = ud ? ud.ref_id : 'prof-01';
        var quando = D.somarDias(D.HOJE, 3);
        while (!D.diaLetivo(quando)) { quando = D.somarDias(quando, 1); }
        var inicio = quando + 'T11:30';
        ui.modal.confirmar({ titulo: 'Solicitar reunião com ' + c.responsavel.nome + '?', texto: 'A solicitação fica registrada na demonstração para ' + D.fmtExtensa(quando) + ', às 11h30, e aparece na agenda da família' + (c.estudante ? ' de ' + c.estudante.nome : '') + '. Nada é enviado.', confirmar: 'Solicitar', icone: 'handshake', abridor: el })
          .then(function (ok) {
            if (!ok) { return; }
            var agora = P.agora();
            db.lote(function () {
              db.insert('reunioes', { escola_id: c.escola_id, responsavel_id: c.responsavel_id, profissional_id: profId, estudante_id: c.estudante_id || null, inicio: inicio, situacao: 'solicitada' });
              db.insert('mensagens', { conversa_id: c.id, autor_tipo: 'sistema', autor_id: null, texto: 'Reunião solicitada para ' + D.fmt(quando) + ' às 11:30 (registro da demonstração).', enviada_em: agora, simulada: true });
              var prof = db.get('profissionais', profId);
              db.insert('notificacoes', { destinatario_tipo: 'responsavel', destinatario_id: c.responsavel_id, tipo: 'evento', titulo: (prof ? prof.nome : 'Professor(a)') + ' solicitou reunião para ' + D.fmtCurta(quando) + ', 11h30', ref_tabela: 'conversas', ref_id: c.id, criada_em: agora, lida: false });
            });
            ui.toast(T.toasts.reuniaoSolicitada, { icone: 'handshake', acao: { rotulo: 'Ver na agenda', href: '#/professor/agenda' } });
          });
      }
    }
  };
})(window.BFCO);
