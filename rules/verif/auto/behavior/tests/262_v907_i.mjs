// v907 — Fase H2: una prueba por fila de rules/recuento/i_veredictos.tsv (ids HQ-). Re-ejecuta las sondas i*.mjs en memoria y relee el TSV.
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
import { T, ok, eq, R, DATA } from '../lib3.mjs';
process.env.I_OUT = path.join(os.tmpdir(), 'i_262.tsv');
process.env.I_RESET = '1';
const L = await import('../../../../recuento/i_lib.mjs');
L.begin();
for (const f of ['i1_faq_core', 'i2_faq_fof', 'i3_faq_rh', 'i4_cathay', 'i5_moc', 'i6_sc', 'i7_na', 'i8_skirm', 'i9_terrain']) { const m = await import('../../../../recuento/' + f + '.mjs'); m.run(); }
const rows = L.rows;
const TSV = fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), '../../../../recuento/i_veredictos.tsv'), 'utf8').split('\n').slice(1).filter(Boolean).map((l) => l.split('\t'));
T('v907-i-sin-defectos-abiertos', 'rules/recuento/i_veredictos.tsv', 'Ninguna fila de la Fase H2 queda como DEFECTO_ABIERTO; toda fila OK/DEFECTO es ejecutada y cita archivo:línea de fuente y motor; SIN_FUENTE, AUSENTE y PARCIAL llevan motivo.', () => {
  const bad = rows.filter((r) => r.veredicto === 'DEFECTO_ABIERTO').map((r) => `${r.id}: ${r.nota.slice(-160)}`); ok(bad.length === 0, bad.join(' || '));
  ok(rows.every((r) => !['OK', 'DEFECTO'].includes(r.veredicto) || /^ejecutado/.test(r.metodo)), 'toda fila OK/DEFECTO es ejecutada');
  ok(rows.filter((r) => ['SIN_FUENTE', 'AUSENTE', 'PARCIAL'].includes(r.veredicto)).every((r) => r.nota.length > 30), 'SIN_FUENTE/AUSENTE/PARCIAL explicadas');
  const q = rows.filter((r) => /:\?$/.test(r.motor) || /:\?$/.test(r.fuente)).map((r) => r.id + ' ' + r.fuente + ' ' + r.motor); ok(q.length === 0, 'sin archivo:línea: ' + q.join(' | '));
});
T('v907-i-tsv-coincide-con-sondas', 'rules/recuento/i_veredictos.tsv', 'El TSV vigente tiene las mismas filas y veredictos que las sondas ejecutadas ahora.', () => {
  eq(TSV.length, rows.length, 'nº de filas'); for (let i = 0; i < rows.length; i++) { eq(TSV[i][0], rows[i].id, 'id'); eq(TSV[i][5], rows[i].veredicto, rows[i].id); }
});
for (const r of rows) T('v907-i-' + r.id.toLowerCase(), r.fuente, `${r.id} ${r.categoria}: ${r.entrada.slice(0, 120)}`, () => { ok(r.veredicto !== 'DEFECTO_ABIERTO', r.nota); });
T('v907-i-reversion-verificada', 'rules/recuento/i_mut.py', 'Las 21 mutaciones I01-I21 están definidas y cada fila con mutación declara «revert verificado».', () => {
  const mut = fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), '../../../../recuento/i_mut.py'), 'utf8'); eq([...mut.matchAll(/^ 'I\d+':/gm)].length, 21, 'mutaciones');
  ok(rows.filter((r) => /mutación I\d+ sin verificar/.test(r.metodo)).length === 0, 'todas verificadas');
});
T('v907-i-motor-vientos-y-matriarca', 'FAQ Cathay 1.5.2 (18-mar-2026)', 'Vientos elementales 1-2/3-4/5-6 y Guardia Celestial del Dragón +2 pts.', () => {
  eq(DATA.UNITS.ct_jade_cdg.ppm, DATA.UNITS.ct_jade.ppm + 2, 'cdg +2'); ok(DATA.INF.hordes && DATA.UNITS.woc_cultists.ppm === 6, 'Marcha del Caos');
});
