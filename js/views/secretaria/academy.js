/* js/views/secretaria/academy.js — S9 Academy na rede (#/secretaria/academy; PLANO §3.3, §6 E9a; CTX §13.2, CLAUDE.md
   regra 1): participação na BF&CO. Academy, SEPARADA dos resultados escolares. Estudantes ativos, conclusões e horas
   aparecem em três cartões distintos e nunca são somados, convertidos em nota ou cruzados com frequência e boletim.
   Unidades em ordem alfabética (sem ranking). Os números vêm de q.academyRede (agregado academy_indicadores). */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, q = BFCO.q, db = BFCO.db;
  var P = BFCO.views.comum.partes, G = BFCO.views.gestao.comum, S = BFCO.views.secretaria.comum;

  function cartao(icone, rotulo, valor, unidade, detalhe) {
    return h('section', { class: 'card acad-rede-cartao', 'aria-label': rotulo },
      h('div', { class: 'acad-rede-k' }, ui.cti(icone, 'c-pedag', { tam: 'sm' }), h('h2', { class: 'acad-rede-rotulo' }, rotulo)),
      h('div', { class: 'acad-rede-v' }, valor, unidade ? h('span', { class: 'of' }, ' ' + unidade) : null),
      h('p', { class: 'small txt-3' }, detalhe));
  }
  function num(v) { return h('span', { class: 'mono' }, T.numero(v)); }

  BFCO.views.secretaria.academy = {
    titulo: function () { return 'Academy na rede'; },
    tabelas: ['academy_indicadores', 'academy_temas_uso'],
    render: function (ctx) {
      var local = ctx.local;
      local.escola = local.escola || ''; local.linha = local.linha || ''; local.tabLinha = local.tabLinha || {}; local.tabEscola = local.tabEscola || {};
      var escolas = q.escolas(), linhas = db.select('academy_linhas', { oferta_escolar: true });
      var corpo = h('div', { class: 'stack', 'aria-live': 'polite' });
      function desenhar() {
        var d = q.academyRede({ escolaId: local.escola || null, linhaId: local.linha || null }), t = d.totais;
        var esc = local.escola ? q.escola(local.escola) : null, lin = local.linha ? db.get('academy_linhas', local.linha) : null;
        var recorte = [esc ? esc.nome_curto : 'toda a rede', lin ? lin.nome : 'todas as linhas'].join(' · ');
        var porLinha = linhas.map(function (l) { var r = d.porLinha.filter(function (x) { return x.chave === l.id; })[0]; return r ? Object.assign({ linha: l }, r) : null; }).filter(Boolean);
        var porEscola = escolas.map(function (e) { var r = d.porEscola.filter(function (x) { return x.chave === e.id; })[0]; return r ? Object.assign({ escola: e }, r) : null; }).filter(Boolean);
        BFCO.dom.limpar(corpo);
        if (!t.estudantes_ativos && !t.conclusoes && !t.horas) {
          corpo.appendChild(P.vazio({ icone: 'workspace_premium', titulo: 'Sem participação neste recorte', texto: 'A linha escolhida não é ofertada nesta unidade na demonstração. Troque a unidade ou a linha.' }));
          return;
        }
        corpo.appendChild(h('div', { class: 'acad-rede-cartoes' },
          cartao('person_play', 'Estudantes ativos', T.numero(t.estudantes_ativos), null, !local.escola && !local.linha ? T.percentual(t.participacaoPct) + ' dos estudantes da rede iniciaram ao menos um curso' : 'com ao menos um curso iniciado · ' + recorte),
          cartao('task_alt', 'Conclusões de curso', T.numero(t.conclusoes), null, 'cursos concluídos · um estudante pode concluir mais de um'),
          cartao('schedule', 'Horas de formação', T.numero(t.horas), 'h', 'tempo registrado nas aulas online · ' + recorte)));
        corpo.appendChild(h('p', { class: 'legenda' }, 'Três medidas diferentes: não se somam, não viram nota e não entram na frequência. ' + T.avisos.dadosFicticios));
        var colunas = [
          { chave: 'estudantes_ativos', rotulo: 'Estudantes ativos', num: true, ordenavel: false, render: function (r) { return num(r.estudantes_ativos); } },
          { chave: 'conclusoes', rotulo: 'Conclusões', num: true, ordenavel: false, render: function (r) { return num(r.conclusoes); } },
          { chave: 'horas', rotulo: 'Horas', num: true, ordenavel: false, render: function (r) { return h('span', { class: 'mono' }, T.numero(r.horas) + ' h'); } }
        ];
        var tLinha = ui.tabela({ caption: 'Academy por linha · ' + recorte, estado: local.tabLinha, porPagina: 10, linhas: porLinha, unidade: 'linhas', vazio: { icone: 'workspace_premium', titulo: 'Sem linhas neste recorte' },
          colunas: [{ chave: 'linha', rotulo: 'Linha', ordenavel: false, render: function (r) { return h('div', null, h('span', { class: 'tbl-link' }, r.linha.nome), h('div', { class: 'td-sec' }, r.linha.faixa)); } }].concat(colunas) });
        var tEscola = ui.tabela({ caption: 'Academy por unidade · ' + recorte, estado: local.tabEscola, porPagina: 10, linhas: porEscola, unidade: 'unidades', vazio: { icone: 'school', titulo: 'Sem unidades neste recorte' },
          colunas: [{ chave: 'escola', rotulo: 'Unidade', ordenavel: false, render: function (r) { return S.linkEscola(r.escola); } }].concat(colunas) });
        var temas = d.temas.map(function (x) { return { rotulo: x.tema, valor: x.inscricoes }; });
        corpo.appendChild(h('div', { class: 'grade-2' },
          P.card('Por linha', tLinha.el, { icone: 'route', familia: 'c-pedag', sub: 'Kids, Junior e Future · faixas etárias a validar', semPadding: true, classe: 'card-tabela' }),
          P.card('Por unidade', tEscola.el, { icone: 'school', familia: 'c-rede', sub: 'Ordem alfabética · sem classificação de unidades', semPadding: true, classe: 'card-tabela' })));
        corpo.appendChild(P.card('Temas com mais inscrições', temas.length ? ui.graficos.barrasH({ dados: temas, serieUnica: true, formato: function (v) { return T.numero(v); }, titulo: null,
          rotulo: 'Inscrições por tema na rede: ' + temas.map(function (x) { return x.rotulo + ' ' + T.numero(x.valor); }).join('; ') + '.',
          nota: 'Inscrições na rede inteira, sem recorte por unidade ou linha. ' + T.avisos.catalogo + ': temas e cursos a validar.' }) : P.vazio({ icone: 'bar_chart', titulo: 'Sem temas registrados' }),
          { icone: 'interests', familia: 'c-pedag', sub: 'Interesse dos estudantes por tema · não mede aprendizagem' }));
      }
      desenhar();
      var cEscola = ui.campo({ id: 'acr-escola', rotulo: 'Unidade', tipo: 'select', valor: local.escola, opcoes: [{ valor: '', rotulo: 'Toda a rede' }].concat(escolas.map(function (e) { return { valor: e.id, rotulo: e.nome_curto }; })), aoMudar: function (v) { local.escola = v; desenhar(); } });
      var cLinha = ui.campo({ id: 'acr-linha', rotulo: 'Linha', tipo: 'select', valor: local.linha, opcoes: [{ valor: '', rotulo: 'Todas as linhas' }].concat(linhas.map(function (l) { return { valor: l.id, rotulo: l.nome + ' · ' + l.faixa }; })), aoMudar: function (v) { local.linha = v; desenhar(); } });
      return h('section', { class: 'view view-secretaria-academy' },
        P.cabecalho({ eyebrow: S.eyebrow(ctx), titulo: 'Academy na rede', sub: 'Participação dos estudantes na BF&CO. Academy, a formação complementar online. Acompanhada à parte da vida escolar.',
          direita: ui.seloFormacao({ sm: true }) }),
        G.callout('info', 'workspace_premium', 'Separado dos resultados escolares', T.avisos.academySeparada + ' Os números desta tela descrevem só a participação na formação complementar e não aparecem em indicadores, boletim ou relatórios escolares da rede.'),
        h('div', { class: 'acad-rede-filtros', role: 'group', 'aria-label': 'Recorte da Academy' }, ui.campoLinha(cEscola, cLinha)),
        corpo,
        G.callout(null, 'info', 'O que esta tela não mostra', 'Não há lista nominal, ranking de estudantes ou de unidades, nem comparação com notas e frequência. O catálogo é ilustrativo e a certificação está a validar.'));
    },
    acoes: {}
  };
})(window.BFCO);
