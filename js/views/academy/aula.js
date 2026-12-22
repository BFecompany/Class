/* js/views/academy/aula.js — A4 Ambiente de aula (#/academy/curso/:id/aula/:aulaId; PLANO §3.8; CTX §12.4 tela 4):
   cabeçalho do curso com o andamento, menu de módulos e etapas (coluna lateral em tela larga; lista recolhível no
   celular), "vídeo ilustrativo" (quadro navy com legenda, sem player e sem vídeo de terceiros), texto, uma questão
   simples (rádios nativos: setas trocam a opção) ou um exercício de ordenar (botões Subir/Descer) e "Concluir etapa".
   Concluir grava academy_progresso; na última etapa fecha a matrícula e cria o modelo ilustrativo de certificado
   (código EXEMPLO-0000). Nada toca em notas, frequência ou histórico. "Reiniciar demonstração" desfaz tudo.
   Questão, ordenação e menu se atualizam no lugar (sem redesenhar a rota), para o foco do teclado não se perder. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, db = BFCO.db, P = BFCO.views.comum.partes, A = BFCO.views.academy.partes;
  var CODIGO_EXEMPLO = 'EXEMPLO-0000';
  var seq = 0;

  function dados(ctx) {
    var c = A.contexto(ctx), curso = db.get('academy_cursos', ctx.params.id), aula = db.get('academy_aulas', ctx.params.aulaId);
    var modulo = aula ? db.get('academy_modulos', aula.modulo_id) : null;
    if (!curso || !aula || !modulo || modulo.curso_id !== curso.id) { return { c: c, curso: curso, aula: null }; }
    var p = A.progressoDe(c.estId, curso.id);
    return { c: c, curso: curso, aula: aula, modulo: modulo, p: p };
  }
  // Estado efêmero da etapa (resposta escolhida, ordem dos blocos), por aula, em ctx.local
  function estadoDe(ctx, aula, feita) {
    var local = ctx.local;
    local.etapas = local.etapas || {};
    if (!local.etapas[aula.id]) {
      var questao = aula.conteudo && aula.conteudo.questao, ordenar = blocoOrdenar(aula);
      local.etapas[aula.id] = {
        escolha: feita && questao ? questao.correta : null, verificada: !!(feita && questao), certa: !!(feita && questao),
        ordem: ordenar ? (feita ? ordenar.itens.map(function (x, i) { return i; }) : embaralhar(ordenar.itens.length)) : null,
        ordemVerificada: !!(feita && ordenar), ordemCerta: !!(feita && ordenar)
      };
    }
    return local.etapas[aula.id];
  }
  function blocoOrdenar(aula) {
    var blocos = (aula.conteudo && aula.conteudo.blocos) || [];
    for (var i = 0; i < blocos.length; i++) { if (blocos[i].tipo === 'ordenar') { return blocos[i]; } }
    return null;
  }
  // Ordem inicial fixa (sem sorteio): a demonstração é sempre igual. Ex.: 4 itens → 2, 0, 3, 1
  function embaralhar(n) {
    var pares = [], impares = [];
    for (var i = 0; i < n; i++) { (i % 2 ? impares : pares).push(i); }
    var ordem = pares.slice(1).concat(pares.slice(0, 1), impares.reverse());
    return ordem.every(function (v, k) { return v === k; }) ? ordem.reverse() : ordem;
  }
  function podeConcluir(aula, est) {
    var questao = aula.conteudo && aula.conteudo.questao;
    if (questao && !est.certa) { return false; }
    if (blocoOrdenar(aula) && !est.ordemCerta) { return false; }
    return true;
  }
  function retorno(tom, icone, titulo, texto) {
    return h('div', { class: 'callout ' + tom }, ui.icone(icone), h('div', null, h('span', { class: 'callout-k' }, titulo), texto ? h('p', null, texto) : null));
  }

  /* ---------- partes da tela ---------- */
  function menu(d, ctx) {
    var p = d.p, local = ctx.local, idLista = 'acad-menu-lista';
    var lista = h('div', { class: 'acad-menu-lista' + (local.menuAberto ? '' : ' is-fechado'), id: idLista }, p.modulos.map(function (m) {
      var aulas = p.aulas.filter(function (a) { return a.modulo_id === m.id; });
      var feitas = aulas.filter(function (a) { return !!p.feitas[a.id]; }).length;
      return h('div', { class: 'acad-mod' },
        h('div', { class: 'acad-mod-hd' }, h('h2', { class: 'acad-mod-titulo' }, 'Módulo ' + m.ordem + ' · ' + m.titulo), h('span', { class: 'acad-mod-n' }, feitas + ' de ' + aulas.length)),
        h('ul', { class: 'acad-etapas' }, aulas.map(function (a) {
          var feita = !!p.feitas[a.id], atual = a.id === d.aula.id;
          return h('li', null, h('a', { class: 'acad-etapa' + (feita ? ' is-feita' : ''), href: A.hrefAula(d.curso.id, a.id), 'aria-current': atual ? 'page' : null },
            ui.icone(feita ? 'check_circle' : (atual ? 'play_circle' : 'radio_button_unchecked')),
            h('span', { class: 'acad-etapa-txt' }, h('span', { class: 'sr-only' }, feita ? 'Concluída: ' : (atual ? 'Etapa atual: ' : 'Pendente: ')), a.titulo),
            h('span', { class: 'acad-etapa-dur' }, A.minutos(a))));
        })));
    }));
    var botao = h('button', { type: 'button', class: 'acad-menu-toggle', 'aria-expanded': local.menuAberto ? 'true' : 'false', 'aria-controls': idLista, onclick: function () {
      local.menuAberto = !local.menuAberto;
      lista.classList.toggle('is-fechado', !local.menuAberto);
      botao.setAttribute('aria-expanded', local.menuAberto ? 'true' : 'false');
    } }, ui.icone('list_alt'), h('span', null, 'Módulos e etapas'), h('span', { class: 'acad-menu-res' }, p.concluidas + ' de ' + p.total), ui.icone('expand_more', { classe: 'acad-menu-seta' }));
    return h('nav', { class: 'acad-menu', 'aria-label': 'Módulos e etapas do curso' }, botao, lista);
  }
  function video(aula) {
    return h('figure', { class: 'acad-video' },
      h('div', { class: 'acad-video-quadro', role: 'img', 'aria-label': 'Quadro de vídeo ilustrativo: ' + aula.titulo + '. Sem reprodução nesta demonstração.' },
        ui.icone('smart_display'), h('span', { class: 'acad-video-titulo' }, aula.titulo), h('span', { class: 'acad-video-meta' }, A.minutos(aula) + ' · sem reprodução na demonstração')),
      h('figcaption', null, 'Vídeo ilustrativo produzido para a demonstração. Nenhum vídeo de terceiros é usado.'));
  }
  function texto(aula) {
    var blocos = (aula.conteudo && aula.conteudo.blocos) || [];
    var paragrafos = blocos.filter(function (b) { return b.tipo === 'paragrafo'; });
    if (!paragrafos.length && !blocoOrdenar(aula)) {
      return h('div', { class: 'acad-texto' }, h('p', null, 'Etapa ilustrativa: o conteúdo desta etapa não foi escrito para a demonstração. Você pode marcá-la como concluída para ver o progresso mudar.'));
    }
    return h('div', { class: 'acad-texto' }, paragrafos.map(function (b) { return h('p', null, b.texto); }));
  }
  function questao(aula, est, aoMudar) {
    var qz = aula.conteudo.questao, nome = 'acad-q-' + (++seq);
    var saida = h('div', { class: 'acad-retorno', role: 'status', 'aria-live': 'polite' });
    function mostrar() {
      BFCO.dom.limpar(saida);
      if (!est.verificada) { return; }
      saida.appendChild(est.certa ? retorno('ok', 'check_circle', 'Resposta certa', qz.explicacao)
        : (est.escolha === null ? retorno('warn', 'pending', 'Escolha uma opção', 'Marque uma das respostas e verifique de novo.') : retorno('warn', 'refresh', 'Ainda não', 'Releia o texto e tente outra opção.')));
    }
    var opcoes = qz.opcoes.map(function (o, i) {
      return h('label', { class: 'acad-opcao' },
        h('input', { type: 'radio', name: nome, value: String(i), checked: est.escolha === i, onchange: function () { est.escolha = i; est.verificada = false; est.certa = false; mostrar(); aoMudar(); } }),
        h('span', null, o));
    });
    mostrar();
    return h('section', { class: 'acad-bloco-ex', 'aria-label': 'Questão de verificação' },
      h('fieldset', { class: 'acad-questao' }, h('legend', null, qz.enunciado), h('div', { class: 'acad-opcoes' }, opcoes)),
      h('div', { class: 'acad-acao-btns' }, h('button', { type: 'button', class: 'btn-secondary', onclick: function () {
        est.verificada = true; est.certa = est.escolha === qz.correta; mostrar(); aoMudar();
      } }, ui.icone('fact_check'), 'Verificar resposta')),
      saida);
  }
  function ordenar(aula, est, aoMudar) {
    var bloco = blocoOrdenar(aula);
    var lista = h('ol', { class: 'acad-ordenar', 'aria-label': 'Blocos na ordem atual' });
    var saida = h('div', { class: 'acad-retorno', role: 'status', 'aria-live': 'polite' });
    function mostrar() {
      BFCO.dom.limpar(saida);
      if (!est.ordemVerificada) { return; }
      saida.appendChild(est.ordemCerta ? retorno('ok', 'check_circle', 'Ordem certa', 'Os passos estão na sequência correta.') : retorno('warn', 'refresh', 'Ainda não', 'Algum passo está fora do lugar. Mude a ordem e verifique de novo.'));
    }
    function mover(pos, delta, sentido) {
      var alvo = pos + delta;
      if (alvo < 0 || alvo >= est.ordem.length) { return; }
      var item = est.ordem[pos];
      est.ordem[pos] = est.ordem[alvo]; est.ordem[alvo] = item;
      est.ordemVerificada = false; est.ordemCerta = false;
      desenhar(); mostrar(); aoMudar();
      var linha = lista.children[alvo], btn = linha ? linha.querySelector('[data-sentido="' + sentido + '"]:not(:disabled)') || linha.querySelector('button:not(:disabled)') : null;
      if (btn) { btn.focus(); }
    }
    function desenhar() {
      BFCO.dom.limpar(lista);
      est.ordem.forEach(function (idx, pos) {
        var txt = bloco.itens[idx];
        lista.appendChild(h('li', { class: 'acad-bloco' },
          h('span', { class: 'acad-bloco-n', 'aria-hidden': 'true' }, String(pos + 1)),
          h('span', { class: 'acad-bloco-txt' }, txt),
          h('button', { type: 'button', class: 'btn-icon lg', 'data-sentido': 'sobe', 'aria-label': 'Subir: ' + txt, disabled: pos === 0, onclick: function () { mover(pos, -1, 'sobe'); } }, ui.icone('arrow_upward')),
          h('button', { type: 'button', class: 'btn-icon lg', 'data-sentido': 'desce', 'aria-label': 'Descer: ' + txt, disabled: pos === est.ordem.length - 1, onclick: function () { mover(pos, 1, 'desce'); } }, ui.icone('arrow_downward'))));
      });
    }
    desenhar(); mostrar();
    return h('section', { class: 'acad-bloco-ex', 'aria-label': 'Exercício: ordenar os passos' },
      h('p', { class: 'legenda' }, 'Simulação na tela: use as setas de cada bloco para mudar a ordem.'),
      lista,
      h('div', { class: 'acad-acao-btns' }, h('button', { type: 'button', class: 'btn-secondary', onclick: function () {
        est.ordemVerificada = true; est.ordemCerta = est.ordem.every(function (v, k) { return v === k; }); mostrar(); aoMudar();
      } }, ui.icone('fact_check'), 'Verificar ordem')),
      saida);
  }

  BFCO.views.academy.aula = {
    titulo: function (ctx) { var a = db.get('academy_aulas', ctx.params.aulaId); return a ? a.titulo : 'Aula'; },
    descricao: 'Ambiente de aula: menu de módulos e etapas, vídeo ilustrativo sem reprodução, texto, uma questão simples e "Concluir etapa". Concluir a última etapa leva o curso a 100% e libera o modelo ilustrativo de certificado.',
    tabelas: ['academy_matriculas', 'academy_progresso', 'academy_certificados'],
    render: function (ctx) {
      var d = dados(ctx), c = d.c;
      if (!d.curso || !d.aula) { return h('section', { class: 'view view-acad' }, A.cabecalho(c, { titulo: 'Aula' }), A.naoEncontrado(c, 'Etapa não encontrada', 'Ela não faz parte deste curso na demonstração.')); }
      if (!c.linha || d.curso.linha_id !== c.linha.id) { return h('section', { class: 'view view-acad' }, A.cabecalho(c, { titulo: d.aula.titulo }), A.foraDaLinha(c, d.curso)); }
      if (!d.p) {
        return h('section', { class: 'view view-acad' }, A.cabecalho(c, { titulo: d.aula.titulo, contexto: d.curso.titulo }),
          P.vazio({ icone: 'play_circle', titulo: 'Inicie o curso para abrir esta etapa', texto: 'O progresso começa a contar quando você inicia o curso.', acao: { rotulo: 'Ver o curso', icone: 'arrow_forward', href: A.hrefCurso(d.curso.id) } }));
      }
      var p = d.p, aula = d.aula, curso = d.curso;
      var pos = 0;
      p.aulas.forEach(function (a, i) { if (a.id === aula.id) { pos = i; } });
      var feita = !!p.feitas[aula.id], est = estadoDe(ctx, aula, feita);
      var anterior = p.aulas[pos - 1] || null, seguinte = p.aulas[pos + 1] || null;
      var temQuestao = !!(aula.conteudo && aula.conteudo.questao), temOrdenar = !!blocoOrdenar(aula);

      // Ação principal da etapa (um único .btn-primary por vista, K3)
      var dica = h('p', { class: 'small txt-3', id: 'acad-acao-dica' });
      var principal, apoio = [];
      if (!feita) {
        principal = h('button', { type: 'button', class: 'btn-primary', id: 'acad-acao', 'data-acao': 'concluir', 'aria-describedby': 'acad-acao-dica' }, ui.icone('task_alt'), 'Concluir etapa');
      } else if (p.concluido) {
        principal = p.certificado ? h('a', { class: 'btn-primary', id: 'acad-acao', href: A.hrefCertificado(c, p.certificado.id) }, ui.icone('workspace_premium'), 'Ver modelo de certificado')
          : h('a', { class: 'btn-primary', id: 'acad-acao', href: '#/academy/minha-formacao' }, ui.icone('route'), 'Ver minha formação');
        if (p.certificado) { apoio.push(h('a', { class: 'btn-secondary', href: '#/academy/minha-formacao' }, ui.icone('route'), 'Minha formação')); }
      } else {
        principal = h('a', { class: 'btn-primary', id: 'acad-acao', href: A.hrefAula(curso.id, p.proxima.id) }, ui.icone('arrow_forward'), 'Próxima etapa pendente');
      }
      function sincronizar() {
        if (feita) {
          dica.textContent = p.concluido ? 'Curso concluído: ' + p.concluidas + ' de ' + p.total + ' etapas (100%).' : 'Etapa concluída. Próxima pendente: ' + p.proxima.titulo + '.';
          return;
        }
        var ok = podeConcluir(aula, est);
        principal.setAttribute('aria-disabled', ok ? 'false' : 'true');
        dica.textContent = ok ? (p.concluidas === p.total - 1 ? 'Esta é a última etapa: ao concluir, o curso chega a 100%.' : 'Ao concluir, o progresso do curso é atualizado.')
          : (temOrdenar ? 'Coloque os blocos na ordem certa e verifique para concluir a etapa.' : 'Responda à questão e verifique a resposta para concluir a etapa.');
      }
      sincronizar();

      var estado = feita
        ? (p.concluido ? retorno('ok', 'check_circle', 'Curso concluído na demonstração', 'Você concluiu todas as etapas de ' + curso.titulo + '. O modelo ilustrativo de certificado está disponível em Certificados. Nenhum certificado real foi emitido.')
          : retorno('ok', 'check_circle', 'Etapa concluída', 'Seu progresso neste curso: ' + p.concluidas + ' de ' + p.total + ' etapas.'))
        : null;

      return h('section', { class: 'view view-acad view-acad-aula' + (c.kids ? ' is-kids' : '') },
        h('a', { class: 'lnk acad-voltar', href: A.hrefCurso(curso.id) }, ui.icone('arrow_back'), curso.titulo),
        A.cabecalho(c, { titulo: aula.titulo, contexto: curso.titulo + ' · Módulo ' + d.modulo.ordem + ': ' + d.modulo.titulo }),
        h('div', { class: 'row acad-ficha' },
          ui.pill(T.rotulo('tipoAulaAcademy', aula.tipo), { icone: A.iconeTipo(aula.tipo) }),
          ui.pill(A.minutos(aula), { icone: 'schedule' }),
          ui.pill('Etapa ' + (pos + 1) + ' de ' + p.total, { icone: 'format_list_numbered' }),
          feita ? ui.pill('Etapa concluída', { tom: 'ok', icone: 'check_circle' }) : null),
        h('div', { class: 'acad-aula-prog', 'aria-label': 'Andamento do curso' }, h('span', { class: 'legenda' }, 'Andamento do curso'), A.progresso(p)),
        h('div', { class: 'acad-aula' },
          menu(d, ctx),
          h('div', { class: 'acad-aula-corpo' },
            aula.tipo === 'video_ilustrativo' ? video(aula) : null,
            texto(aula),
            temOrdenar ? ordenar(aula, est, sincronizar) : null,
            temQuestao ? questao(aula, est, sincronizar) : null,
            h('div', { class: 'acad-acao' }, estado, h('div', { class: 'acad-acao-btns' }, principal, apoio), dica),
            h('nav', { class: 'acad-vizinhas', 'aria-label': 'Etapas vizinhas' },
              anterior ? h('a', { class: 'lnk', href: A.hrefAula(curso.id, anterior.id) }, ui.icone('arrow_back'), 'Anterior: ' + anterior.titulo) : h('span'),
              seguinte ? h('a', { class: 'lnk', href: A.hrefAula(curso.id, seguinte.id) }, 'Seguinte: ' + seguinte.titulo, ui.icone('arrow_forward')) : null),
            A.avisoSeparada())),
        A.rodapeLegenda());
    },
    acoes: {
      concluir: function (ev, el, ctx) {
        var d = dados(ctx), c = d.c;
        if (!d.aula || !d.p || c.familia || !c.linha || d.curso.linha_id !== c.linha.id) { return; }
        var p = d.p, aula = d.aula, mat = p.matricula;
        if (p.feitas[aula.id]) { return; }
        var est = estadoDe(ctx, aula, false);
        if (!podeConcluir(aula, est)) {
          ui.toast(blocoOrdenar(aula) ? 'Verifique a ordem dos blocos antes de concluir a etapa' : 'Responda à questão antes de concluir a etapa', { icone: 'info' });
          return;
        }
        // Dentro do celular a rolagem é do shell, que é remontado a cada escrita: guarda e devolve a posição
        var rol = document.querySelector('.mshell-scroll'), topo = rol ? rol.scrollTop : 0;
        var agora = P.agora();
        db.insert('academy_progresso', { matricula_id: mat.id, aula_id: aula.id, concluida_em: agora });
        var depois = q.progressoCurso(mat.id), cert = depois.certificado;
        if (depois.concluido) {
          db.update('academy_matriculas', mat.id, { concluida_em: D.HOJE });
          if (!cert && d.curso.certificavel) { cert = db.insert('academy_certificados', { matricula_id: mat.id, codigo_exemplo: CODIGO_EXEMPLO, gerado_em: agora, modelo_ilustrativo: true }); }
          P.lerNotificacao('estudante', c.estId, 'academy_matriculas', mat.id);
        }
        rol = document.querySelector('.mshell-scroll');
        if (rol) { rol.scrollTop = topo; }
        var alvo = document.getElementById('acad-acao');
        if (alvo) { BFCO.dom.focoSeguro(alvo); try { alvo.scrollIntoView({ block: 'nearest' }); } catch (e) { /* segue */ } }
        if (depois.concluido) {
          ui.toast('Curso concluído na demonstração: ' + depois.pct + '%. Modelo ilustrativo de certificado disponível.', { icone: 'workspace_premium', acao: cert ? { rotulo: 'Ver modelo', href: A.hrefCertificado(c, cert.id) } : null });
        } else {
          ui.toast(T.toasts.etapaConcluida + ' · ' + depois.concluidas + ' de ' + depois.total + ' (' + depois.pct + '%)', { icone: 'task_alt' });
        }
      }
    }
  };
})(window.BFCO);
