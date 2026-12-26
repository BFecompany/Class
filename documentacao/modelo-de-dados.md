# BF&CO. Class — Modelo de dados do protótipo

**Versão:** 1.0 · 19/12/2026 · par do `documentacao/PLANO.md`
**Status:** proposta para o protótipo de demonstração. Não há banco, backend nem API.

## 1. O que este documento é

O protótipo guarda os dados fictícios em JavaScript, organizados como **tabelas normalizadas** com chave primária (`id`) e chaves estrangeiras (`*_id`). As telas não leem objetos soltos: consultam as tabelas por funções (`BFCO.db.select('atividades', { turma_id: 'hz-5a' })`) e por consultas nomeadas (`BFCO.q.agendaFamilia(...)`). Assim o protótipo já desenha o modelo de dados de um produto futuro, que poderia virar SQL sem mudar o desenho.

Regras do modelo:

- Todos os nomes de pessoas são pseudônimos numerados ("Estudante 01", "Responsável 01", "Professor(a) 01"). Nenhum CPF, RG, telefone, endereço, e-mail ou foto real. Campos que existiriam no produto real (documento, contato) aparecem só como **rótulo de exemplo** ("Documento fictício nº 0001") ou não aparecem.
- Datas em texto ISO: `date` = `AAAA-MM-DD`; `datetime` = `AAAA-MM-DDTHH:MM` (horário local, sem fuso).
- `enum(...)` lista os valores aceitos; o rótulo em português de cada valor fica em `js/core/textos.js`, não na tabela.
- Indicadores de rede e de escola que não têm registro individual no protótipo ficam em **tabelas de agregado** (`indicadores_*`, `academy_indicadores`, `contas_responsaveis`). Nunca são recalculados a partir de linhas parciais, para não gerar números que se contradizem.
- Tabelas marcadas **(gerado)** são preenchidas por função determinística (semente fixa); **(à mão)** são escritas no seed; **(runtime)** nascem vazias ou pequenas e crescem com as ações da demonstração. "Reiniciar demonstração" volta tudo ao seed.

Tipos usados: `id` (texto, PK), `fk→tabela`, `text`, `int`, `num` (decimal), `bool`, `date`, `datetime`, `enum(...)`, `json` (lista ou objeto simples, só onde a normalização não acrescenta nada à demonstração).

## 2. Diagrama do núcleo

```mermaid
erDiagram
  rede ||--o{ escolas : possui
  escolas ||--o{ turmas : organiza
  anos_letivos ||--o{ periodos : divide
  anos_letivos ||--o{ turmas : vigora
  series ||--o{ turmas : classifica
  turmas ||--o{ matriculas : recebe
  estudantes ||--o{ matriculas : tem
  responsaveis ||--o{ vinculos : autoriza
  estudantes ||--o{ vinculos : tem
  turmas ||--o{ turma_disciplinas : grade
  disciplinas ||--o{ turma_disciplinas : compoe
  profissionais ||--o{ turma_disciplinas : leciona
  turmas ||--o{ aulas : registra
  aulas ||--o{ frequencias : chamada
  estudantes ||--o{ frequencias : presenca
  turmas ||--o{ atividades : publica
  disciplinas ||--o{ atividades : pertence
  atividades ||--o{ entregas : acompanha
  turmas ||--o{ avaliacoes : aplica
  avaliacoes ||--o{ notas : gera
  escolas ||--o{ eventos : agenda
  escolas ||--o{ comunicados : publica
  conversas ||--o{ mensagens : contem
  estudantes ||--o{ academy_matriculas : explora
  academy_cursos ||--o{ academy_modulos : tem
  academy_modulos ||--o{ academy_aulas : tem
  academy_matriculas ||--o{ academy_progresso : registra
  academy_matriculas ||--o| academy_certificados : modelo
```

