/* js/views/estudante/atividade.js — E3 detalhe da atividade (#/estudante/atividades/:id; rota-janela 560 / página cheia no
   celular; PLANO §3.7): componente, professor(a), prazo, instruções, anexo fictício e a própria entrega. "Marcar como
   entregue" (único primário) grava em `entregas` e confirma "Entrega registrada na demonstração. Nenhum arquivo foi
   enviado." Abrir o detalhe marca a notificação "Nova" como lida.
   E11b (CTX §22.7): se a atividade tem versão adaptada PARA ESTE estudante, ela aparece primeiro, em passo a passo com
   pictogramas e "Ouvir"; a instrução da turma fica logo abaixo. Quem não tem versão adaptada vê a tela de sempre, sem
   nenhum sinal de que ela existe para outra pessoa. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, P = BFCO.views.comum.partes, db = BFCO.db;

  function estudanteAtual(ctx) { var ud = q.usuarioDemoAtual(); return ud ? ud.ref_id : ctx.store.get('personaEstudante'); }

  BFCO.views.estudante.atividade = {
    titulo: function (ctx) { var a = q.atividade(ctx.params.id); return a ? a.titulo : 'Atividade'; },
    descricao: 'Detalhe de uma atividade e a situação da própria entrega. Marcar como entregue só registra na demonstração.',
    tabelas: ['atividades', 'entregas', 'adaptacoes'],
    render: function (ctx) {
      var estId = estudanteAtual(ctx);
      var a = q.atividade(ctx.params.id);
      var tb = q.turmaDoEstudante(estId);
      if (!a || a.situacao !== 'publicada' || !a.visivel_estudante || !tb || a.turma_id !== tb.id) {
        return P.vazio({ icone: 'search_off', titulo: 'Atividade não disponível', texto: 'Ela não está publicada para a sua turma ou foi removida ao reiniciar a demonstração.', acao: { rotulo: 'Voltar às atividades', href: '#/estudante/atividades' } });
      }
      P.lerNotificacao('estudante', estId, 'atividades', a.id);
      var ent = db.um('entregas', { atividade_id: a.id, estudante_id: estId });
      var sit = ent ? ent.situacao : 'pendente';
      var podeEntregar = sit === 'pendente' || sit === 'atrasada';
      var adaptada = q.adaptacaoPara('atividades', a.id, estId);
      return h('div', { class: 'det' },
        h('div', { class: 'det-topo' }, ui.cti('assignment', 'c-pedag', { tam: 'big' }),
          h('div', { style: { minWidth: '0' } },
            h('div', { class: 'row', style: { gap: '6px' } }, a.disciplina ? ui.pill(a.disciplina.nome, { familia: 'c-pedag', icone: 'menu_book', sm: true }) : null, ui.pill(T.rotulo('tipoAtividade', a.tipo), { sm: true, icone: 'label' })),
            h('p', { class: 'det-sub' }, a.prazo ? (a.prazo === D.HOJE ? 'Entrega hoje, ' + D.fmtExtensa(a.prazo) : 'Entrega até ' + D.fmtExtensa(a.prazo) + (a.prazo > D.HOJE ? ' (' + D.relativo(a.prazo) + ')' : '')) : 'Sem prazo definido'))),
        P.dl([
          ['Professor(a)', a.profissional ? a.profissional.nome : ''],
          ['Publicada em', a.publicada_em ? D.fmtDataHora(a.publicada_em) : ''],
          ['Anexo', a.anexo_ficticio ? P.anexo(a.anexo_ficticio) : null]
        ]),
        adaptada ? BFCO.views.comum.inclusao.versaoAdaptada(adaptada, { para: 'estudante', titulo: a.titulo, chave: 'adapt-' + adaptada.id }) : null,
        h('div', { class: 'det-leitura' }, h('span', { class: 'legenda' }, adaptada ? 'Instrução da turma' : 'O que fazer'), BFCO.a11y.leitura({ titulo: a.titulo, completo: a.descricao || 'Siga as orientações dadas em aula.', simples: a.texto_simples, chave: 'atv-' + a.id, classe: 'det-texto' })),
        h('div', { class: 'det-entrega' },
          h('div', { class: 'row', style: { justifyContent: 'space-between' } }, h('span', { class: 'legenda' }, 'Sua entrega'), ui.selo('entrega', sit)),
          ent && ent.atualizada_em ? h('p', { class: 'small txt-3' }, 'Atualizada em ' + D.fmtDataHora(ent.atualizada_em)) : null,
          ent && ent.devolutiva ? h('div', { class: 'callout ok' }, ui.icone('rate_review'), h('div', null, h('span', { class: 'callout-k' }, 'Devolutiva de ' + (a.profissional ? a.profissional.nome : 'professor(a)')), h('p', null, ent.devolutiva))) : null,
          podeEntregar
            ? h('div', { class: 'det-acoes' }, h('button', { type: 'button', class: 'btn-primary', 'data-acao': 'marcarEntregue', 'data-id': a.id }, ui.icone('task_alt'), 'Marcar como entregue'), h('span', { class: 'small txt-3' }, 'Nenhum arquivo é enviado: a demonstração só registra a situação.'))
            : (sit === 'entregue' || sit === 'em_revisao' ? h('p', { class: 'small txt-2' }, 'Entrega registrada. Aguarde a devolutiva do(a) professor(a).') : null)));
    },
    acoes: {
      marcarEntregue: function (ev, el, ctx) {
        var estId = estudanteAtual(ctx), id = el.getAttribute('data-id');
        var a = db.get('atividades', id);
        if (!a) { return; }
        var ent = db.um('entregas', { atividade_id: id, estudante_id: estId });
        var agora = P.agora();
        if (ent) { db.update('entregas', ent.id, { situacao: 'entregue', atualizada_em: agora }); }
        else { db.insert('entregas', { atividade_id: id, estudante_id: estId, situacao: 'entregue', devolutiva: null, atualizada_em: agora }); }
        ui.toast(T.toasts.entregaRegistrada, { icone: 'task_alt' });
      }
    }
  };
})(window.BFCO);
