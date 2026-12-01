// v894 — Fase C3b (leg_ogres + leg_lizardmen, huecos de C3 + estado por modelo de C2b): pruebas que EJECUTAN cada caso corregido (rules/RECUENTO_CIEGO.md «Fase C3b (v894)»).
// Cada caso corregido es una sonda de rules/recuento/c3b_*.mjs que ejecuta el efecto en el motor: si se revierte la corrección la sonda falla (DEFECTO_ABIERTO) y esta prueba con ella.
import os from 'node:os';
import path from 'node:path';
import { T, ok, eq } from '../lib3.mjs';
process.env.C3B_OUT = path.join(os.tmpdir(), 'c3b_249.tsv');
const L = await import('../../../../recuento/c3b_lib.mjs');
const og = await import('../../../../recuento/c3b_og.mjs'), lm = await import('../../../../recuento/c3b_lm.mjs'), mech = await import('../../../../recuento/c3b_mech.mjs');
L.begin();
for (const [m, ns] of [[og, ['weapons', 'protections', 'standards', 'enchantedArcane', 'bigNames', 'spells', 'machines', 'rules']], [lm, ['items', 'items2', 'arcane', 'spells', 'machines', 'rules']], [mech, ['mechanics']]]) for (const n of ns) m[n]();
const rows = L.rows;
T('v894-c3b-sin-defectos-abiertos', 'rules/recuento/c3b_veredictos.tsv', 'Ninguna fila de la Fase C3b queda como DEFECTO_ABIERTO (todas las cláusulas ejecutadas pasan en el motor)', () => {
  const bad = rows.filter((r) => r.cls === 'DEFECTO_ABIERTO').map((r) => `${r.id}: ${r.nota.slice(0, 160)}`); ok(bad.length === 0, bad.join(' || ')); ok(rows.length >= 120, 'filas ' + rows.length);
});
for (const r of rows.filter((x) => x.cls === 'DEFECTO' || x.cls === 'DEFECTO_ABIERTO')) T(`v894-c3b-${r.libro.replace('leg_', '')}-${r.id}`, r.loc, r.nota.replace(/^CORREGIDO v894 \([^)]*\): /, '').slice(0, 190), () => { ok(r.cls === 'DEFECTO', r.nota); });
T('v894-c3b-estado-por-modelo', 'rules/new/leg_daemons.txt (Exalted Flamer) + rules/new/leg_darkelves.txt (Whip of Agony)', 'Lanzallamas Exaltado H3 como modelo aparte y Látigo de Agonía −1 R solo al modelo herido', () => {
  const m = rows.filter((x) => x.libro === 'leg_daemons' || x.libro === 'leg_darkelves'); ok(m.length >= 6, 'filas ' + m.length); eq(m.filter((x) => x.cls === 'DEFECTO_ABIERTO').length, 0);
});