A Academy só se liga à Class por `estudante_id` (quem explora o curso) e `escola_id` (agregado de rede). **Nenhuma tabela da Academy tem chave para `notas`, `frequencias`, `avaliacoes`, `disciplinas` ou `matriculas`.** Essa ausência é a separação currículo oficial × formação complementar (contexto §2) escrita no modelo.

## 3. Tabelas

### 3.1 Estrutura da rede

| Tabela | Campos | Relações | Origem · volume |
|---|---|---|---|
| `rede` | `id`, `nome` text ("Rede Municipal Exemplo"), `sigla` text ("Rede Exemplo"), `municipio_ficticio` text, `ano_letivo_atual_id` | `ano_letivo_atual_id fk→anos_letivos` | à mão · 1 |
| `escolas` | `id`, `rede_id`, `nome` ("Escola Municipal Horizonte"), `nome_curto` ("E. M. Horizonte"), `etapas` json (ids de `etapas`), `turnos` json (`manha`,`tarde`,`noite`), `salas` int, `capacidade` int, `responsavel_id`, `situacao` enum(`ativa`,`em_implantacao`), `zona` enum(`urbana`,`rural`) | `rede_id fk→rede`, `responsavel_id fk→profissionais` | à mão · 8 |
| `anos_letivos` | `id`, `ano` int, `inicio` date, `fim` date, `situacao` enum(`em_andamento`,`encerrado`) | — | à mão · 1 |
| `periodos` | `id`, `ano_letivo_id`, `nome` ("3º bimestre"), `ordem` int, `inicio` date, `fim` date, `situacao` enum(`fechado`,`em_andamento`,`futuro`) | `fk→anos_letivos` | à mão · 4 |
| `etapas` | `id` (`ei`,`ef_ai`,`ef_af`,`em`), `nome` | — | à mão · 4 |
| `series` | `id` (`1ano`…`9ano`,`em1`…`em3`), `etapa_id`, `nome` ("5º ano"), `idade_referencia` int | `fk→etapas` | à mão · 12 |
| `salas` | `id`, `escola_id`, `nome` ("Sala 5"), `capacidade` int, `tipo` enum(`aula`,`laboratorio`,`biblioteca`,`quadra`,`refeitorio`) | `fk→escolas` | à mão (Horizonte) · ~12 |
| `turmas` | `id` (`hz-5a`), `escola_id`, `ano_letivo_id`, `serie_id`, `nome` ("5º ano A"), `turno`, `sala_id`, `capacidade` int, `regente_id` (anos iniciais) | `fk→escolas`, `fk→anos_letivos`, `fk→series`, `fk→salas`, `regente_id fk→profissionais` | à mão (Horizonte, 18) · demais escolas só em `indicadores_escola` |
| `disciplinas` | `id` (`lp`,`mat`,`cie`,`his`,`geo`,`art`,`edf`,`ing`), `nome` ("Língua Portuguesa"), `area` text | — | à mão · 8 (componentes oficiais já definidos pela rede) |
| `turma_disciplinas` | `id`, `turma_id`, `disciplina_id`, `profissional_id`, `aulas_semana` int | três fk | gerado a partir da grade · ~140 |
| `horarios` | `id`, `turma_id`, `dia_semana` int (1=seg), `ordem` int, `inicio` text ("07:00"), `fim`, `disciplina_id` | `fk→turmas`, `fk→disciplinas` | gerado · 5º A e 5º B completos |

### 3.2 Pessoas e vínculos

