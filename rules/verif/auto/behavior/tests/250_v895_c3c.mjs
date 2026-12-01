// v895 — Fase C3c (leg_ogres + leg_lizardmen, huecos de C3b): pruebas que EJECUTAN cada caso corregido (rules/RECUENTO_CIEGO.md «Fase C3c (v895)»).
// Cada caso corregido es una sonda de rules/recuento/c3c_*.mjs que ejecuta el efecto en el motor: si se revierte la corrección la sonda falla (DEFECTO_ABIERTO) y esta prueba con ella.
import os from 'node:os';
import path from 'node:path';
import { T, ok } from '../lib3.mjs';
process.env.C3C_OUT = path.join(os.tmpdir(), 'c3c_250.tsv');
const L = await import('../../../../recuento/c3c_lib.mjs');
const og = await import('../../../../recuento/c3c_og.mjs'), lm = await import('../../../../recuento/c3c_lm.mjs');
L.begin();
for (const n of ['weapons', 'riders', 'gorgerFirebelly', 'items', 'convert']) og[n]();
for (const n of ['stegadon', 'bastiladon', 'troglodon', 'handlers', 'carnosaur', 'misc', 'convert']) lm[n]();
const rows = L.rows;
T('v895-c3c-sin-defectos-abiertos', 'rules/recuento/c3c_veredictos.tsv', 'Ninguna fila de la Fase C3c queda como DEFECTO_ABIERTO (todas las cláusulas ejecutadas pasan en el motor)', () => {
  const bad = rows.filter((r) => r.cls === 'DEFECTO_ABIERTO').map((r) => `${r.id}: ${r.nota.slice(0, 160)}`); ok(bad.length === 0, bad.join(' || ')); ok(rows.length >= 95, 'filas ' + rows.length);
});
for (const r of rows.filter((x) => x.cls === 'DEFECTO' || x.cls === 'DEFECTO_ABIERTO')) T(`v895-c3c-${r.libro.replace('leg_', '')}-${r.id}`, r.loc, r.nota.replace(/^CORREGIDO v895 \([^)]*\): /, '').slice(0, 190), () => { ok(r.cls === 'DEFECTO', r.nota); });
