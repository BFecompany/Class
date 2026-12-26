/* js/views/familia/autorizacoes.js — F12 "Autorizações" (#/familia/autorizacoes; PLANO §3.6, §6 E9b; CTX §8): pedidos de
   autorização de eventos do estudante selecionado. A família responde "Autorizar" ou "Não autorizar"; a resposta grava em
   `autorizacoes` (situação + respondida_em), avisa a secretaria escolar e aparece em Gestão › Documentos › Autorizações.
   Enquanto o evento não passou, a resposta pode ser alterada. Estado sempre com texto e ícone, nunca só cor.
   Resposta simulada: nada é enviado. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, db = BFCO.db;
  var P = BFCO.views.comum.partes, O = BFCO.views.comum.oper;

  function responsavelAtual() { var ud = q.usuarioDemoAtual(); return ud ? ud.ref_id : 'resp-001'; }

  function responder(autorizacaoId, situacao) {
    var a = db.get('autorizacoes', autorizacaoId), agora = P.agora();
    if (!a) { return; }
    var est = q.estudante(a.estudante_id), ev = db.get('eventos', a.evento_id), turma = q.turmaDoEstudante(a.estudante_id);
    db.lote(function () {
      db.update('autorizacoes', a.id, { situacao: situacao, respondida_em: agora });
      if (!turma) { return; }
      q.destinatariosSecretaria(turma.escola_id).forEach(function (profId) {
        db.insert('notificacoes', { destinatario_tipo: 'profissional', destinatario_id: profId, tipo: 'documento', titulo: T.situacao('autorizacao', situacao).rotulo + ': ' + (ev ? ev.titulo : 'evento') + ' · ' + (est ? est.nome : ''), ref_tabela: 'autorizacoes', ref_id: a.id, criada_em: agora, lida: false });
      });
    });
  }

  function cartao(a, est, local) {
    var ev = a.evento, pendente = a.situacao === 'pendente', editando = pendente || !!local.editando[a.id];
    function botao(situacao, rotulo, icone, prefixo) {
      return h('button', { type: 'button', class: 'btn-secondary', id: prefixo + a.id, 'aria-label': rotulo + ': ' + (ev ? ev.titulo : 'evento') + ', para ' + est.nome, onclick: function () {
        responder(a.id, situacao);
        local.editando[a.id] = false;
        ui.toast(T.toasts.autorizacaoRegistrada, { icone: 'verified_user' });
        O.refoco('aut-alt-' + a.id);
      } }, ui.icone(icone), rotulo);
    }
    var acoes;
    if (a.passado) {
      acoes = h('p', { class: 'small txt-3' }, 'O evento já aconteceu. A resposta não pode mais ser alterada.');
    } else if (editando) {
      acoes = h('div', { class: 'det-acoes' }, botao('autorizada', 'Autorizar', 'check_circle', 'aut-sim-'), botao('nao_autorizada', 'Não autorizar', 'block', 'aut-nao-'),
        !pendente ? h('button', { type: 'button', class: 'btn-secondary', id: 'aut-manter-' + a.id, onclick: function () { local.editando[a.id] = false; BFCO.router.atualizar(); O.refoco('aut-alt-' + a.id); } }, 'Manter a resposta') : null);
    } else {
      acoes = h('div', { class: 'det-acoes' }, h('button', { type: 'button', class: 'btn-secondary btn-sm', id: 'aut-alt-' + a.id, 'aria-label': 'Alterar a resposta de ' + (ev ? ev.titulo : 'evento'), onclick: function () {
        local.editando[a.id] = true;
        BFCO.router.atualizar();
        O.refoco('aut-sim-' + a.id);
      } }, ui.icone('edit'), 'Alterar resposta'));
    }
    return h('article', { class: 'card aut-card', 'aria-label': 'Autorização: ' + (ev ? ev.titulo : 'evento') },
      h('div', { class: 'card-bd stack' },
        h('div', { class: 'aut-hd' }, ui.cti('event', 'c-com'),
          h('div', { class: 'aut-txt' }, h('h2', { class: 'aut-titulo' }, ev ? ev.titulo : 'Evento'),
            h('span', { class: 'aut-meta' }, ev ? [P.quando(ev.inicio), ev.local].filter(Boolean).join(' · ') : '')),
          ui.selo('autorizacao', a.situacao, { sm: true })),
        ev && ev.descricao ? h('p', { class: 'small txt-2' }, ev.descricao) : null,
        a.respondida_em ? h('p', { class: 'small txt-3' }, 'Resposta registrada em ' + D.fmtDataHora(a.respondida_em) + '.') : h('p', { class: 'small txt-warn' }, 'A escola aguarda a sua resposta.'),
        acoes));
  }

  BFCO.views.familia.autorizacoes = {
    titulo: function () { return 'Autorizações'; },
    descricao: 'Pedidos de autorização de eventos do estudante selecionado. A resposta aparece para a Gestão da escola em Documentos › Autorizações.',
    tabelas: ['autorizacoes', 'eventos'],
    render: function (ctx) {
      var local = ctx.local, respId = responsavelAtual(), estId = ctx.store.get('estudanteFamiliaId'), est = q.estudante(estId);
      local.editando = local.editando || {};
      if (!est || !q.vinculoAutorizado(respId, estId)) {
        return h('section', { class: 'view' }, P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def), titulo: 'Autorizações' }), P.vazio({ icone: 'family_restroom', titulo: 'Nenhum estudante vinculado', texto: 'Escolha um estudante no topo da tela.' }));
      }
      var tb = q.turmaDoEstudante(estId), turma = tb ? q.turma(tb.id) : null;
      var lista = q.autorizacoesDaFamilia(respId, estId), pendentes = lista.filter(function (a) { return a.situacao === 'pendente'; }).length;
      return h('section', { class: 'view view-fam-autorizacoes' },
        P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def, est.nome + (turma ? ' · ' + turma.escola.nome_curto : '')), titulo: 'Autorizações',
          sub: lista.length ? (pendentes ? pendentes + ' ' + T.plural(pendentes, 'pedido aguarda', 'pedidos aguardam') + ' a sua resposta.' : 'Todos os pedidos foram respondidos.') : null }),
        lista.length ? h('div', { class: 'aut-lista' }, lista.map(function (a) { return cartao(a, est, local); }))
          : P.vazio({ icone: 'verified_user', titulo: 'Nenhuma autorização pedida', texto: 'Quando a escola pedir autorização para um evento de ' + est.nome + ', o pedido aparece aqui.' }),
        h('div', { class: 'callout info' }, ui.icone('info'), h('div', null, h('span', { class: 'callout-k' }, 'Quem autoriza é a família'),
          h('p', null, 'A escola acompanha as respostas e não responde no seu lugar. Na demonstração a resposta fica registrada e nada é enviado.'))),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    }
  };
  BFCO.views.familia.responderAutorizacao = responder;
})(window.BFCO);
