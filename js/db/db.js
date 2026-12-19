/* js/db/db.js — motor de dados em memória (PLANO §1.2, §1.5; MD §1).
   Tabelas normalizadas em JS, sem banco, sem SQL gerado. O seed é montado uma vez por construirSeed()
   (determinístico: BFCO.aleatorio com semente fixa) e congelado; reset() copia o seed para as tabelas vivas.
   API: select(tabela, filtro, opcoes) · get(tabela, id) · insert(tabela, linha) · update(tabela, id, patch) ·
        remove(tabela, id) · count(tabela, filtro) · snapshot() · reset() · somaVerificacao()
   Toda escrita emite bus.emit('db:mudou', { tabela, op, id }). db.lote(fn) agrupa várias escritas (ex.: publicar uma
   atividade = 1 atividade + 1 evento + N entregas + N notificações) e emite um único 'db:mudou' por tabela ao final. */
(function (BFCO) {
  'use strict';
  var esquema = BFCO.db.esquema;
  var seeds = BFCO.db.seeds || [];        // cada seed-*.js faz BFCO.db.seeds.push(function (t, ctx) {...})
  BFCO.db.seeds = seeds;

  var seed = null;        // tabelas do seed (congeladas)
  var somaSeed = '';      // soma de verificação do seed (determinismo)
  var vivas = {};         // tabelas em uso
  var indices = {};       // tabela → { id → linha }
  var contadores = {};    // ids gerados em runtime
  var emLote = 0, pendentesLote = {};   // db.lote(): agrupa eventos por tabela

  function emitir(info) {
    if (emLote) {
      var p = pendentesLote[info.tabela] || (pendentesLote[info.tabela] = { tabela: info.tabela, op: 'lote', ids: [] });
      p.ids.push(info.id);
      return;
    }
    BFCO.bus.emit('db:mudou', info);
  }
  function lote(fn) {
    emLote++;
    var r;
    try { r = fn(); }
    finally {
      emLote--;
      if (!emLote) {
        var p = pendentesLote; pendentesLote = {};
        Object.keys(p).forEach(function (k) { BFCO.bus.emit('db:mudou', p[k]); });
      }
    }
    return r;
  }

  function tabelasVazias() {
    var t = {};
    esquema.nomes.forEach(function (n) { t[n] = []; });
    return t;
  }
  function clonar(obj) {
    if (typeof window.structuredClone === 'function') { try { return window.structuredClone(obj); } catch (e) { /* segue */ } }
    return JSON.parse(JSON.stringify(obj));
  }
  function congelar(obj) {
    // congela só o primeiro nível das tabelas e cada linha (suficiente para impedir escrita acidental no seed)
    Object.keys(obj).forEach(function (n) { obj[n].forEach(function (l) { Object.freeze(l); }); Object.freeze(obj[n]); });
    return Object.freeze(obj);
  }
  // FNV-1a de 32 bits sobre o JSON do seed: duas construções iguais → mesma soma
  function fnv1a(texto) {
    var h = 0x811c9dc5;
    for (var i = 0; i < texto.length; i++) { h ^= texto.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return ('00000000' + h.toString(16)).slice(-8);
  }
  function serializar(t) {
    return esquema.nomes.map(function (n) { return n + ':' + JSON.stringify(t[n]); }).join('\n');
  }

  function construirSeed() {
    var t = tabelasVazias();
    var ctx = {
      rnd: BFCO.aleatorio.criar(BFCO.aleatorio.SEMENTE),
      datas: BFCO.datas,
      HOJE: BFCO.datas.HOJE,
      add: function (tabela, linha) {
        if (!t[tabela]) { throw new Error('seed: tabela desconhecida "' + tabela + '"'); }
        t[tabela].push(linha);
        return linha;
      },
      get: function (tabela, id) {
        var pk = esquema.de(tabela).pk;
        var lista = t[tabela] || [];
        for (var i = 0; i < lista.length; i++) { if (lista[i][pk] === id) { return lista[i]; } }
        return null;
      },
      onde: function (tabela, filtro) { return (t[tabela] || []).filter(function (l) { return casaFiltro(l, filtro); }); },
      pad: function (n, tam) { var s = String(n); while (s.length < (tam || 3)) { s = '0' + s; } return s; }
    };
    seeds.forEach(function (fn) { fn(t, ctx); });
    return t;
  }

  function reindexar(tabela) {
    var pk = esquema.de(tabela).pk, idx = {};
    vivas[tabela].forEach(function (l) { idx[l[pk]] = l; });
    indices[tabela] = idx;
  }
  function reset() {
    if (!seed) {
      seed = congelar(construirSeed());
      somaSeed = fnv1a(serializar(seed));
    }
    vivas = clonar(seed);
    esquema.nomes.forEach(function (n) { if (!vivas[n]) { vivas[n] = []; } reindexar(n); });
    contadores = {};
    BFCO.bus.emit('db:reiniciado', { soma: somaSeed });
    return vivas;
  }

  function casaFiltro(linha, filtro) {
    if (!filtro) { return true; }
    if (typeof filtro === 'function') { return !!filtro(linha); }
    var ks = Object.keys(filtro);
    for (var i = 0; i < ks.length; i++) {
      var v = filtro[ks[i]];
      if (Array.isArray(v)) { if (v.indexOf(linha[ks[i]]) < 0) { return false; } }
      else if (linha[ks[i]] !== v) { return false; }
    }
    return true;
  }
  function comparador(ordenar) {
    // ordenar: 'campo' | '-campo' | ['campo', '-outro'] | function
    if (typeof ordenar === 'function') { return ordenar; }
    var chaves = Array.isArray(ordenar) ? ordenar : [ordenar];
    return function (a, b) {
      for (var i = 0; i < chaves.length; i++) {
        var k = chaves[i], desc = false;
        if (k.charAt(0) === '-') { desc = true; k = k.slice(1); }
        var va = a[k], vb = b[k];
        if (va === vb) { continue; }
        if (va === null || va === undefined) { return 1; }
        if (vb === null || vb === undefined) { return -1; }
        var r = va < vb ? -1 : 1;
        return desc ? -r : r;
      }
      return 0;
    };
  }
  function tabela(nome) {
    if (!vivas[nome]) { throw new Error('db: tabela desconhecida "' + nome + '"'); }
    return vivas[nome];
  }
  function select(nome, filtro, opcoes) {
    var lista = tabela(nome).filter(function (l) { return casaFiltro(l, filtro); });
    opcoes = opcoes || {};
    if (opcoes.ordenar) { lista.sort(comparador(opcoes.ordenar)); }
    if (opcoes.deslocar) { lista = lista.slice(opcoes.deslocar); }
    if (opcoes.limite) { lista = lista.slice(0, opcoes.limite); }
    return lista;
  }
  function um(nome, filtro) { var l = select(nome, filtro, { limite: 1 }); return l.length ? l[0] : null; }
  function get(nome, id) { tabela(nome); return indices[nome][id] || null; }
  function count(nome, filtro) { return filtro ? tabela(nome).filter(function (l) { return casaFiltro(l, filtro); }).length : tabela(nome).length; }
  function gerarId(nome) {
    var pref = esquema.de(nome).prefixo;
    contadores[nome] = (contadores[nome] || 0) + 1;
    var id;
    do { id = pref + '-r' + ('000' + contadores[nome]).slice(-3); if (indices[nome][id]) { contadores[nome]++; } } while (indices[nome][id]);
    return id;
  }
  function insert(nome, linha) {
    var pk = esquema.de(nome).pk;
    var nova = Object.assign({}, linha);
    if (!nova[pk]) { nova[pk] = gerarId(nome); }
    if (indices[nome][nova[pk]]) { throw new Error('db: id duplicado em ' + nome + ': ' + nova[pk]); }
    tabela(nome).push(nova);
    indices[nome][nova[pk]] = nova;
    emitir({ tabela: nome, op: 'insert', id: nova[pk], linha: nova });
    return nova;
  }
  function update(nome, id, patch) {
    var linha = get(nome, id);
    if (!linha) { return null; }
    Object.assign(linha, patch);
    emitir({ tabela: nome, op: 'update', id: id, linha: linha });
    return linha;
  }
  function remove(nome, id) {
    var lista = tabela(nome), pk = esquema.de(nome).pk;
    for (var i = 0; i < lista.length; i++) {
      if (lista[i][pk] === id) {
        lista.splice(i, 1);
        delete indices[nome][id];
        emitir({ tabela: nome, op: 'remove', id: id });
        return true;
      }
    }
    return false;
  }
  function snapshot() { return clonar(vivas); }
  function somaVerificacao() { return somaSeed; }
  function somaAtual() { return fnv1a(serializar(vivas)); }
  function tabelas() { return esquema.nomes.slice(); }
  function volumes() { var v = {}; esquema.nomes.forEach(function (n) { v[n] = vivas[n] ? vivas[n].length : 0; }); return v; }

  Object.assign(BFCO.db, {
    construirSeed: construirSeed, reset: reset, select: select, um: um, get: get, insert: insert, update: update, remove: remove, lote: lote,
    count: count, snapshot: snapshot, somaVerificacao: somaVerificacao, somaAtual: somaAtual, tabelas: tabelas, volumes: volumes,
    casaFiltro: casaFiltro, fnv1a: fnv1a, serializar: serializar,
    seedCongelado: function () { return seed; }
  });
})(window.BFCO);
