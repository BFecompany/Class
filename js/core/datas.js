/* js/core/datas.js — data fixa da demonstração e utilitários de calendário (PLANO §1.16).
   HOJE = 2026-09-14 (segunda-feira, meio do 3º bimestre). Nada usa o relógio do computador para conteúdo.
   Formato interno: 'AAAA-MM-DD' e 'AAAA-MM-DDTHH:MM' (horário local, sem fuso). */
(function (BFCO) {
  'use strict';

  var HOJE = '2026-09-14';
  var AGORA = '2026-09-14T07:40';

  // Calendário letivo fictício de 2026 (PLANO §1.16; a validar com a rede)
  var BIMESTRES = [
    { id: 'per-2026-1', nome: '1º bimestre', ordem: 1, inicio: '2026-02-02', fim: '2026-04-24' },
    { id: 'per-2026-2', nome: '2º bimestre', ordem: 2, inicio: '2026-04-27', fim: '2026-07-03' },
    { id: 'per-2026-3', nome: '3º bimestre', ordem: 3, inicio: '2026-07-27', fim: '2026-10-02' },
    { id: 'per-2026-4', nome: '4º bimestre', ordem: 4, inicio: '2026-10-05', fim: '2026-12-18' }
  ];
  var RECESSO = { inicio: '2026-07-06', fim: '2026-07-24' };
  var FERIADOS = {
    '2026-01-01': 'Confraternização Universal', '2026-02-16': 'Carnaval', '2026-02-17': 'Carnaval',
    '2026-04-03': 'Sexta-feira Santa', '2026-04-21': 'Tiradentes', '2026-05-01': 'Dia do Trabalho',
    '2026-06-04': 'Corpus Christi', '2026-09-07': 'Independência do Brasil', '2026-10-12': 'Nossa Senhora Aparecida',
    '2026-11-02': 'Finados', '2026-11-15': 'Proclamação da República', '2026-11-20': 'Consciência Negra',
    '2026-12-25': 'Natal'
  };

  var MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var MESES_CURTOS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  var DIAS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
  var DIAS_CURTOS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

  function dois(n) { return (n < 10 ? '0' : '') + n; }

  // 'AAAA-MM-DD' ou 'AAAA-MM-DDTHH:MM' → Date local
  function paraDate(iso) {
    if (iso instanceof Date) { return new Date(iso.getTime()); }
    var s = String(iso || '');
    var a = parseInt(s.slice(0, 4), 10), m = parseInt(s.slice(5, 7), 10), d = parseInt(s.slice(8, 10), 10);
    var hh = 0, mm = 0;
    if (s.length >= 16 && s.charAt(10) === 'T') { hh = parseInt(s.slice(11, 13), 10); mm = parseInt(s.slice(14, 16), 10); }
    return new Date(a, m - 1, d, hh, mm, 0, 0);
  }
  function paraIso(date) { return date.getFullYear() + '-' + dois(date.getMonth() + 1) + '-' + dois(date.getDate()); }
  function paraIsoHora(date) { return paraIso(date) + 'T' + dois(date.getHours()) + ':' + dois(date.getMinutes()); }
  function soData(iso) { return String(iso || '').slice(0, 10); }
  function soHora(iso) { var s = String(iso || ''); return s.length >= 16 ? s.slice(11, 16) : ''; }

  function somarDias(iso, n) { var d = paraDate(soData(iso)); d.setDate(d.getDate() + n); return paraIso(d); }
  function diferencaDias(deIso, ateIso) {
    var a = paraDate(soData(deIso)), b = paraDate(soData(ateIso));
    return Math.round((b - a) / 86400000);
  }
  // 1 = segunda … 7 = domingo (mesma convenção de horarios.dia_semana)
  function diaSemana(iso) { var d = paraDate(soData(iso)).getDay(); return d === 0 ? 7 : d; }
  function inicioSemana(iso) { return somarDias(iso, 1 - diaSemana(iso)); }
  function fimSemana(iso) { return somarDias(inicioSemana(iso), 6); }
  function inicioMes(iso) { return soData(iso).slice(0, 8) + '01'; }
  function fimMes(iso) { var d = paraDate(soData(iso)); return paraIso(new Date(d.getFullYear(), d.getMonth() + 1, 0)); }
  function mesChave(iso) { return soData(iso).slice(0, 7); }
  function mesmoDia(a, b) { return soData(a) === soData(b); }
  function entre(iso, de, ate) { var s = soData(iso); return (!de || s >= soData(de)) && (!ate || s <= soData(ate)); }
  function fimDeSemana(iso) { var d = diaSemana(iso); return d >= 6; }
  function feriado(iso) { return FERIADOS[soData(iso)] || null; }
  function emRecesso(iso) { return entre(iso, RECESSO.inicio, RECESSO.fim); }
  function diaLetivo(iso) { return !fimDeSemana(iso) && !feriado(iso) && !emRecesso(iso); }
  function diasLetivos(de, ate) {
    var lista = [], d = soData(de), fim = soData(ate);
    while (d <= fim) { if (diaLetivo(d)) { lista.push(d); } d = somarDias(d, 1); }
    return lista;
  }
  function diasDaSemana(iso) { var ini = inicioSemana(iso), l = []; for (var i = 0; i < 5; i++) { l.push(somarDias(ini, i)); } return l; }
  function listaMeses(deIso, ateIso) {
    var l = [], d = paraDate(inicioMes(deIso)), fim = mesChave(ateIso);
    while (mesChave(paraIso(d)) <= fim) { l.push(mesChave(paraIso(d))); d.setMonth(d.getMonth() + 1); }
    return l;
  }
  function periodoDe(iso) {
    var s = soData(iso);
    for (var i = 0; i < BIMESTRES.length; i++) { if (s >= BIMESTRES[i].inicio && s <= BIMESTRES[i].fim) { return BIMESTRES[i]; } }
    return null;
  }
  function periodoAtual() { return periodoDe(HOJE); }

  // Formatação pt-BR
  function fmt(iso) { var s = soData(iso); return s ? s.slice(8, 10) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4) : ''; }
  function fmtCurta(iso) { var s = soData(iso); return s ? s.slice(8, 10) + '/' + s.slice(5, 7) : ''; }
  function fmtHora(iso) { return soHora(iso); }
  function fmtDataHora(iso) { var hora = soHora(iso); return fmt(iso) + (hora ? ' às ' + hora : ''); }
  function fmtExtensa(iso) { var d = paraDate(soData(iso)); return DIAS[d.getDay()] + ', ' + d.getDate() + ' de ' + MESES[d.getMonth()] + ' de ' + d.getFullYear(); }
  function fmtDiaMes(iso) { var d = paraDate(soData(iso)); return d.getDate() + ' de ' + MESES[d.getMonth()]; }
  function fmtDiaSemanaCurto(iso) { return DIAS_CURTOS[paraDate(soData(iso)).getDay()]; }
  function fmtMes(chave) { var m = parseInt(String(chave).slice(5, 7), 10); return MESES[m - 1] + ' de ' + String(chave).slice(0, 4); }
  function fmtMesCurto(chave) { var m = parseInt(String(chave).slice(5, 7), 10); return MESES_CURTOS[m - 1] + '/' + String(chave).slice(2, 4); }
  function relativo(iso) {
    var n = diferencaDias(HOJE, iso);
    if (n === 0) { return 'hoje'; }
    if (n === 1) { return 'amanhã'; }
    if (n === -1) { return 'ontem'; }
    if (n > 1 && n <= 6) { return fmtDiaSemanaCurto(iso) + ' ' + fmtCurta(iso); }
    return fmtCurta(iso);
  }
  function idade(nascimentoIso, emIso) {
    var n = paraDate(soData(nascimentoIso)), r = paraDate(soData(emIso || HOJE));
    var a = r.getFullYear() - n.getFullYear();
    if (r.getMonth() < n.getMonth() || (r.getMonth() === n.getMonth() && r.getDate() < n.getDate())) { a--; }
    return a;
  }
  function minutosParaTexto(min) {
    min = parseInt(min, 10) || 0;
    var hh = Math.floor(min / 60), mm = min % 60;
    if (hh && mm) { return hh + ' h ' + mm + ' min'; }
    if (hh) { return hh + ' h'; }
    return mm + ' min';
  }

  BFCO.datas = {
    HOJE: HOJE, AGORA: AGORA, BIMESTRES: BIMESTRES, RECESSO: RECESSO, FERIADOS: FERIADOS,
    MESES: MESES, MESES_CURTOS: MESES_CURTOS, DIAS: DIAS, DIAS_CURTOS: DIAS_CURTOS,
    paraDate: paraDate, paraIso: paraIso, paraIsoHora: paraIsoHora, soData: soData, soHora: soHora,
    somarDias: somarDias, diferencaDias: diferencaDias, diaSemana: diaSemana,
    inicioSemana: inicioSemana, fimSemana: fimSemana, inicioMes: inicioMes, fimMes: fimMes, mesChave: mesChave,
    mesmoDia: mesmoDia, entre: entre, fimDeSemana: fimDeSemana, feriado: feriado, emRecesso: emRecesso,
    diaLetivo: diaLetivo, diasLetivos: diasLetivos, diasDaSemana: diasDaSemana, listaMeses: listaMeses,
    periodoDe: periodoDe, periodoAtual: periodoAtual,
    fmt: fmt, fmtCurta: fmtCurta, fmtHora: fmtHora, fmtDataHora: fmtDataHora, fmtExtensa: fmtExtensa,
    fmtDiaMes: fmtDiaMes, fmtDiaSemanaCurto: fmtDiaSemanaCurto, fmtMes: fmtMes, fmtMesCurto: fmtMesCurto,
    relativo: relativo, idade: idade, minutosParaTexto: minutosParaTexto
  };
  BFCO.core.datas = BFCO.datas;
})(window.BFCO);
