/* js/views/comum/inclusao.js — pedaços compartilhados da camada 2 da inclusão (E11b; PLANO §3.10; CTX §22):
   versão adaptada de uma atividade (passo a passo com pictogramas e "Ouvir"), orientações de apoio, cartão de meta do
   PEI com a evolução, janela "Registrar evolução" (Professor e Gestão), lista e janela do diário casa–escola (Família e
   escola). Regras que este arquivo guarda: nenhum texto diz por que há apoio (sem diagnóstico, CID ou laudo); a versão
   adaptada só é montada por quem a view autorizou; textos digitados entram por textContent (K10); toda escrita confirma
   "na demonstração". Os avisos gerados não levam o nome do estudante para o sino de quem pode estar projetando a tela. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, db = BFCO.db;
  var P = BFCO.views.comum.partes, O = BFCO.views.comum.oper;

  var TIPOS_ATIVIDADE = ['pictogramas', 'enunciado_audio', 'versao_simplificada', 'fonte_ampliada', 'tempo_extra'];
  var TIPOS_AVALIACAO = ['tempo_extra', 'ledor', 'enunciado_audio'];
  var ICONE_TIPO = { tempo_extra: 'more_time', enunciado_audio: 'volume_up', pictogramas: 'image', fonte_ampliada: 'format_size', versao_simplificada: 'short_text', ledor: 'record_voice_over', interprete_libras: 'sign_language' };
  var ICONE_CATEGORIA = { comunicacao: 'forum', rotina: 'view_timeline', sensorial: 'hearing', leitura: 'menu_book', visao: 'visibility', audicao: 'hearing', mobilidade: 'accessible', atencao: 'center_focus_strong', altas_habilidades: 'rocket_launch' };
  var ICONE_AREA = { comunicacao: 'forum', autonomia: 'view_timeline', leitura_escrita: 'menu_book', matematica: 'calculate', interacao: 'groups', motor: 'directions_run' };
  var SONO = ['bem', 'regular', 'mal'], ALIMENTACAO = ['bem', 'regular', 'mal'], DIA = ['tranquilo', 'agitado', 'dificil'];
  var ICONE_SONO = { bem: 'bedtime', regular: 'bedtime', mal: 'bedtime_off' };
  var ICONE_ALIM = { bem: 'restaurant', regular: 'restaurant', mal: 'no_meals' };
  var ICONE_DIA = { tranquilo: 'sentiment_satisfied', agitado: 'sentiment_neutral', dificil: 'sentiment_dissatisfied' };
  var EVOLUCOES = ['avancou', 'manteve', 'precisa_apoio'], SITUACOES_META = ['iniciada', 'em_progresso', 'alcancada'];

  /* ---------- versão adaptada: passo a passo com pictogramas ---------- */
  // Pictograma de uma frase a partir do verbo principal. É figura de apoio: o texto sempre aparece ao lado.
  var FIGURAS = [
    [/\b(lei[ao]|ler|leitura|livro|texto|hist[oó]ria|f[aá]bula)\b/i, 'menu_book'], [/\b(escrev\w*|anot\w*|caderno|frase|respond\w*)\b/i, 'edit'],
    [/\b(desenh\w*|pint\w*|color\w*)\b/i, 'brush'], [/\b(cont[ae]r?|conte|n[uú]mero\w*|fra[cç][aã]o|fra[cç][oõ]es|calcul\w*|som[ae]\w*|exerc[ií]cio\w*)\b/i, 'calculate'],
    [/\b(recort\w*|col[ae]r?|mont\w*|papel)\b/i, 'content_cut'], [/\b(olh\w*|observ\w*|vej[ao]|ver)\b/i, 'visibility'],
    [/\b(ou[cç]\w*|escut\w*)\b/i, 'hearing'], [/\b(fal[ae]\w*|cont[ae] para|convers\w*|pergunt\w*)\b/i, 'forum'],
    [/\b(mostr\w*|entreg\w*|lev[ae]\w*|tra(ga|zer))\b/i, 'back_hand'], [/\b(pausa|descans\w*)\b/i, 'pause_circle'], [/\b(mapa|legenda)\b/i, 'map']
  ];
  function pictograma(frase) {
    for (var i = 0; i < FIGURAS.length; i++) { if (FIGURAS[i][0].test(frase)) { return FIGURAS[i][1]; } }
    return 'task_alt';
  }
  function passos(texto) {
    return String(texto || '').split(/(?:[.!?]+\s+|\n+)/).map(function (f) { return f.replace(/[.!?]+$/, '').trim(); }).filter(Boolean)
      .map(function (f) { return { texto: f + '.', icone: pictograma(f) }; });
  }
  function tiposPills(tipos) {
    return h('span', { class: 'td-pills' }, (tipos || []).map(function (t) { return ui.pill(T.rotulo('tipoAdaptacao', t), { sm: true, icone: ICONE_TIPO[t] || 'tune' }); }));
  }
  // Bloco da versão adaptada. para: 'estudante' | 'familia' | 'professor'. Só quem a view autorizou chama esta função.
  function versaoAdaptada(ad, opts) {
    opts = opts || {};
    var tipos = ad.tipos || [], lista = passos(ad.texto_adaptado), comFiguras = tipos.indexOf('pictogramas') >= 0;
    var fala = (opts.titulo ? opts.titulo + '. ' : '') + lista.map(function (p, i) { return 'Passo ' + (i + 1) + ': ' + p.texto; }).join(' ');
    var titulo = opts.para === 'professor' ? 'Versão adaptada para ' + (opts.nome || 'a estudante') : (opts.para === 'familia' ? 'Versão adaptada para ' + (opts.nome || 'a estudante') : 'Sua versão da atividade');
    return h('section', { class: 'adapt' + (tipos.indexOf('fonte_ampliada') >= 0 ? ' is-ampliada' : ''), 'aria-label': titulo },
      h('div', { class: 'adapt-hd' }, ui.cti('tune', 'c-pedag', { tam: 'sm' }),
        h('div', { class: 'adapt-hd-txt' }, h('h3', { class: 'adapt-titulo' }, titulo), opts.para === 'estudante' ? null : tiposPills(tipos)),
        ui.ouvir.botao(fala, { chave: opts.chave || 'adapt-' + ad.id, rotulo: 'Ouvir' })),
      h('ol', { class: 'adapt-passos' + (comFiguras ? '' : ' sem-figura') }, lista.map(function (p, i) {
        return h('li', { class: 'adapt-passo' }, comFiguras ? h('span', { class: 'rotina-pic' }, ui.icone(p.icone)) : h('span', { class: 'card-step', 'aria-hidden': 'true' }, String(i + 1)), h('span', { class: 'adapt-passo-txt' }, p.texto));
      })),
      tipos.indexOf('tempo_extra') >= 0 ? h('p', { class: 'adapt-nota' }, ui.icone('more_time'), opts.para === 'estudante' ? 'Você tem mais tempo para fazer. Combine com o(a) professor(a).' : 'Com mais tempo para fazer, combinado com o(a) professor(a).') : null,
      opts.para === 'estudante' ? null : h('p', { class: 'small txt-3' }, opts.para === 'professor'
        ? 'Só ' + (opts.nome || 'a estudante') + ' e a família dela veem esta versão. Para os colegas, a atividade aparece como para toda a turma.'
        : 'Só você e ' + (opts.nome || 'a estudante') + ' veem esta versão. As figuras são ilustrativas e sempre vêm com o texto.'));
  }

  /* ---------- orientações de apoio ("o que ajuda") ---------- */
  function apoiosLista(apoios, rotulo) {
    if (!apoios || !apoios.length) { return h('p', { class: 'small txt-3' }, 'Nenhuma orientação registrada.'); }
    return h('ul', { class: 'apoio-lista', 'aria-label': rotulo || 'O que ajuda' }, apoios.map(function (a) {
      return h('li', { class: 'apoio-item' }, ui.cti(ICONE_CATEGORIA[a.categoria] || 'diversity_3', 'c-aluno', { tam: 'sm' }),
        h('span', { class: 'apoio-txt' }, h('span', { class: 'apoio-k' }, T.rotulo('categoriaApoio', a.categoria)), h('span', { class: 'apoio-orientacao' }, a.orientacao)));
    }));
  }
  function aeeTexto(atendimentos) {
    if (!atendimentos || !atendimentos.length) { return null; }
    return atendimentos.map(function (a) { return T.rotulo('diaSemana', a.dia_semana) + ', ' + a.inicio + ' às ' + a.fim; }).join(' · ');
  }

  /* ---------- metas do PEI ---------- */
  function registroItem(r, simples) {
    return h('li', { class: 'evo-item' }, h('span', { class: 'mono evo-quando' }, D.fmtCurta(r.data)),
      h('span', { class: 'evo-txt' }, r.texto, simples ? null : h('span', { class: 'evo-autor' }, ' · ' + (r.autor ? r.autor.nome : 'Escola'))),
      ui.selo('evolucao', r.evolucao, { sm: true }));
  }
  // opts: { simples (linguagem da família), acao (nó do botão "Registrar evolução"), limite }
  function metaCartao(m, opts) {
    opts = opts || {};
    var regs = opts.limite ? m.registros.slice(0, opts.limite) : m.registros;
    return h('article', { class: 'meta-pei', id: 'meta-' + m.id },
      h('div', { class: 'meta-pei-hd' }, ui.cti(ICONE_AREA[m.area] || 'flag', 'c-aluno', { tam: 'sm' }),
        h('div', { class: 'meta-pei-txt' }, h('span', { class: 'meta-pei-k' }, T.rotulo('areaMeta', m.area)), h('h3', { class: 'meta-pei-titulo' }, opts.simples ? (m.descricao_simples || m.descricao) : m.descricao)),
        ui.selo('metaPei', m.situacao, { sm: true })),
      regs.length ? h('ol', { class: 'evo-lista', 'aria-label': 'Evolução registrada, da mais recente para a mais antiga' }, regs.map(function (r) { return registroItem(r, opts.simples); }))
        : h('p', { class: 'small txt-3' }, 'Ainda sem registro de evolução.'),
      opts.limite && m.registros.length > regs.length ? h('p', { class: 'small txt-3' }, 'Mais ' + (m.registros.length - regs.length) + ' ' + T.plural(m.registros.length - regs.length, 'registro anterior', 'registros anteriores') + ' no plano completo.') : null,
      opts.acao ? h('div', { class: 'det-acoes' }, opts.acao) : null);
  }

  /* ---------- escrita: evolução de uma meta ---------- */
  function registrarEvolucao(d) {
    var meta = db.get('pei_metas', d.meta_id), pei = meta ? db.get('peis', meta.pei_id) : null, reg;
    if (!meta || !pei) { return null; }
    var agora = P.agora();
    db.lote(function () {
      reg = db.insert('pei_registros', { meta_id: meta.id, autor_id: d.autor_id, data: D.HOJE, texto: d.texto, evolucao: d.evolucao });
      if (d.situacao && d.situacao !== meta.situacao) { db.update('pei_metas', meta.id, { situacao: d.situacao }); }
      q.responsaveisDoEstudante(pei.estudante_id).forEach(function (r) {
        if (!r.vinculo.autorizado) { return; }
        db.insert('notificacoes', { destinatario_tipo: 'responsavel', destinatario_id: r.id, tipo: 'comunicado', titulo: 'Plano de apoio: a escola registrou uma evolução', ref_tabela: 'pei_registros', ref_id: reg.id, criada_em: agora, lida: false });
      });
    });
    return reg;
  }
  // opts: { autorId, idRefoco, estudante }
  function abrirEvolucao(abridor, meta, opts) {
    opts = opts || {};
    var sujo = false, janela;
    function marcar() { sujo = true; }
    var cEvo = ui.campo({ id: 'ev-evolucao', rotulo: 'Como foi', tipo: 'select', valor: 'avancou', obrigatorio: true, opcoes: EVOLUCOES.map(function (e) { return { valor: e, rotulo: T.situacao('evolucao', e).rotulo }; }), aoMudar: marcar });
    var cSit = ui.campo({ id: 'ev-situacao', rotulo: 'Situação da meta', tipo: 'select', valor: meta.situacao, opcoes: SITUACOES_META.map(function (s) { return { valor: s, rotulo: T.situacao('metaPei', s).rotulo }; }), aoMudar: marcar });
    var cTexto = ui.campo({ id: 'ev-texto', rotulo: 'O que você observou', tipo: 'textarea', obrigatorio: true, placeholder: 'Ex.: Usou o cartão de pausa sem lembrete e voltou para a atividade.', dica: 'Descreva o que aconteceu, em frases curtas. A família lê este registro. Não escreva sobre saúde.', attrs: { maxlength: '280' }, aoMudar: function () { marcar(); if (cTexto.valor().trim()) { cTexto.erro(null); } } });
    function salvar() {
      var texto = cTexto.valor().trim();
      if (!texto) { cTexto.erro('Escreva o que você observou.'); cTexto.focar(); return; }
      registrarEvolucao({ meta_id: meta.id, autor_id: opts.autorId, texto: texto, evolucao: cEvo.valor(), situacao: cSit.valor() });
      sujo = false;
      janela.fechar('acao');
      ui.toast(T.toasts.evolucaoRegistrada, { icone: 'trending_up' });
      O.refoco(opts.idRefoco);
    }
    var form = h('form', { class: 'stack', novalidate: true, onsubmit: function (ev) { ev.preventDefault(); salvar(); } },
      P.dl([['Estudante', opts.estudante ? opts.estudante.nome : null], ['Meta', meta.descricao], ['Data', D.fmtCurta(D.HOJE) + ' (hoje na demonstração)']]),
      ui.campoLinha(cEvo, cSit), cTexto.el,
      h('div', { class: 'callout info' }, ui.icone('family_restroom'), h('div', null, h('span', { class: 'callout-k' }, 'A família acompanha'), h('p', null, 'O registro aparece no Plano de apoio da família deste estudante e para a equipe autorizada. Não aparece para a turma.'))),
      h('button', { type: 'submit', class: 'sr-only', tabindex: '-1', 'aria-hidden': 'true' }, 'Registrar evolução'));
    janela = ui.janela.abrir({ titulo: 'Registrar evolução', subtitulo: T.rotulo('areaMeta', meta.area) + ' · registro restrito', icone: 'trending_up', familia: 'c-aluno', largura: 560, corpo: form, abridor: abridor, focoInicial: cEvo.input, sujo: function () { return sujo; },
      rodape: [h('button', { type: 'button', class: 'btn-secondary', onclick: function () { janela.fechar('cancelar'); } }, 'Cancelar'), h('button', { type: 'button', class: 'btn-primary', onclick: salvar }, ui.icone('check'), 'Registrar evolução')] });
    return janela;
  }

  /* ---------- diário casa–escola ---------- */
  function marcaDiario(icone, texto) { return h('span', { class: 'dce-marca' }, h('span', { class: 'rotina-pic dce-pic' }, ui.icone(icone)), h('span', { class: 'dce-marca-txt' }, texto)); }
  // opts: { meuTipo ('familia' | 'escola'), rotulo }
  function diarioLista(registros, opts) {
    opts = opts || {};
    if (!registros.length) { return P.vazio({ icone: 'edit_note', titulo: 'Nenhum registro ainda', texto: 'Os registros de casa e da escola aparecem aqui, do mais novo para o mais antigo.' }); }
    return h('ol', { class: 'dce-lista', 'aria-label': opts.rotulo || 'Registros do diário casa–escola' }, registros.map(function (r) {
      var daFamilia = r.autor_tipo === 'familia', meu = opts.meuTipo === r.autor_tipo;
      return h('li', { class: 'dce-item' + (daFamilia ? ' is-familia' : ' is-escola') },
        h('div', { class: 'dce-hd' }, ui.pill(daFamilia ? 'De casa' : 'Da escola', { sm: true, icone: daFamilia ? 'home' : 'school', tom: daFamilia ? '' : 'nv' }),
          h('span', { class: 'dce-quem' }, (meu && daFamilia ? 'Você' : (r.autor ? r.autor.nome : T.rotulo('autorDiario', r.autor_tipo))) + ' · '), h('span', { class: 'mono dce-quando' }, r.data === D.HOJE ? 'hoje' : D.fmtDiaSemanaCurto(r.data) + ' ' + D.fmtCurta(r.data)),
          r.simulado ? ui.pill('Registrado na demonstração', { tom: 'nv', icone: 'science', sm: true }) : null),
        h('div', { class: 'dce-marcas' },
          r.sono ? marcaDiario(ICONE_SONO[r.sono], T.rotulo('sono', r.sono)) : null,
          r.alimentacao ? marcaDiario(ICONE_ALIM[r.alimentacao], T.rotulo('alimentacao', r.alimentacao)) : null,
          r.dia ? marcaDiario(ICONE_DIA[r.dia], T.rotulo('diaDiario', r.dia)) : null),
        r.texto ? h('p', { class: 'dce-txt' }, r.texto) : null);
    }));
  }
  function registrarDiario(d) {
    var reg, agora = P.agora(), tb = q.turmaDoEstudante(d.estudante_id), turma = tb ? db.get('turmas', tb.id) : null;
    db.lote(function () {
      reg = db.insert('diario_casa_escola', { estudante_id: d.estudante_id, data: D.HOJE, autor_tipo: d.autor_tipo, autor_id: d.autor_id, sono: d.sono || null, alimentacao: d.alimentacao || null, dia: d.dia || null, texto: d.texto || '', simulado: true });
      if (d.autor_tipo === 'familia') {
        // avisa quem acompanha na escola: regente da turma e professor(a) de AEE do plano. O título não leva o nome.
        var pei = db.um('peis', { estudante_id: d.estudante_id }), ids = [turma ? turma.regente_id : null, pei ? pei.profissional_aee_id : null];
        ids.filter(function (id, i, a) { return !!id && a.indexOf(id) === i; }).forEach(function (id) {
          db.insert('notificacoes', { destinatario_tipo: 'profissional', destinatario_id: id, tipo: 'mensagem', titulo: 'Novo registro da família no diário casa–escola', ref_tabela: 'diario_casa_escola', ref_id: reg.id, criada_em: agora, lida: false });
        });
      } else {
        q.responsaveisDoEstudante(d.estudante_id).forEach(function (r) {
          if (!r.vinculo.autorizado) { return; }
          db.insert('notificacoes', { destinatario_tipo: 'responsavel', destinatario_id: r.id, tipo: 'mensagem', titulo: 'Diário casa–escola: novo registro da escola', ref_tabela: 'diario_casa_escola', ref_id: reg.id, criada_em: agora, lida: false });
        });
      }
    });
    return reg;
  }
  function grupoEscolha(id, legenda, valores, dominio, icones, inicial, aoMudar) {
    var nome = id, atual = inicial;
    var el = h('fieldset', { class: 'dce-escolha' }, h('legend', { class: 'field-label' }, legenda),
      h('div', { class: 'dce-opcoes' }, valores.map(function (v) {
        return h('label', { class: 'dce-opcao', for: id + '-' + v }, h('input', { type: 'radio', name: nome, id: id + '-' + v, value: v, checked: v === inicial, onchange: function () { atual = v; aoMudar(); } }),
          h('span', { class: 'rotina-pic dce-pic' }, ui.icone(icones[v])), h('span', { class: 'dce-opcao-txt' }, T.rotulo(dominio, v)));
      })));
    return { el: el, valor: function () { return atual; }, primeiro: function () { return el.querySelector('input:checked') || el.querySelector('input'); } };
  }
  // opts: { estudante, autorTipo ('familia' | 'escola'), autorId, idRefoco }
  function abrirDiario(abridor, opts) {
    var sujo = false, janela, daFamilia = opts.autorTipo === 'familia';
    function marcar() { sujo = true; }
    var gSono = daFamilia ? grupoEscolha('dce-sono', 'Como foi o sono', SONO, 'sono', ICONE_SONO, 'bem', marcar) : null;
    var gAlim = grupoEscolha('dce-alim', daFamilia ? 'Como foi a alimentação' : 'Como foi a alimentação na escola', ALIMENTACAO, 'alimentacao', ICONE_ALIM, 'bem', marcar);
    var gDia = grupoEscolha('dce-dia', daFamilia ? 'Como está o dia' : 'Como foi o dia na escola', DIA, 'diaDiario', ICONE_DIA, 'tranquilo', marcar);
    var cTexto = ui.campo({ id: 'dce-texto', rotulo: 'Recado curto', tipo: 'textarea', placeholder: daFamilia ? 'Ex.: Dormiu tarde. Pode precisar de mais pausas hoje.' : 'Ex.: Fez a atividade com os cartões e pediu uma pausa.', dica: 'Opcional. Frases curtas. Assuntos de saúde ou urgentes são tratados direto com a escola, não aqui.', attrs: { maxlength: '200' }, aoMudar: marcar });
    function salvar() {
      registrarDiario({ estudante_id: opts.estudante.id, autor_tipo: opts.autorTipo, autor_id: opts.autorId, sono: gSono ? gSono.valor() : null, alimentacao: gAlim.valor(), dia: gDia.valor(), texto: cTexto.valor().trim() });
      sujo = false;
      janela.fechar('acao');
      ui.toast(T.toasts.diarioRegistrado, { icone: 'edit_note' });
      O.refoco(opts.idRefoco);
    }
    var form = h('form', { class: 'stack', novalidate: true, onsubmit: function (ev) { ev.preventDefault(); salvar(); } },
      P.dl([['Estudante', opts.estudante.nome], ['Dia', D.fmtCurta(D.HOJE) + ' (hoje na demonstração)']]),
      gSono ? gSono.el : null, gAlim.el, gDia.el, cTexto.el,
      h('div', { class: 'callout info' }, ui.icone('lock'), h('div', null, h('span', { class: 'callout-k' }, 'Quem vê'), h('p', null, daFamilia ? 'Só a equipe que acompanha ' + opts.estudante.nome + ' na escola. A turma não vê.' : 'Só a família de ' + opts.estudante.nome + ' e a equipe autorizada. A turma não vê.'))),
      h('button', { type: 'submit', class: 'sr-only', tabindex: '-1', 'aria-hidden': 'true' }, 'Salvar registro'));
    janela = ui.janela.abrir({ titulo: 'Novo registro', subtitulo: 'Diário casa–escola · ' + (daFamilia ? 'de casa para a escola' : 'da escola para casa'), icone: 'edit_note', familia: 'c-com', largura: 560, corpo: form, abridor: abridor, focoInicial: (gSono || gAlim).primeiro(), sujo: function () { return sujo; },
      rodape: [h('button', { type: 'button', class: 'btn-secondary', onclick: function () { janela.fechar('cancelar'); } }, 'Cancelar'), h('button', { type: 'button', class: 'btn-primary', onclick: salvar }, ui.icone('check'), 'Salvar registro')] });
    return janela;
  }

  // Aviso fixo das telas restritas: quem vê e o que nunca aparece
  function calloutRestrito(texto) {
    return h('div', { class: 'callout warn' }, ui.icone('lock'), h('div', null, h('span', { class: 'callout-k' }, 'Acesso restrito'),
      h('p', null, texto || 'Só a equipe autorizada e a família do estudante veem estas informações. A plataforma registra apoios, metas e evolução. Nunca o motivo do apoio.')));
  }

  BFCO.views.comum.inclusao = { TIPOS_ATIVIDADE: TIPOS_ATIVIDADE, TIPOS_AVALIACAO: TIPOS_AVALIACAO, ICONE_TIPO: ICONE_TIPO, ICONE_CATEGORIA: ICONE_CATEGORIA, pictograma: pictograma, passos: passos, tiposPills: tiposPills,
    versaoAdaptada: versaoAdaptada, apoiosLista: apoiosLista, aeeTexto: aeeTexto, metaCartao: metaCartao, registrarEvolucao: registrarEvolucao, abrirEvolucao: abrirEvolucao,
    diarioLista: diarioLista, registrarDiario: registrarDiario, abrirDiario: abrirDiario, calloutRestrito: calloutRestrito };
})(window.BFCO);
