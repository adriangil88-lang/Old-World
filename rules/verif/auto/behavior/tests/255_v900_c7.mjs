// v900 — Fase C7 (recuento ciego por cláusula de aj_orcs2, aj_tk2, aj_wood2 y aj_westerland_ocr300 + Parte 0: aliento y columnas de fuego sobre todas las unidades bajo la plantilla).
// Cada fila es una sonda de rules/recuento/c7_*.mjs que EJECUTA el escenario en el motor; si se revierte la corrección (o el dato) la sonda falla (DEFECTO_ABIERTO) y esta prueba con ella.
import os from 'node:os';
import path from 'node:path';
import { T, ok } from '../lib3.mjs';
process.env.C7_OUT = path.join(os.tmpdir(), 'c7_255.tsv');
process.env.C7_RESET = '1';
const L = await import('../../../../recuento/c7_lib.mjs');
await import('../../../../recuento/run_c7.mjs');
const rows = L.rows;
const book = (p) => rows.filter((r) => r.id.startsWith(p + '-'));
T('v900-c7-sin-defectos-abiertos', 'rules/recuento/c7_veredictos.tsv', 'Ninguna fila de la Fase C7 queda como DEFECTO_ABIERTO o PARCIAL sin fuente; toda fila OK/DEFECTO es ejecutada; SIN_FUENTE explicada.', () => {
  const bad = rows.filter((r) => r.cls === 'DEFECTO_ABIERTO').map((r) => `${r.id}: ${r.nota.slice(-160)}`); ok(bad.length === 0, bad.join(' || '));
  ok(rows.every((r) => !['OK', 'DEFECTO'].includes(r.cls) || r.metodo === 'ejecutado'), 'toda fila OK/DEFECTO es ejecutada');
  ok(rows.filter((r) => r.cls === 'SIN_FUENTE').every((r) => r.nota && r.nota.length > 20), 'SIN_FUENTE explicada');
  ok(!rows.some((r) => /:\?/.test(r.src + r.loc)), 'toda fila lleva fuente y archivo:línea');
});
T('v900-c7-filas-por-libro', 'rules/recuento/c7_veredictos.tsv', 'Mínimo de filas por libro: aj_orcs2 (AO) 662, aj_tk2 (AT) 385, aj_wood2 (AW) 381, aj_westerland_ocr300 (AL) 361 (≥ 250 cada uno).', () => {
  for (const [p, n] of [['AO', 662], ['AT', 385], ['AW', 381], ['AL', 361]]) ok(book(p).length >= n && book(p).length >= 250, `${p}: ${book(p).length} filas (mínimo ${n})`);
});
for (const r of rows.filter((x) => ['OK', 'DEFECTO', 'DEFECTO_ABIERTO', 'PARCIAL'].includes(x.cls))) T(`v900-c7-${r.id}`, r.loc, r.clausula.slice(0, 190), () => { ok(r.cls === 'OK' || r.cls === 'DEFECTO' || r.cls === 'PARCIAL', r.nota.slice(-200)); });
