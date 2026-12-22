/* js/views/estudante/mensagens.js — E5 "Mensagens" (#/estudante/mensagens; PLANO §3.7, §8.1 P12; CTX §9, §11):
   avisos da turma e da escola + "Falar com o professor". O estudante escreve SÓ aos professores das próprias disciplinas
   (q.professoresDoEstudante): nunca a outros adultos nem a outros estudantes. A conversa é institucional, com registro:
   a coordenação pode acompanhar, o responsável pode consultar (Família › Mensagens) e o professor a vê na aba Estudantes.
   Não há lista de contatos nem busca de pessoas: nada de conversa irrestrita (CLAUDE.md regra 6).
   "Enviar" (único primário) grava `mensagens` com simulada = true. Kids: textos curtos, campos e botões maiores.
   A conversa abre no lugar da lista (local.sel), com "Voltar aos professores". Texto digitado só por textContent (K10). */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, q = BFCO.q, P = BFCO.views.comum.partes, db = BFCO.db;

  function estudanteAtual(ctx) { var ud = q.usuarioDemoAtual(); return ud ? ud.ref_id : ctx.store.get('personaEstudante'); }
  function nomesDisciplinas(p) { return p.disciplinas.map(function (d) { return d.nome; }).join(', '); }
  // Seleção válida: conversa do próprio estudante ou rascunho para um professor das próprias disciplinas
  function resolver(sel, estId) {
    if (!sel) { return null; }
    var profs = q.professoresDoEstudante(estId);
    if (sel.indexOf('novo:') === 0) {
      var p = profs.filter(function (x) { return x.profissional.id === sel.slice(5); })[0];
      return p ? { novo: true, prof: p } : null;
    }
    var c = q.conversa(sel);
    if (!c || c.canal !== 'estudante_professor' || c.estudante_id !== estId) { return null; }
    var dono = profs.filter(function (x) { return x.profissional.id === c.profissional_id; })[0];
    return { conversa: c, prof: dono || { profissional: c.profissional, disciplinas: [] }, foraDaGrade: !dono };
  }

  BFCO.views.estudante.mensagens = {
    titulo: function () { return 'Mensagens'; },
    descricao: 'Avisos da turma e da escola e o canal "Falar com o professor": o estudante escreve só aos professores das próprias disciplinas, em conversa com registro que a coordenação acompanha e o responsável pode consultar.',
    tabelas: ['conversas', 'mensagens', 'comunicados'],
    render: function (ctx) {
      var local = ctx.local, estId = estudanteAtual(ctx), est = q.estudante(estId), kids = P.eKids(estId);
      if (local._est !== estId) { local._est = estId; local.aba = 'avisos'; local.sel = null; }
      if (local._hash !== ctx.hash) {
        local._hash = ctx.hash;
        if (ctx.query.conversa) { local.aba = 'professores'; local.sel = ctx.query.conversa; }
        else if (ctx.query.aba) { local.aba = ctx.query.aba === 'professores' ? 'professores' : 'avisos'; local.sel = null; }
      }
      var tb = q.turmaDoEstudante(estId), turma = tb ? q.turma(tb.id) : null;
      var avisos = turma ? q.comunicadosPara({ escolaId: turma.escola_id, turmaId: turma.id, publico: ['estudantes', 'todos'] }) : [];
      var profs = q.professoresDoEstudante(estId), conversas = q.conversasDoEstudante(estId);
      var atual = resolver(local.sel, estId);
      if (!atual) { local.sel = null; }

      function painelAvisos() {
        if (!avisos.length) { return P.vazio({ icone: 'campaign', titulo: 'Sem avisos novos', texto: 'Quando a escola publicar um aviso para a sua turma, ele aparece aqui.' }); }
        avisos.forEach(function (c) { P.lerNotificacao('estudante', estId, 'comunicados', c.id); });
        return h('div', { class: 'stack', role: 'feed', 'aria-label': 'Avisos da turma e da escola' }, (kids ? avisos.slice(0, 4) : avisos).map(function (c) { return P.aviso(c, null); }));
      }
      function avisoRegistro() {
        return h('div', { class: 'callout info' }, ui.icone('visibility'), h('div', null, h('span', { class: 'callout-k' }, T.avisos.conversaEstudante),
          h('p', null, kids ? 'A escola e seus responsáveis podem ver esta conversa.' : 'Você escreve só aos professores das suas disciplinas. A coordenação pode acompanhar e seu responsável pode consultar.')));
      }
      function painelProfessores() {
        if (!profs.length) { return P.vazio({ icone: 'forum', titulo: 'Sem professores cadastrados', texto: 'A sua turma não tem professores cadastrados nesta demonstração.' }); }
        return h('div', { class: 'stack' }, avisoRegistro(),
          h('div', { class: 'stack', role: 'list', 'aria-label': 'Professores das suas disciplinas' }, profs.map(function (p) {
            var lista = conversas.filter(function (c) { return c.profissional_id === p.profissional.id; });
            return h('section', { class: 'card prof-card', role: 'listitem', 'aria-label': p.profissional.nome },
              h('div', { class: 'card-hd' }, ui.avatar(ui.iniciais(p.profissional.nome), { tam: 'md' }), h('div', { style: { minWidth: '0' } }, h('h2', { class: 'card-title' }, p.profissional.nome), h('div', { class: 'card-sub' }, nomesDisciplinas(p)))),
              h('div', { class: 'card-bd stack' },
                lista.length ? h('div', { class: 'lin-lista' }, lista.map(function (c) {
                  var nova = !!q.notificacaoNaoLida('estudante', estId, 'conversas', c.id);
                  return P.linha({ acao: 'abrir', id: c.id, icone: 'chat', familia: 'c-com', titulo: c.assunto, sub: c.ultima ? P.quando(c.ultima.enviada_em) : null, trecho: c.ultima ? (c.ultima.autor_tipo === 'estudante' ? 'Você: ' : '') + c.ultima.texto : null,
                    selos: [nova ? ui.pill('Nova', { tom: 'info', icone: 'fiber_new', sm: true }) : null, ui.selo('conversa', c.situacao, { sm: true })] });
                })) : null,
                h('button', { type: 'button', class: 'btn-secondary lin-acao', 'data-acao': 'abrir', 'data-id': 'novo:' + p.profissional.id }, ui.icone('edit'), (lista.length ? 'Nova dúvida para ' : 'Escrever para ') + p.profissional.nome)));
          })));
      }
      function painelConversa() {
        var c = atual.conversa || null, p = atual.prof, encerrada = c && c.situacao === 'encerrada', form;
        if (c) { P.lerNotificacao('estudante', estId, 'conversas', c.id); }
        if (encerrada || atual.foraDaGrade) {
          form = h('div', { class: 'callout' }, ui.icone('lock'), h('div', null, h('span', { class: 'callout-k' }, 'Conversa encerrada'), h('p', null, 'Para uma nova dúvida, escolha o professor na lista.')));
        } else {
          var disc = atual.novo && p.disciplinas.length > 1 ? ui.campo({ id: 'est-msg-disc', tipo: 'select', rotulo: 'Sobre qual disciplina?', valor: p.disciplinas[0].id, opcoes: p.disciplinas.map(function (d) { return { valor: d.id, rotulo: d.nome }; }) }) : null;
          var texto = ui.campo({ id: 'est-msg-texto', tipo: 'textarea', rotulo: atual.novo ? 'Sua dúvida' : 'Sua mensagem', placeholder: kids ? 'Escreva sua dúvida aqui.' : 'Escreva sua dúvida sobre a aula ou a atividade.', obrigatorio: true, attrs: { maxlength: kids ? '300' : '600', rows: '3' } });
          local._disc = disc; local._texto = texto;
          form = h('form', { class: 'stack conv-form', 'data-acao': 'enviar', novalidate: true }, disc ? disc.el : null, texto.el,
            h('div', { class: 'det-acoes conv-acoes' }, h('span', { class: 'small txt-3' }, 'Envio simulado: nada sai desta demonstração.'), h('button', { type: 'submit', class: 'btn-primary' }, ui.icone('send'), 'Enviar')));
        }
        return h('div', { class: 'stack conv' },
          h('button', { type: 'button', class: 'btn-secondary conv-voltar', id: 'est-msg-voltar', 'data-acao': 'voltar' }, ui.icone('arrow_back'), 'Voltar aos professores'),
          h('div', { class: 'card' }, h('div', { class: 'card-hd' }, ui.avatar(ui.iniciais(p.profissional ? p.profissional.nome : ''), { tam: 'md' }),
            h('div', { style: { minWidth: '0' } }, h('h2', { class: 'card-title', id: 'est-msg-titulo', tabindex: '-1' }, c ? c.assunto : 'Nova dúvida para ' + p.profissional.nome), h('div', { class: 'card-sub' }, (p.profissional ? p.profissional.nome : 'Professor(a)') + (p.disciplinas.length ? ' · ' + nomesDisciplinas(p) : ''))),
            c ? h('div', { class: 'card-acoes' }, ui.selo('conversa', c.situacao, { sm: true })) : null),
            h('div', { class: 'card-bd stack' }, avisoRegistro(), c ? P.bolhas(c, { tipo: 'estudante', id: estId }) : null, form)));
      }

      var corpo = h('div', { class: 'view-corpo' });
      function desenhar() { BFCO.dom.limpar(corpo).appendChild(local.aba === 'avisos' ? painelAvisos() : (atual ? painelConversa() : painelProfessores())); }
      desenhar();
      var abertas = conversas.filter(function (c) { return !!q.notificacaoNaoLida('estudante', estId, 'conversas', c.id); }).length;
      var seg = ui.seg({ rotulo: 'O que ver', valor: local.aba, classe: 'seg-cheio', opcoes: [
        { valor: 'avisos', rotulo: 'Avisos', icone: 'campaign' },
        { valor: 'professores', rotulo: 'Falar com o professor' + (abertas ? ' (' + abertas + ')' : ''), icone: 'forum', rotuloAcessivel: 'Falar com o professor' + (abertas ? ', ' + abertas + ' resposta nova' : '') }
      ], aoTrocar: function (v) { local.aba = v; local.sel = null; atual = null; desenhar(); } });

      return h('section', { class: 'view view-est-mensagens' + (kids ? ' is-kids' : '') },
        P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def, turma ? turma.nome : ''), titulo: 'Mensagens', sub: kids ? 'Avisos da escola e suas dúvidas para o professor.' : 'Avisos da turma e da escola e o canal para tirar dúvidas com seus professores.' }),
        seg.el,
        corpo,
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios + ' · ' + T.avisos.nenhumEnvio));
    },
    acoes: {
      abrir: function (ev, el, ctx) {
        ctx.local.sel = el.getAttribute('data-id'); ctx.local.aba = 'professores';
        BFCO.router.atualizar();
        var t = document.getElementById('est-msg-titulo'); if (t) { BFCO.dom.focoSeguro(t); t.scrollIntoView({ block: 'nearest' }); }
      },
      voltar: function (ev, el, ctx) { ctx.local.sel = null; BFCO.router.atualizar(); var h1 = document.querySelector('.view-est-mensagens .view-titulo'); if (h1) { BFCO.dom.focoSeguro(h1); } },
      enviar: function (ev, el, ctx) {
        var local = ctx.local, estId = estudanteAtual(ctx), r = resolver(local.sel, estId), texto = local._texto;
        if (!r || !texto || r.foraDaGrade || (r.conversa && r.conversa.situacao === 'encerrada')) { return; }
        // Guarda da regra 6: o destinatário precisa lecionar uma disciplina da turma do próprio estudante
        var profId = r.prof.profissional.id;
        if (!q.professoresDoEstudante(estId).some(function (p) { return p.profissional.id === profId; })) { return; }
        var corpo = texto.valor().trim();
        if (!corpo) { texto.erro('Escreva a mensagem antes de enviar.'); texto.focar(); return; }
        texto.erro(null);
        var agora = P.agora(), tb = q.turmaDoEstudante(estId), est = db.get('estudantes', estId), id = r.conversa ? r.conversa.id : null, assunto = r.conversa ? r.conversa.assunto : '';
        db.lote(function () {
          if (!id) {
            var discId = local._disc ? local._disc.valor() : (r.prof.disciplinas[0] && r.prof.disciplinas[0].id), disc = db.get('disciplinas', discId);
            assunto = 'Dúvida de ' + (disc ? disc.nome : 'aula');
            id = db.insert('conversas', { canal: 'estudante_professor', escola_id: tb.escola_id, turma_id: tb.id, estudante_id: estId, responsavel_id: null, profissional_id: profId, assunto: assunto, situacao: 'aberta' }).id;
          } else { db.update('conversas', id, { situacao: 'aberta' }); }
          db.insert('mensagens', { conversa_id: id, autor_tipo: 'estudante', autor_id: estId, texto: corpo, enviada_em: agora, simulada: true });
          db.insert('notificacoes', { destinatario_tipo: 'profissional', destinatario_id: profId, tipo: 'mensagem', titulo: (est ? est.nome : 'Estudante') + ' enviou uma dúvida: ' + assunto, ref_tabela: 'conversas', ref_id: id, criada_em: agora, lida: false });
          local.sel = id;
        });
        ui.toast(T.toasts.mensagemRegistrada, { icone: 'mark_chat_read' });
        var campo = document.getElementById('est-msg-texto'); if (campo) { BFCO.dom.focoSeguro(campo); }
      }
    }
  };
})(window.BFCO);