| Tabela | Campos | Relações | Origem · volume |
|---|---|---|---|
| `profissionais` | `id`, `nome` ("Professor(a) 01", "Direção 01", "Coordenação 01", "Secretaria escolar 01", "Nutricionista 01"), `funcao` enum(`professor`,`direcao`,`coordenacao`,`secretaria_escolar`,`apoio`,`nutricao`,`gestao_rede`, e na E11b `professor_aee`,`apoio_escolar`), `carga_horaria` int, `vinculo` enum(`efetivo`,`contratado`) | — | à mão (Horizonte e rede) · ~32 |
| `lotacoes` | `id`, `profissional_id`, `escola_id`, `funcao`, `inicio` date | `fk→profissionais`, `fk→escolas` | à mão · ~32 |
| `estudantes` | `id` (`est-001`), `nome` ("Estudante 01"), `data_nascimento` date (derivada da série), `codigo_matricula` text ("HZ-2026-0001", fictício), `necessita_apoio` bool (sem detalhe; acesso restrito), `rota_id` (rota de transporte que o estudante usa; nunca listado por rota) | `rota_id fk→rotas` (E9b) | gerado · 428 (Horizonte) + 31 (amostra da 2ª série EM A da Mirante, `est-em-01` a `est-em-31`, E10, `seed-mirante.js`); `rota_id` só no Estudante 01 (Rota 1) |
| `matriculas` | `id`, `estudante_id`, `turma_id`, `ano_letivo_id`, `situacao` enum(`ativa`,`transferida`,`remanejada`,`concluida`), `data` date | três fk | gerado · 429 |
| `responsaveis` | `id` (`resp-001`), `nome` ("Responsável 01"), `prefere_canal` enum(`app`,`atendimento_escola`) | — | gerado · 428 |
| `vinculos` | `id`, `responsavel_id`, `estudante_id`, `parentesco` enum(`mae`,`pai`,`responsavel_legal`), `autorizado` bool, `pode_ver_academy` bool | `fk→responsaveis`, `fk→estudantes` | gerado · 429 (Responsável 01 tem 2 vínculos) |
| `usuarios_demo` | `id`, `perfil` enum(`secretaria`,`gestao`,`professor`,`familia`,`estudante`), `rotulo` ("Professor(a) 01"), `ref_tabela`, `ref_id`, `escola_id`, `iniciais` | aponta para a pessoa que a persona representa | à mão · 6 |

`usuarios_demo` existe só para a troca de perfil da demonstração. Não representa permissão do produto real.

### 3.3 Rotina pedagógica (currículo oficial)

| Tabela | Campos | Relações | Origem · volume |
|---|---|---|---|
| `aulas` | `id`, `turma_id`, `disciplina_id`, `profissional_id`, `data` date, `ordem` int, `conteudo` text, `observacao` text, `diario_situacao` enum(`pendente`,`salvo`) | três fk | gerado · 5º A e 5º B no 3º bimestre até hoje (~300) |
| `frequencias` | `id`, `aula_id`, `estudante_id`, `situacao` enum(`presente`,`ausente`,`justificada`), `justificativa_id` | `fk→aulas`, `fk→estudantes`, `fk→justificativas` | gerado · ~6.900 (5º A e 5º B); hoje fica `pendente` até o professor salvar |
| `justificativas` | `id`, `estudante_id`, `responsavel_id`, `data` date, `motivo` text, `situacao` enum(`enviada`,`aceita`,`em_analise`) | fk | à mão + runtime |
| `atividades` | `id`, `turma_id`, `disciplina_id`, `profissional_id`, `tipo` enum(`tarefa`,`trabalho`,`projeto`,`leitura`,`material_apoio`), `titulo`, `descricao` text, `publicada_em` datetime, `prazo` date, `situacao` enum(`rascunho`,`agendada`,`publicada`), `anexo_ficticio` text (nome de arquivo inventado, sem arquivo real), `visivel_familia` bool, `visivel_estudante` bool | três fk | à mão · 8 + runtime |
| `entregas` | `id`, `atividade_id`, `estudante_id`, `situacao` enum(`pendente`,`entregue`,`em_revisao`,`devolvida`,`atrasada`), `devolutiva` text, `atualizada_em` datetime | fk | gerado para atividades do 5º A + runtime |
| `avaliacoes` | `id`, `turma_id`, `disciplina_id`, `periodo_id`, `titulo`, `data` date, `peso` num, `publicada_familia` bool | três fk | à mão · ~20 |
| `notas` | `id`, `avaliacao_id`, `estudante_id`, `valor` num (0–10), `devolutiva` text | fk | gerado · 5º A |
| `materiais` | `id`, `turma_id`, `disciplina_id`, `titulo`, `tipo` enum(`texto`,`pdf`,`video`,`link`), `descricao`, `publicado_em` date | fk | à mão · ~8 (sem link externo real) |
| `registros_pedagogicos` | `id`, `estudante_id`, `autor_id`, `tipo` enum(`observacao`,`encaminhamento`,`apoio`), `texto`, `data`, `restrito` bool | fk | à mão · ~4 (genéricos, sem dado sensível) |
| `portfolio_itens` | `id`, `estudante_id`, `titulo`, `origem` enum(`atividade`,`academy`), `ref_id`, `data` | fk | à mão · ~4 |

