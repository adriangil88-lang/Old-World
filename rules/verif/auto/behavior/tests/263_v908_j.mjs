// v908 — Fase H3: una prueba por fila de rules/recuento/j_veredictos.tsv (ids HR-). Re-ejecuta las sondas j*.mjs en memoria y relee el TSV. Escaramuza modelo a modelo (FL-0076/FL-0077).
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
import { T, ok, eq, R, DATA } from '../lib3.mjs';
process.env.J_OUT = path.join(os.tmpdir(), 'j_263.tsv');
process.env.J_RESET = '1';
const L = await import('../../../../recuento/j_lib.mjs');
L.begin();
for (const f of ['j1_modelo', 'j2_combate', 'j3_ui_ia']) { const m = await import('../../../../recuento/' + f + '.mjs'); m.run(); }
const rows = L.rows;
const RC = path.join(path.dirname(new URL(import.meta.url).pathname), '../../../../recuento/');
const TSV = fs.readFileSync(RC + 'j_veredictos.tsv', 'utf8').split('\n').slice(1).filter(Boolean).map((l) => l.split('\t'));
T('v908-j-sin-defectos-abiertos', 'rules/recuento/j_veredictos.tsv', 'Ninguna fila de la Fase H3 queda como DEFECTO_ABIERTO; toda fila OK es ejecutada y cita archivo:línea de fuente y motor; SIN_FUENTE, NA y PARCIAL llevan motivo.', () => {
  const bad = rows.filter((r) => r.veredicto === 'DEFECTO_ABIERTO').map((r) => `${r.id}: ${r.nota.slice(-160)}`); ok(bad.length === 0, bad.join(' || '));
  ok(rows.every((r) => r.veredicto !== 'OK' || /^ejecutado/.test(r.metodo)), 'toda fila OK es ejecutada');
  ok(rows.filter((r) => ['SIN_FUENTE', 'NA', 'PARCIAL'].includes(r.veredicto)).every((r) => r.nota.length > 30), 'SIN_FUENTE/NA/PARCIAL explicadas');
  const q = rows.filter((r) => /:\?$/.test(r.motor) || /:\?$/.test(r.fuente)).map((r) => r.id + ' ' + r.fuente + ' ' + r.motor); ok(q.length === 0, 'sin archivo:línea: ' + q.join(' | '));
});
T('v908-j-tsv-coincide-con-sondas', 'rules/recuento/j_veredictos.tsv', 'El TSV vigente tiene las mismas filas y veredictos que las sondas ejecutadas ahora.', () => {
  eq(TSV.length, rows.length, 'nº de filas'); for (let i = 0; i < rows.length; i++) { eq(TSV[i][0], rows[i].id, 'id'); eq(TSV[i][5], rows[i].veredicto, rows[i].id); }
});
for (const r of rows) T('v908-j-' + r.id.toLowerCase(), r.fuente, `${r.id} ${r.categoria}: ${r.entrada.slice(0, 120)}`, () => { ok(r.veredicto !== 'DEFECTO_ABIERTO', r.nota); });
T('v908-j-reversion-verificada', 'rules/recuento/j_mut.py', 'Las mutaciones J01-J29 están definidas y cada fila con mutación declara «revert verificado».', () => {
  const mut = fs.readFileSync(RC + 'j_mut.py', 'utf8'); eq([...mut.matchAll(/^ 'J\d+':/gm)].length, 29, 'mutaciones');
  ok(rows.filter((r) => /mutación J\d+ sin verificar/.test(r.metodo)).length === 0, 'todas verificadas');
});
T('v908-j-motor-escaramuza-por-modelo', 'Core p.184-187 + FAQ Core', 'Movimiento por modelo con posiciones guardadas, coherencia en cada paso y formación al cargar.', () => {
  const s = R.createGame({ seed: 5, armies: [[{ type: 'emp_archers', models: 6, items: [], opts: [] }], [{ type: 'orc_boyz', models: 10, items: [], opts: [] }]], factions: ['empire', 'orcs'], limit: 1000 });
  const a = s.units.find((u) => u.type === 'emp_archers'); ok(a && R.skGroups, 'unidad y API de modelos sueltos');
  Object.assign(a, { x: 36, y: 40, face: -Math.PI / 2, sp: 1, spPref: 1 }); R.skSetPts(a, R.skLayout(a, 'line', a.x, a.y, a.face)); ok(R.skCoherent(a, R.modelPts(a)), 'línea coherente'); eq(a.mp.length, 6, 'una posición por modelo');
});
