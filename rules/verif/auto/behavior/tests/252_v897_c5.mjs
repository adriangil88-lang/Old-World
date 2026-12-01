// v897 — Fase C5 (aj_beasts2 + aj_bretonnia + aj_chaos2, recuento ciego a nivel de cláusula).
// Cada caso corregido es una sonda de rules/recuento/c5_*.mjs que ejecuta el efecto en el motor: si se revierte la corrección la sonda falla (DEFECTO_ABIERTO) y esta prueba con ella.
import os from 'node:os';
import path from 'node:path';
import { T, ok, eq, R, DATA } from '../lib3.mjs';
process.env.C5_OUT = path.join(os.tmpdir(), 'c5_252.tsv');
const L = await import('../../../../recuento/c5_lib.mjs');
L.begin();
for (const m of ['c5_ab.mjs', 'c5_ar.mjs', 'c5_ac.mjs']) { const x = await import('../../../../recuento/' + m); for (const n of Object.keys(x)) if (typeof x[n] === 'function') x[n](); }
const rows = L.rows;
T('v897-c5-sin-defectos-abiertos', 'rules/recuento/c5_veredictos.tsv', 'Ninguna fila de la Fase C5 queda como DEFECTO_ABIERTO (todas las cláusulas ejecutadas pasan en el motor) y cada libro tiene al menos 250 filas', () => {
  const bad = rows.filter((r) => r.cls === 'DEFECTO_ABIERTO').map((r) => `${r.id}: ${r.nota.slice(-160)}`); ok(bad.length === 0, bad.join(' || '));
  for (const lib of ['aj_beasts2', 'aj_bretonnia', 'aj_chaos2']) ok(rows.filter((r) => r.libro === lib).length >= 250, `${lib}: filas ${rows.filter((r) => r.libro === lib).length}`);
  ok(rows.every((r) => r.cls !== 'OK' || r.metodo === 'ejecutado'), 'toda fila OK es ejecutada');
});
for (const r of rows.filter((x) => x.cls === 'DEFECTO' || x.cls === 'DEFECTO_ABIERTO')) T(`v897-c5-${r.libro.replace('aj_', '')}-${r.id}`, r.loc, r.nota.replace(/^CORREGIDO v897( \([^)]*\))?\.? ?/, '').slice(0, 190) || r.clausula.slice(0, 120), () => { ok(r.cls === 'DEFECTO', r.nota.slice(-200)); });
// ---- extras de la Fase C5 que no son una fila aislada
T('v897-c5-barda-solo-cargando', 'app/js/rules.js (attackProfile bdM)', 'Barda Forjada por Demonios: el +1 A de la montura es solo el turno de la carga, para el portador y para las monturas de la unidad a la que se une', async () => {
  const { wearItem } = await import('./_items.mjs'); const { cur } = await import('../lib3.mjs');
  const A = (k, ch) => { const w = wearItem(k, { like: { key: 'wocaj_barding', type: 'woc_exalted_steed' }, charge: ch }); w.u.chargeDist = 5; cur(w.s); return R.attackProfile(w.u, w.e).atk; };
  eq(A('wocaj_barding', true), A(null, true) + 1, 'carga: +1'); eq(A('wocaj_barding', false), A(null, false), 'sin carga: nada');
});
T('v897-c5-ruins-scnreq', 'app/js/data.js (SCN_REQ.ruins / scnIssues)', 'Las Ruinas de Hollum: el escenario existe, exige Imperio (Gran Ejército) contra Lobos del Mar con Frydaal y 2.500 puntos', () => {
  ok(!!R.SCENARIOS.ruins, 'escenario'); eq(DATA.SCN_REQ.ruins.limit, 2500, 'puntos'); eq(DATA.SCN_REQ.ruins.sides[1].gen[0], 'woc_frydaal', 'General');
});