### 3.4 Agenda e comunicação

| Tabela | Campos | Relações | Origem · volume |
|---|---|---|---|
| `eventos` | `id`, `escopo` enum(`rede`,`escola`,`turma`), `escola_id`, `turma_id`, `tipo` enum(`reuniao`,`prova`,`entrega`,`evento`,`atendimento`,`feriado`,`conselho`), `titulo`, `descricao`, `inicio` datetime, `fim` datetime, `local` text, `publico` enum(`equipe`,`familias`,`estudantes`,`todos`), `atividade_id` | `escola_id fk`, `turma_id fk`, `atividade_id fk→atividades` | à mão · ~20 + runtime (atividade publicada cria o evento de prazo) |
| `comunicados` | `id`, `escopo` enum(`rede`,`escola`,`turma`), `escola_id`, `turma_id`, `publico` enum(`familias`,`equipe`,`estudantes`,`todos`), `categoria` enum(`aviso`,`evento`,`servico`,`pedagogico`), `titulo`, `corpo`, `publicado_em` datetime, `agendado_para` datetime, `requer_confirmacao` bool, `autor_id` | fk | à mão · ~8 + runtime |
| `leituras_comunicado` | `id`, `comunicado_id`, `responsavel_id`, `lido_em` datetime, `confirmado` bool | fk | gerado (contagem) + runtime |
| `conversas` | `id`, `canal` enum(`professor`,`coordenacao`,`secretaria_escolar`,`estudante_professor`), `escola_id`, `turma_id`, `estudante_id` (contexto), `responsavel_id`, `profissional_id`, `assunto`, `situacao` enum(`aberta`,`respondida`,`encerrada`) | fk | à mão · ~6 |
| `mensagens` | `id`, `conversa_id`, `autor_tipo` enum(`responsavel`,`profissional`,`estudante`,`sistema`), `autor_id`, `texto`, `enviada_em` datetime, `simulada` bool | `fk→conversas` | à mão · ~20 + runtime |
| `reunioes` | `id`, `escola_id`, `responsavel_id`, `profissional_id`, `estudante_id`, `inicio` datetime, `situacao` enum(`solicitada`,`confirmada`,`realizada`,`cancelada`) | fk | à mão · 3 + runtime |
| `notificacoes` | `id`, `destinatario_tipo` enum(`usuario_demo`,`responsavel`,`estudante`,`profissional`), `destinatario_id`, `tipo` enum(`atividade`,`comunicado`,`mensagem`,`evento`,`documento`,`academy`,`frequencia`), `titulo`, `ref_tabela`, `ref_id`, `criada_em` datetime, `lida` bool | polimórfica por `ref_tabela/ref_id` | à mão · ~15 + runtime |
| `galeria_albuns` | `id`, `escola_id`, `evento_id`, `titulo`, `publico` enum(`turma`,`escola`), `turma_id`, `fotos_qtd` int, `situacao` enum(`em_moderacao`,`publicado`,`arquivado`) | fk | à mão · 3 (sem fotos: blocos neutros com legenda "imagem ilustrativa") |
| `autorizacoes` | `id`, `evento_id`, `estudante_id`, `responsavel_id`, `situacao` enum(`pendente`,`autorizada`,`nao_autorizada`), `respondida_em` | fk | à mão + runtime |
| `solicitacoes_documentos` | `id`, `escola_id`, `estudante_id`, `responsavel_id`, `tipo` enum(`declaracao_matricula`,`declaracao_frequencia`,`historico`,`transferencia`), `situacao` enum(`recebida`,`em_analise`,`pronta`,`pendente_documento`), `aberta_em`, `atualizada_em` | fk | à mão · ~8 + runtime (nada é emitido) |
| `preferencias_notificacao` | `id`, `responsavel_id`, `tipo`, `ativo` bool | fk | gerado para Responsável 01 + runtime |

