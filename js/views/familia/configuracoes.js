/* js/views/familia/configuracoes.js — F14 "Configurações" (#/familia/configuracoes; PLANO §3.6, §6 E9b; CTX §8):
   preferências de notificação do responsável (uma chave por tipo, gravada em `preferencias_notificacao`), canal preferido
   de contato (`responsaveis.prefere_canal`) e os estudantes vinculados. O estado de cada chave aparece em texto
   (Ativado/Desativado), não só na cor. Nada disso dispara notificação, SMS ou e-mail: a demonstração só guarda a escolha.
   Sem telefone, e-mail ou endereço: nenhum dado pessoal real (CLAUDE.md regra 5). */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, q = BFCO.q, db = BFCO.db, P = BFCO.views.comum.partes;
  var ORDEM = ['atividade', 'comunicado', 'mensagem', 'evento', 'documento', 'frequencia', 'academy'];

  function responsavelAtual() { var ud = q.usuarioDemoAtual(); return ud ? ud.ref_id : 'resp-001'; }
  // A linha inteira é o rótulo da chave: tocar em qualquer ponto dela liga ou desliga (alvo ≥ 44px)
  function chave(p) {
    var id = 'pref-' + p.tipo;
    var estado = h('span', { class: 'cfg-estado', 'aria-hidden': 'true' }, p.ativo ? 'Ativado' : 'Desativado');
    var input = h('input', { type: 'checkbox', id: id, checked: !!p.ativo, 'aria-describedby': id + '-estado', onchange: function () {
      db.update('preferencias_notificacao', p.id, { ativo: input.checked });
      estado.textContent = input.checked ? 'Ativado' : 'Desativado';
      sr.textContent = estado.textContent;
      ui.toast(T.toasts.preferenciaSalva + ': ' + T.rotulo('preferenciaNotificacao', p.tipo) + ' · ' + estado.textContent.toLowerCase(), { icone: 'notifications' });
    } });
    var sr = h('span', { class: 'sr-only', id: id + '-estado' }, p.ativo ? 'Ativado' : 'Desativado');
    return h('label', { class: 'cfg-linha cfg-toque', for: id },
      h('span', { class: 'cfg-txt' }, h('span', { class: 'cfg-rotulo' }, T.rotulo('preferenciaNotificacao', p.tipo)),
        p.tipo === 'academy' ? h('span', { class: 'field-hint' }, 'Formação complementar: não altera notas nem frequência.') : null),
      h('span', { class: 'cfg-ctl' }, estado, sr, h('span', { class: 'tgl' }, input, h('span', { class: 'tgl-track' }), h('span', { class: 'tgl-thumb' }))));
  }

  BFCO.views.familia.configuracoes = {
    titulo: function () { return 'Configurações'; },
    descricao: 'Preferências de notificação, acessibilidade (E11a) e canal preferido do responsável. A demonstração guarda a escolha e não envia nada.',
    render: function (ctx) {
      var respId = responsavelAtual(), resp = db.get('responsaveis', respId), ud = q.usuarioDemoAtual();
      var prefs = q.preferenciasNotificacao(respId).slice().sort(function (a, b) { return ORDEM.indexOf(a.tipo) - ORDEM.indexOf(b.tipo); });
      var estudantes = q.estudantesDaFamilia(respId);
      var dicaCanal = h('p', { class: 'small txt-3', 'aria-live': 'polite' });
      function textoCanal(v) { dicaCanal.textContent = v === 'app' ? 'Avisos e respostas da escola chegam pelo aplicativo.' : 'Você prefere tratar os assuntos pessoalmente, no atendimento da escola. Os avisos continuam disponíveis no aplicativo.'; }
      var canal = resp && resp.prefere_canal ? resp.prefere_canal : 'app';
      textoCanal(canal);
      var seg = ui.seg({ rotulo: 'Canal preferido de contato', valor: canal, classe: 'seg-cheio', opcoes: [{ valor: 'app', rotulo: T.rotulo('canalPreferido', 'app'), icone: 'smartphone' }, { valor: 'atendimento_escola', rotulo: T.rotulo('canalPreferido', 'atendimento_escola'), icone: 'school' }],
        aoTrocar: function (v) { if (resp) { db.update('responsaveis', respId, { prefere_canal: v }); } textoCanal(v); ui.toast(T.toasts.preferenciaSalva + ': ' + T.rotulo('canalPreferido', v).toLowerCase(), { icone: 'settings' }); } });

      return h('section', { class: 'view view-fam-configuracoes' },
        P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def), titulo: 'Configurações', sub: 'Escolha o que você quer acompanhar e como prefere falar com a escola.' }),
        P.card('Notificações', prefs.length ? h('div', { class: 'cfg-lista' }, prefs.map(chave)) : h('p', { class: 'small txt-3' }, 'Sem preferências cadastradas para este responsável na demonstração.'),
          { icone: 'notifications', familia: 'c-com', sub: 'Vale para todos os estudantes vinculados' }),
        P.card('Acessibilidade', h('div', { class: 'stack' }, BFCO.a11y.chaves({ prefixo: 'a11y-' }), h('p', { class: 'small txt-3' }, BFCO.a11y.nota())),
          { icone: 'accessibility_new', familia: 'c-aluno', sub: 'Como você prefere ler e ouvir as telas' }),
        P.card('Canal preferido', h('div', { class: 'stack' }, seg.el, dicaCanal), { icone: 'forum', familia: 'c-com', sub: 'Como você prefere tratar os assuntos com a escola' }),
        P.card('Conta na demonstração', h('div', { class: 'stack' },
          P.dl([['Responsável', ud ? ud.rotulo : (resp ? resp.nome : '—')], ['Estudantes vinculados', estudantes.length ? estudantes.map(function (e) { return e.nome + (e.turma ? ' · ' + e.turma.nome : ''); }).join('; ') : 'Nenhum']]),
          h('p', { class: 'small txt-3' }, 'Não há login, senha, telefone nem e-mail nesta demonstração. No produto, o vínculo com cada estudante é autorizado pela escola.')),
          { icone: 'person', familia: 'c-aluno' }),
        h('div', { class: 'callout info' }, ui.icone('info'), h('div', null, h('span', { class: 'callout-k' }, 'Preferências simuladas'),
          h('p', null, 'A escolha fica guardada até você reiniciar a demonstração. Nenhuma notificação, SMS ou e-mail é enviado.'))),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    }
  };
})(window.BFCO);
