/* js/views/academy/certificados.js — A6 Certificados (#/academy/certificados), A7 documento .cert
   (#/academy/certificados/:id; rota-janela 880 / página no celular) e A "Mais" da Academy (#/academy/mais).
   O documento é sempre um MODELO ILUSTRATIVO — SEM VALIDADE (faixa diagonal e rodapé), com estudante fictício, curso
   livre, carga horária ilustrativa, data, emissor BF&CO. Academy, código EXEMPLO-0000 e uma área de QR tracejada, sem
   QR (CLAUDE.md regra 3; CTX §12.3). Nenhum certificado real é emitido. As mesmas views servem à Família
   (#/familia/academy/certificados[/:id]), só para o estudante selecionado. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, db = BFCO.db, P = BFCO.views.comum.partes, A = BFCO.views.academy.partes;

  function naoAutorizado(c) {
    return P.vazio({ icone: 'lock', titulo: 'Acompanhamento não autorizado', texto: 'O vínculo com este estudante não inclui o acompanhamento da Academy nesta demonstração.', acao: { rotulo: 'Voltar para Mais', icone: 'arrow_back', href: '#/familia/mais' } });
  }

  /* ---------- A6 lista ---------- */
  var lista = {
    titulo: function () { return 'Certificados'; },
    descricao: 'Modelos ilustrativos de certificado dos cursos concluídos. Cada card abre o documento marcado "MODELO ILUSTRATIVO — SEM VALIDADE".',
    tabelas: ['academy_matriculas', 'academy_progresso', 'academy_certificados', 'vinculos'],
    render: function (ctx) {
      var c = A.contexto(ctx), nome = c.est ? c.est.nome : 'o estudante';
      if (c.familia && !c.autorizado) { return h('section', { class: 'view view-acad' }, A.cabecalho(c, { titulo: 'Certificados' }), naoAutorizado(c)); }
      var mats = q.matriculasAcademy(c.estId).filter(function (p) { return p && p.curso; });
      var comModelo = mats.filter(function (p) { return !!p.certificado; }), andamento = mats.filter(function (p) { return !p.concluido && p.total > 0; }).sort(function (a, b) { return b.pct - a.pct; });

      var cards = comModelo.length ? h('div', { class: 'acad-grade' }, comModelo.map(function (p) {
        return h('a', { class: 'card is-link acad-cert-card', href: A.hrefCertificado(c, p.certificado.id) },
          h('span', { class: 'acad-curso-hd' }, ui.cti('workspace_premium', 'c-pedag'),
            h('span', { class: 'acad-curso-txt' }, h('span', { class: 'acad-curso-titulo' }, p.curso.titulo),
              h('span', { class: 'acad-curso-meta' }, [(p.linha ? p.linha.nome : ''), A.horas(p.curso), 'concluído em ' + D.fmt(p.matricula.concluida_em || p.certificado.gerado_em)].filter(Boolean).join(' · ')))),
          h('span', { class: 'acad-curso-ft' }, ui.seloModelo({ sm: true }), h('span', { class: 'acad-curso-acao' }, 'Ver modelo', ui.icone('arrow_forward'))));
      })) : P.vazio({ icone: 'workspace_premium', titulo: 'Nenhum modelo disponível ainda', texto: c.familia ? 'Quando ' + nome + ' concluir um curso, o modelo ilustrativo aparece aqui.' : 'Conclua todas as etapas de um curso para ver o modelo ilustrativo.' });

      var pendentes = andamento.length ? P.card('Cursos em andamento', h('ul', { class: 'lista-simples' }, andamento.map(function (p) {
        var falta = p.total - p.concluidas;
        var linha = [ui.cti('auto_stories', 'c-pedag', { tam: 'sm' }),
          h('span', { class: 'ag-corpo' }, h('span', { class: 'ag-titulo' }, p.curso.titulo), h('span', { class: 'ag-desc' }, T.plural(falta, 'Falta', 'Faltam') + ' ' + falta + ' ' + T.plural(falta, 'etapa', 'etapas') + ' para o modelo ficar disponível')),
          ui.trilho({ total: p.total, feitas: p.concluidas, unidade: 'etapas', rotulo: 'Etapas concluídas', compacto: true })];
        return h('li', null, c.familia || !p.proxima ? h('span', { class: 'ag-item' }, linha) : h('a', { class: 'ag-item ag-link', href: A.hrefAula(p.curso.id, p.proxima.id) }, linha));
      })), { icone: 'route', familia: 'c-pedag' }) : null;

      return h('section', { class: 'view view-acad view-acad-certs' + (c.kids && !c.familia ? ' is-kids' : '') },
        A.cabecalho(c, { titulo: 'Certificados', sub: c.familia ? 'Modelos ilustrativos dos cursos que ' + nome + ' concluiu.' : 'Modelos ilustrativos dos cursos que você concluiu.', direita: ui.seloModelo({ sm: true }) }),
        cards,
        pendentes,
        h('div', { class: 'callout warn' }, ui.icone('info'), h('div', null, h('span', { class: 'callout-k' }, T.avisos.certificado),
          h('p', null, 'Nenhum certificado real é emitido nesta demonstração. Requisitos de emissão, identificação e validação serão definidos antes de um lançamento. É formação complementar: não altera notas, frequência nem histórico escolar.'))),
        A.rodapeLegenda());
    }
  };

  /* ---------- A7 documento ---------- */
  function dado(k, v, mono) { return h('div', { class: 'cert-dado' }, h('span', { class: 'cert-k' }, k), h('span', { class: 'cert-v' + (mono ? ' mono' : '') }, v)); }
  var documento = {
    titulo: function () { return 'Modelo ilustrativo de certificado'; },
    descricao: 'Documento de exemplo, marcado "MODELO ILUSTRATIVO — SEM VALIDADE", com código EXEMPLO-0000 e área de QR vazia. Nenhum certificado real é emitido.',
    tabelas: ['academy_certificados', 'academy_matriculas'],
    render: function (ctx) {
      var c = A.contexto(ctx), cert = db.get('academy_certificados', ctx.params.id);
      var mat = cert ? db.get('academy_matriculas', cert.matricula_id) : null, curso = mat ? db.get('academy_cursos', mat.curso_id) : null;
      if (!cert || !mat || !curso || mat.estudante_id !== c.estId || !c.autorizado) {
        return P.vazio({ icone: 'search_off', titulo: 'Modelo não encontrado', texto: 'Ele pode ter sido removido ao reiniciar a demonstração, ou pertence a outro estudante.', acao: { rotulo: 'Voltar aos certificados', href: c.base + '/certificados' } });
      }
      var linha = db.get('academy_linhas', curso.linha_id), est = c.est;
      return h('div', { class: 'cert-wrap' },
        h('div', { class: 'row' }, A.seloFormacao(), ui.seloModelo({ sm: true }), ui.seloDemo({ sm: true })),
        h('article', { class: 'cert', 'aria-label': 'Modelo ilustrativo de certificado, sem validade' },
          h('div', { class: 'cert-marca' }, h('span', { class: 'logo lg' }, h('span', { class: 'logo-mark is-bfco', 'aria-hidden': 'true' }), h('span', { class: 'logo-name' }, 'BF&CO. ', h('span', { class: 'logo-name-light' }, 'Academy')))),
          h('p', { class: 'cert-tipo' }, 'Curso livre online · formação complementar'),
          h('p', { class: 'cert-titulo' }, 'Certificado de conclusão'),
          h('p', { class: 'cert-texto' }, 'Este modelo mostra como seria o registro de que'),
          h('p', { class: 'cert-nome' }, est ? est.nome : 'Estudante'),
          h('p', { class: 'cert-texto' }, 'concluiu o curso livre online'),
          h('p', { class: 'cert-curso' }, curso.titulo),
          h('p', { class: 'cert-texto' }, 'da linha ' + (linha ? linha.nome : 'Academy') + ', com carga horária ilustrativa de ' + T.numero(curso.carga_horaria_ilustrativa) + ' horas.'),
          h('div', { class: 'cert-zona' }, h('p', { class: 'cert-faixa' }, T.avisos.certificado)),
          h('div', { class: 'cert-dados' },
            dado('Estudante fictício', est ? est.nome : ''),
            dado('Concluído em', D.fmt(mat.concluida_em || cert.gerado_em)),
            dado('Emissor', T.academy),
            dado('Código de validação', cert.codigo_exemplo, true),
            h('div', { class: 'cert-qr' }, h('span', null, 'Validação prevista, não disponível'))),
          h('p', { class: 'cert-rodape' }, T.avisos.certificado)),
        h('p', { class: 'small txt-3' }, 'Nenhum certificado real foi emitido. O código é um exemplo e a área de QR está vazia de propósito. Não altera notas, frequência nem histórico escolar.'));
    }
  };

  /* ---------- Mais (aba do sub-shell no celular) ---------- */
  var mais = {
    titulo: function () { return 'Mais'; },
    descricao: 'Demais áreas da Academy e a saída de volta ao Class.',
    render: function (ctx) {
      var c = A.contexto(ctx);
      return h('section', { class: 'view view-acad view-mais' + (c.kids ? ' is-kids' : '') },
        A.cabecalho(c, { titulo: 'Mais' }),
        h('section', { class: 'mais-bloco', 'aria-label': 'BF&CO. Academy' }, h('h2', { class: 'mais-titulo' }, 'BF&CO. Academy'),
          h('div', { class: 'lin-lista card' },
            P.linha({ href: '#/academy/certificados', icone: 'workspace_premium', familia: 'c-pedag', titulo: 'Certificados', sub: 'Modelos ilustrativos dos cursos concluídos' }),
            P.linha({ href: '#/academy/catalogo', icone: 'auto_stories', familia: 'c-pedag', titulo: 'Catálogo', sub: c.linha ? 'Cursos da linha ' + c.linha.nome : 'Cursos da sua linha' }))),
        h('section', { class: 'mais-bloco', 'aria-label': 'Escola' }, h('h2', { class: 'mais-titulo' }, 'Escola'),
          h('div', { class: 'lin-lista card' },
            P.linha({ href: '#/estudante', icone: 'arrow_back', familia: 'c-rede', titulo: 'Voltar ao Class', sub: 'Atividades, agenda e mensagens da escola' }))),
        A.avisoSeparada(),
        A.rodapeLegenda());
    }
  };

  BFCO.views.academy.certificados = lista;
  BFCO.views.academy.certificado = documento;
  BFCO.views.academy.mais = mais;
  BFCO.views.familia.academyCertificados = lista;
  BFCO.views.familia.academyCertificado = documento;
})(window.BFCO);
