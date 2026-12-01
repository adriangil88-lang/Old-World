// v901 — Fase C8 (recuento ciego por cláusula de battlemarch+quickref, cathay (AJ/notas/FAQ) y dawn+renegade+escenarios de Infamy).
// Cada fila es una sonda de rules/recuento/c8_*.mjs que EJECUTA el escenario en el motor; si se revierte la corrección (o el dato) la sonda falla (DEFECTO_ABIERTO) y esta prueba con ella.
import os from 'node:os';
import path from 'node:path';
import { T, ok } from '../lib3.mjs';
process.env.C8_OUT = path.join(os.tmpdir(), 'c8_256.tsv');
process.env.C8_RESET = '1';
const L = await import('../../../../recuento/c8_lib.mjs');
await import('../../../../recuento/run_c8.mjs');
const rows = L.rows;
const book = (p) => rows.filter((r) => r.id.startsWith(p + '-'));
T('v901-c8-sin-defectos-abiertos', 'rules/recuento/c8_veredictos.tsv', 'Ninguna fila de la Fase C8 queda como DEFECTO_ABIERTO o PARCIAL; toda fila OK/DEFECTO es ejecutada; SIN_FUENTE explicada; toda fila lleva fuente y archivo:línea.', () => {
  const bad = rows.filter((r) => r.cls === 'DEFECTO_ABIERTO' || r.cls === 'PARCIAL').map((r) => `${r.id}: ${r.nota.slice(-160)}`); ok(bad.length === 0, bad.join(' || '));
  ok(rows.every((r) => !['OK', 'DEFECTO'].includes(r.cls) || r.metodo === 'ejecutado'), 'toda fila OK/DEFECTO es ejecutada');
  ok(rows.filter((r) => r.cls === 'SIN_FUENTE').every((r) => r.nota && r.nota.length > 20), 'SIN_FUENTE explicada');
  { const q = rows.filter((r) => /:\?/.test(r.src + r.loc)).map((r) => r.id + ' ' + r.src + ' ' + r.loc); ok(q.length === 0, 'sin fuente o archivo:línea: ' + q.join(' | ')); }
});
T('v901-c8-filas-por-fuente', 'rules/recuento/c8_veredictos.tsv', 'Mínimo de filas por fuente: battlemarch+quickref (BM) 263, cathay (CT) 349, dawn+renegade+escenarios de Infamy (DR) 667 (≥ 250 cada una).', () => {
  for (const [p, n] of [['BM', 263], ['CT', 349], ['DR', 667]]) ok(book(p).length >= n && book(p).length >= 250, `${p}: ${book(p).length} filas (mínimo ${n})`);
});
T('v901-c8-defectos-corregidos', 'rules/recuento/c8_veredictos.tsv', 'Cada defecto corregido (DEFECTO) lleva la corrección en la nota y una sonda ejecutada.', () => {
  const d = rows.filter((r) => r.cls === 'DEFECTO'); ok(d.length >= 30, `${d.length} defectos corregidos`);
  ok(d.every((r) => /^CORREGIDO v901/.test(r.nota) && r.metodo === 'ejecutado'), 'todo DEFECTO lleva CORREGIDO y método ejecutado');
});
for (const r of rows.filter((x) => ['OK', 'DEFECTO', 'DEFECTO_ABIERTO', 'PARCIAL'].includes(x.cls))) T(`v901-c8-${r.id}`, r.loc, r.clausula.slice(0, 190), () => { ok(r.cls === 'OK' || r.cls === 'DEFECTO', r.nota.slice(-200)); });
