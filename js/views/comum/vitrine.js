/* js/views/comum/vitrine.js — C4 vitrine de componentes e verificação de dados (#/_vitrine, só com ?dev=1).
   1) roda BFCO.db.verificar() e mostra cada asserção (falha vira .callout.danger); 2) soma de verificação do seed
   (determinismo) e volumes por tabela; 3) estado do store e rotas registradas; 4) a vitrine da fundação (E0),
   movida de index.html (vitrine-fundacao.js) com os blocos dinâmicos de tokens, ícones e segurança de DOM;
   5) as seções da E2 (shells e componentes em funcionamento), em vitrine-componentes.js. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, html = BFCO.html, T = BFCO.textos;

  function pilula(tom, icone, texto) { return h('span', { class: 'pill sm ' + tom }, h('span', { class: 'mat', 'aria-hidden': 'true' }, icone), texto); }

  function secaoVerificacao() {
    var r = BFCO.db.verificar();
    var resumo = r.ok
      ? h('div', { class: 'callout ok' }, h('span', { class: 'mat', 'aria-hidden': 'true' }, 'check_circle'), h('div', null, h('span', { class: 'callout-k' }, 'Dataset coerente'), h('p', null, r.total + ' asserções conferidas, nenhuma falha. Soma de verificação do seed: ' + r.soma + '.')))
      : h('div', { class: 'callout danger' }, h('span', { class: 'mat', 'aria-hidden': 'true' }, 'error'), h('div', null, h('span', { class: 'callout-k' }, r.falhas + ' falha(s) em ' + r.total + ' asserções'), h('p', null, 'Detalhes no console e na lista abaixo.')));
    var lista = h('ul', { class: 'vit-check' }, r.resultados.map(function (x) {
      return h('li', null, x.ok ? pilula('ok', 'check_circle', 'OK') : pilula('bad', 'error', 'FALHA'), x.nome, x.detalhe ? h('span', { class: 'txt-2 small' }, ' — ' + x.detalhe) : null);
    }));
    var volumes = Object.keys(r.volumes).map(function (n) { return h('tr', null, h('td', null, h('code', null, n)), h('td', { class: 'td-num' }, T.numero(r.volumes[n]))); });
    var totalLinhas = Object.keys(r.volumes).reduce(function (s, n) { return s + r.volumes[n]; }, 0);
    return h('section', { class: 'vit-sec', id: 'verificacao', 'aria-labelledby': 'h-verificacao' },
      h('h2', { id: 'h-verificacao' }, 'Verificação de dados (db/verificar.js)'),
      h('p', { class: 'vit-desc' }, 'Somas do CTX §13.1, Horizonte nominal, integridade referencial, separação Academy × currículo, privacidade e determinismo do gerador (semente ' + BFCO.aleatorio.SEMENTE + ').'),
      resumo,
      h('div', { class: 'vit-grid wide' },
        h('div', { class: 'vit-bloco' }, h('span', { class: 'legenda' }, 'Asserções'), lista),
        h('div', { class: 'vit-bloco' }, h('span', { class: 'legenda' }, 'Volumes por tabela · ' + T.numero(totalLinhas) + ' linhas · soma viva ' + BFCO.db.somaAtual()),
          h('div', { class: 'tbl-wrap' }, h('table', { class: 'tbl' }, h('thead', null, h('tr', null, h('th', null, 'Tabela'), h('th', { class: 'th-num' }, 'Linhas'))), h('tbody', null, volumes))))));
  }

  function secaoEstado() {
    var st = BFCO.store.get();
    var dl = h('dl', { class: 'vit-kv' });
    Object.keys(st).forEach(function (k) { dl.appendChild(h('dt', null, k)); dl.appendChild(h('dd', null, String(st[k]))); });
    dl.appendChild(h('dt', null, 'sidebarFixada (localStorage)')); dl.appendChild(h('dd', null, String(BFCO.store.getSidebarFixada())));
    var rotas = BFCO.router.rotas();
    var porGrupo = {};
    rotas.forEach(function (r) { porGrupo[r.grupo || 'outro'] = (porGrupo[r.grupo || 'outro'] || 0) + 1; });
    var chaves = Object.keys(porGrupo).map(function (g) { return h('span', { class: 'pill mono' }, g + ': ' + porGrupo[g]); });
    var kv2 = h('dl', { class: 'vit-kv' },
      h('dt', null, 'Protocolo'), h('dd', null, location.protocol),
      h('dt', null, 'Largura'), h('dd', null, window.innerWidth + 'px'),
      h('dt', null, 'Movimento reduzido'), h('dd', null, matchMedia('(prefers-reduced-motion: reduce)').matches ? 'sim' : 'não'),
      h('dt', null, 'HOJE'), h('dd', null, BFCO.datas.HOJE + ' (' + BFCO.datas.fmtExtensa(BFCO.datas.HOJE) + ')'),
      h('dt', null, 'Versão'), h('dd', null, 'BFCO v' + BFCO.versao));
    var acoes = h('div', { class: 'btn-row' },
      h('button', { type: 'button', class: 'btn-secondary', onclick: function () {
        var a = BFCO.db.insert('atividades', { turma_id: 'hz-5a', disciplina_id: 'mat', profissional_id: 'prof-01', tipo: 'tarefa', titulo: 'Atividade de teste da vitrine', descricao: 'Inserida pela vitrine para provar o reset.', publicada_em: BFCO.datas.AGORA, prazo: BFCO.datas.somarDias(BFCO.datas.HOJE, 3), situacao: 'publicada', anexo_ficticio: null, visivel_familia: true, visivel_estudante: true });
        BFCO.ui.toast('Inserido ' + a.id + ' em atividades (demonstração). Reinicie para desfazer.', { icone: 'science' });
      } }, h('span', { class: 'mat', 'aria-hidden': 'true' }, 'add'), 'Inserir atividade de teste'),
      h('button', { type: 'button', class: 'btn-secondary', onclick: function () { BFCO.shell.faixa.reiniciar(); } }, h('span', { class: 'mat', 'aria-hidden': 'true' }, 'restart_alt'), 'Reiniciar demonstração'),
      h('button', { type: 'button', class: 'btn-secondary', onclick: function () { BFCO.ui.toast(T.toasts.acaoSimulada, { acao: { rotulo: 'Ver como Família', href: '#/familia' } }); } }, h('span', { class: 'mat', 'aria-hidden': 'true' }, 'info'), 'Testar toast com ação'));
    return h('section', { class: 'vit-sec', id: 'estado', 'aria-labelledby': 'h-estado' },
      h('h2', { id: 'h-estado' }, 'Estado da interface (BFCO.store) e rotas'),
      h('div', { class: 'vit-grid wide' },
        h('div', { class: 'vit-bloco' }, h('span', { class: 'legenda' }, 'store (em memória; só sidebarFixada vai ao localStorage)'), dl),
        h('div', { class: 'vit-bloco' }, h('span', { class: 'legenda' }, rotas.length + ' rotas registradas'), h('div', { class: 'row' }, chaves), kv2),
        h('div', { class: 'vit-bloco' }, h('span', { class: 'legenda' }, 'Ações de teste (atividades: ' + BFCO.db.count('atividades') + ' linhas)'), acoes)));
  }

  function blocosDinamicosFundacao(raiz) {
    var estilo = getComputedStyle(document.documentElement);
    function token(nome) { return estilo.getPropertyValue(nome).trim(); }
    var grupos = [
      ['Superfície e borda', ['--bg', '--surface', '--surface-2', '--border', '--border-2', '--border-hover']],
      ['Texto', ['--txt-1', '--txt-2', '--txt-3', '--txt-4']],
      ['Ação', ['--brand-primary', '--acc-dark', '--acc-light', '--acc-bg', '--acc-active']],
      ['Navy', ['--navy', '--navy-2', '--navy-10', '--navy-05', '--veil']],
      ['Situação', ['--green', '--green-bg', '--green-border', '--red', '--red-bg', '--red-border', '--amber', '--amber-bg', '--amber-border', '--info', '--info-bg', '--info-border', '--mute', '--mute-bg']],
      ['Família', ['--cat-cyan', '--cat-cyan-bg', '--cat-violet', '--cat-violet-bg', '--cat-pink', '--cat-pink-bg', '--cat-orange', '--cat-orange-bg', '--cat-slate', '--cat-slate-bg']],
      ['Gráfico (escala de navy)', ['--chart-1', '--chart-2', '--chart-3', '--chart-4', '--chart-5', '--chart-6']]
    ];
    var medidas = ['--r-sm', '--r', '--r-lg', '--r-xl', '--radius-full', '--space-1', '--space-6', '--sidebar-w', '--sidebar-w-collapsed', '--topbar-h', '--demo-bar-h', '--device-w', '--device-h', '--device-r', '--mobile-nav-h', '--mobile-top-h'];
    var cont = raiz.querySelector('#tokens-grupos');
    if (cont) {
      grupos.forEach(function (g) {
        var grade = h('div', { class: 'vit-swatches' });
        g[1].forEach(function (nome) {
          grade.appendChild(h('div', { class: 'vit-sw' }, h('span', { class: 'vit-sw-cor', style: { background: 'var(' + nome + ')' }, 'aria-hidden': 'true' }),
            h('div', null, h('div', { class: 'vit-sw-nome' }, nome), h('div', { class: 'vit-sw-val' }, token(nome)))));
        });
        cont.appendChild(h('div', { class: 'vit-bloco' }, h('span', { class: 'legenda' }, g[0]), grade));
      });
      var gradeMed = h('div', { class: 'row' });
      medidas.forEach(function (nome) { gradeMed.appendChild(h('span', { class: 'pill mono' }, nome + ': ' + token(nome))); });
      cont.appendChild(h('div', { class: 'vit-bloco' }, h('span', { class: 'legenda' }, 'Medidas e tokens do Class (PLANO §1.17)'), gradeMed));
    }
    var icones = ['account_balance', 'school', 'class', 'meeting_room', 'calendar_month', 'flag', 'swap_horiz', 'person', 'family_restroom', 'how_to_reg', 'verified_user', 'menu_book', 'fact_check', 'assignment', 'grading', 'folder_open', 'collections_bookmark', 'auto_stories', 'route', 'play_lesson', 'workspace_premium', 'event', 'campaign', 'chat', 'handshake', 'notifications', 'photo_library', 'restaurant', 'inventory_2', 'directions_bus', 'build', 'chair', 'local_library', 'support_agent', 'badge', 'description', 'shield_person', 'bar_chart', 'science', 'restart_alt', 'slideshow', 'fullscreen', 'fullscreen_exit', 'palette', 'push_pin', 'home', 'login', 'arrow_forward', 'add', 'edit', 'delete_outline', 'search', 'filter_list', 'download', 'close', 'arrow_back', 'expand_more', 'more_horiz', 'info', 'warning', 'error', 'check_circle', 'schedule', 'history', 'settings', 'group', 'help'];
    var gi = raiz.querySelector('#vit-icones');
    if (gi) { icones.forEach(function (nome) { gi.appendChild(h('div', { class: 'vit-ico' }, h('span', { class: 'mat', 'aria-hidden': 'true' }, nome), h('span', null, nome))); }); }
    var hostil = '<img src=x ' + 'onerror="alert(1)"> Estudante <b>01</b> & "amigos" \'teste\' <script>alert(2)<\/script>';
    var saida = raiz.querySelector('#seguranca-saida');
    if (saida) {
      saida.appendChild(h('div', { class: 'vit-bloco' },
        h('span', { class: 'legenda' }, 'BFCO.h(): texto entra por createTextNode'),
        h('p', { class: 'txt-2 small' }, 'Entrada (string hostil):'), h('pre', { class: 'vit-saida' }, hostil),
        h('p', { class: 'txt-2 small' }, 'Saída renderizada:'),
        h('div', { class: 'callout ok' }, h('span', { class: 'mat', 'aria-hidden': 'true' }, 'check_circle'), h('div', null, h('span', { class: 'callout-k' }, 'Texto, não HTML'), h('p', null, hostil)))));
      saida.appendChild(html`<div class="vit-bloco">
        <span class="legenda">BFCO.html\`\`: toda interpolação passa por escapeHtml</span>
        <p class="txt-2 small">HTML gerado (escapado):</p>
        <pre class="vit-saida">${html`<p>${hostil}</p>`.toString()}</pre>
        <p class="txt-2 small">Saída renderizada:</p>
        <div class="callout ok"><span class="mat" aria-hidden="true">check_circle</span><div><span class="callout-k">Texto, não HTML</span>${html`<p>${hostil}</p>`}</div></div>
        <p class="txt-2 small">href dinâmico: <code>safeHref("javascript:alert(1)")</code> → <code>${BFCO.core.safeHref('javascript:alert(1)')}</code>; <code>safeHref("#/professor/diario?turma=hz-5a")</code> → <code>${BFCO.core.safeHref('#/professor/diario?turma=hz-5a')}</code></p>
      </div>`.toNode());
    }
  }

  BFCO.views.comum.vitrine = {
    titulo: function () { return 'Vitrine e verificação (dev)'; },
    tabelas: ['*'],
    render: function (ctx) {
      var fundacao = h('div', { class: 'vit-fundacao' }, html.confiavel(BFCO.views.comum.vitrineFundacaoHtml || ''));
      blocosDinamicosFundacao(fundacao);
      return h('section', { class: 'view view-vitrine' },
        h('div', { class: 'view-hd' },
          h('div', null, h('span', { class: 'sum-eyebrow' }, 'Modo de desenvolvimento (?dev=1)'), h('h1', { class: 'view-titulo', tabindex: '-1' }, 'Vitrine de componentes e verificação de dados')),
          BFCO.views.comum._bits.selo()),
        h('nav', { class: 'vit-sumario', 'aria-label': 'Seções da vitrine' },
          ['verificacao', 'estado'].concat(BFCO.views.comum.vitrineComponentesIds || []).concat(['marca', 'tokens', 'tipografia', 'icones', 'botoes', 'selos', 'familias', 'callouts', 'formulario', 'indicadores', 'tabela', 'andamento', 'camadas-fundacao', 'diversos', 'seguranca', 'checklist']).map(function (s) {
            return h('a', { class: 'filter-chip', href: '#' + s }, s.charAt(0).toUpperCase() + s.slice(1).replace(/-/g, ' '));
          })),
        secaoVerificacao(),
        secaoEstado(),
        h('h2', { class: 'vit-h-fundacao' }, 'Shells e componentes (E2)'),
        h('div', { class: 'vit-fundacao' }, BFCO.views.comum.vitrineComponentes ? BFCO.views.comum.vitrineComponentes(ctx) : null),
        h('h2', { class: 'vit-h-fundacao' }, 'Fundação visual (E0)'),
        fundacao);
    }
  };
})(window.BFCO);
