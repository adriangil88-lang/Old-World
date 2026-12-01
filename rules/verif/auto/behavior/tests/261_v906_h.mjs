// v906 — Fase H: una prueba por fila de rules/recuento/h_veredictos.tsv (ids HP-). Re-ejecuta las sondas h*.mjs en memoria y relee el TSV.
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
import { T, ok, eq, R, DATA } from '../lib3.mjs';
process.env.H_OUT = path.join(os.tmpdir(), 'h_261.tsv');
process.env.H_RESET = '1';
const L = await import('../../../../recuento/h_lib.mjs');
L.begin();
for (const f of ['h1_data', 'h2_doubles', 'h4_maps', 'h7_misc', 'h9_close']) { const m = await import('../../../../recuento/' + f + '.mjs'); m.run(); }
const rows = L.rows;
const TSV = fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), '../../../../recuento/h_veredictos.tsv'), 'utf8').split('\n').slice(1).filter(Boolean).map((l) => l.split('\t'));
T('v906-h-sin-defectos-abiertos', 'rules/recuento/h_veredictos.tsv', 'Ninguna fila de la Fase H queda como DEFECTO_ABIERTO; toda fila OK/DEFECTO es ejecutada y cita archivo:línea de fuente y motor; SIN_FUENTE explicada.', () => {
  const bad = rows.filter((r) => r.veredicto === 'DEFECTO_ABIERTO').map((r) => `${r.id}: ${r.nota.slice(-160)}`); ok(bad.length === 0, bad.join(' || '));
  ok(rows.every((r) => !['OK', 'DEFECTO'].includes(r.veredicto) || /^ejecutado/.test(r.metodo)), 'toda fila OK/DEFECTO es ejecutada');
  ok(rows.filter((r) => r.veredicto === 'SIN_FUENTE').every((r) => r.nota.length > 40), 'SIN_FUENTE explicada con la búsqueda');
  const q = rows.filter((r) => /:\?$/.test(r.motor) || /:\?$/.test(r.fuente)).map((r) => r.id + ' ' + r.fuente + ' ' + r.motor); ok(q.length === 0, 'sin archivo:línea: ' + q.join(' | '));
});
T('v906-h-tsv-coincide-con-sondas', 'rules/recuento/h_veredictos.tsv', 'El TSV vigente tiene las mismas filas y veredictos que las sondas ejecutadas ahora.', () => {
  eq(TSV.length, rows.length, 'nº de filas'); for (let i = 0; i < rows.length; i++) { eq(TSV[i][0], rows[i].id, 'id'); eq(TSV[i][5], rows[i].veredicto, rows[i].id); }
});
for (const r of rows) T('v906-h-' + r.id.toLowerCase(), r.fuente, `${r.id} ${r.categoria}: ${r.entrada.slice(0, 120)}`, () => { ok(r.veredicto !== 'DEFECTO_ABIERTO', r.nota); });
T('v906-h-reversion-verificada', 'rules/recuento/h_mut.py', 'Las 23 mutaciones H01-H23 están definidas y cada fila con mutación declara «revert verificado».', () => {
  const mut = fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), '../../../../recuento/h_mut.py'), 'utf8'); eq([...mut.matchAll(/^ 'H\d+':/gm)].length, 23, 'mutaciones');
  ok(rows.filter((r) => /mutación H\d+ sin verificar/.test(r.metodo)).length === 0, 'todas verificadas');
});
T('v906-h-motor-dobles-y-limite', 'MPG p.38-39; aj_wood2 p.18', 'Dobles 1/2 en el pool, límite por bando del Profeta y Ogros 29.', () => {
  ok(R.scnPool(true).includes('dbl_env') && R.scnPool(true).includes('dbl_fwd'), 'pool de dobles'); eq(DATA.SCN_REQ.prophet.limitSide, [2500, 3500], 'límite por bando'); eq(DATA.UNITS.imp_ogres.ppm, 29, 'Ogros');
});
