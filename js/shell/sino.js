/* js/shell/sino.js — sino de notificações compartilhado pelos shells desktop e mobile (DS §5.12, §5.24; CTX §14.5).
   O ponto vermelho é o único indicador de não lidas; a lista abre em .np-pop sob o sino, alinhada à direita, sem véu.
   Fecha com X, Esc, clique fora ou troca de rota e devolve o foco ao sino. Marcar como lida escreve em `notificacoes`
   (runtime; "Reiniciar demonstração" desfaz). BFCO.shell.sino.botao({ classe }) · abrir(btn) · atualizarTodos(). */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas;

  function dados() {
    var ud = BFCO.q.usuarioDemoAtual();
    if (!ud) { return { lista: [], naoLidas: 0 }; }
    // Família: o sino só mostra o que diz respeito ao estudante selecionado (E6; CTX §8: nunca misturar estudantes)
    // Gestão (E10): o sino acompanha a unidade em uso; mostra o que chega à direção daquela escola
    if (ud.perfil === 'gestao') { return BFCO.q.notificacoes(ud.id, { escolaId: BFCO.store.get('escolaId') }); }
    return BFCO.q.notificacoes(ud.id, ud.perfil === 'familia' ? { estudanteId: BFCO.store.get('estudanteFamiliaId') } : null);
  }
  function rotuloBotao(n) { return n ? 'Notificações, ' + n + (n === 1 ? ' não lida' : ' não lidas') : 'Notificações, nenhuma não lida'; }

  function sincronizar(btn) {
    var n = dados().naoLidas;
    btn.setAttribute('aria-label', rotuloBotao(n));
    var dot = btn.querySelector('.tb-bell-dot');
    if (n && !dot) { btn.appendChild(h('span', { class: 'tb-bell-dot', 'aria-hidden': 'true' })); }
    if (!n && dot) { dot.parentNode.removeChild(dot); }
  }
  function botao(opts) {
    opts = opts || {};
    var btn = h('button', { type: 'button', class: 'tb-bell' + (opts.classe ? ' ' + opts.classe : ''), 'aria-haspopup': 'dialog', 'aria-expanded': 'false', 'data-sino': '1', onclick: function (ev) { abrir(ev.currentTarget); } }, ui.icone('notifications'));
    sincronizar(btn);
    return btn;
  }
  function atualizarTodos() { Array.prototype.forEach.call(document.querySelectorAll('[data-sino]'), sincronizar); }

  // Destino de uma notificação com referência (correção pós-E3): atividade abre o compromisso/atividade do perfil em uso;
  // conversa abre a conversa. Sem destino, o item só marca como lida.
  function destino(n, ud) {
    if (!ud || !n.ref_tabela || !n.ref_id) { return null; }
    var perfil = ud.perfil, id = n.ref_id, db = BFCO.db;
    if (n.ref_tabela === 'atividades' && db.get('atividades', id)) {
      if (perfil === 'familia') { var e = db.um('eventos', { atividade_id: id }); return '#/familia/agenda/' + (e ? e.id : 'atv:' + id); }
      if (perfil === 'estudante') { return '#/estudante/atividades/' + id; }
      if (perfil === 'professor') { return '#/professor/atividades/' + id; }
    }
    if (n.ref_tabela === 'conversas' && db.get('conversas', id)) {
      if (perfil === 'familia') { return '#/familia/mensagens/' + id; }
      if (perfil === 'professor') { return '#/professor/mensagens?conversa=' + id; }
      if (perfil === 'estudante') { return '#/estudante/mensagens?conversa=' + id; }
    }
    if (n.ref_tabela === 'comunicados' && db.get('comunicados', id)) {
      if (perfil === 'familia') { return '#/familia/mensagens?aba=comunicados'; }
      if (perfil === 'estudante') { return '#/estudante/mensagens?aba=avisos'; }
    }
    // Academy (E7): área separada; o Estudante abre o curso, a Família abre o acompanhamento
    if (n.ref_tabela === 'academy_matriculas' && db.get('academy_matriculas', id)) {
      if (perfil === 'estudante') { return '#/academy/curso/' + db.get('academy_matriculas', id).curso_id; }
      if (perfil === 'familia') { return '#/familia/academy'; }
    }
    // E9b: envios da família chegam à central da Gestão; notas publicadas e materiais abrem a tela de cada perfil
    if (n.ref_tabela === 'solicitacoes_documentos' && db.get(n.ref_tabela, id)) { if (perfil === 'gestao') { return '#/gestao/documentos?aba=documentos'; } if (perfil === 'familia') { return '#/familia/documentos?aba=documentos'; } }
    if (n.ref_tabela === 'justificativas' && db.get(n.ref_tabela, id)) { if (perfil === 'gestao') { return '#/gestao/documentos?aba=justificativas'; } if (perfil === 'familia') { return '#/familia/documentos?aba=justificativas'; } }
    if (n.ref_tabela === 'autorizacoes' && db.get(n.ref_tabela, id)) { if (perfil === 'gestao') { return '#/gestao/documentos?aba=autorizacoes'; } if (perfil === 'familia') { return '#/familia/autorizacoes'; } }
    if (n.ref_tabela === 'avaliacoes' && db.get(n.ref_tabela, id)) { if (perfil === 'familia') { return '#/familia/boletim'; } if (perfil === 'estudante') { return '#/estudante/avaliacoes'; } }
    if (n.ref_tabela === 'materiais' && db.get(n.ref_tabela, id) && perfil === 'estudante') { return '#/estudante/materiais'; }
    // E11b: plano de apoio e diário casa–escola (só família do estudante e equipe autorizada recebem esses avisos)
    if (n.ref_tabela === 'pei_registros' && db.get(n.ref_tabela, id) && perfil === 'familia') { return '#/familia/plano-de-apoio'; }
    if (n.ref_tabela === 'diario_casa_escola' && db.get(n.ref_tabela, id)) {
      if (perfil === 'familia') { return '#/familia/diario'; }
      var tDce = BFCO.q.turmaDoEstudante(db.get(n.ref_tabela, id).estudante_id);
      if (perfil === 'professor') { return '#/professor/apoios' + (tDce ? '?turma=' + tDce.id : ''); }
      if (perfil === 'gestao') { return '#/gestao/inclusao'; }
    }
    // E10: chamados, planos de ação e demais avisos de gestão abrem a tela que resolve; reunião e evento abrem a agenda
    if (n.ref_tabela === 'chamados' && db.get(n.ref_tabela, id) && perfil === 'gestao') { return '#/gestao/manutencao?chamado=' + id; }
    if (n.ref_tabela === 'planos_acao' && db.get(n.ref_tabela, id) && perfil === 'secretaria') { return '#/secretaria/planos?plano=' + id; }
    if (n.ref_tabela === 'movimentacoes' && perfil === 'secretaria') { return '#/secretaria/matriculas'; }
    if (n.ref_tabela === 'pendencias_escola' && perfil === 'gestao') { return '#/gestao/documentos?aba=documentos'; }
    if (n.ref_tabela === 'turmas' && db.get(n.ref_tabela, id) && perfil === 'professor') { return '#/professor/diario?turma=' + id; }
    if (n.ref_tabela === 'reunioes' && db.get(n.ref_tabela, id)) { if (perfil === 'professor') { return '#/professor/agenda'; } if (perfil === 'gestao') { return '#/gestao/comunicacao?aba=reunioes'; } if (perfil === 'familia') { return '#/familia/agenda'; } }
    if (n.ref_tabela === 'eventos' && db.get(n.ref_tabela, id)) { if (perfil === 'familia') { return '#/familia/agenda/' + id; } if (perfil === 'estudante') { return '#/estudante/agenda'; } }
    return null;
  }
  function quando(iso) {
    var d = D.soData(iso), hora = D.soHora(iso);
    if (d === D.HOJE) { return 'hoje' + (hora ? ', ' + hora : ''); }
    if (d === D.somarDias(D.HOJE, -1)) { return 'ontem' + (hora ? ', ' + hora : ''); }
    return D.fmtCurta(d) + (hora ? ', ' + hora : '');
  }

  function abrir(btn) {
    var painel = h('div', { class: 'np-pop', role: 'dialog', 'aria-label': 'Notificações' });
    var registro = null, abertosCalmo = {};
    function marcar(n) { if (!n.lida) { BFCO.db.update('notificacoes', n.id, { lida: true }); } }
    function marcarTodas() {
      var d = dados(), qtd = 0;
      d.lista.forEach(function (n) { if (!n.lida) { marcar(n); qtd++; } });
      if (qtd) { ui.toast(qtd + (qtd === 1 ? ' notificação marcada' : ' notificações marcadas') + ' como lida' + (qtd === 1 ? '' : 's') + ' na demonstração', { icone: 'notifications' }); }
      render();
    }
    function render() {
      var d = dados();
      var itens = d.lista.map(function (n) {
        var pt = ui.porTipo(n.tipo), href = destino(n, d.usuario);
        var corpo = [ui.cti(pt.icone, pt.familia, { tam: 'sm' }),
          h('div', null, h('div', { class: 'np-txt' }, n.titulo), h('div', { class: 'np-meta' }, T.rotulo('tipoNotificacao', n.tipo) + ' · ' + quando(n.criada_em) + (href ? ' · abrir' : '')))];
        var cls = 'np-item is-clicavel' + (n.lida ? '' : ' is-nova');
        var rotulo = (n.lida ? '' : 'Não lida: ') + n.titulo + ', ' + quando(n.criada_em);
        if (href) {
          // link: marca como lida e navega (a troca de rota fecha o popover; BFCO.router.ir cobre a rota já aberta)
          return h('a', { class: cls, href: href, 'aria-label': rotulo + '. Ativar para abrir', onclick: function (ev) { ev.preventDefault(); marcar(n); if (registro) { registro.fechar('acao'); } BFCO.router.ir(href); } }, corpo);
        }
        return h('button', { type: 'button', class: cls, 'aria-label': rotulo + '. Ativar para marcar como lida', onclick: function () { marcar(n); render(); } }, corpo);
      });
      BFCO.dom.limpar(painel);
      painel.appendChild(h('div', { class: 'np-hd' },
        h('h2', { class: 'np-title' }, 'Notificações'),
        d.naoLidas ? ui.pill(d.naoLidas + (d.naoLidas === 1 ? ' nova' : ' novas'), { tom: 'info', icone: 'notifications', sm: true }) : null,
        h('button', { type: 'button', class: 'btn-icon', 'aria-label': 'Fechar notificações', onclick: function () { if (registro) { registro.fechar('fechar'); } } }, ui.icone('close'))));
      // Modo calmo (E11a): avisos agrupados por tipo, fechados; nada some, cada grupo abre com um toque
      if (BFCO.a11y && BFCO.a11y.pref('modo_calmo') && itens.length) {
        var grupos = [], porTipo = {};
        d.lista.forEach(function (n, i) { if (!porTipo[n.tipo]) { porTipo[n.tipo] = { tipo: n.tipo, nos: [], novas: 0 }; grupos.push(porTipo[n.tipo]); } porTipo[n.tipo].nos.push(itens[i]); if (!n.lida) { porTipo[n.tipo].novas++; } });
        itens = grupos.map(function (g) {
          var pg = ui.porTipo(g.tipo);
          return h('details', { class: 'np-grupo', open: abertosCalmo[g.tipo] ? '' : null, ontoggle: function (ev) { abertosCalmo[g.tipo] = ev.currentTarget.open; } },
            h('summary', { class: 'np-grupo-hd' }, ui.cti(pg.icone, pg.familia, { tam: 'sm' }), h('span', { class: 'np-txt' }, T.rotulo('tipoNotificacao', g.tipo)),
              h('span', { class: 'np-meta' }, g.nos.length + (g.nos.length === 1 ? ' aviso' : ' avisos') + (g.novas ? ' · ' + g.novas + (g.novas === 1 ? ' novo' : ' novos') : '')), ui.icone('expand_more', { classe: 'np-grupo-seta' })), g.nos);
        });
      }
      painel.appendChild(itens.length ? h('div', { class: 'np-list' }, itens) : h('div', { class: 'np-vazio' }, 'Nenhuma notificação nesta demonstração.'));
      painel.appendChild(h('div', { class: 'np-ft' }, d.naoLidas
        ? h('button', { type: 'button', class: 'lnk', onclick: marcarTodas }, 'Marcar todas como lidas')
        : h('span', { class: 'small txt-3' }, 'Tudo lido · ' + T.avisos.demoCurto)));
    }
    render();
    registro = ui.popover.abrirPainel(btn, { conteudo: painel, rotulo: 'Notificações', alinhar: 'direita', focoInicial: painel.querySelector('.np-hd .btn-icon') });
    return registro;
  }

  BFCO.bus.on('db:mudou', function (info) { if (info && info.tabela === 'notificacoes') { atualizarTodos(); } });
  BFCO.bus.on('demo:reiniciada', atualizarTodos);
  BFCO.bus.on('store:mudou', function (info) { if (info && info.chave === 'estudanteFamiliaId') { atualizarTodos(); } });

  BFCO.shell.sino = { botao: botao, abrir: abrir, atualizarTodos: atualizarTodos, dados: dados };
})(window.BFCO);
