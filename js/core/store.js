/* js/core/store.js — estado de interface, separado dos dados (PLANO §1.6).
   Em memória; só a preferência de sidebar fixada vai ao localStorage ('bfco_sidebar_pinned_v1', DS §5.6.1 i).
   store.set emite 'store:mudou'; store.reset volta aos padrões (exceto sidebar fixada). */
(function (BFCO) {
  'use strict';
  var CHAVE_SIDEBAR = 'bfco_sidebar_pinned_v1';

  var PADROES = {
    perfil: null,                    // secretaria · gestao · professor · familia · estudante (null = ainda não escolhido)
    escolaId: 'hz',                  // contexto da Gestão escolar
    turmaId: 'hz-5a',                // turma do Professor
    estudanteFamiliaId: 'est-001',   // estudante selecionado pela Família
    personaEstudante: 'est-001',     // est-001 (Kids) · est-002 (Kids, persona de inclusão) · est-em-01 (Future)
    personaFamilia: 'resp-001',      // resp-001 · resp-002 (persona de inclusão, E11a): qual responsável o perfil Família representa
    layoutMobile: 'celular',         // celular · web
    marca: 'bfco',                   // bfco · rede
    passoApresentacao: 1             // 1 ao total de passos (BFCO.apresentacao.TOTAL)
  };
  var VALORES = {
    perfil: [null, 'secretaria', 'gestao', 'professor', 'familia', 'estudante'],
    layoutMobile: ['celular', 'web'],
    marca: ['bfco', 'rede'],
    personaEstudante: ['est-001', 'est-002', 'est-em-01'],
    personaFamilia: ['resp-001', 'resp-002'],
    estudanteFamiliaId: ['est-001', 'est-002', 'est-em-01']
  };

  var ESTUDANTE_DA_FAMILIA = { 'resp-001': 'est-001', 'resp-002': 'est-002' };   // estudante que abre com cada persona da Família

  var estado = {};
  var sidebarFixada = false;

  function lerSidebar() {
    try { return window.localStorage.getItem(CHAVE_SIDEBAR) === '1'; } catch (e) { return false; }
  }
  function gravarSidebar(v) {
    try { if (v) { window.localStorage.setItem(CHAVE_SIDEBAR, '1'); } else { window.localStorage.removeItem(CHAVE_SIDEBAR); } } catch (e) { /* sem armazenamento: segue só em memória */ }
  }

  function init() {
    Object.keys(PADROES).forEach(function (k) { estado[k] = PADROES[k]; });
    sidebarFixada = lerSidebar();
    aplicarMarca();
    return estado;
  }
  function get(chave) { return chave === undefined ? Object.assign({}, estado) : estado[chave]; }
  function set(chave, valor) {
    if (!(chave in PADROES)) { throw new Error('store: chave desconhecida "' + chave + '"'); }
    if (VALORES[chave] && VALORES[chave].indexOf(valor) < 0) { throw new Error('store: valor inválido para "' + chave + '": ' + valor); }
    var anterior = estado[chave];
    if (anterior === valor) { return false; }
    estado[chave] = valor;
    if (chave === 'marca') { aplicarMarca(); }
    // Persona da Família (E11a): o estudante selecionado tem de ser um dos vinculados a ela; nunca o de outra família
    if (chave === 'personaFamilia') { estado.estudanteFamiliaId = ESTUDANTE_DA_FAMILIA[valor] || PADROES.estudanteFamiliaId; }
    BFCO.bus.emit('store:mudou', { chave: chave, valor: valor, anterior: anterior });
    return true;
  }
  function reset() {
    var mudou = [];
    Object.keys(PADROES).forEach(function (k) { if (estado[k] !== PADROES[k]) { mudou.push(k); } estado[k] = PADROES[k]; });
    aplicarMarca();
    BFCO.bus.emit('store:reiniciado', { chaves: mudou });
    return mudou;
  }
  function aplicarMarca() {
    var html = document.documentElement;
    if (estado.marca === 'rede') { html.setAttribute('data-marca', 'rede'); } else { html.removeAttribute('data-marca'); }
  }
  function getSidebarFixada() { return sidebarFixada; }
  function setSidebarFixada(v) {
    sidebarFixada = !!v;
    gravarSidebar(sidebarFixada);
    BFCO.bus.emit('store:mudou', { chave: 'sidebarFixada', valor: sidebarFixada });
  }
  // Lê o estado como se os valores fossem outros, só enquanto fn roda: sem evento e sem efeito depois. Serve às prévias
  // da apresentação (E8), que montam a tela real de um perfil sem trocar o perfil em uso.
  function simular(valores, fn) {
    var antes = {};
    // prévias da apresentação foram desenhadas com o Responsável 01: sem pedido explícito, é ele que aparece
    if (valores && valores.perfil === 'familia' && !('personaFamilia' in valores)) {
      valores = Object.assign({ personaFamilia: PADROES.personaFamilia }, estado.personaFamilia !== PADROES.personaFamilia ? { estudanteFamiliaId: PADROES.estudanteFamiliaId } : null, valores);
    }
    Object.keys(valores || {}).forEach(function (k) { if (k in PADROES) { antes[k] = estado[k]; estado[k] = valores[k]; } });
    try { return fn(); } finally { Object.keys(antes).forEach(function (k) { estado[k] = antes[k]; }); }
  }
  function padroes() { return Object.assign({}, PADROES); }

  BFCO.store = {
    init: init, get: get, set: set, reset: reset, padroes: padroes, simular: simular,
    getSidebarFixada: getSidebarFixada, setSidebarFixada: setSidebarFixada, CHAVE_SIDEBAR: CHAVE_SIDEBAR
  };
  BFCO.core.store = BFCO.store;
})(window.BFCO);