### 3.5 Operações escolares

| Tabela | Campos | Relações | Origem · volume |
|---|---|---|---|
| `cardapios` | `id`, `escola_id`, `data` date, `refeicao` enum(`lanche`,`almoco`), `itens` text, `situacao` enum(`planejado`,`revisao`,`publicado`), `responsavel_id` | fk | à mão · 2 semanas da Horizonte |
| `execucao_merenda` | `id`, `escola_id`, `data`, `refeicoes_servidas` int, `sobras_kg` num | fk | gerado · dias letivos de dez/2026 |
| `estoque_itens` | `id`, `escola_id`, `item`, `quantidade` num, `unidade`, `minimo` num | fk | à mão · ~8 |
| `restricoes_alimentares` | `id`, `estudante_id`, `tipo` text genérico ("restrição registrada"), `acesso` enum(`restrito`) | fk | à mão · 3 (sem diagnóstico) |
| `rotas` | `id`, `escola_id`, `nome` ("Rota 2 · Zona rural norte"), `turno`, `pontos_referencia` json (texto de referência: "Praça central", nunca coordenada), `saida` text, `chegada` text, `estudantes_atendidos` int, `situacao` enum(`normal`,`alterada`,`suspensa`) | fk | à mão · 3 |
| `avisos_transporte` | `id`, `rota_id`, `data`, `texto`, `publicado_para` enum(`familias_da_rota`) | fk | à mão · 2 + runtime |
| `chamados` | `id`, `escola_id`, `categoria` enum(`eletrica`,`hidraulica`,`mobiliario`,`informatica`,`limpeza`), `titulo`, `descricao`, `prioridade` enum(`baixa`,`media`,`alta`), `responsavel_id`, `aberto_em`, `prazo` date, `situacao` enum(`aberto`,`em_atendimento`,`concluido`,`bloqueado`) | fk | à mão · ~8 + runtime |
| `chamados_historico` | `id`, `chamado_id`, `em` datetime, `texto`, `situacao` | fk | à mão + runtime |
| `patrimonio_itens` | `id`, `escola_id`, `categoria`, `item`, `quantidade`, `situacao` enum(`disponivel`,`em_uso`,`manutencao`) | fk | à mão · ~10 |
| `biblioteca_itens` | `id`, `escola_id`, `titulo` (títulos genéricos inventados), `tipo` enum(`livro`,`digital`), `disponivel` bool | fk | à mão · ~10 |
| `reservas_espacos` | `id`, `sala_id`, `data`, `inicio`, `fim`, `finalidade`, `profissional_id` | fk | à mão · ~4 |

### 3.6 Gestão da rede e indicadores (agregados)

