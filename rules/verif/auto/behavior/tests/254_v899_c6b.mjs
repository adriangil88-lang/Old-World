// v899 — Fase C6b (huecos de C6): zonas de despliegue de Châlons, primer turno/duración, Merwyrm y Leones de Guerra en combate, ¡Cuidado, señor! bajo plantillas de llama.
// Cada fila es una sonda de rules/recuento/c6b_*.mjs que EJECUTA el escenario en el motor; si se revierte la corrección (o el dato) la sonda falla (DEFECTO_ABIERTO) y esta prueba con ella.
import os from 'node:os';
import path from 'node:path';
import { T, ok } from '../lib3.mjs';
process.env.C6B_OUT = path.join(os.tmpdir(), 'c6b_254.tsv');
process.env.C6B_RESET = '1';
const L = await import('../../../../recuento/c6b_lib.mjs');
L.begin();
await (await import('../../../../recuento/c6b_all.mjs')).runAll();
const rows = L.rows;
T('v899-c6b-sin-defectos-abiertos', 'rules/recuento/c6b_veredictos.tsv', 'Ninguna fila de la Fase C6b queda como DEFECTO_ABIERTO, hay 50 filas y toda OK/DEFECTO es ejecutada.', () => {
  const bad = rows.filter((r) => r.cls === 'DEFECTO_ABIERTO').map((r) => `${r.id}: ${r.nota.slice(-160)}`); ok(bad.length === 0, bad.join(' || '));
  ok(rows.length === 50, `filas ${rows.length}`);
  ok(rows.every((r) => !['OK', 'DEFECTO'].includes(r.cls) || r.metodo === 'ejecutado'), 'toda fila OK/DEFECTO es ejecutada');
});
for (const r of rows.filter((x) => x.cls === 'OK' || x.cls === 'DEFECTO' || x.cls === 'DEFECTO_ABIERTO')) T(`v899-c6b-${r.id}`, r.loc, r.clausula.slice(0, 190), () => { ok(r.cls === 'OK' || r.cls === 'DEFECTO', r.nota.slice(-200)); });
