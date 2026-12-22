/* js/views/familia/mensagens.js — F4 "Mensagens" (#/familia/mensagens; PLANO §3.6; CTX §8, §11): canais institucionais da
   escola do estudante selecionado (Professor(a), Coordenação, Secretaria escolar), a consulta às conversas do estudante com
   os professores (o responsável consulta, não escreve) e o mural de comunicados com confirmação de leitura
   (grava `leituras_comunicado`). Só aparecem conversas e comunicados do estudante selecionado: trocar o estudante troca tudo.
   Cada conversa abre em rota-janela (F5). Sem .btn-primary nesta vista: o primário é "Enviar" dentro da conversa. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, q = BFCO.q, P = BFCO.views.comum.partes, db = BFCO.db;
  var CANAIS = [
    { chave: 'professor', icone: 'menu_book', familia: 'c-pedag', sub: 'Dúvidas sobre aulas, atividades e avaliações.' },
    { chave: 'coordenacao', icone: 'support_agent', familia: 'c-com', sub: 'Acompanhamento do estudante e reuniões.' },
    { chave: 'secretaria_escolar', icone: 'description', familia: 'c-equipe', sub: 'Documentos, matrícula e dados cadastrais.' }
  ];

  function responsavelAtual() { var ud = q.usuarioDemoAtual(); return ud ? ud.ref_id : 'resp-001'; }
  function linhaConversa(c, respId, consulta) {
    var nova = !consulta && !!q.notificacaoNaoLida('responsavel', respId, 'conversas', c.id);
    var prefixo = c.ultima ? (c.ultima.autor_tipo === 'responsavel' ? 'Você: ' : '') : '';
    return P.linha({ href: '#/familia/mensagens/' + c.id, role: 'listitem', avatar: ui.iniciais(c.profissional ? c.profissional.nome : ''),
      titulo: c.assunto, sub: (c.profissional ? c.profissional.nome : 'Escola') + (c.ultima ? ' · ' + P.quando(c.ultima.enviada_em) : ''),
      trecho: c.ultima ? prefixo + c.ultima.texto : null,
      selos: [nova ? ui.pill('Nova', { tom: 'info', icone: 'fiber_new', sm: true }) : null, consulta ? ui.pill('Somente consulta', { sm: true, icone: 'visibility' }) : ui.selo('conversa', c.situacao, { sm: true })] });
  }

  BFCO.views.familia.mensagens = {
    titulo: function () { return 'Mensagens'; },
    descricao: 'Canais institucionais da escola (professor, coordenação e secretaria escolar), a consulta às conversas do estudante com os professores e o mural de comunicados com confirmação de leitura. Tudo do estudante selecionado.',
    tabelas: ['conversas', 'mensagens', 'comunicados', 'leituras_comunicado', 'notificacoes'],
    render: function (ctx) {
      var local = ctx.local;
      if (ctx.query.aba && local._hash !== ctx.hash) { local.aba = ctx.query.aba === 'comunicados' ? 'comunicados' : 'canais'; local._hash = ctx.hash; }
      local.aba = local.aba || 'canais';
      var respId = responsavelAtual(), estId = ctx.store.get('estudanteFamiliaId'), est = q.estudante(estId);
      if (!est || !q.vinculoAutorizado(respId, estId)) {
        return h('section', { class: 'view' }, P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def), titulo: 'Mensagens' }), P.vazio({ icone: 'family_restroom', titulo: 'Nenhum estudante vinculado', texto: 'Escolha um estudante no topo da tela.' }));
      }
      var tb = q.turmaDoEstudante(estId), turma = tb ? q.turma(tb.id) : null;
      var conversas = q.conversasDaFamilia(respId, estId), doEstudante = q.conversasDoEstudante(estId);
      var comunicados = turma ? q.comunicadosPara({ escolaId: turma.escola_id, turmaId: turma.id, publico: ['familias', 'todos'] }) : [];
      var aConfirmar = comunicados.filter(function (c) { var l = q.leituraDe(c.id, respId); return c.requer_confirmacao && !(l && l.confirmado); }).length;

      function canais() {
        return h('div', { class: 'stack fam-canais' },
          h('div', { class: 'callout' }, ui.icone('verified_user'), h('div', null, h('span', { class: 'callout-k' }, T.avisos.canalInstitucional), h('p', null, 'As mensagens sobre ' + est.nome + ' ficam registradas na escola. Nenhum telefone pessoal é exposto.'))),
          CANAIS.map(function (canal) {
            var prof = q.profissionalDoCanal(canal.chave, estId);
            var lista = conversas.filter(function (c) { return c.canal === canal.chave; });
            var corpo = h('div', { class: 'stack' },
              lista.length ? h('div', { class: 'lin-lista', role: 'list', 'aria-label': 'Conversas com ' + T.rotulo('canalConversa', canal.chave) }, lista.map(function (c) { return linhaConversa(c, respId, false); })) : h('p', { class: 'small txt-3' }, 'Nenhuma conversa neste canal sobre ' + est.nome + '.'),
              prof ? h('a', { class: 'btn-secondary lin-acao', href: '#/familia/mensagens/nova:' + canal.chave }, ui.icone('edit'), 'Nova mensagem para ' + prof.nome)
                : h('p', { class: 'small txt-3' }, 'Canal sem atendente cadastrado para ' + (turma ? turma.escola.nome_curto : 'a escola') + ' nesta demonstração.'));
            return P.card(T.rotulo('canalConversa', canal.chave), corpo, { icone: canal.icone, familia: canal.familia, sub: canal.sub });
          }),
          P.card('Conversas de ' + est.nome + ' com professores', doEstudante.length
            ? h('div', { class: 'lin-lista', role: 'list' }, doEstudante.map(function (c) { return linhaConversa(c, respId, true); }))
            : h('p', { class: 'small txt-3' }, est.nome + ' ainda não escreveu aos professores.'),
            { icone: 'visibility', familia: 'c-aluno', sub: 'O estudante só escreve aos professores das próprias disciplinas. Você pode consultar; a coordenação acompanha.' }));
      }
      function mural() {
        if (!comunicados.length) { return P.vazio({ icone: 'campaign', titulo: 'Sem comunicados', texto: 'Quando a escola ou a rede publicar um aviso para ' + est.nome + ', ele aparece aqui.' }); }
        return h('div', { class: 'stack', role: 'feed', 'aria-label': 'Mural de comunicados' }, comunicados.map(function (c) {
          var lei = q.leituraDe(c.id, respId), acao = null;
          if (c.requer_confirmacao) {
            acao = lei && lei.confirmado ? ui.selo('leitura', 'lida', { sm: true })
              : h('button', { type: 'button', class: 'btn-secondary', 'data-acao': 'confirmarLeitura', 'data-id': c.id, 'aria-label': 'Confirmar leitura de: ' + c.titulo }, ui.icone('task_alt'), 'Confirmar leitura');
          }
          return P.aviso(c, acao);
        }));
      }
      var corpo = h('div', { class: 'view-corpo' });
      function desenhar() { BFCO.dom.limpar(corpo).appendChild(local.aba === 'comunicados' ? mural() : canais()); }
      desenhar();
      var seg = ui.seg({ rotulo: 'O que ver', valor: local.aba, classe: 'seg-cheio', opcoes: [
        { valor: 'canais', rotulo: 'Canais', icone: 'forum' },
        { valor: 'comunicados', rotulo: 'Comunicados' + (aConfirmar ? ' (' + aConfirmar + ')' : ''), icone: 'campaign', rotuloAcessivel: 'Comunicados' + (aConfirmar ? ', ' + aConfirmar + ' a confirmar' : '') }
      ], aoTrocar: function (v) { local.aba = v; desenhar(); } });

      return h('section', { class: 'view view-fam-mensagens' },
        P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def, est.nome + (turma ? ' · ' + turma.nome : '')), titulo: 'Mensagens', sub: 'Fale com a escola pelos canais oficiais e acompanhe os comunicados.' }),
        seg.el,
        corpo,
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios + ' · ' + T.avisos.nenhumEnvio));
    },
    acoes: {
      confirmarLeitura: function (ev, el) {
        var id = el.getAttribute('data-id'), respId = responsavelAtual();
        if (!db.get('comunicados', id)) { return; }
        var lei = q.leituraDe(id, respId);
        db.lote(function () {
          if (lei) { db.update('leituras_comunicado', lei.id, { confirmado: true, lido_em: lei.lido_em || P.agora() }); }
          else { db.insert('leituras_comunicado', { comunicado_id: id, responsavel_id: respId, lido_em: P.agora(), confirmado: true }); }
          P.lerNotificacao('responsavel', respId, 'comunicados', id);
        });
        ui.toast('Leitura confirmada na demonstração', { icone: 'task_alt' });
      }
    }
  };
})(window.BFCO);
