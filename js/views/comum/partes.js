/* js/views/comum/partes.js — pedaços compartilhados pelas views de perfil (PLANO §1.9, §1.17): cabeçalho de tela com
   selo "Demonstração · dados fictícios", card de compromisso (.ag-item), card simples, anexo fictício, relógio da
   demonstração (horário crescente a partir de datas.AGORA) e o selo "Nova" a partir de notificação não lida.
   Tudo monta nós com BFCO.h (texto por textContent); nenhum dado entra como HTML. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q;

  // Cabeçalho: eyebrow (perfil · persona · contexto), título (h1 focável), subtítulo e ações à direita + selo
  function cabecalho(opts) {
    opts = opts || {};
    var direita = [].concat(opts.direita || []).filter(Boolean);
    return h('div', { class: 'view-hd' },
      h('div', { class: 'view-hd-txt' },
        opts.eyebrow ? h('span', { class: 'sum-eyebrow' }, opts.eyebrow) : null,
        h('h1', { class: 'view-titulo', tabindex: '-1' }, opts.titulo),
        opts.sub ? h('p', { class: 'view-sub' }, opts.sub) : null),
      h('div', { class: 'view-hd-acoes' }, direita, opts.semSelo ? null : ui.seloDemo({ sm: true })));
  }
  function eyebrowPerfil(def, extra) {
    var info = def && def.perfil ? T.perfis[def.perfil] : null, ud = q.usuarioDemoAtual();
    return [info ? info.nome : '', ud ? ud.rotulo : '', extra || ''].filter(Boolean).join(' · ');
  }
  function card(titulo, corpo, opts) {
    opts = opts || {};
    return h('section', { class: 'card' + (opts.classe ? ' ' + opts.classe : ''), 'aria-label': opts.ariaLabel || null },
      titulo ? h('div', { class: 'card-hd' }, opts.icone ? ui.cti(opts.icone, opts.familia || null) : null,
        h('div', { style: { minWidth: '0' } }, h('h2', { class: 'card-title' }, titulo), opts.sub ? h('div', { class: 'card-sub' }, opts.sub) : null),
        opts.acoes ? h('div', { class: 'card-acoes' }, opts.acoes) : null) : null,
      h('div', { class: 'card-bd' + (opts.semPadding ? ' card-bd-liso' : '') }, corpo),
      opts.rodape ? h('div', { class: 'card-ft' }, opts.rodape) : null);
  }
  // Quando: "hoje 10:00" · "qua 16/09" · "22/09 08:00"
  function quando(iso, opts) {
    opts = opts || {};
    var d = D.soData(iso), hora = D.soHora(iso);
    if (hora === '23:59' || hora === '00:00') { hora = ''; }
    var dia = d === D.HOJE ? 'hoje' : (d === D.somarDias(D.HOJE, 1) ? 'amanhã' : D.fmtDiaSemanaCurto(d) + ' ' + D.fmtCurta(d));
    if (opts.soHora) { return hora || (opts.prazo ? 'até o fim do dia' : ''); }
    return dia + (hora ? ' ' + hora : '');
  }
  // Item de agenda: data/hora em mono, quadrado da família, título, descrição e selos (PLANO §1.17 .ag-item)
  function itemAgenda(item, opts) {
    opts = opts || {};
    var pt = ui.porTipo(item.tipo);
    var selos = [].concat(opts.selos || []).filter(Boolean);
    if (opts.nova) { selos.unshift(ui.pill('Nova', { tom: 'info', icone: 'fiber_new', sm: true })); }
    var filhos = [
      h('span', { class: 'ag-quando mono' }, quando(item.inicio)),
      ui.cti(pt.icone, pt.familia, { tam: 'sm' }),
      h('span', { class: 'ag-corpo' }, h('span', { class: 'ag-titulo' }, item.titulo), opts.descricao !== false && item.descricao ? h('span', { class: 'ag-desc' }, item.descricao) : null),
      selos.length ? h('span', { class: 'ag-selos' }, selos) : null
    ];
    if (opts.href) { return h('a', { class: 'ag-item ag-link', href: opts.href }, filhos); }
    return h('li', { class: 'ag-item' }, filhos);
  }
  function anexo(nome) {
    if (!nome) { return null; }
    return ui.pill(nome + ' · ' + T.avisos.anexoFicticio, { icone: 'attach_file', mono: true, title: 'Anexo fictício: nenhum arquivo existe nesta demonstração' });
  }
  function dl(pares) {
    var filhos = [];
    pares.forEach(function (p) { if (!p || p[1] === null || p[1] === undefined || p[1] === '') { return; } filhos.push(h('dt', null, p[0]), h('dd', null, p[1])); });
    return h('dl', { class: 'det-dl' }, filhos);
  }
  function vazio(opts) { return ui.vazio(opts); }

  // Relógio da demonstração: cada registro novo recebe um horário 1 minuto depois do anterior, a partir de AGORA (07:40)
  var minutos = 0;
  function agora() {
    minutos++;
    var d = D.paraDate(D.AGORA);
    d.setMinutes(d.getMinutes() + minutos);
    return D.paraIsoHora(d);
  }
  BFCO.bus.on('demo:reiniciada', function () { minutos = 0; });

  // Marca como lida a notificação não lida do destinatário sobre a referência (ao abrir o detalhe). Devolve true se marcou.
  function lerNotificacao(destTipo, destId, refTabela, refId) {
    var n = q.notificacaoNaoLida(destTipo, destId, refTabela, refId);
    if (!n) { return false; }
    BFCO.db.update('notificacoes', n.id, { lida: true });
    return true;
  }
  function nomeTipoAtividade(a) { return T.rotulo('tipoAtividade', a.tipo); }
  function iconeMaterial(tipo) { return { pdf: 'picture_as_pdf', texto: 'article', video: 'smart_display', link: 'link' }[tipo] || 'folder_open'; }

  /* ---- E6: pedaços das telas de Família e Estudante ---- */
  // Persona da linha Kids (até 10 anos): menos itens, textos curtos e alvos maiores (PLANO §3.7; CTX §9)
  function eKids(estudanteId) { var l = q.linhaAcademyDoEstudante(estudanteId); return !!l && /kids/i.test(String(l.id) + ' ' + String(l.nome || '')); }
  // Linha de lista tocável (≥ 56px): quadrado de ícone ou avatar, título, apoio e selos. Com href vira link; com acao, botão.
  function linha(opts) {
    opts = opts || {};
    var filhos = [
      opts.avatar ? ui.avatar(opts.avatar, { tam: 'md' }) : (opts.icone ? ui.cti(opts.icone, opts.familia || null) : null),
      h('span', { class: 'lin-txt' }, h('span', { class: 'lin-titulo' }, opts.titulo), opts.sub ? h('span', { class: 'lin-sub' }, opts.sub) : null, opts.trecho ? h('span', { class: 'lin-trecho' }, opts.trecho) : null),
      [].concat(opts.selos || []).filter(Boolean).length ? h('span', { class: 'lin-selos' }, [].concat(opts.selos).filter(Boolean)) : null,
      opts.semSeta ? null : ui.icone('chevron_right', { classe: 'lin-seta' })
    ];
    var cls = 'lin' + (opts.classe ? ' ' + opts.classe : '');
    if (opts.href) { return h('a', { class: cls, href: opts.href, role: opts.role || null, 'aria-current': opts.atual ? 'true' : null }, filhos); }
    return h('button', { type: 'button', class: cls, role: opts.role || null, 'data-acao': opts.acao || null, 'data-id': opts.id || null, 'aria-current': opts.atual ? 'true' : null }, filhos);
  }
  // Mensagens de uma conversa em bolhas; 'meu' = { tipo, id } de quem está vendo. Texto sempre por textContent (K10).
  function bolhas(conversa, meu) {
    return h('div', { class: 'bolhas', role: 'list', 'aria-label': 'Mensagens da conversa' }, conversa.mensagens.length ? conversa.mensagens.map(function (m) {
      if (m.autor_tipo === 'sistema') { return h('div', { class: 'bolha is-sistema', role: 'listitem' }, ui.icone('info'), ' ', m.texto, ' · ' + D.fmtDataHora(m.enviada_em)); }
      var minha = !!meu && m.autor_tipo === meu.tipo && m.autor_id === meu.id;
      var nome = m.autor_tipo === 'profissional' ? ((BFCO.db.get('profissionais', m.autor_id) || {}).nome || 'Escola') : (m.autor_tipo === 'responsavel' ? (conversa.responsavel ? conversa.responsavel.nome : 'Responsável') : (conversa.estudante ? conversa.estudante.nome : 'Estudante'));
      return h('div', { class: 'bolha' + (minha ? ' is-minha' : ''), role: 'listitem' },
        h('div', { class: 'bolha-meta' }, h('strong', null, minha ? 'Você' : nome), h('span', { class: 'mono' }, D.fmtDataHora(m.enviada_em)), m.simulada ? ui.pill(T.avisos.enviadaDemo, { tom: 'nv', icone: 'science', sm: true }) : null),
        h('p', { class: 'bolha-txt' }, m.texto));
    }) : h('p', { class: 'small txt-3' }, 'Nenhuma mensagem ainda.'));
  }
  // Aviso da escola (comunicado) em cartão; 'acao' é o botão ou selo de leitura, quando houver
  function aviso(c, acao) {
    return h('article', { class: 'aviso' },
      h('div', { class: 'aviso-hd' }, ui.cti('campaign', 'c-com', { tam: 'sm' }),
        h('div', { class: 'aviso-txt' }, h('h3', { class: 'aviso-titulo' }, c.titulo), h('span', { class: 'aviso-meta' }, [T.rotulo('categoriaComunicado', c.categoria), quando(c.publicado_em), c.autor ? c.autor.nome : null, T.rotulo('escopo', c.escopo)].filter(Boolean).join(' · ')))),
      // E11a: linguagem simples primeiro, "Ouvir" e quadro de Libras, conforme a preferência de quem está vendo
      BFCO.a11y ? BFCO.a11y.leitura({ titulo: c.titulo, completo: c.corpo, simples: c.texto_simples, chave: 'com-' + c.id, classe: 'aviso-corpo' }) : h('p', { class: 'aviso-corpo' }, c.corpo),
      acao ? h('div', { class: 'aviso-ft' }, acao) : null);
  }

  BFCO.views.comum.partes = { cabecalho: cabecalho, eyebrowPerfil: eyebrowPerfil, card: card, quando: quando, itemAgenda: itemAgenda, anexo: anexo, dl: dl, vazio: vazio, agora: agora, lerNotificacao: lerNotificacao, nomeTipoAtividade: nomeTipoAtividade, iconeMaterial: iconeMaterial, eKids: eKids, linha: linha, bolhas: bolhas, aviso: aviso };
})(window.BFCO);
