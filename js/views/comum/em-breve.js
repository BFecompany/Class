/* js/views/comum/em-breve.js — telas P1 de Família e Estudante ainda não construídas (PLANO §6 E6): cada item do "Mais"
   leva a um .hint-card "Disponível em breve na demonstração", com o que a tela vai mostrar e a volta para o Mais.
   Nunca um link morto. Registra as views só onde ainda não existe uma de verdade: quando a etapa E9b carregar a tela
   definitiva (arquivo incluído depois deste no index.html), ela substitui a provisória. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, P = BFCO.views.comum.partes;
  var TELAS = {
    familia: {
      academy: ['auto_stories', 'O progresso do estudante nos cursos da BF&CO. Academy, quando autorizado. É formação complementar: não altera notas nem frequência.'],
      transporte: ['directions_bus', 'Rota, horários, pontos de referência e avisos de mudança. Sem mapa e sem localização do estudante.'],
      documentos: ['description', 'Pedidos de declarações e justificativas de ausência, com o acompanhamento de cada solicitação.'],
      autorizacoes: ['verified_user', 'Autorizações de passeios e eventos e confirmações de participação.'],
      galeria: ['photo_library', 'Álbuns de eventos da escola, só para o público autorizado. A demonstração não usa fotos reais.'],
      configuracoes: ['settings', 'Preferências de notificação e canais alternativos de atendimento.']
    },
    estudante: {
      materiais: ['folder_open', 'Materiais de apoio e biblioteca digital autorizados pela escola.'],
      avaliacoes: ['grading', 'Suas notas e devolutivas já liberadas pela escola. Só as suas.'],
      disciplinas: ['class', 'Suas disciplinas e a grade de horários da turma.'],
      portfolio: ['collections_bookmark', 'Seu portfólio privado de atividades e projetos.']
    }
  };

  function criar(perfil, chave) {
    var info = TELAS[perfil][chave];
    return {
      emBreve: true,
      descricao: 'Tela prevista para a próxima etapa da demonstração. ' + info[1],
      render: function (ctx) {
        var titulo = ctx.def.titulo || 'Em breve';
        return h('section', { class: 'view view-em-breve' },
          P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def), titulo: titulo }),
          h('div', { class: 'hint-card' },
            ui.icone(info[0]),
            h('h2', { class: 'hint-title' }, T.avisos.emBreve),
            h('p', null, info[1]),
            h('a', { class: 'btn-secondary', href: '#/' + perfil + '/mais' }, ui.icone('arrow_back'), 'Voltar para Mais')));
      }
    };
  }
  Object.keys(TELAS).forEach(function (perfil) {
    Object.keys(TELAS[perfil]).forEach(function (chave) { if (!BFCO.views[perfil][chave]) { BFCO.views[perfil][chave] = criar(perfil, chave); } });
  });

  BFCO.views.comum.emBreve = {
    eEmBreve: function (perfil, chave) { var v = BFCO.views[perfil] && BFCO.views[perfil][chave]; return !!(v && v.emBreve); }
  };
})(window.BFCO);
