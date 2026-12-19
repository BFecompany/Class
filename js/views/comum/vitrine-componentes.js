/* js/views/comum/vitrine-componentes.js — seções da vitrine (dev) para os shells e componentes da E2, montadas com os
   próprios componentes e dados do seed: shells, camadas interativas (janela → modal por cima → Esc), tabela com ordenação
   e paginação, filtros, abas e segmentado, estado vazio, calendário semanal/mensal, gráficos SVG e a prova de container query.
   BFCO.views.comum.vitrineComponentes(ctx) → [seções]. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, db = BFCO.db;

  function sec(id, titulo, desc, filhos) {
    return h('section', { class: 'vit-sec', id: id, 'aria-labelledby': 'h-' + id },
      h('h2', { id: 'h-' + id }, titulo), desc ? h('p', { class: 'vit-desc' }, desc) : null, filhos);
  }
  function bloco(legenda, filhos, extra) { return h('div', { class: 'vit-bloco' + (extra ? ' ' + extra : '') }, h('span', { class: 'legenda' }, legenda), filhos); }

  /* ---------- Shells ---------- */
  function secaoShells() {
    function card(icone, familia, titulo, texto, acoes) {
      return h('div', { class: 'card' }, h('div', { class: 'card-hd' }, ui.cti(icone, familia), h('div', null, h('h3', { class: 'card-title' }, titulo))),
        h('div', { class: 'card-bd' }, h('p', null, texto), h('div', { class: 'vit-acoes' }, acoes)));
    }
    function irWeb(rota) { return function () { BFCO.store.set('layoutMobile', 'web'); BFCO.router.ir(rota); }; }
    function irCelular(rota) { return function () { BFCO.store.set('layoutMobile', 'celular'); BFCO.router.ir(rota); }; }
    return sec('shells', 'Shells (DS §5.6.1, §5.12; PLANO §1.13)', 'Sidebar navy com três estados: trilho de 80px (padrão), aberta por cima (hover 150 ms, foco de teclado, primeiro toque) e fixada pelo alfinete (única preferência salva). Item ativo azul cheio com aria-current. Topbar de 60px com título Tinos, contexto, sino com .np-pop e menu de conta. Família, Estudante e Academy nascem no mockup de celular e alternam para Web; abaixo de 600px a tela mobile ocupa a janela, sem moldura.',
      h('div', { class: 'vit-shells' },
        card('menu_book', 'c-pedag', 'Shell desktop', 'Sidebar + topbar. Teste: Tab até um item do menu (abre por cima), Esc (recolhe), alfinete (fixa), sino (popover alinhado à direita, devolve o foco).', [h('a', { class: 'btn-secondary', href: '#/professor' }, ui.icone('menu_book'), 'Professor'), h('a', { class: 'btn-secondary', href: '#/gestao' }, ui.icone('school'), 'Gestão escolar'), h('a', { class: 'btn-secondary', href: '#/secretaria' }, ui.icone('account_balance'), 'Secretaria')]),
        card('family_restroom', 'c-aluno', 'Mockup de aparelho', 'Palco com celular 390×844, painel "O que esta tela mostra" e alternância Celular / Web. A barra inferior Início · Agenda · Mensagens · Mais vem do mesmo mapa de navegação da sidebar.', [h('button', { type: 'button', class: 'btn-secondary', onclick: irCelular('#/familia') }, ui.icone('smartphone'), 'Família no celular'), h('button', { type: 'button', class: 'btn-secondary', onclick: irWeb('#/familia') }, ui.icone('computer'), 'Família na web'), h('button', { type: 'button', class: 'btn-secondary', onclick: irCelular('#/estudante') }, ui.icone('person'), 'Estudante')]),
        card('auto_stories', 'c-pedag', 'Sub-shell da Academy', 'Área separada com a marca BF&CO. Academy, o selo "Formação complementar" em toda tela e abas próprias (Início · Catálogo · Minha formação · Mais). Nenhuma tela curricular mostra dado da Academy.', [h('button', { type: 'button', class: 'btn-secondary', onclick: irCelular('#/academy') }, ui.icone('smartphone'), 'Academy no celular'), h('button', { type: 'button', class: 'btn-secondary', onclick: irWeb('#/academy') }, ui.icone('computer'), 'Academy na web')])));
  }

  /* ---------- Camadas interativas ---------- */
  function secaoCamadas() {
    var estado = h('span', { class: 'vit-estado', 'aria-live': 'polite' });
    function atualizarEstado() { estado.textContent = 'Camadas abertas: ' + ui.camadas.quantidade() + ' · popovers: ' + ui.popover.abertos(); }
    atualizarEstado();
    setInterval(atualizarEstado, 400);
    var sujo = false;
    function abrirJanela(ev) {
      sujo = false;
      var titulo = ui.campo({ rotulo: 'Título da atividade', obrigatorio: true, placeholder: 'Ex.: Frações na prática', dica: 'Aparece na agenda da família e no portal do estudante.', aoMudar: function (v) { sujo = !!v; } });
      var disc = ui.campo({ rotulo: 'Disciplina', tipo: 'select', opcoes: q.disciplinasDaTurma('hz-5a').map(function (td) { return { valor: td.disciplina_id, rotulo: td.disciplina.nome }; }) });
      var prazo = ui.campo({ rotulo: 'Prazo', tipo: 'date', valor: D.somarDias(D.HOJE, 3), obrigatorio: true });
      var orient = ui.campo({ rotulo: 'Orientações', tipo: 'textarea', placeholder: 'Texto digitado aqui entra no DOM só por textContent.' });
      var longa = [];
      for (var i = 0; i < 6; i++) { longa.push(h('p', { class: 'txt-2 small' }, 'Parágrafo ' + (i + 1) + ' só para dar altura ao corpo: o cabeçalho e o rodapé ficam fixos e o corpo rola por dentro.')); }
      var jan;
      var btnModal = h('button', { type: 'button', class: 'btn-secondary', onclick: function (ev2) {
        ui.modal.confirmar({ titulo: 'Modal por cima da janela', texto: 'Esta é a camada do topo. Esc fecha só ela e devolve o foco ao botão que a abriu; a janela continua aberta.', confirmar: 'Entendi', cancelar: 'Cancelar', abridor: ev2.currentTarget })
          .then(function (ok) { ui.toast(ok ? 'Modal confirmado (demonstração)' : 'Modal cancelado (demonstração)', { icone: 'layers' }); });
      } }, ui.icone('layers'), 'Abrir modal por cima');
      jan = ui.janela.abrir({
        titulo: 'Nova atividade', subtitulo: '5º ano A · exemplo da vitrine', icone: 'assignment', familia: 'c-pedag', largura: 560, abridor: ev.currentTarget,
        sujo: function () { return sujo; }, focoInicial: titulo.input,
        corpo: h('div', { class: 'vit-janela-form' }, ui.campoLinha(titulo, disc), ui.campoLinha(prazo), orient.el, longa),
        rodape: [h('button', { type: 'button', class: 'lnk', onclick: function () { ui.toast('Rascunho simulado (demonstração)', { icone: 'save' }); } }, 'Salvar rascunho'), btnModal,
          h('button', { type: 'button', class: 'btn-secondary', onclick: function () { jan.fechar('cancelar'); } }, 'Cancelar'),
          h('button', { type: 'button', class: 'btn-primary', onclick: function () {
            if (!titulo.valor().trim()) { titulo.erro('Informe o título.'); titulo.focar(); return; }
            titulo.erro(null); sujo = false; jan.fechar('publicar'); ui.toast(T.toasts.atividadePublicada + ' (vitrine: nada foi gravado)', { acao: { rotulo: 'Ver como Família', href: '#/familia' } });
          } }, ui.icone('send'), 'Publicar')],
        aoFechar: function (motivo) { if (motivo === 'esc') { ui.toast('Janela fechada com Esc; foco devolvido ao botão', { icone: 'keyboard' }); } }
      });
    }
    return sec('camadas-interativas', 'Camadas em funcionamento (DS §5.24; PLANO §1.10)', 'Pilha única: Esc fecha só a camada do topo e devolve o foco a quem abriu; Tab circula dentro de janela e modal; o que está sob o véu recebe inert. Abra a janela, digite algo e tente fechar: a janela pede confirmação antes de descartar.',
      h('div', { class: 'vit-grid wide' },
        bloco('Janela 560 (formulário) → modal por cima → Esc duas vezes', h('div', { class: 'vit-pilha' },
          h('button', { type: 'button', class: 'btn-primary', onclick: abrirJanela }, ui.icone('add'), 'Nova atividade (janela)'),
          h('button', { type: 'button', class: 'btn-secondary', onclick: function (ev) {
            var corpo = h('div', { class: 'stack' }, h('p', { class: 'txt-2' }, 'Detalhe largo (720). Cabeçalho e rodapé fixos; corpo rolável.'), ui.tabela({ caption: 'Exemplo', colunas: [{ chave: 'nome', rotulo: 'Estudante' }, { chave: 'codigo_matricula', rotulo: 'Matrícula', ordenavel: false }], linhas: q.estudantesDaTurma('hz-5a'), porPagina: 8, selo: true }).el);
            var j = ui.janela.abrir({ titulo: 'Turma 5º ano A', subtitulo: 'Janela de detalhe · 720', icone: 'class', familia: 'c-rede', largura: 720, abridor: ev.currentTarget, corpo: corpo, rodape: h('button', { type: 'button', class: 'btn-secondary', onclick: function () { j.fechar(); } }, 'Fechar') });
          } }, ui.icone('class'), 'Detalhe (janela 720)'),
          estado)),
        bloco('Modal, popover, notificações e toast', h('div', { class: 'vit-pilha' },
          h('button', { type: 'button', class: 'btn-secondary', onclick: function (ev) { ui.modal.confirmar({ titulo: 'Confirmar ação simulada?', texto: 'Nada é gravado fora desta demonstração.', confirmar: 'Confirmar', abridor: ev.currentTarget }).then(function (ok) { ui.toast(ok ? T.toasts.acaoSimulada : 'Cancelado', { icone: ok ? 'check_circle' : 'close' }); }); } }, ui.icone('help'), 'Modal pequeno'),
          h('button', { type: 'button', class: 'btn-secondary', 'aria-haspopup': 'menu', 'aria-expanded': 'false', onclick: function (ev) { ui.popover.abrir(ev.currentTarget, { titulo: 'Ações da turma', itens: [{ rotulo: 'Ver diário', icone: 'menu_book', href: '#/professor/diario' }, { rotulo: 'Nova atividade', icone: 'add', aoClicar: function () { ui.toast('Ação do popover (demonstração)'); } }, { sep: true }, { rotulo: 'Arquivar', icone: 'inventory', desabilitado: true }, { rotulo: 'Excluir rascunho', icone: 'delete_outline', perigo: true, aoClicar: function () { ui.toast('Nada foi excluído: demonstração'); } }] }); } }, ui.icone('more_horiz'), 'Popover (menu)'),
          BFCO.shell.sino.botao({ classe: 'btn-secondary' }),
          h('button', { type: 'button', class: 'btn-secondary', onclick: function () { ui.toast(T.toasts.diarioSalvo, { acao: { rotulo: 'Ver como Família', href: '#/familia' } }); } }, ui.icone('notifications_active'), 'Toast com ação')))));
  }

  /* ---------- Tabela ---------- */
  function secaoTabela(ctx) {
    ctx.local.tabelaVitrine = ctx.local.tabelaVitrine || {};
    var linhas = q.estudantesDaTurma('hz-5a').map(function (e) {
      var fr = q.frequenciaEstudante(e.id), resp = q.responsaveisDoEstudante(e.id);
      return { id: e.id, nome: e.nome, codigo: e.codigo_matricula, nascimento: e.data_nascimento, idade: D.idade(e.data_nascimento), freq: fr.semRegistros ? null : fr.pct, aulas: fr.total, responsaveis: resp.length, apoio: e.necessita_apoio };
    });
    var t = ui.tabela({
      caption: 'Estudantes do 5º ano A da E. M. Horizonte (dados fictícios)', estado: ctx.local.tabelaVitrine, porPagina: 10, selo: true, unidade: 'estudantes',
      colunas: [
        { chave: 'nome', rotulo: 'Estudante', render: function (l) { return h('span', { class: 'td-pessoa' }, ui.avatar(ui.iniciais(l.nome)), l.nome); } },
        { chave: 'codigo', rotulo: 'Matrícula', render: function (l) { return h('span', { class: 'mono td-sec' }, l.codigo); } },
        { chave: 'idade', rotulo: 'Idade', num: true, render: function (l) { return l.idade + ' anos'; } },
        { chave: 'freq', rotulo: 'Frequência (3º bim.)', num: true, render: function (l) { return l.freq === null ? '—' : T.percentual(l.freq); } },
        { chave: 'responsaveis', rotulo: 'Responsáveis', num: true },
        { chave: 'apoio', rotulo: 'Situação', render: function (l) { return l.apoio ? ui.pill('Apoio pedagógico', { tom: 'info', icone: 'support_agent', sm: true }) : ui.pill('Regular', { icone: 'check_circle', sm: true }); } },
        { chave: 'acoes', rotulo: 'Ações', sr: true, classeTd: 'td-acoes', render: function (l) { return h('a', { class: 'btn-icon', href: '#/gestao/alunos/' + l.id, 'aria-label': 'Abrir ficha de ' + l.nome }, ui.icone('chevron_right')); } }
      ],
      linhas: linhas
    });
    return sec('tabela-viva', 'Tabela com ordenação e paginação (DS §10.4)', 'Cabeçalho com botão de ordenar e aria-sort; paginação no rodapé; o foco fica no controle usado depois de re-renderizar. Ordem padrão alfabética: sem ranking de estudantes. Estado (ordem, página) guardado em ctx.local.', t.el);
  }

  /* ---------- Filtros + lista ---------- */
  function secaoFiltros(ctx) {
    var L = ctx.local.filtrosVitrine = ctx.local.filtrosVitrine || { busca: '', turno: 'todos', ativos: [] };
    var turmas = q.turmasDaEscola('hz');
    var lista = h('ul', { class: 'lista-simples', 'aria-live': 'polite' });
    var f;
    function render() {
      var visiveis = turmas.filter(function (t) { return (L.turno === 'todos' || t.turno === L.turno) && (!L.busca || ui.filtros.casa(t.nome + ' ' + t.serie.nome + ' ' + (t.regente ? t.regente.nome : ''), L.busca)) && (!L.ativos.length || L.ativos.some(function (a) { return a === 'apoio' ? t.estudantes >= 26 : (a === 'manha' ? t.turno === 'manha' : t.turno === 'tarde'); })); });
      BFCO.dom.limpar(lista);
      if (!visiveis.length) { lista.appendChild(h('li', null, ui.vazio({ icone: 'search_off', titulo: 'Nenhuma turma encontrada', texto: 'Ajuste a busca ou limpe os filtros.', acao: { rotulo: 'Limpar filtros', icone: 'filter_list_off', aoClicar: function () { L.busca = ''; L.turno = 'todos'; L.ativos = []; BFCO.router.atualizar(); } } }))); }
      visiveis.forEach(function (t) { lista.appendChild(h('li', { class: 'ag-item' }, ui.cti('class', 'c-rede', { tam: 'sm' }), h('span', { class: 'ag-titulo' }, t.nome + ' · ' + T.rotulo('turno', t.turno)), h('span', { class: 'txt-3 small' }, t.estudantes + ' estudantes · ' + (t.regente ? t.regente.nome : '')))); });
      if (f) { f.resumo(visiveis.length + ' de ' + turmas.length + ' turmas'); }
    }
    f = ui.filtros({
      busca: { valor: L.busca, placeholder: 'Buscar turma ou regente', aoMudar: function (v) { L.busca = v; render(); } },
      chips: [{ chave: 'manha', rotulo: 'Manhã', icone: 'wb_sunny' }, { chave: 'tarde', rotulo: 'Tarde', icone: 'wb_twilight' }, { chave: 'apoio', rotulo: 'Com 26+ estudantes', icone: 'group' }],
      multiplo: true, ativos: L.ativos, aoEscolher: function (chave, ativos) { L.ativos = ativos; render(); },
      selects: [{ chave: 'turno', rotulo: 'Turno', valor: L.turno, opcoes: [{ valor: 'todos', rotulo: 'Todos os turnos' }, { valor: 'manha', rotulo: 'Manhã' }, { valor: 'tarde', rotulo: 'Tarde' }], aoMudar: function (v) { L.turno = v; render(); } }],
      resumo: ''
    });
    render();
    return sec('filtros', 'Filtros (DS §10.4)', 'Busca com ícone e botão de limpar, chips com aria-pressed (ativo navy cheio, múltiplos) e select. A lista reage na hora e o estado vazio diz o que fazer.', h('div', { class: 'stack' }, f.el, h('div', { class: 'card' }, h('div', { class: 'card-bd' }, lista))));
  }

  /* ---------- Abas, segmentado, vazio ---------- */
  function secaoControles(ctx) {
    var L = ctx.local.controlesVitrine = ctx.local.controlesVitrine || { aba: 'freq', seg: 'presente' };
    var abas = ui.abas({ rotulo: 'Seções do diário', ativa: L.aba, aoTrocar: function (c) { L.aba = c; }, abas: [{ chave: 'freq', rotulo: 'Frequência', icone: 'fact_check' }, { chave: 'atv', rotulo: 'Atividades', icone: 'assignment', contagem: q.atividadesTurma ? q.atividadesTurma('hz-5a').length : 3 }, { chave: 'ava', rotulo: 'Avaliações', icone: 'grading' }],
      conteudo: function (c) {
        if (c === 'freq') { var fr = q.frequenciaTurma('hz-5a'); return h('p', { class: 'txt-2' }, 'Frequência da turma no período: ' + T.percentual(fr.pct) + ' (' + T.numero(fr.total) + ' registros).'); }
        if (c === 'atv') { return h('ul', { class: 'lista-simples' }, (q.atividadesTurma ? q.atividadesTurma('hz-5a') : []).slice(0, 4).map(function (a) { return h('li', { class: 'ag-item' }, h('span', { class: 'ag-quando' }, D.fmtCurta(a.prazo)), ui.cti('assignment', 'c-pedag', { tam: 'sm' }), h('span', { class: 'ag-titulo' }, a.titulo), ui.selo('atividade', a.situacao, { sm: true })); })); }
        return ui.vazio({ icone: 'grading', titulo: 'Nenhuma avaliação lançada', texto: 'Quando o professor lançar, as notas aparecem aqui e no boletim da família.', acao: { rotulo: 'Nova avaliação', icone: 'add', aoClicar: function () { ui.toast(T.toasts.acaoSimulada); } } });
      } });
    var seg = ui.seg({ rotulo: 'Situação de Estudante 01', valor: L.seg, aoTrocar: function (v) { L.seg = v; ui.toast('Chamada: ' + T.situacao('frequencia', v).rotulo + ' (vitrine, nada gravado)', { icone: 'fact_check', duracao: 2500 }); }, opcoes: [{ valor: 'presente', rotulo: 'Presente', icone: 'check_circle' }, { valor: 'ausente', rotulo: 'Ausente', icone: 'cancel' }, { valor: 'justificada', rotulo: 'Justificada', icone: 'description' }] });
    var segSm = ui.seg({ sm: true, rotulo: 'Modo', valor: 'semana', opcoes: [{ valor: 'semana', rotulo: 'Semana' }, { valor: 'mes', rotulo: 'Mês' }] });
    return sec('controles', 'Abas, controle segmentado e estado vazio', 'Abas com tabindex itinerante e setas (role=tablist); segmentado como radiogroup; estado vazio com ícone, título Tinos e uma ação.',
      h('div', { class: 'vit-grid wide' },
        bloco('Abas com painel (estado em ctx.local)', abas.el),
        bloco('Segmentado (chamada) e pequeno', h('div', { class: 'row' }, seg.el, segSm.el), 'vit-bloco'),
        bloco('Estado vazio (.hint-card)', ui.vazio({ icone: 'campaign', titulo: 'Nenhum comunicado publicado', texto: 'Publique o primeiro comunicado da escola. As famílias confirmam a leitura pelo aplicativo.', acao: { rotulo: 'Novo comunicado', icone: 'add', href: '#/gestao/comunicacao' } }))));
  }

  /* ---------- Calendário ---------- */
  function secaoCalendario(ctx) {
    var L = ctx.local.calVitrine = ctx.local.calVitrine || {};
    var eventos = q.agendaTurma('hz-5a', '2026-08-01', '2026-10-31').map(function (i) { return { id: i.id, inicio: i.inicio, titulo: i.titulo, tipo: i.tipo, aoClicar: function (e) { ui.toast(e.titulo + ' · ' + D.fmtDataHora(e.inicio), { icone: 'event', duracao: 3500 }); } }; });
    var cal = ui.calendario({ rotulo: 'Agenda do 5º ano A', estado: L, eventos: eventos, aoAbrirDia: function (dia) { L.modo = 'semana'; L.data = dia; BFCO.router.atualizar(); } });
    return sec('calendario', 'Calendário semanal e mensal', 'Semana letiva (seg–sex) com os compromissos da turma; mês com pontos por família e contagem; "Hoje" volta a 14/09/2026. Feriados e recesso vêm de BFCO.datas. Dentro de um contêiner estreito a semana vira lista por dia (container query).', cal.el);
  }

  /* ---------- Gráficos ---------- */
  function secaoGraficos() {
    var ind = db.select('indicadores_escola').map(function (i) { var e = db.get('escolas', i.escola_id); return { rotulo: e ? e.nome_curto : i.escola_id, valor: i.estudantes, freq: i.frequencia_periodo }; }).sort(function (a, b) { return b.valor - a.valor; });
    var mensal = q.indicadoresMensais('hz').map(function (m) { return { rotulo: D.fmtMesCurto(m.mes), valor: m.frequencia }; });
    var totais = q.totaisRede();
    var g = ui.graficos;
    return sec('graficos', 'Gráficos SVG na escala de navy (DS §5.19.4)', 'Série única em --brand-chart-color; categorias do maior para o menor em --chart-1…6. Todo gráfico tem role="img", aria-label com os números e legenda escrita: a cor nunca é o único portador. Sem --brand-primary nem cor semântica em gráfico.',
      h('div', { class: 'vit-grid wide' },
        bloco('Barras horizontais: estudantes por escola', g.barrasH({ titulo: 'Estudantes por escola', dados: ind, unidade: ' estudantes', nota: T.avisos.dadosFicticios })),
        bloco('Colunas: frequência mensal da E. M. Horizonte', g.colunas({ titulo: 'Frequência mensal (%)', dados: mensal, min: 80, max: 100, formato: function (v) { return T.percentual(v); }, serieUnica: true, nota: 'Eixo de 80% a 100%.' })),
        bloco('Linha: a mesma série', g.linha({ titulo: 'Frequência mensal (%)', dados: mensal, min: 80, max: 100, formato: function (v) { return T.percentual(v); } })),
        bloco('Barra de proporção e legenda', h('div', { class: 'stack' },
          ui.proporcao({ rotulo: 'Frequência ponderada da rede', pct: totais.frequenciaPonderada }),
          ui.proporcao({ rotulo: 'Ocupação da rede', valor: totais.estudantes, total: totais.capacidade, lg: true }),
          ui.proporcao({ rotulo: 'Contas de responsáveis que acessaram', valor: totais.contasAcessaram, total: totais.contasVinculadas }),
          g.legenda(ind.slice(0, 6), function (v) { return T.numero(v); })))));
  }

  /* ---------- Container query ---------- */
  function secaoContainer() {
    function cards() {
      return h('div', { class: 'grade-2 vit-cq-grade' },
        h('div', { class: 'card' }, h('div', { class: 'card-hd' }, ui.cti('event', 'c-com'), h('div', null, h('h3', { class: 'card-title' }, 'Próximos compromissos'))), h('div', { class: 'card-bd txt-2 small' }, 'Dentro de 390px: uma coluna. A partir de 600px de contêiner: duas colunas.')),
        h('div', { class: 'card' }, h('div', { class: 'card-hd' }, ui.cti('fact_check', 'c-pedag'), h('div', null, h('h3', { class: 'card-title' }, 'Frequência'))), h('div', { class: 'card-bd' }, ui.proporcao({ rotulo: 'Estudante 01', pct: 94.8 }))));
    }
    return sec('container-query', 'Reorganização por container query (PLANO §1.9)', 'A mesma marcação, dois contêineres: o da esquerda tem a largura do mockup (390px) e o da direita ocupa o resto. A view não sabe em que shell está; só o contêiner decide a grade.',
      h('div', { class: 'vit-cq-cards' },
        h('div', { class: 'vit-cq estreito' }, h('span', { class: 'legenda vit-cq-rotulo' }, 'Contêiner de 390px (como no mockup)'), cards()),
        h('div', { class: 'vit-cq' }, h('span', { class: 'legenda vit-cq-rotulo' }, 'Contêiner largo (como na web)'), cards())));
  }

  BFCO.views.comum.vitrineComponentes = function (ctx) {
    return [secaoShells(), secaoCamadas(), secaoTabela(ctx), secaoFiltros(ctx), secaoControles(ctx), secaoCalendario(ctx), secaoGraficos(), secaoContainer()];
  };
  BFCO.views.comum.vitrineComponentesIds = ['shells', 'camadas-interativas', 'tabela-viva', 'filtros', 'controles', 'calendario', 'graficos', 'container-query'];
})(window.BFCO);