| Tabela | Campos | Relações | Origem · volume |
|---|---|---|---|
| `indicadores_escola` | `escola_id`, `estudantes` int, `turmas` int, `professores` int, `capacidade` int, `frequencia_periodo` num (%), `diarios_em_dia_pct` num | PK = `escola_id` | à mão · 8 (somas batem com o contexto §13.1) |
| `indicadores_escola_mensal` | `id`, `escola_id`, `mes` text (`2026-02`…`2026-09`, até o mês de hoje), `frequencia` num, `registros_aula` int | fk | gerado em torno do valor do período · 8 × 8 |
| `estudantes_por_etapa` | `id`, `escola_id`, `etapa_id`, `turno`, `estudantes` int | fk | à mão · somas por escola = `indicadores_escola.estudantes` |
| `contas_responsaveis` | `escola_id`, `vinculadas` int, `acessaram_periodo` int | fk | à mão · somas 2.860 e 2.031 |
| `movimentacoes` | `id`, `tipo` enum(`matricula`,`transferencia`,`remanejamento`), `escola_origem_id`, `escola_destino_id`, `data`, `situacao` enum(`concluida`,`a_revisar`) | fk | à mão · 20 (12 matrículas, 5 transferências, 3 a revisar) |
| `planos_acao` | `id`, `escopo` enum(`rede`,`escola`), `escola_id`, `titulo`, `motivo` text (sinal para análise humana), `responsavel_id`, `prazo` date, `situacao` enum(`no_prazo`,`atencao`,`concluido`) | fk | à mão · 6 + runtime |
| `planos_acao_etapas` | `id`, `plano_id`, `ordem`, `texto`, `feito` bool | fk | à mão + runtime |
| `pendencias_escola` | `id`, `escola_id`, `tipo` enum(`documentos`,`justificativas`,`diarios`,`solicitacoes`), `quantidade` int | fk | à mão (Horizonte: 6, 3, 2…) — na Horizonte, `diarios` é calculado de `aulas` |

### 3.7 BF&CO. Academy (formação complementar)

| Tabela | Campos | Relações | Origem · volume |
|---|---|---|---|
| `academy_linhas` | `id` (`kids`,`junior`,`future`,`professional`), `nome` ("Academy Kids"), `faixa` text ("6–10 anos"), `idade_min` int, `idade_max` int, `oferta_escolar` bool (`professional` = false) | — | à mão · 4 |
| `academy_cursos` | `id`, `linha_id`, `titulo`, `tema`, `nivel` enum(`introdutorio`), `carga_horaria_ilustrativa` int (h), `resumo`, `objetivos` json, `criterios_conclusao` json, `certificavel` bool, `ilustrativo` bool (sempre true) | `fk→academy_linhas` | à mão · ~12 |
| `academy_modulos` | `id`, `curso_id`, `ordem`, `titulo` | fk | à mão · 2–4 por curso |
| `academy_aulas` | `id`, `modulo_id`, `ordem`, `titulo`, `tipo` enum(`video_ilustrativo`,`texto`,`exercicio`,`projeto`), `duracao_min` int, `conteudo` json (blocos de texto e uma questão simples escritos para o demo) | fk | à mão · conteúdo completo só em "Princípios de tecnologia" (id `acd-fundtec`) e em um curso Kids |
| `academy_matriculas` | `id`, `estudante_id`, `curso_id`, `iniciada_em`, `concluida_em` | `fk→estudantes`, `fk→academy_cursos` | à mão · 4 |
| `academy_progresso` | `id`, `matricula_id`, `aula_id`, `concluida_em` datetime | fk | à mão + runtime |
| `academy_certificados` | `id`, `matricula_id`, `codigo_exemplo` text ("EXEMPLO-0000"), `gerado_em` datetime, `modelo_ilustrativo` bool (sempre true) | fk | à mão · 1 + runtime |
| `academy_indicadores` | `id`, `escola_id`, `linha_id`, `estudantes_ativos` int, `conclusoes` int, `horas` int | fk | à mão · somas 640 / 286 / 4.820 |
| `academy_temas_uso` | `id`, `tema`, `inscricoes` int | — | à mão · ~6 |

Progresso de curso não é guardado: é sempre `aulas concluídas ÷ aulas do curso`, calculado por `BFCO.q.progressoCurso(matriculaId)`. "Certificado" é só um **modelo ilustrativo**: a linha em `academy_certificados` diz que o modelo pode ser mostrado, nunca que houve emissão.

### 3.8 Configuração da demonstração

