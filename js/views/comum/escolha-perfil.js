/* js/views/comum/escolha-perfil.js — C2 "Explorar plataforma" (#/demo): escolha de perfil da demonstração (PLANO §3.2).
   A troca de perfil existe só na demonstração e não representa permissão do produto (CTX §3). Lê usuarios_demo. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, T = BFCO.textos, nav = BFCO.shell.nav;

  function cardPerfil(perfil) {
    var info = T.perfis[perfil];
    var personas = BFCO.db.select('usuarios_demo', { perfil: perfil });
    var entradas = personas.map(function (ud) {
      var escola = ud.escola_id ? BFCO.q.escola(ud.escola_id) : null;
      var extra = '';
      if (perfil === 'estudante') {
        var linha = BFCO.q.linhaAcademyDoEstudante(ud.ref_id), turma = BFCO.q.turmaDoEstudante(ud.ref_id);
        extra = (turma ? turma.nome : '') + (linha ? ' · ' + linha.nome : '');
      } else if (escola) { extra = escola.nome_curto; }
      else { var rede = BFCO.db.select('rede')[0]; extra = rede ? rede.nome : ''; }
      var href = nav.rotaInicial(perfil) + (perfil === 'estudante' ? '?estudante=' + ud.ref_id : (perfil === 'familia' ? '?responsavel=' + ud.ref_id : ''));
      return h('a', { class: 'btn-secondary', href: href }, h('span', { class: 'mat', 'aria-hidden': 'true' }, 'login'), 'Entrar como ' + ud.rotulo, extra ? h('span', { class: 'perfil-card-extra' }, ' · ' + extra) : null);
    });
    return h('article', { class: 'card perfil-card', 'aria-labelledby': 'perfil-' + perfil },
      h('div', { class: 'card-bd' },
        h('span', { class: 'cti big ' + info.familia }, h('span', { class: 'mat', 'aria-hidden': 'true' }, info.icone)),
        h('h2', { id: 'perfil-' + perfil, class: 'perfil-card-titulo' }, info.nome),
        h('p', { class: 'perfil-card-desc' }, info.descricao),
        h('p', { class: 'legenda' }, info.layout === 'mobile' ? 'Mobile-first (celular e web)' : 'Web / desktop'),
        h('div', { class: 'btn-row perfil-card-acoes' }, entradas)));
  }

  BFCO.views.comum.escolhaPerfil = {
    titulo: function () { return 'Explorar a plataforma'; },
    tabelas: ['usuarios_demo'],
    render: function () {
      return h('section', { class: 'view view-demo' },
        h('div', { class: 'view-hd' },
          h('div', null,
            h('span', { class: 'sum-eyebrow' }, 'Demonstração navegável'),
            h('h1', { class: 'view-titulo', tabindex: '-1' }, 'Explorar a plataforma'),
            h('p', { class: 'view-sub' }, 'Escolha um perfil para ver como uma pessoa entraria no BF&CO. Class, navegaria e realizaria as ações típicas da sua rotina. Os cinco perfis compartilham o mesmo conjunto de dados fictícios: o que o professor publica aparece para a família e para o estudante.')),
          BFCO.views.comum._bits.selo()),
        h('div', { class: 'callout info' }, h('span', { class: 'mat', 'aria-hidden': 'true' }, 'info'),
          h('div', null, h('span', { class: 'callout-k' }, 'Troca de perfil só na demonstração'), h('p', null, T.avisos.trocaPerfil))),
        h('div', { class: 'perfis-grid' }, ['secretaria', 'gestao', 'professor', 'familia', 'estudante'].map(cardPerfil)),
        h('div', { class: 'btn-row' },
          h('a', { class: 'lnk', href: '#/apresentacao/' + (BFCO.store.get('passoApresentacao') || 1) }, h('span', { class: 'mat', 'aria-hidden': 'true' }, 'slideshow'), 'Voltar à apresentação'),
          h('a', { class: 'lnk', href: '#/academy' }, h('span', { class: 'mat', 'aria-hidden': 'true' }, 'auto_stories'), 'BF&CO. Academy (área do estudante)'),
          BFCO.dev ? h('a', { class: 'lnk', href: '#/_vitrine' }, h('span', { class: 'mat', 'aria-hidden': 'true' }, 'settings'), 'Vitrine e verificação (dev)') : null));
    }
  };
})(window.BFCO);
