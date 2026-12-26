/* js/shell/faixa-demo.js — faixa de demonstração (PLANO §1.14): selo permanente "Demonstração · dados fictícios",
   "Perfil: … ▾" (5 perfis; persona no Estudante; unidade na Gestão), "Voltar à apresentação" (mesmo passo), "Marca: … ▾" (white label) e
   "Reiniciar demonstração" (confirma em modal pequeno). Abaixo de 600px: selo curto + botão "Demonstração" que abre
   o mesmo conteúdo num popover. Entre 600 e 1180px os botões mostram o rótulo curto (opts.curto) e, até 800px, só o
   ícone: o rótulo completo continua em aria-label e title. A troca de perfil existe só na demonstração (CTX §3). */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, T = BFCO.textos;
  var raiz = null;

  function perfilAtual() { return BFCO.store.get('perfil'); }
  function rotuloPerfil() {
    var p = perfilAtual();
    return p ? T.perfis[p].curto : 'Escolher perfil';
  }
  function rotuloMarca() { return T.rotulo('marca', BFCO.store.get('marca')); }
  function personaAtual() {
    var ud = BFCO.q.usuarioDemoAtual();
    return ud ? ud.rotulo : null;
  }

  /* ---------- ações ---------- */
  function irParaPerfil(perfil) { BFCO.router.ir(BFCO.shell.nav.rotaInicial(perfil)); }
  // Persona da Família (E11a): Responsável 01 ou Responsável 02; o estudante selecionado acompanha a troca (store.js)
  function escolherResponsavel(responsavelId) {
    BFCO.store.set('personaFamilia', responsavelId);
    if (perfilAtual() !== 'familia') { irParaPerfil('familia'); }
  }
  function escolherPersona(estudanteId) {
    BFCO.store.set('personaEstudante', estudanteId);
    if (perfilAtual() !== 'estudante') { irParaPerfil('estudante'); }
  }
  function escolherUnidade(escolaId) {
    BFCO.store.set('escolaId', escolaId);
    if (perfilAtual() !== 'gestao') { irParaPerfil('gestao'); }
  }
  function trocarMarca(marca) { BFCO.store.set('marca', marca); }
  // Total de passos: vem do motor da apresentação (PASSOS.length), lido na hora de desenhar; nunca um número fixo
  function totalPassos() { return (BFCO.apresentacao && BFCO.apresentacao.TOTAL) || 14; }
  function irApresentacao() { BFCO.router.ir('#/apresentacao/' + (BFCO.store.get('passoApresentacao') || 1)); }
  function reiniciar(ev) {
    var abridor = ev && ev.currentTarget && ev.currentTarget.focus ? ev.currentTarget : null;
    BFCO.ui.modal.confirmar({
      titulo: 'Reiniciar demonstração?',
      texto: 'Tudo o que foi registrado nesta sessão (chamadas, atividades, mensagens, progresso na Academy) volta ao estado inicial. Nenhum dado real existe nesta demonstração.',
      confirmar: 'Reiniciar', icone: 'restart_alt', cancelar: 'Cancelar', abridor: abridor
    }).then(function (ok) { if (ok) { BFCO.app.reiniciar(); } });
  }

  /* ---------- menus ---------- */
  function itensPerfil() {
    var atual = perfilAtual(), itens = [{ k: 'Perfil da demonstração' }];
    ['secretaria', 'gestao', 'professor', 'familia', 'estudante'].forEach(function (p) {
      var ud = BFCO.q.usuarioDemo(p, p === 'estudante' ? BFCO.store.get('personaEstudante') : (p === 'familia' ? BFCO.store.get('personaFamilia') : null));
      itens.push({ rotulo: T.perfis[p].curto, descricao: ud ? ud.rotulo : '', icone: T.perfis[p].icone, ativo: atual === p, aoClicar: function () { irParaPerfil(p); } });
    });
    if (atual === 'estudante') {
      itens.push({ sep: true }, { k: 'Persona do Estudante' });
      BFCO.db.select('usuarios_demo', { perfil: 'estudante' }).forEach(function (ud) {
        var linha = BFCO.q.linhaAcademyDoEstudante(ud.ref_id), turma = BFCO.q.turmaDoEstudante(ud.ref_id);
        itens.push({ rotulo: ud.rotulo, descricao: (turma ? turma.nome : '') + (linha ? ' · linha ' + linha.nome.replace('Academy ', '') : ''), icone: 'person', ativo: BFCO.store.get('personaEstudante') === ud.ref_id, aoClicar: function () { escolherPersona(ud.ref_id); } });
      });
    }
    if (atual === 'familia') {
      itens.push({ sep: true }, { k: 'Persona da Família' });
      BFCO.db.select('usuarios_demo', { perfil: 'familia' }).forEach(function (ud) {
        var vinc = BFCO.q.estudantesDaFamilia(ud.ref_id);
        itens.push({ rotulo: ud.rotulo, descricao: vinc.map(function (e) { return e.nome + (e.turma ? ' · ' + e.turma.nome : ''); }).join('; '), icone: 'person', ativo: BFCO.store.get('personaFamilia') === ud.ref_id, aoClicar: function () { escolherResponsavel(ud.ref_id); } });
      });
    }
    if (atual === 'gestao') {
      itens.push({ sep: true }, { k: 'Unidade' });
      BFCO.q.escolas().forEach(function (e) {
        itens.push({ rotulo: e.nome_curto, descricao: { completo: 'dados nominais', amostra: 'indicadores e amostra de uma turma' }[BFCO.q.registrosNominais(e.id)] || 'só indicadores', icone: 'school', ativo: BFCO.store.get('escolaId') === e.id, aoClicar: function () { escolherUnidade(e.id); } });
      });
    }
    return itens;
  }
  function itensMarca() {
    return [{ k: 'Marca (white label)' }].concat(BFCO.db.select('marcas').map(function (m) {
      return { rotulo: m.nome_produto, descricao: m.id === 'bfco' ? 'identidade BF&CO.' : 'rede fictícia · troca só nome, símbolo e cores', icone: 'palette', ativo: BFCO.store.get('marca') === m.id, aoClicar: function () { trocarMarca(m.id); } };
    }));
  }
  function itensCompacto() {
    return itensPerfil().concat([{ sep: true }, { rotulo: 'Voltar à apresentação', descricao: 'passo ' + (BFCO.store.get('passoApresentacao') || 1) + ' de ' + totalPassos(), icone: 'slideshow', aoClicar: irApresentacao }], itensMarca().slice(1), [{ sep: true }, { rotulo: 'Reiniciar demonstração', icone: 'restart_alt', perigo: true, aoClicar: reiniciar }]);
  }
  function abrirMenu(btn, itens, titulo, alinhar) {
    BFCO.ui.popover.abrir(btn, { itens: itens, rotulo: titulo, alinhar: alinhar || 'esquerda' });
  }

  /* ---------- render ---------- */
  function botao(id, icone, texto, aoClicar, opts) {
    opts = opts || {};
    var attrs = { type: 'button', id: id, class: 'demo-btn' + (opts.classe ? ' ' + opts.classe : ''), onclick: aoClicar };
    if (opts.menu) { attrs['aria-haspopup'] = 'menu'; attrs['aria-expanded'] = 'false'; }
    // O nome acessível é sempre o rótulo completo, mesmo quando a faixa mostra o curto ou só o ícone
    attrs['aria-label'] = opts.ariaLabel || texto;
    if (opts.curto) { attrs.title = opts.ariaLabel || texto; }
    return h('button', attrs,
      h('span', { class: 'mat', 'aria-hidden': 'true' }, icone),
      h('span', { class: 'demo-btn-txt' }, texto),
      opts.curto ? h('span', { class: 'demo-btn-curto' }, opts.curto) : null,
      opts.menu ? h('span', { class: 'mat demo-btn-seta', 'aria-hidden': 'true' }, 'expand_more') : null);
  }
  function render() {
    if (!raiz) { return; }
    var focoId = document.activeElement && raiz.contains(document.activeElement) ? document.activeElement.id : null;
    var persona = personaAtual();
    var barra = h('div', { class: 'demo-bar', role: 'region', 'aria-label': 'Controles da demonstração' },
      h('div', { class: 'demo-bar-selo' },
        h('span', { class: 'pill nv demo-selo-longo' }, h('span', { class: 'mat', 'aria-hidden': 'true' }, 'science'), T.avisos.demo),
        h('span', { class: 'pill nv sm demo-selo-curto' }, h('span', { class: 'mat', 'aria-hidden': 'true' }, 'science'), T.avisos.demoCurto)),
      h('div', { class: 'demo-bar-acoes' },
        botao('demo-perfil', perfilAtual() ? T.perfis[perfilAtual()].icone : 'group', 'Perfil: ' + rotuloPerfil() + (persona ? ' (' + persona + ')' : ''), function (ev) { abrirMenu(ev.currentTarget, itensPerfil(), 'Perfil da demonstração'); }, { menu: true, curto: rotuloPerfil() }),
        botao('demo-apresentacao', 'slideshow', 'Voltar à apresentação', irApresentacao, { curto: 'Apresentação', ariaLabel: 'Voltar à apresentação, passo ' + (BFCO.store.get('passoApresentacao') || 1) + ' de ' + totalPassos() }),
        botao('demo-marca', 'palette', 'Marca: ' + rotuloMarca(), function (ev) { abrirMenu(ev.currentTarget, itensMarca(), 'Marca'); }, { menu: true, curto: 'Marca' }),
        botao('demo-reiniciar', 'restart_alt', 'Reiniciar demonstração', reiniciar, { curto: 'Reiniciar' })),
      h('div', { class: 'demo-bar-compacto' },
        botao('demo-compacto', 'science', 'Demonstração', function (ev) { abrirMenu(ev.currentTarget, itensCompacto(), 'Controles da demonstração', 'direita'); }, { menu: true })));
    BFCO.dom.limpar(raiz).appendChild(barra);
    if (focoId) { var el = document.getElementById(focoId); if (el) { BFCO.dom.focoSeguro(el); } }
  }
  function montar(container) {
    raiz = container || document.getElementById('faixa-demo');
    render();
    BFCO.bus.on('store:mudou', function (info) { if (info.chave !== 'sidebarFixada') { render(); } });
    BFCO.bus.on('store:reiniciado', render);
    BFCO.bus.on('rota:mudou', render);
    BFCO.bus.on('demo:reiniciada', render);
  }

  BFCO.shell.faixa = { montar: montar, render: render, reiniciar: reiniciar, irApresentacao: irApresentacao };
})(window.BFCO);