| Tabela | Campos | Origem |
|---|---|---|
| `marcas` | `id` (`bfco`,`rede`), `nome_produto`, `nome_curto`, `simbolo` enum(`bfco`,`rede`), `tema` (nome do bloco de tokens em CSS) | à mão · 2 |
| `parametros_rede` | `id`, `chave`, `valor`, `descricao` (ex.: "Frequência mínima de referência: 75%, a validar") | à mão · ~6 |
| `perfis_acesso` | `id`, `nome`, `descricao`, `escopo` | à mão · 5 (tela-resumo, sem efeito) |

### 3.9 Inclusão e acessibilidade (CTX §22; E11a/E11b)

Nenhuma tabela guarda diagnóstico, CID, laudo ou nome de condição: só preferências, apoios práticos e o plano pedagógico (CTX §22.4).

| Tabela | Campos | Relações | Origem · volume |
|---|---|---|---|
| `preferencias_acessibilidade` | `id`, `pessoa_tipo` enum(`responsavel`,`estudante`,`profissional`), `pessoa_id`, `modo_calmo` bool, `texto_ampliado` bool, `alto_contraste` bool, `linguagem_simples` bool, `libras` bool, `ouvir` bool | `pessoa_id` conforme o tipo | à mão · Estudante 02, Responsável 02 e uma linha por persona da demonstração + runtime (E11a) |
| `mudancas_rotina` | `id`, `turma_id`, `data` date, `tipo` enum(`horario`,`passeio`,`substituicao`,`evento`), `texto` (curto), `icone`; conforme o tipo: `troca` [ordem, ordem] (horario), `ordens` [ordem…] (substituicao), `inicio`, `fim`, `rotulo` (passeio). A rotina visual aplica esses campos para a sequência de pictogramas dizer o mesmo que o aviso | `fk→turmas` | à mão · 3 do 5º A (E11a) |
| `cartoes_comunicacao` | `id`, `ordem`, `rotulo` ("Quero água"), `icone` | — | à mão · 12 genéricos (E11a) |
| `apoios_estudante` | `id`, `estudante_id`, `categoria` enum(`comunicacao`,`rotina`,`sensorial`,`leitura`,`visao`,`audicao`,`mobilidade`,`atencao`,`altas_habilidades`), `orientacao` text (prática, nunca diagnóstico) | `fk→estudantes` | à mão · ~4 da Estudante 02 (E11b) |
| `peis` | `id`, `estudante_id`, `periodo_id`, `profissional_aee_id`, `situacao` enum(`em_elaboracao`,`vigente`,`em_revisao`), `revisao_em` date, `familia_participou` bool | `fk→estudantes`, `fk→periodos`, `fk→profissionais` | à mão · 1 completo (Estudante 02) + 1 por estudante com `necessita_apoio` sem detalhe (E11b) |
| `pei_metas` | `id`, `pei_id`, `area` enum(`comunicacao`,`autonomia`,`leitura_escrita`,`matematica`,`interacao`,`motor`), `descricao`, `descricao_simples` (para a família), `situacao` enum(`iniciada`,`em_progresso`,`alcancada`) | `fk→peis` | à mão · 3 (E11b) |
| `pei_registros` | `id`, `meta_id`, `autor_id`, `data` date, `texto`, `evolucao` enum(`avancou`,`manteve`,`precisa_apoio`) | `fk→pei_metas`, `fk→profissionais` | à mão · ~8 + runtime (E11b) |
| `atendimentos_aee` | `id`, `estudante_id`, `profissional_id`, `sala_id`, `dia_semana` int, `inicio`, `fim` | fk | à mão · 2 da Estudante 02 (E11b) |
| `adaptacoes` | `id`, `ref_tabela` enum(`atividades`,`avaliacoes`), `ref_id`, `estudante_id`, `tipos` json (`tempo_extra`,`enunciado_audio`,`pictogramas`,`fonte_ampliada`,`versao_simplificada`,`ledor`,`interprete_libras`), `texto_adaptado` | `fk→estudantes`; `ref_id` conforme `ref_tabela` | runtime (o professor cria na demonstração) (E11b) |
| `diario_casa_escola` | `id`, `estudante_id`, `data` date, `autor_tipo` enum(`familia`,`escola`), `autor_id`, `sono` enum(`bem`,`regular`,`mal`), `alimentacao` enum(`bem`,`regular`,`mal`), `dia` enum(`tranquilo`,`agitado`,`dificil`), `texto` (curto) | `fk→estudantes` | à mão · ~6 + runtime (E11b) |
| `indicadores_inclusao_escola` | `id`, `escola_id`, `estudantes_plano_apoio` int, `por_tipo_apoio` json, `salas_recursos` int, `profissionais_apoio` int, `interpretes_libras` int, `vagas_transporte_adaptado` int, `acessibilidade` json (`rampa`,`banheiro_adaptado`,`piso_tatil`,`sinalizacao` → `tem`/`falta`) | `fk→escolas` | à mão · 8 (Horizonte bate com os dados; E11b) |

