/* js/db/seed-inclusao.js — camada 1 da inclusão (E11a; PLANO §1.18, §5.6; MD §3.9; CTX §22): acessibilidade para quem usa.
   Personas novas da demonstração: Estudante 02 (5º ano A) e Responsável 02, que já existem no dataset (est-002, resp-002).
   Tabelas novas: preferencias_acessibilidade (uma linha por persona), mudancas_rotina (3 do 5º A na semana da
   demonstração) e cartoes_comunicacao (12 genéricos). Campo novo texto_simples em comunicados e atividades já existentes.
   Nenhum dado aqui diz por que alguém usa um recurso: só a preferência ligada ou desligada. Não há diagnóstico, CID, laudo
   nem nome de condição em tabela alguma (CTX §22.4).
   Carregado por último e sem usar o gerador (ctx.rnd): a sequência dos outros seeds não se desloca.
   mudancas_rotina.troca (opcional, só no tipo 'horario'): as duas posições da grade que trocam de lugar naquele dia;
   a rotina visual aplica a troca, para o aviso e a sequência de pictogramas dizerem a mesma coisa. Pelo mesmo motivo,
   'substituicao' traz ordens (as aulas com outro(a) professor(a)) e 'passeio' traz inicio, fim e rotulo (o que entra no
   lugar das aulas daquele intervalo). */
