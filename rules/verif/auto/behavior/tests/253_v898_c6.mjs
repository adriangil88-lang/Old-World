// v898 — Fase C6 (aj_dwarfs2 + aj_empire2 + aj_highelves, recuento ciego a nivel de cláusula).
// Cada caso corregido es una sonda de rules/recuento/c6_*.mjs que ejecuta el efecto en el motor: si se revierte la corrección la sonda falla (DEFECTO_ABIERTO) y esta prueba con ella.
import os from 'node:os';
import path from 'node:path';
import { T, ok, eq, R, DATA } from '../lib3.mjs';
process.env.C6_OUT = path.join(os.tmpdir(), 'c6_253.tsv');
process.env.C6_RESET = '1';
const L = await import('../../../../recuento/c6_lib.mjs');
L.begin();
for (const m of ['c6_ad.mjs','c6_ad2.mjs','c6_ad3.mjs','c6_ad4.mjs','c6_ad5.mjs','c6_ad6.mjs','c6_ad7.mjs','c6_ae.mjs','c6_ae2.mjs','c6_ae3.mjs','c6_ae4.mjs','c6_ae5.mjs','c6_ae6.mjs','c6_ae7.mjs','c6_ah.mjs','c6_ah2.mjs','c6_ah3.mjs','c6_ah4.mjs','c6_ah5.mjs']) { const x = await import('../../../../recuento/' + m); for (const n of Object.keys(x)) if (typeof x[n] === 'function') x[n](); }
const rows = L.rows;
T('v898-c6-sin-defectos-abiertos', 'rules/recuento/c6_veredictos.tsv', 'Ninguna fila de la Fase C6 queda como DEFECTO_ABIERTO y cada libro tiene al menos 250 filas, todas las OK ejecutadas.', () => {
  const bad = rows.filter((r) => r.cls === 'DEFECTO_ABIERTO').map((r) => `${r.id}: ${r.nota.slice(-160)}`); ok(bad.length === 0, bad.join(' || '));
  for (const lib of ['aj_dwarfs2', 'aj_empire2', 'aj_highelves']) ok(rows.filter((r) => r.libro === lib).length >= 250, `${lib}: filas ${rows.filter((r) => r.libro === lib).length}`);
  ok(rows.every((r) => r.cls !== 'OK' || r.metodo === 'ejecutado'), 'toda fila OK es ejecutada');
});
for (const r of rows.filter((x) => x.cls === 'DEFECTO' || x.cls === 'DEFECTO_ABIERTO')) T(`v898-c6-${r.libro.replace('aj_', '')}-${r.id}`, r.loc, r.nota.replace(/^CORREGIDO v898( \([^)]*\))?\.? ?/, '').slice(0, 190) || r.clausula.slice(0, 120), () => { ok(r.cls === 'DEFECTO', r.nota.slice(-200)); });