Campos novos em tabelas existentes: `comunicados.texto_simples` e `atividades.texto_simples` (E11a); `profissionais.funcao` ganha `professor_aee` e `apoio_escolar`; `salas` ganha `hz-srm` (E11b). Consultas novas sugeridas: `q.rotinaDoDia(estudanteId, data)`, `q.peiDoEstudante(estudanteId)`, `q.apoiosDaTurma(turmaId)` (só para o professor da turma), `q.inclusaoRede()` (agregados).

## 4. Consultas nomeadas (`js/db/consultas.js`)

Toda tela usa estas funções em vez de montar filtros próprios quando o número aparece em mais de uma tela. Assim o mesmo valor é o mesmo em todo lugar.

| Função | Retorna | Usada em |
|---|---|---|
| `q.totaisRede()` | escolas, estudantes, turmas, professores, contas vinculadas e que acessaram, frequência ponderada | Secretaria, apresentação passo 10 |
| `q.indicadoresEscola(escolaId)` | linha de `indicadores_escola` + pendências | Gestão, Secretaria (detalhe) |
| `q.frequenciaEstudante(estudanteId, periodoId)` | % e contagens (presenças, ausências, justificadas) | Família, Estudante, Gestão (detalhe do aluno) |
| `q.frequenciaTurma(turmaId, periodoId)` | % da turma | Professor, Gestão |
| `q.diarioDoDia(turmaId, data)` | aulas do dia e a chamada (ou a sugestão "presente" para salvar) | Professor |
| `q.agendaTurma(turmaId, de, ate)` | eventos + prazos de atividades publicadas | Professor, Família, Estudante |
| `q.agendaFamilia(responsavelId, estudanteId, de, ate)` | `agendaTurma` do estudante + eventos da escola com público família + reuniões | Família |
| `q.atividadesEstudante(estudanteId)` | atividades publicadas visíveis ao estudante, com a entrega dele | Estudante, Família |
| `q.boletim(estudanteId)` | notas publicadas por disciplina e período | Família, Estudante |
| `q.notificacoes(usuarioDemoId)` | lista e contagem de não lidas | sino de todos os perfis |
| `q.cardapioSemana(escolaId, dataRef)` | 5 dias com situação | Gestão, Família |
| `q.progressoCurso(matriculaId)` | % e próxima aula | Academy, Família (se autorizado), Estudante |
| `q.academyRede(filtros)` | ativos, conclusões, horas por linha e escola, sempre separados | Secretaria, apresentação |

## 5. Do protótipo ao SQL

Cada tabela acima vira uma tabela relacional com os mesmos nomes; `json` vira tabela filha ou coluna `jsonb` conforme o banco escolhido; `enum` vira `CHECK` ou tabela de domínio. O que **não** é transportável sem desenho novo: autenticação, permissões por perfil (no protótipo a troca de perfil é livre), trilha de auditoria, retenção e criptografia de dados de menores. Esses itens são requisitos do produto futuro (contexto §18), não do protótipo.
