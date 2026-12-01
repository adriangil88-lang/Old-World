// v909 — Fase H4: una prueba por fila de rules/recuento/k_veredictos.tsv (ids HS-). Re-ejecuta las sondas k*.mjs en memoria y relee el TSV. Campeón apuntado, separación, resurrección, IA por modelo, carga fallida.
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
import { T, ok, eq, R, DATA } from '../lib3.mjs';
process.env.K_OUT = path.join(os.tmpdir(), 'k_264.tsv');
process.env.K_RESET = '1';
const L = await import('../../../../recuento/k_lib.mjs');
L.begin();
for (const f of ['k1_champ', 'k2_sep_res', 'k3_charge', 'k4_ia']) { const m = await import('../../../../recuento/' + f + '.mjs'); m.run(); }
const rows = L.rows;
const RC = path.join(path.dirname(new URL(import.meta.url).pathname), '../../../../recuento/');
const TSV = fs.readFileSync(RC + 'k_veredictos.tsv', 'utf8').split('\n').slice(1).filter(Boolean).map((l) => l.split('\t'));
T('v909-k-sin-defectos-abiertos', 'rules/recuento/k_veredictos.tsv', 'Ninguna fila de la Fase H4 queda como DEFECTO_ABIERTO; toda fila OK/DEFECTO(corregido) es ejecutada y cita archivo:línea de fuente y motor; SIN_FUENTE/NA/PARCIAL llevan nota.', () => {
  const bad = rows.filter((r) => r.veredicto === 'DEFECTO_ABIERTO').map((r) => `${r.id}: ${r.nota.slice(-160)}`); ok(bad.length === 0, bad.join(' || '));
  ok(rows.every((r) => !['OK', 'DEFECTO'].includes(r.veredicto) || /^ejecutado/.test(r.metodo)), 'toda fila OK es ejecutada');
  ok(rows.filter((r) => ['SIN_FUENTE', 'NA', 'PARCIAL'].includes(r.veredicto)).every((r) => r.nota.length > 30), 'SIN_FUENTE/NA/PARCIAL explicadas');
  const q = rows.filter((r) => /:\?$/.test(r.motor) || /:\?$/.test(r.fuente)).map((r) => r.id + ' ' + r.fuente + ' ' + r.motor); ok(q.length === 0, 'sin archivo:línea: ' + q.join(' | '));
});
T('v909-k-tsv-coincide-con-sondas', 'rules/recuento/k_veredictos.tsv', 'El TSV vigente tiene las mismas filas y veredictos que las sondas ejecutadas ahora.', () => {
  eq(TSV.length, rows.length, 'nº de filas'); for (let i = 0; i < rows.length; i++) { eq(TSV[i][0], rows[i].id, 'id'); eq(TSV[i][5], rows[i].veredicto, rows[i].id); }
});
for (const r of rows) T('v909-k-' + r.id.toLowerCase(), r.fuente, `${r.id} ${r.categoria}: ${r.entrada.slice(0, 120)}`, () => { ok(r.veredicto !== 'DEFECTO_ABIERTO', r.nota); });
T('v909-k-reversion-verificada', 'rules/recuento/k_mut.py', 'Las mutaciones K01-K17 (menos K15, sin uso) están definidas y cada fila con mutación declara «revert verificado».', () => {
  const mut = fs.readFileSync(RC + 'k_mut.py', 'utf8'); eq([...mut.matchAll(/^ 'K\d+':/gm)].length, 16, 'mutaciones');
  ok(rows.filter((r) => /mutación K\d+ sin verificar/.test(r.metodo)).length === 0, 'todas verificadas');
});
T('v909-k-hr-coherentes', 'rules/recuento/j_veredictos.tsv', 'Las filas HR- de H3 cerradas en H4 (0012, 0029, 0030, 0036) son OK y HR-0028 queda SIN_FUENTE con el residuo razonado.', () => {
  const J = fs.readFileSync(RC + 'j_veredictos.tsv', 'utf8').split('\n').filter(Boolean).map((l) => l.split('\t')), v = (id) => J.find((r) => r[0] === id)[5];
  for (const id of ['HR-0012', 'HR-0029', 'HR-0030', 'HR-0036']) eq(v(id), 'OK', id); eq(v('HR-0028'), 'SIN_FUENTE', 'HR-0028');
  ok(rows.some((r) => r.veredicto === 'SIN_FUENTE' && r.nota.length > 100), 'HS SIN_FUENTE razonada');
});
T('v909-k-ia-ab', 'rules/recuento/k_ab.json', 'El A/B registrado de la IA (48 partidas) no empeora (media ≥ 0,5) y el sondeo de jugadas por modelo mejora sobre 2/24.', () => {
  const j = JSON.parse(fs.readFileSync(RC + 'k_ab.json', 'utf8')); ok(j.puntuacion_media >= 0.5 && j.total_partidas === 48 && j.sondeo_jugadas_por_modelo.despues > j.sondeo_jugadas_por_modelo.antes, 'A/B');
});
