/* js/db/seed-pessoas.js — geradores determinísticos (PLANO §5.3, §5.4; MD §3.2): estudantes, matrículas,
   responsáveis, vínculos, personas da demonstração e preferências de notificação do Responsável 01.
   Pseudônimos numerados; nenhum contato, documento ou foto. "Estudante 01" a "Estudante 24" no 5º ano A;
   os demais de 25 a 428 na ordem 5ºB, 1ºA, 1ºB … 9ºB. Responsável 01 tem 2 vínculos (Estudante 01 e Estudante EM 01). */
(function (BFCO) {
  'use strict';
  BFCO.db.seeds = BFCO.db.seeds || [];
  BFCO.db.seeds.push(function (t, ctx) {
    var add = ctx.add, rnd = ctx.rnd, pad = ctx.pad;
    var alunosPorTurma = ctx.alunosPorTurma;
    var ordem = ['hz-5a', 'hz-5b'].concat(ctx.ordemTurmasHorizonte.filter(function (id) { return id !== 'hz-5a' && id !== 'hz-5b'; }));
    var parentescos = ['mae', 'mae', 'mae', 'pai', 'pai', 'responsavel_legal'];

    function nascimento(idadeRef) {
      // idade de referência da série no ano letivo: nascidos entre 1º/jan e 31/dez de (2026 - idade)
      var ano = 2026 - idadeRef;
      var mes = rnd.inteiro(1, 12), dia = rnd.inteiro(1, 28);
      return ano + '-' + pad(mes, 2) + '-' + pad(dia, 2);   // quem ainda não fez aniversário tem idade ref - 1, o que é natural
    }

    var n = 0;
    ordem.forEach(function (turmaId) {
      var turma = ctx.get('turmas', turmaId);
      var serie = ctx.get('series', turma.serie_id);
      var qtd = alunosPorTurma[turmaId.slice(3)];
      for (var i = 0; i < qtd; i++) {
        n++;
        var estId = 'est-' + pad(n, 3), respId = 'resp-' + pad(n, 3);
        add('estudantes', {
          id: estId, nome: 'Estudante ' + pad(n, 2), data_nascimento: nascimento(serie.idade_referencia),
          codigo_matricula: 'HZ-2026-' + pad(n, 4), necessita_apoio: rnd.chance(0.04),
          rota_id: n === 1 ? 'rota-01' : null   // E9b: só o Estudante 01 tem rota nominal na demonstração (F10); os demais ficam no número agregado da rota
        });
        add('matriculas', { id: 'mat-' + pad(n, 3), estudante_id: estId, turma_id: turmaId, ano_letivo_id: 'al-2026', situacao: 'ativa', data: '2026-02-02' });
        add('responsaveis', { id: respId, nome: 'Responsável ' + pad(n, 2), prefere_canal: rnd.chance(0.82) ? 'app' : 'atendimento_escola' });
        add('vinculos', {
          id: 'vin-' + pad(n, 3), responsavel_id: respId, estudante_id: estId, parentesco: rnd.escolher(parentescos),
          autorizado: true, pode_ver_academy: n === 1 ? true : rnd.chance(0.7)
        });
      }
    });

    // Estudante do ensino médio (E. M. Mirante), 16 anos, linha Future; vinculado ao Responsável 01
    add('estudantes', { id: 'est-em-01', nome: 'Estudante EM 01', data_nascimento: '2010-05-18', codigo_matricula: 'MR-2026-0117', necessita_apoio: false, rota_id: null });
    add('matriculas', { id: 'mat-em-01', estudante_id: 'est-em-01', turma_id: 'mr-em2a', ano_letivo_id: 'al-2026', situacao: 'ativa', data: '2026-02-02' });
    add('vinculos', { id: 'vin-em-01', responsavel_id: 'resp-001', estudante_id: 'est-em-01', parentesco: 'mae', autorizado: true, pode_ver_academy: true });

    // Personas da demonstração (só para a troca de perfil; não representam permissão do produto)
    add('usuarios_demo', { id: 'ud-secretaria', perfil: 'secretaria', rotulo: 'Gestão da rede 01', ref_tabela: 'profissionais', ref_id: 'prof-rede-01', escola_id: null, iniciais: 'GR' });
    add('usuarios_demo', { id: 'ud-gestao', perfil: 'gestao', rotulo: 'Direção 01', ref_tabela: 'profissionais', ref_id: 'prof-dir-01', escola_id: 'hz', iniciais: 'D1' });
    add('usuarios_demo', { id: 'ud-professor', perfil: 'professor', rotulo: 'Professor(a) 01', ref_tabela: 'profissionais', ref_id: 'prof-01', escola_id: 'hz', iniciais: 'P1' });
    add('usuarios_demo', { id: 'ud-familia', perfil: 'familia', rotulo: 'Responsável 01', ref_tabela: 'responsaveis', ref_id: 'resp-001', escola_id: 'hz', iniciais: 'R1' });
    add('usuarios_demo', { id: 'ud-estudante-kids', perfil: 'estudante', rotulo: 'Estudante 01', ref_tabela: 'estudantes', ref_id: 'est-001', escola_id: 'hz', iniciais: 'E1' });
    add('usuarios_demo', { id: 'ud-estudante-future', perfil: 'estudante', rotulo: 'Estudante EM 01', ref_tabela: 'estudantes', ref_id: 'est-em-01', escola_id: 'mr', iniciais: 'EM' });

    // Preferências de notificação do Responsável 01
    ['atividade', 'comunicado', 'mensagem', 'evento', 'documento', 'academy', 'frequencia'].forEach(function (tipo, i) {
      add('preferencias_notificacao', { id: 'pref-' + pad(i + 1, 2), responsavel_id: 'resp-001', tipo: tipo, ativo: tipo !== 'frequencia' });
    });
  });
})(window.BFCO);