(function (BFCO) {
  'use strict';
  BFCO.db.seeds = BFCO.db.seeds || [];
  BFCO.db.seeds.push(function (t, ctx) {
    var add = ctx.add, pad = ctx.pad, D = ctx.datas, HOJE = ctx.HOJE;
    var TURMA = 'hz-5a';

    /* ---- Personas de inclusão na troca de perfil (CTX §22.6) ---- */
    add('usuarios_demo', { id: 'ud-familia-02', perfil: 'familia', rotulo: 'Responsável 02', ref_tabela: 'responsaveis', ref_id: 'resp-002', escola_id: 'hz', iniciais: 'R2' });
    add('usuarios_demo', { id: 'ud-estudante-02', perfil: 'estudante', rotulo: 'Estudante 02', ref_tabela: 'estudantes', ref_id: 'est-002', escola_id: 'hz', iniciais: 'E2' });

    /* ---- Preferências de acessibilidade: uma linha por persona; profissionais usam a linha da própria persona ---- */
    var TIPO = { profissionais: 'profissional', responsaveis: 'responsavel', estudantes: 'estudante' };
    var LIGADAS = { 'est-002': { modo_calmo: true }, 'resp-002': { linguagem_simples: true, libras: true } };
    ctx.onde('usuarios_demo').forEach(function (ud, i) {
      var on = LIGADAS[ud.ref_id] || {};
      add('preferencias_acessibilidade', {
        id: 'pac-' + pad(i + 1, 2), pessoa_tipo: TIPO[ud.ref_tabela], pessoa_id: ud.ref_id,
        modo_calmo: !!on.modo_calmo, texto_ampliado: false, alto_contraste: false, linguagem_simples: !!on.linguagem_simples, libras: !!on.libras, ouvir: false
      });
    });

    /* ---- Mudanças de rotina do 5º A, avisadas com antecedência (3 na semana da demonstração) ---- */
    var semana = D.diasDaSemana(HOJE);                    // seg a sex
    function gradeDo(data) {
      return ctx.onde('horarios', { turma_id: TURMA, dia_semana: D.diaSemana(data) }).slice().sort(function (a, b) { return a.ordem - b.ordem; });
    }
    function nome(discId) { var d = ctx.get('disciplinas', discId); return d ? d.nome : ''; }
    function hora(hhmm) { return hhmm.replace(/^0/, '').replace(':', 'h').replace(/h00$/, 'h'); }
    // 1. Educação Física troca de horário: primeiro dia, de terça a sexta, em que a grade real tem Educação Física
    var diaEdf = null, gEdf = null, posEdf = null;
    semana.slice(1).forEach(function (d) {
      if (diaEdf) { return; }
      var g = gradeDo(d), i;
      for (i = 0; i < g.length; i++) { if (g[i].disciplina_id === 'edf') { diaEdf = d; gEdf = g; posEdf = i; return; } }
    });
    if (diaEdf) {
      var posOutra = posEdf === gEdf.length - 1 ? 0 : gEdf.length - 1;
      add('mudancas_rotina', { id: 'mud-01', turma_id: TURMA, data: diaEdf, tipo: 'horario', icone: 'swap_vert', troca: [gEdf[posEdf].ordem, gEdf[posOutra].ordem],
        texto: 'Educação Física muda de horário: será às ' + hora(gEdf[posOutra].inicio) + ', no lugar de ' + nome(gEdf[posOutra].disciplina_id) + '. ' + nome(gEdf[posOutra].disciplina_id) + ' passa para as ' + hora(gEdf[posEdf].inicio) + '.' });
    }
    var livres = semana.slice(1).filter(function (d) { return d !== diaEdf; });
    // 2. Outro(a) professor(a) nas duas primeiras aulas de um dia
    var diaSub = livres[0], gSub = gradeDo(diaSub);
    add('mudancas_rotina', { id: 'mud-02', turma_id: TURMA, data: diaSub, tipo: 'substituicao', icone: 'co_present', ordens: [1, 2],
      texto: 'Outro(a) professor(a) dá as duas primeiras aulas' + (gSub.length ? ', a partir das ' + hora(gSub[0].inicio) : '') + '. O resto do dia é igual.' });
    // 3. Passeio a pé depois do recreio (também entra na agenda da turma)
    var diaPasseio = livres[1];
    add('mudancas_rotina', { id: 'mud-03', turma_id: TURMA, data: diaPasseio, tipo: 'passeio', icone: 'directions_walk', inicio: '09:50', fim: '11:30', rotulo: 'Passeio à praça',
      texto: 'Passeio a pé até a praça ao lado da escola, depois do recreio, das 9h50 às 11h30. A turma vai e volta junta, com os professores.' });
    add('eventos', { id: 'evt-inc-01', escopo: 'turma', escola_id: 'hz', turma_id: TURMA, tipo: 'evento', titulo: 'Passeio à praça ao lado da escola',
      descricao: 'Passeio a pé com os professores, depois do recreio. A turma vai e volta junta.', inicio: diaPasseio + 'T09:50', fim: diaPasseio + 'T11:30', local: 'Praça ao lado da escola', publico: 'todos', atividade_id: null });

    /* ---- Cartões de comunicação (CAA): 12 genéricos, iguais para todos; não enviam mensagem ---- */
    [['Quero água', 'water_drop'], ['Quero ir ao banheiro', 'wc'], ['Preciso de pausa', 'pause_circle'], ['Estou com dor', 'healing'],
     ['Sim', 'thumb_up'], ['Não', 'thumb_down'], ['Preciso de ajuda', 'help'], ['Terminei', 'task_alt'],
     ['Não entendi', 'question_mark'], ['Quero brincar', 'toys'], ['Preciso descansar', 'bedtime'], ['Tem barulho demais', 'volume_off']].forEach(function (c, i) {
      add('cartoes_comunicacao', { id: 'caa-' + pad(i + 1, 2), ordem: i + 1, rotulo: c[0], icone: c[1] });
    });

    /* ---- Linguagem simples: versão curta e direta de comunicados e atividades já existentes ---- */
    var simples = {
      comunicados: {
        'com-001': 'Sexta-feira, 18/09, das 9h às 11h30, tem mostra de projetos na escola. As famílias estão convidadas. Confirme sua presença pelo aplicativo até quarta-feira.',
        'com-002': 'O cardápio de 14 a 16/09 já está no aplicativo, em Merenda. Os outros dias serão publicados depois.',
        'com-003': 'Segunda-feira, 14/09, a aula da manhã começa às 7h, como sempre. A secretaria da escola atende a partir das 9h.',
        'com-004': 'Dia 12/10 é feriado. Não tem aula em nenhuma escola da rede.',
        'com-007': 'De 28/09 a 02/10 é a Semana da leitura. Escolha um livro na biblioteca até sexta-feira.',
        'com-008': 'Confira seus dados de contato na secretaria da escola até 30/09.'
      },
      atividades: {
        'atv-001': 'Leia a fábula em casa. Escreva no caderno o que a história ensina. Use as suas palavras.',
        'atv-002': 'Faça os 10 exercícios de frações. Em cada um, mostre como você pensou.',
        'atv-003': 'Olhe o céu no fim da tarde, por 5 dias. Desenhe ou escreva o que você viu.',
        'atv-004': 'Monte uma linha do tempo com 5 fatos da história da escola. Use o texto lido em aula.',
        'atv-005': 'Faça a legenda do mapa que você recebeu. Use os símbolos combinados em aula.',
        'atv-006': 'Faça um desenho com papel usando 4 formas geométricas diferentes.'
      }
    };
    Object.keys(simples).forEach(function (tabela) {
      Object.keys(simples[tabela]).forEach(function (id) { var l = ctx.get(tabela, id); if (l) { l.texto_simples = simples[tabela][id]; } });
    });

    /* ---- Preferências de notificação e avisos iniciais das personas novas ---- */
    ['atividade', 'comunicado', 'mensagem', 'evento', 'documento', 'academy', 'frequencia'].forEach(function (tipo, i) {
      add('preferencias_notificacao', { id: 'pref-r2-' + pad(i + 1, 2), responsavel_id: 'resp-002', tipo: tipo, ativo: tipo !== 'academy' });
    });
    [['responsavel', 'resp-002', 'comunicado', 'Mostra de projetos da escola: confirme a presença', 'comunicados', 'com-001', '2026-09-10T17:31', false],
     ['responsavel', 'resp-002', 'atividade', 'Nova atividade de Matemática: Lista de frações', 'atividades', 'atv-002', '2026-09-09T07:56', true],
     ['responsavel', 'resp-002', 'evento', 'Passeio à praça ao lado da escola nesta semana', 'eventos', 'evt-inc-01', '2026-09-11T12:00', false],
     ['estudante', 'est-002', 'atividade', 'Nova atividade de Matemática: Lista de frações', 'atividades', 'atv-002', '2026-09-09T07:56', false],
     ['estudante', 'est-002', 'comunicado', 'Semana da leitura: escolha seu livro', 'comunicados', 'com-007', '2026-09-11T10:31', false]].forEach(function (n, i) {
      add('notificacoes', { id: 'ntf-inc-' + pad(i + 1, 2), destinatario_tipo: n[0], destinatario_id: n[1], tipo: n[2], titulo: n[3], ref_tabela: n[4], ref_id: n[5], criada_em: n[6], lida: n[7] });
    });
  });
})(window.BFCO);
