/* js/views/gestao/supervisao.js — Supervisão da coordenação (#/gestao/comunicacao/supervisao; E10; PLANO §8.1 P12; CTX §7, §11):
   consulta, somente leitura, das conversas entre estudantes e professores das próprias disciplinas na unidade em uso.
   Deixa claro que são conversas com registro, acompanhadas pela escola. Não cria canal novo, não tem campo de resposta,
   não compara nem classifica estudantes: a lista vem da mais recente para a mais antiga. Nenhum .btn-primary. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, q = BFCO.q, P = BFCO.views.comum.partes, G = BFCO.views.gestao.comum;

  BFCO.views.gestao.supervisao = {
    titulo: function () { return 'Supervisão de conversas'; },
    tabelas: ['conversas', 'mensagens'],
    render: function (ctx) {
      var local = ctx.local, escola = G.escolaAtual(ctx), registros = G.temRegistros(escola.id);
      var cabecalho = [G.voltar('#/gestao/comunicacao', 'Comunicação'),
        P.cabecalho({ eyebrow: G.eyebrow(ctx, 'Coordenação'), titulo: 'Supervisão de conversas', sub: 'Conversas entre estudantes e professores das próprias disciplinas. A coordenação consulta; quem responde é o professor, no canal da disciplina.', direita: ui.pill('Somente leitura', { icone: 'visibility', sm: true }) })];
      var aviso = h('div', { class: 'callout info' }, ui.icone('visibility'), h('div', null, h('span', { class: 'callout-k' }, T.avisos.conversaEstudante),
        h('p', null, 'O estudante só escreve a professores das próprias disciplinas, e toda mensagem fica registrada. A coordenação acompanha por esta tela e o responsável pode consultar. Não existe conversa privada sem registro entre adultos e estudantes.')));
      if (!registros) {
        return h('section', { class: 'view view-gestao-supervisao' }, cabecalho, aviso, G.hintNominal({ complemento: 'e não lista conversas' }), h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
      }
      var conversas = q.conversasSupervisao(escola.id);
      if (!local.conversaId || !conversas.some(function (c) { return c.id === local.conversaId; })) { local.conversaId = conversas.length ? conversas[0].id : null; }
      var atual = conversas.filter(function (c) { return c.id === local.conversaId; })[0] || null;
      var professores = {}, mensagens = 0;
      conversas.forEach(function (c) { professores[c.profissional_id] = true; mensagens += c.mensagens.length; });

      var lista = h('div', { class: 'msgs-lista', role: 'list', 'aria-label': 'Conversas entre estudantes e professores' }, conversas.length ? conversas.map(function (c) {
        var sel = atual && c.id === atual.id;
        return h('button', { type: 'button', class: 'msg-item', role: 'listitem', 'aria-current': sel ? 'true' : null, 'data-acao': 'abrirConversa', 'data-id': c.id },
          ui.avatar(ui.iniciais(c.estudante ? c.estudante.nome : ''), { tam: 'md' }),
          h('div', { class: 'msg-item-txt' },
            h('div', { class: 'msg-item-topo' }, h('span', { class: 'msg-item-assunto' }, c.assunto), c.ultima ? h('span', { class: 'msg-item-hora mono' }, P.quando(c.ultima.enviada_em)) : null),
            h('div', { class: 'msg-item-ctx' }, [c.estudante ? c.estudante.nome : '', c.profissional ? 'com ' + c.profissional.nome : '', c.turma ? c.turma.nome : ''].filter(Boolean).join(' · ')),
            h('div', null, ui.selo('conversa', c.situacao, { sm: true }))));
      }) : P.vazio({ icone: 'forum', titulo: 'Nenhuma conversa registrada', texto: 'Quando um estudante escrever a um professor da própria disciplina, a conversa aparece aqui.' }));

      var painel = atual ? h('div', { class: 'msgs-conversa' },
        h('div', { class: 'msgs-conversa-hd' }, ui.cti('person', 'c-aluno'),
          h('div', { style: { minWidth: '0' } }, h('h2', { class: 'card-title' }, atual.assunto),
            h('div', { class: 'card-sub' }, [atual.estudante ? atual.estudante.nome : '', atual.profissional ? atual.profissional.nome : '', atual.turma ? atual.turma.nome : ''].filter(Boolean).join(' · '))),
          h('div', { class: 'card-acoes' }, ui.selo('conversa', atual.situacao, { sm: true }))),
        P.bolhas(atual, null),
        h('div', { class: 'callout' }, ui.icone('lock'), h('div', null, h('span', { class: 'callout-k' }, 'Consulta sem resposta'), h('p', null, 'Esta tela não envia mensagens. Se for preciso orientar, a coordenação fala com o professor ou com a família pelos canais institucionais.'))))
        : P.vazio({ icone: 'chat', titulo: 'Nenhuma conversa para consultar' });

      return h('section', { class: 'view view-gestao-supervisao' }, cabecalho, aviso, G.calloutAmostra(escola.id),
        h('div', { class: 'ind-band' },
          G.stat('forum', 'c-com', 'Conversas com registro', conversas.length, 'Estudante e professor da disciplina'),
          G.stat('badge', 'c-equipe', 'Professores envolvidos', Object.keys(professores).length, 'Só das disciplinas do estudante'),
          G.stat('chat', 'c-com', 'Mensagens registradas', mensagens, 'Todas consultáveis pela coordenação')),
        h('div', { class: 'msgs-grid' }, h('div', { class: 'card msgs-card-lista' }, lista), h('div', { class: 'card msgs-card-conversa' }, h('div', { class: 'card-bd' }, painel))),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    },
    acoes: {
      abrirConversa: function (ev, el, ctx) { ctx.local.conversaId = el.getAttribute('data-id'); BFCO.router.atualizar(); var sel = document.querySelector('.msg-item[aria-current="true"]'); if (sel) { BFCO.dom.focoSeguro(sel); } },
      usarHorizonte: G.usarHorizonte
    }
  };
})(window.BFCO);
