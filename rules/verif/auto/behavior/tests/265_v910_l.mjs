// v910 — Fase H5: una prueba por fila de rules/recuento/l_veredictos.tsv (ids HT-). Re-ejecuta las sondas l*.mjs en memoria y relee el TSV. Carga fallida, Falange, Settra (monturas y pergaminos), Marcha del Caos, Seize the Tower, Cathay, torneos por equipos, IA por modelo.
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
import { T, ok, eq, R, DATA } from '../lib3.mjs';
process.env.L_OUT = path.join(os.tmpdir(), 'l_265.tsv');
process.env.L_RESET = '1';
const L = await import('../../../../recuento/l_lib.mjs');
L.begin();
for (const f of ['l1_h5', 'l2_h5', 'l3_h5', 'l4_h5', 'l5_h5', 'l6_h5', 'l7_h5']) { const m = await import('../../../../recuento/' + f + '.mjs'); m.run(); }
const rows = L.rows;
const RC = path.join(path.dirname(new URL(import.meta.url).pathname), '../../../../recuento/');
const TSV = fs.readFileSync(RC + 'l_veredictos.tsv', 'utf8').split('\n').slice(1).filter(Boolean).map((l) => l.split('\t'));
T('v910-l-sin-defectos-abiertos', 'rules/recuento/l_veredictos.tsv', 'Ninguna fila de la Fase H5 queda como DEFECTO_ABIERTO; toda fila OK/DEFECTO(corregido) es ejecutada y cita archivo:línea de fuente y motor; SIN_FUENTE/NA/PARCIAL llevan nota.', () => {
  const bad = rows.filter((r) => r.veredicto === 'DEFECTO_ABIERTO').map((r) => `${r.id}: ${r.nota.slice(-160)}`); ok(bad.length === 0, bad.join(' || '));
  ok(rows.every((r) => !['OK', 'DEFECTO'].includes(r.veredicto) || /^ejecutado/.test(r.metodo)), 'toda fila OK es ejecutada');
  ok(rows.filter((r) => ['SIN_FUENTE', 'NA', 'PARCIAL'].includes(r.veredicto)).every((r) => r.nota.length > 30), 'SIN_FUENTE/NA/PARCIAL explicadas');
  const q = rows.filter((r) => /:\?$/.test(r.motor) || /:\?$/.test(r.fuente)).map((r) => r.id + ' ' + r.fuente + ' ' + r.motor); ok(q.length === 0, 'sin archivo:línea: ' + q.join(' | '));
});
T('v910-l-tsv-coincide-con-sondas', 'rules/recuento/l_veredictos.tsv', 'El TSV vigente tiene las mismas filas y veredictos que las sondas ejecutadas ahora.', () => {
  eq(TSV.length, rows.length, 'nº de filas'); for (let i = 0; i < rows.length; i++) { eq(TSV[i][0], rows[i].id, 'id'); eq(TSV[i][5], rows[i].veredicto, rows[i].id); }
});
for (const r of rows) T('v910-l-' + r.id.toLowerCase(), r.fuente, `${r.id} ${r.categoria}: ${r.entrada.slice(0, 120)}`, () => { ok(r.veredicto !== 'DEFECTO_ABIERTO', r.nota); });
T('v910-l-reversion-verificada', 'rules/recuento/l_mut.py', 'Cada mutación Lnn declarada en l_mut.py está referida por alguna fila y cada fila con mutación declara «revert verificado».', () => {
  const mut = fs.readFileSync(RC + 'l_mut.py', 'utf8'); const tags = [...mut.matchAll(/^ 'L\d+':/gm)].length; ok(tags >= 38, 'mutaciones: ' + tags);
  ok(rows.filter((r) => /mutación L\d+ sin verificar/.test(r.metodo)).length === 0, 'todas verificadas');
  ok(rows.filter((r) => /revert verificado/.test(r.metodo)).length >= 35, 'filas con reversión verificada');
});
T('v910-l-superseded-coherente', 'rules/recuento/g_count.mjs', 'Las filas anteriores sustituidas por HT- (HS-0024, HQ-0075/0084/0088/0095-0098/0103/0104/0106/0109/0139-0141) apuntan a filas HT- que existen y no son DEFECTO_ABIERTO.', () => {
  const G = fs.readFileSync(RC + 'g_count.mjs', 'utf8'); const ids = [...G.matchAll(/'l\|(HT-\d+)'/g)].map((m) => m[1]); ok(ids.length >= 15, 'sustituciones: ' + ids.length);
  for (const id of ids) { const r = TSV.find((x) => x[0] === id); ok(r && r[5] !== 'DEFECTO_ABIERTO', id); }
});
T('v910-l-ia-ab', 'rules/recuento/l_ab.json', 'El A/B registrado de la IA (48 partidas) no empeora (media ≥ 0,5) y el sondeo mejora en edificios sin empeorar en el resto.', () => {
  const j = JSON.parse(fs.readFileSync(RC + 'l_ab.json', 'utf8')); const a = j.sondeo_jugadas_por_modelo.antes_v909, d = j.sondeo_jugadas_por_modelo.despues_v910;
  ok(j.puntuacion_media >= 0.5 && j.total_partidas === 48, 'A/B'); ok(d.edificio > a.edificio && Object.keys(a).every((k) => d[k] >= a[k]), 'sondeo');
});
T('v910-l-tsv-sin-sin-fuente-evitable', 'rules/recuento/l_veredictos.tsv', 'Las únicas filas SIN_FUENTE son las que no tienen texto accesible en ninguna fuente (tablas de Recompensas/Dones/Mutaciones del Caos y unidades nuevas de Cathay) y llevan razonamiento.', () => {
  const sf = rows.filter((r) => r.veredicto === 'SIN_FUENTE'); eq(sf.length, 2, 'SIN_FUENTE'); ok(sf.every((r) => r.nota.length > 100), 'razonadas');
});
