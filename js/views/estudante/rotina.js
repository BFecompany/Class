/* js/views/estudante/rotina.js — E11 "Minha rotina" (#/estudante/rotina; PLANO §3.10; CTX §22.2, §22.6; E11a):
   o dia em sequência de pictogramas, montado a partir da grade real da turma (`horarios`), com "agora" e "depois"
   marcados em texto, e as mudanças de rotina avisadas antes do dia (`mudancas_rotina`): troca de horário, outro(a)
   professor(a), passeio. "Ouvir" lê a rotina com a voz do aparelho. Só leitura; vale para qualquer estudante e não
   diz nada sobre quem usa. Pictogramas do Material Symbols, sempre com o rótulo em texto. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, P = BFCO.views.comum.partes;

  function proximoDiaLetivo(iso) { var d = D.somarDias(iso, 1), n = 0; while (D.fimDeSemana(d) && n++ < 7) { d = D.somarDias(d, 1); } return d; }
  function nomeDia(iso) { return iso === D.HOJE ? 'Hoje' : (iso === D.somarDias(D.HOJE, 1) ? 'Amanhã' : D.fmtDiaSemanaCurto(iso) + ' ' + D.fmtCurta(iso)); }
  function horaFalada(hhmm) { var p = hhmm.split(':'); return Number(p[0]) + (p[1] === '00' ? ' horas' : ' e ' + Number(p[1])); }
  function passo(k, it) {
    return h('div', { class: 'rotina-passo' + (k === 'Agora' ? ' is-agora' : '') }, h('span', { class: 'rotina-passo-k' }, k),
      h('span', { class: 'rotina-pic' }, ui.icone(it.icone)), h('span', { class: 'rotina-passo-rotulo' }, it.rotulo), h('span', { class: 'rotina-passo-hora mono' }, it.inicio + ' às ' + it.fim));
  }
  function sequencia(rot, ad, hoje) {
    return h('ol', { class: 'rotina', 'aria-label': 'Sequência do dia' }, rot.itens.map(function (it, i) {
      var estado = !hoje ? null : (i === ad.indiceAgora ? 'Agora' : (i === ad.indiceDepois ? 'Depois' : (it.fim <= D.soHora(D.AGORA) ? 'Já foi' : null)));
      return h('li', { class: 'rotina-item' + (estado === 'Agora' ? ' is-agora' : '') + (estado === 'Já foi' ? ' is-feito' : '') + (it.mudou ? ' is-mudou' : '') },
        h('span', { class: 'rotina-hora mono' }, it.inicio),
        h('span', { class: 'rotina-pic' }, ui.icone(it.icone)),
        h('span', { class: 'rotina-txt' }, h('span', { class: 'rotina-rotulo' }, it.rotulo), it.nota ? h('span', { class: 'rotina-nota' }, it.nota) : null),
        h('span', { class: 'rotina-selos' },
          it.mudou ? ui.pill('Mudou', { tom: 'warn', icone: 'published_with_changes', sm: true }) : null,
          estado === 'Agora' ? ui.pill('Agora', { tom: 'info', icone: 'play_circle', sm: true }) : (estado === 'Depois' ? ui.pill('Depois', { icone: 'arrow_forward', sm: true }) : (estado === 'Já foi' ? ui.pill('Já foi', { icone: 'check', sm: true }) : null))));
    }));
  }
  function falaDoDia(rot, ad, dia) {
    var hoje = dia === D.HOJE, partes = ['Rotina de ' + (hoje ? 'hoje' : nomeDia(dia).toLowerCase()) + ', ' + D.fmtExtensa(dia) + '.'];
    if (hoje && ad.agora) { partes.push('Agora: ' + ad.agora.rotulo + '.'); }
    if (hoje && ad.depois) { partes.push('Depois: ' + ad.depois.rotulo + '.'); }
    rot.mudancas.forEach(function (m) { partes.push('Mudança: ' + m.texto); });
    partes.push('O dia inteiro: ' + rot.itens.map(function (it) { return 'às ' + horaFalada(it.inicio) + ', ' + it.rotulo + (it.nota ? ', ' + it.nota.toLowerCase() : ''); }).join('. ') + '.');
    return partes.join(' ');
  }

  BFCO.views.estudante.rotina = {
    titulo: function () { return 'Minha rotina'; },
    descricao: 'O dia em sequência de pictogramas a partir da grade real da turma, com "agora" e "depois" e as mudanças de rotina avisadas antes do dia. Só leitura.',
    tabelas: ['horarios', 'mudancas_rotina'],
    render: function (ctx) {
      var ud = q.usuarioDemoAtual(), estId = ud ? ud.ref_id : ctx.store.get('personaEstudante');
      var tb = q.turmaDoEstudante(estId), turma = tb ? q.turma(tb.id) : null;
      if (!turma) { return h('section', { class: 'view view-rotina' }, P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def), titulo: 'Minha rotina' }), P.vazio({ icone: 'view_timeline', titulo: 'Sem turma nesta demonstração' })); }
      var amanha = proximoDiaLetivo(D.HOJE);
      var dia = ctx.local.dia === amanha ? amanha : D.HOJE;
      var corpo = h('div', { class: 'stack', id: 'rotina-dia', 'aria-live': 'polite' });
      function pintar() {
        var rot = q.rotinaDoDia(estId, dia), hoje = dia === D.HOJE, ad = q.agoraDepois(rot, D.soHora(D.AGORA));
        BFCO.dom.limpar(corpo);
        if (!rot || !rot.itens.length) { corpo.appendChild(P.vazio({ icone: 'event_busy', titulo: 'Sem aulas neste dia' })); return; }
        rot.mudancas.forEach(function (m) {
          corpo.appendChild(h('div', { class: 'callout warn rotina-aviso' }, ui.icone(m.icone), h('div', null, h('span', { class: 'callout-k' }, (hoje ? 'Hoje' : nomeDia(dia)) + ' tem mudança'), h('p', null, m.texto))));
        });
        if (hoje && (ad.agora || ad.depois)) {
          corpo.appendChild(h('section', { class: 'rotina-dupla', 'aria-label': 'Agora e depois' }, ad.agora ? passo('Agora', ad.agora) : null, ad.depois ? passo('Depois', ad.depois) : null));
        }
        corpo.appendChild(P.card(hoje ? 'O dia de hoje' : 'O dia de ' + nomeDia(dia).toLowerCase(), sequencia(rot, ad, hoje),
          { icone: 'view_timeline', familia: 'c-aluno', sub: D.fmtExtensa(dia) + ' · ' + turma.nome, acoes: ui.ouvir.botao(function () { return falaDoDia(rot, ad, dia); }, { chave: 'rotina-' + dia, rotulo: 'Ouvir a rotina' }) }));
      }
      pintar();
      var seg = ui.seg({ rotulo: 'Dia da rotina', valor: dia, classe: 'seg-cheio', opcoes: [{ valor: D.HOJE, rotulo: 'Hoje', icone: 'today' }, { valor: amanha, rotulo: nomeDia(amanha), icone: 'event_upcoming' }],
        aoTrocar: function (v) { dia = v; ctx.local.dia = v; ui.ouvir.parar(); pintar(); } });
      var proximas = q.mudancasDeRotina(estId, D.somarDias(D.HOJE, 1), D.somarDias(D.HOJE, 14));
      return h('section', { class: 'view view-rotina' },
        P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def, turma.nome + ' · ' + turma.escola.nome_curto), titulo: 'Minha rotina', sub: 'O que vem agora, o que vem depois e o que muda nos próximos dias.' }),
        seg.el,
        corpo,
        P.card('Mudanças nos próximos dias', proximas.length ? h('ul', { class: 'rotina-mudancas' }, proximas.map(function (m) {
          return h('li', { class: 'rotina-mudanca' }, h('span', { class: 'rotina-pic' }, ui.icone(m.icone)),
            h('span', { class: 'rotina-txt' }, h('span', { class: 'rotina-rotulo' }, nomeDia(m.data) + ' · ' + D.fmtExtensa(m.data).split(',')[0] + ', ' + D.fmtCurta(m.data)), h('span', { class: 'rotina-nota' }, m.texto)),
            ui.ouvir.botao(nomeDia(m.data) + ', ' + D.fmtExtensa(m.data) + '. ' + m.texto, { chave: 'mud-' + m.id }));
        })) : P.vazio({ icone: 'event_available', titulo: 'Nenhuma mudança avisada', texto: 'Os próximos dias seguem a rotina de sempre.' }),
          { icone: 'published_with_changes', familia: 'c-aluno', sub: 'A escola avisa antes para você se preparar' }),
        h('p', { class: 'legenda' }, 'Figuras ilustrativas, sempre com o nome escrito. ' + T.avisos.dadosFicticios));
    }
  };
})(window.BFCO);
