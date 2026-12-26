/* js/views/familia/compromisso.js — F3 detalhe do compromisso (#/familia/agenda/:id; rota-janela 560 / página no celular;
   PLANO §3.6): entrega de atividade (ids "atv:…"), reunião ("reu:…") ou evento ("evt-…"). Para a atividade: componente,
   professor(a), tipo, prazo, instruções, anexo fictício, situação da entrega do estudante e devolutiva. Abrir o detalhe
   marca a notificação "Nova" como lida. "Falar com o professor" leva à conversa institucional já existente (canal com
   registro), nunca a um chat livre. Só leitura.
   E11b: a família do estudante que recebeu versão adaptada vê essa versão (passo a passo, pictogramas, "Ouvir") antes
   da instrução da turma. As outras famílias veem a tela de sempre. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, P = BFCO.views.comum.partes, db = BFCO.db;

  function responsavelAtual() { var ud = q.usuarioDemoAtual(); return ud ? ud.ref_id : 'resp-001'; }
  function resolver(id) {
    if (!id) { return null; }
    if (id.indexOf('atv:') === 0) { var a = q.atividade(id.slice(4)); return a ? { tipo: 'atividade', atividade: a } : null; }
    if (id.indexOf('reu:') === 0) { var r = db.get('reunioes', id.slice(4)); return r ? { tipo: 'reuniao', reuniao: r } : null; }
    var e = db.get('eventos', id);
    if (!e) { return null; }
    if (e.atividade_id) { var a2 = q.atividade(e.atividade_id); if (a2) { return { tipo: 'atividade', atividade: a2, evento: e }; } }
    return { tipo: 'evento', evento: e };
  }
  function naoEncontrado() {
    return P.vazio({ icone: 'search_off', titulo: 'Compromisso não encontrado', texto: 'Ele pode ter sido removido ao reiniciar a demonstração.', acao: { rotulo: 'Voltar à agenda', href: '#/familia/agenda' } });
  }

  BFCO.views.familia.compromisso = {
    titulo: function (ctx) {
      var r = resolver(ctx.params.id);
      if (!r) { return 'Compromisso'; }
      if (r.tipo === 'atividade') { return 'Entrega: ' + r.atividade.titulo; }
      if (r.tipo === 'reuniao') { var p = db.get('profissionais', r.reuniao.profissional_id); return 'Reunião com ' + (p ? p.nome : 'a escola'); }
      return r.evento.titulo;
    },
    descricao: 'Detalhe do compromisso: para uma atividade, o componente, o professor, o prazo, as instruções e a situação da entrega do estudante.',
    tabelas: ['atividades', 'entregas', 'eventos', 'reunioes', 'adaptacoes'],
    render: function (ctx) {
      var respId = responsavelAtual(), estId = ctx.store.get('estudanteFamiliaId'), est = q.estudante(estId);
      var r = resolver(ctx.params.id);
      if (!r || !est || !q.vinculoAutorizado(respId, estId)) { return naoEncontrado(); }

      if (r.tipo === 'atividade') {
        var a = r.atividade, tb = q.turmaDoEstudante(estId);
        if (a.situacao !== 'publicada' || !a.visivel_familia || !tb || tb.id !== a.turma_id) { return naoEncontrado(); }
        P.lerNotificacao('responsavel', respId, 'atividades', a.id);
        var ent = db.um('entregas', { atividade_id: a.id, estudante_id: estId });
        var sit = ent ? ent.situacao : 'pendente';
        var adaptada = q.adaptacaoPara('atividades', a.id, estId);
        var conversa = db.um('conversas', function (c) { return c.canal === 'professor' && c.responsavel_id === respId && c.profissional_id === a.profissional_id && c.estudante_id === estId && c.situacao !== 'encerrada'; });
        return h('div', { class: 'det' },
          h('div', { class: 'det-topo' }, ui.cti('assignment', 'c-pedag', { tam: 'big' }),
            h('div', { style: { minWidth: '0' } },
              h('div', { class: 'row', style: { gap: '6px' } }, a.disciplina ? ui.pill(a.disciplina.nome, { familia: 'c-pedag', icone: 'menu_book', sm: true }) : null, ui.pill(T.rotulo('tipoAtividade', a.tipo), { sm: true, icone: 'label' }), a.turma ? ui.pill(a.turma.nome, { sm: true, icone: 'class' }) : null),
              h('p', { class: 'det-sub' }, a.prazo ? 'Prazo: ' + D.fmtExtensa(a.prazo) + (a.prazo >= D.HOJE ? ' (' + D.relativo(a.prazo) + ')' : '') : 'Sem prazo definido'))),
          P.dl([
            ['Professor(a)', a.profissional ? a.profissional.nome : ''],
            ['Publicada em', a.publicada_em ? D.fmtDataHora(a.publicada_em) : ''],
            ['Anexo', a.anexo_ficticio ? P.anexo(a.anexo_ficticio) : null]
          ]),
          adaptada ? BFCO.views.comum.inclusao.versaoAdaptada(adaptada, { para: 'familia', nome: est.nome, titulo: a.titulo, chave: 'adapt-' + adaptada.id }) : null,
          h('div', { class: 'det-leitura' }, h('span', { class: 'legenda' }, adaptada ? 'Instrução da turma' : 'Instruções'), BFCO.a11y.leitura({ titulo: a.titulo, completo: a.descricao || 'Sem instruções registradas.', simples: a.texto_simples, chave: 'atv-' + a.id, classe: 'det-texto' })),
          h('div', { class: 'det-entrega' },
            h('div', { class: 'row', style: { justifyContent: 'space-between' } }, h('span', { class: 'legenda' }, 'Entrega de ' + est.nome), ui.selo('entrega', sit)),
            ent && ent.atualizada_em ? h('p', { class: 'small txt-3' }, 'Atualizada em ' + D.fmtDataHora(ent.atualizada_em)) : null,
            ent && ent.devolutiva ? h('div', { class: 'callout ok' }, ui.icone('rate_review'), h('div', null, h('span', { class: 'callout-k' }, 'Devolutiva'), h('p', null, ent.devolutiva))) : null),
          h('div', { class: 'callout info' }, ui.icone('visibility'), h('div', null, h('span', { class: 'callout-k' }, 'Visível para a família e para o estudante'), h('p', null, 'A mesma atividade aparece no portal de ' + est.nome + '. A entrega é feita pelo estudante; a família acompanha.'))),
          h('div', { class: 'det-acoes' },
            h('a', { class: 'btn-secondary', href: conversa ? '#/familia/mensagens/' + conversa.id : '#/familia/mensagens' }, ui.icone('chat'), 'Falar com o professor'),
            h('span', { class: 'small txt-3' }, T.avisos.canalInstitucional)));
      }

      if (r.tipo === 'reuniao') {
        var re = r.reuniao;
        if (re.responsavel_id !== respId || (re.estudante_id && re.estudante_id !== estId)) { return naoEncontrado(); }
        var prof = db.get('profissionais', re.profissional_id), estR = re.estudante_id ? db.get('estudantes', re.estudante_id) : null, esc = db.get('escolas', re.escola_id);
        return h('div', { class: 'det' },
          h('div', { class: 'det-topo' }, ui.cti('handshake', 'c-com', { tam: 'big' }),
            h('div', null, h('div', { class: 'row', style: { gap: '6px' } }, ui.selo('reuniao', re.situacao, { sm: true }), ui.pill(T.rotulo('tipoEvento', 'reuniao'), { sm: true, icone: 'handshake' })),
              h('p', { class: 'det-sub' }, D.fmtExtensa(re.inicio) + ', às ' + D.soHora(re.inicio)))),
          P.dl([['Com', prof ? prof.nome : ''], ['Sobre', estR ? estR.nome : null], ['Local', esc ? esc.nome_curto : ''], ['Situação', T.situacao('reuniao', re.situacao).rotulo]]),
          h('div', { class: 'callout' }, ui.icone('info'), h('div', null, h('span', { class: 'callout-k' }, 'Registro da demonstração'), h('p', null, re.situacao === 'solicitada' ? 'A escola confirma a reunião pelo canal institucional. Nada foi enviado fora da demonstração.' : 'Reunião registrada no canal institucional da escola.'))));
      }

      // evento de outra turma ou de outra escola não é do estudante selecionado (E6: trocar o estudante não mistura dados)
      var tbE = q.turmaDoEstudante(estId), ev0 = r.evento;
      if (!tbE || ev0.publico === 'equipe' || (ev0.escopo === 'turma' && ev0.turma_id !== tbE.id) || (ev0.escopo === 'escola' && ev0.escola_id !== tbE.escola_id)) { return naoEncontrado(); }
      var e = r.evento, pt = ui.porTipo(e.tipo), turma = e.turma_id ? db.get('turmas', e.turma_id) : null, escola = e.escola_id ? db.get('escolas', e.escola_id) : null;
      var hora = D.soHora(e.inicio); if (hora === '23:59' || hora === '00:00') { hora = ''; }
      return h('div', { class: 'det' },
        h('div', { class: 'det-topo' }, ui.cti(pt.icone, pt.familia, { tam: 'big' }),
          h('div', null, h('div', { class: 'row', style: { gap: '6px' } }, ui.pill(T.rotulo('tipoEvento', e.tipo), { sm: true, icone: pt.icone }), turma ? ui.pill(turma.nome, { sm: true, icone: 'class' }) : ui.pill(T.rotulo('escopo', e.escopo), { sm: true, icone: e.escopo === 'rede' ? 'account_balance' : 'school' })),
            h('p', { class: 'det-sub' }, D.fmtExtensa(e.inicio) + (hora ? ', ' + hora + (e.fim && D.soHora(e.fim) ? ' às ' + D.soHora(e.fim) : '') : '')))),
        P.dl([['Local', e.local], ['Escola', escola ? escola.nome_curto : null], ['Público', T.rotulo('publico', e.publico)]]),
        e.descricao ? h('p', { class: 'det-texto' }, e.descricao) : null);
    }
  };
})(window.BFCO);
